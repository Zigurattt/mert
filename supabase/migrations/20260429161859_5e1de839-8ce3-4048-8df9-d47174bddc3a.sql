
-- =========================================================================
-- DAVALARIM HUB — Collaborative two-party schema upgrade
-- =========================================================================

-- ----- 1. ALTER hub_hearings -----
ALTER TABLE public.hub_hearings
  ADD COLUMN IF NOT EXISTS appointment_id uuid,
  ADD COLUMN IF NOT EXISTS case_listing_id uuid,
  ADD COLUMN IF NOT EXISTS lawyer_user_id uuid,
  ADD COLUMN IF NOT EXISTS client_user_id uuid,
  ADD COLUMN IF NOT EXISTS created_by uuid,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'shared',
  ADD COLUMN IF NOT EXISTS reminder_offset_minutes integer[] NOT NULL DEFAULT '{1440,60}',
  ADD COLUMN IF NOT EXISTS confirmed_by_client boolean NOT NULL DEFAULT false;

-- ----- 2. ALTER hub_tasks -----
ALTER TABLE public.hub_tasks
  ADD COLUMN IF NOT EXISTS appointment_id uuid,
  ADD COLUMN IF NOT EXISTS case_listing_id uuid,
  ADD COLUMN IF NOT EXISTS lawyer_user_id uuid,
  ADD COLUMN IF NOT EXISTS client_user_id uuid,
  ADD COLUMN IF NOT EXISTS created_by uuid,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'shared',
  ADD COLUMN IF NOT EXISTS assigned_to text NOT NULL DEFAULT 'both',
  ADD COLUMN IF NOT EXISTS requires_client_approval boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS completed_by uuid,
  ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- ----- 3. ALTER hub_notes -----
ALTER TABLE public.hub_notes
  ADD COLUMN IF NOT EXISTS appointment_id uuid,
  ADD COLUMN IF NOT EXISTS case_listing_id uuid,
  ADD COLUMN IF NOT EXISTS lawyer_user_id uuid,
  ADD COLUMN IF NOT EXISTS client_user_id uuid,
  ADD COLUMN IF NOT EXISTS created_by uuid,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'shared',
  ADD COLUMN IF NOT EXISTS pinned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

-- ----- 4. ALTER hub_timeline -----
ALTER TABLE public.hub_timeline
  ADD COLUMN IF NOT EXISTS appointment_id uuid,
  ADD COLUMN IF NOT EXISTS case_listing_id uuid,
  ADD COLUMN IF NOT EXISTS lawyer_user_id uuid,
  ADD COLUMN IF NOT EXISTS client_user_id uuid,
  ADD COLUMN IF NOT EXISTS created_by uuid,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'shared',
  ADD COLUMN IF NOT EXISTS actor_role text NOT NULL DEFAULT 'system',
  ADD COLUMN IF NOT EXISTS auto_generated boolean NOT NULL DEFAULT false;

-- ----- 5. Indexes -----
CREATE INDEX IF NOT EXISTS idx_hub_hearings_appointment ON public.hub_hearings(appointment_id);
CREATE INDEX IF NOT EXISTS idx_hub_hearings_parties ON public.hub_hearings(lawyer_user_id, client_user_id);
CREATE INDEX IF NOT EXISTS idx_hub_tasks_appointment ON public.hub_tasks(appointment_id);
CREATE INDEX IF NOT EXISTS idx_hub_tasks_parties ON public.hub_tasks(lawyer_user_id, client_user_id);
CREATE INDEX IF NOT EXISTS idx_hub_notes_appointment ON public.hub_notes(appointment_id);
CREATE INDEX IF NOT EXISTS idx_hub_notes_parties ON public.hub_notes(lawyer_user_id, client_user_id);
CREATE INDEX IF NOT EXISTS idx_hub_timeline_appointment ON public.hub_timeline(appointment_id);
CREATE INDEX IF NOT EXISTS idx_hub_timeline_parties ON public.hub_timeline(lawyer_user_id, client_user_id);

-- =========================================================================
-- 6. Helper: get appointment parties as user ids
-- =========================================================================
CREATE OR REPLACE FUNCTION public.get_appointment_parties(_appointment_id uuid)
RETURNS TABLE(lawyer_user_id uuid, client_user_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT l.user_id AS lawyer_user_id, c.user_id AS client_user_id
  FROM public.appointments a
  LEFT JOIN public.lawyers l ON l.id = a.lawyer_id
  LEFT JOIN public.clients c ON c.id = a.client_id
  WHERE a.id = _appointment_id
$$;

-- =========================================================================
-- 7. Trigger: on insert, fill parties + created_by + user_id fallback
-- =========================================================================
CREATE OR REPLACE FUNCTION public.hub_set_parties_on_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_lawyer uuid; v_client uuid;
BEGIN
  IF NEW.created_by IS NULL THEN NEW.created_by := auth.uid(); END IF;
  IF NEW.user_id IS NULL THEN NEW.user_id := auth.uid(); END IF;

  IF NEW.appointment_id IS NOT NULL AND (NEW.lawyer_user_id IS NULL OR NEW.client_user_id IS NULL) THEN
    SELECT p.lawyer_user_id, p.client_user_id INTO v_lawyer, v_client
    FROM public.get_appointment_parties(NEW.appointment_id) p;
    IF NEW.lawyer_user_id IS NULL THEN NEW.lawyer_user_id := v_lawyer; END IF;
    IF NEW.client_user_id IS NULL THEN NEW.client_user_id := v_client; END IF;
  END IF;

  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_hub_hearings_parties ON public.hub_hearings;
CREATE TRIGGER trg_hub_hearings_parties BEFORE INSERT ON public.hub_hearings
  FOR EACH ROW EXECUTE FUNCTION public.hub_set_parties_on_insert();

DROP TRIGGER IF EXISTS trg_hub_tasks_parties ON public.hub_tasks;
CREATE TRIGGER trg_hub_tasks_parties BEFORE INSERT ON public.hub_tasks
  FOR EACH ROW EXECUTE FUNCTION public.hub_set_parties_on_insert();

DROP TRIGGER IF EXISTS trg_hub_notes_parties ON public.hub_notes;
CREATE TRIGGER trg_hub_notes_parties BEFORE INSERT ON public.hub_notes
  FOR EACH ROW EXECUTE FUNCTION public.hub_set_parties_on_insert();

DROP TRIGGER IF EXISTS trg_hub_timeline_parties ON public.hub_timeline;
CREATE TRIGGER trg_hub_timeline_parties BEFORE INSERT ON public.hub_timeline
  FOR EACH ROW EXECUTE FUNCTION public.hub_set_parties_on_insert();

-- =========================================================================
-- 8. RLS — replace single-owner policies with two-party policies
-- =========================================================================

-- Drop old policies (if they exist)
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('hub_hearings','hub_tasks','hub_notes','hub_timeline')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

-- Generic helper expression (inline, since params differ per op)
-- SELECT
CREATE POLICY "Hub hearings: parties + admin can read"
  ON public.hub_hearings FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (visibility = 'shared'  AND auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by))
    OR (visibility = 'private_lawyer' AND auth.uid() = lawyer_user_id)
    OR (visibility = 'private_client' AND auth.uid() = client_user_id)
    OR (appointment_id IS NULL AND auth.uid() = user_id)
  );
CREATE POLICY "Hub hearings: parties can insert"
  ON public.hub_hearings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Hub hearings: parties can update"
  ON public.hub_hearings FOR UPDATE TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by)
  );
CREATE POLICY "Hub hearings: creator/admin can delete"
  ON public.hub_hearings FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (created_by, user_id));

-- TASKS
CREATE POLICY "Hub tasks: parties + admin can read"
  ON public.hub_tasks FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (visibility = 'shared' AND auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by))
    OR (visibility = 'private_lawyer' AND auth.uid() = lawyer_user_id)
    OR (visibility = 'private_client' AND auth.uid() = client_user_id)
    OR (appointment_id IS NULL AND auth.uid() = user_id)
  );
CREATE POLICY "Hub tasks: parties can insert"
  ON public.hub_tasks FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Hub tasks: parties can update"
  ON public.hub_tasks FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by));
CREATE POLICY "Hub tasks: creator/admin can delete"
  ON public.hub_tasks FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (created_by, user_id));

-- NOTES
CREATE POLICY "Hub notes: parties + admin can read"
  ON public.hub_notes FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (visibility = 'shared' AND auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by))
    OR (visibility = 'private_lawyer' AND auth.uid() = lawyer_user_id)
    OR (visibility = 'private_client' AND auth.uid() = client_user_id)
    OR (appointment_id IS NULL AND auth.uid() = user_id)
  );
CREATE POLICY "Hub notes: parties can insert"
  ON public.hub_notes FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Hub notes: parties can update"
  ON public.hub_notes FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by));
CREATE POLICY "Hub notes: creator/admin can delete"
  ON public.hub_notes FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (created_by, user_id));

-- TIMELINE
CREATE POLICY "Hub timeline: parties + admin can read"
  ON public.hub_timeline FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (visibility = 'shared' AND auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by))
    OR (visibility = 'private_lawyer' AND auth.uid() = lawyer_user_id)
    OR (visibility = 'private_client' AND auth.uid() = client_user_id)
    OR (appointment_id IS NULL AND auth.uid() = user_id)
  );
CREATE POLICY "Hub timeline: parties can insert"
  ON public.hub_timeline FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Hub timeline: parties can update"
  ON public.hub_timeline FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (lawyer_user_id, client_user_id, user_id, created_by));
CREATE POLICY "Hub timeline: creator/admin can delete"
  ON public.hub_timeline FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()) OR auth.uid() IN (created_by, user_id));

-- =========================================================================
-- 9. Notify counterparty trigger
-- =========================================================================
CREATE OR REPLACE FUNCTION public.hub_notify_counterparty()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_target uuid;
  v_title text;
  v_msg text;
BEGIN
  -- Counterparty is whichever party isn't the actor
  IF NEW.created_by IS NULL OR NEW.appointment_id IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.created_by = NEW.lawyer_user_id THEN
    v_target := NEW.client_user_id;
  ELSIF NEW.created_by = NEW.client_user_id THEN
    v_target := NEW.lawyer_user_id;
  ELSE
    RETURN NEW;
  END IF;

  IF v_target IS NULL THEN RETURN NEW; END IF;

  IF TG_TABLE_NAME = 'hub_tasks' THEN
    v_title := '📌 Yeni Görev';
    v_msg := COALESCE(NEW.title,'(başlıksız)');
  ELSIF TG_TABLE_NAME = 'hub_hearings' THEN
    v_title := '📅 Yeni Duruşma/Süre';
    v_msg := COALESCE(NEW.title,'(başlıksız)') || ' - ' || COALESCE(NEW.date::text,'');
  ELSIF TG_TABLE_NAME = 'hub_notes' AND NEW.visibility = 'shared' THEN
    v_title := '📝 Yeni Paylaşılan Not';
    v_msg := COALESCE(NEW.title, LEFT(COALESCE(NEW.body,''),60));
  ELSE
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  VALUES (v_target, v_title, v_msg, 'hub_update', NEW.id, TG_TABLE_NAME);

  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_hub_notify_hearings ON public.hub_hearings;
CREATE TRIGGER trg_hub_notify_hearings AFTER INSERT ON public.hub_hearings
  FOR EACH ROW EXECUTE FUNCTION public.hub_notify_counterparty();

DROP TRIGGER IF EXISTS trg_hub_notify_tasks ON public.hub_tasks;
CREATE TRIGGER trg_hub_notify_tasks AFTER INSERT ON public.hub_tasks
  FOR EACH ROW EXECUTE FUNCTION public.hub_notify_counterparty();

DROP TRIGGER IF EXISTS trg_hub_notify_notes ON public.hub_notes;
CREATE TRIGGER trg_hub_notify_notes AFTER INSERT ON public.hub_notes
  FOR EACH ROW EXECUTE FUNCTION public.hub_notify_counterparty();

-- =========================================================================
-- 10. Task completion -> timeline auto event
-- =========================================================================
CREATE OR REPLACE FUNCTION public.hub_task_completion_to_timeline()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.done = true AND (OLD.done IS DISTINCT FROM true) AND NEW.appointment_id IS NOT NULL THEN
    NEW.completed_by := COALESCE(NEW.completed_by, auth.uid());
    NEW.completed_at := COALESCE(NEW.completed_at, now());

    INSERT INTO public.hub_timeline
      (stage, title, note, date, appointment_id, lawyer_user_id, client_user_id,
       created_by, user_id, visibility, actor_role, auto_generated)
    VALUES (
      'custom',
      '✅ Görev Tamamlandı',
      NEW.title,
      now()::date,
      NEW.appointment_id,
      NEW.lawyer_user_id,
      NEW.client_user_id,
      auth.uid(),
      auth.uid(),
      'shared',
      'system',
      true
    );
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_hub_task_completion ON public.hub_tasks;
CREATE TRIGGER trg_hub_task_completion BEFORE UPDATE ON public.hub_tasks
  FOR EACH ROW EXECUTE FUNCTION public.hub_task_completion_to_timeline();

-- =========================================================================
-- 11. Realtime
-- =========================================================================
ALTER TABLE public.hub_hearings REPLICA IDENTITY FULL;
ALTER TABLE public.hub_tasks REPLICA IDENTITY FULL;
ALTER TABLE public.hub_notes REPLICA IDENTITY FULL;
ALTER TABLE public.hub_timeline REPLICA IDENTITY FULL;

DO $$ BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.hub_hearings; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.hub_tasks; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.hub_notes; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.hub_timeline; EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;

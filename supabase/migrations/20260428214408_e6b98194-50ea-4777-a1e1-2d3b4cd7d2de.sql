-- =============================================
-- 1) RESCHEDULE REQUESTS
-- =============================================
CREATE TABLE IF NOT EXISTS public.appointment_reschedule_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  requested_by_lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  proposed_date DATE NOT NULL,
  proposed_start_time TIME NOT NULL,
  proposed_end_time TIME NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected','cancelled','expired')),
  client_response_note TEXT,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '48 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reschedule_appointment ON public.appointment_reschedule_requests(appointment_id);
CREATE INDEX IF NOT EXISTS idx_reschedule_status ON public.appointment_reschedule_requests(status);

ALTER TABLE public.appointment_reschedule_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer can view own reschedule requests"
  ON public.appointment_reschedule_requests FOR SELECT
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer can insert reschedule requests"
  ON public.appointment_reschedule_requests FOR INSERT
  WITH CHECK (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer can update own reschedule requests"
  ON public.appointment_reschedule_requests FOR UPDATE
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Client can view reschedule requests for own appointment"
  ON public.appointment_reschedule_requests FOR SELECT
  USING (public.is_client_for_appointment(appointment_id));

CREATE POLICY "Client can respond to own reschedule requests"
  ON public.appointment_reschedule_requests FOR UPDATE
  USING (public.is_client_for_appointment(appointment_id));

CREATE TRIGGER trg_reschedule_updated_at
  BEFORE UPDATE ON public.appointment_reschedule_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- =============================================
-- 2) INTERNAL NOTES (lawyer-only)
-- =============================================
CREATE TABLE IF NOT EXISTS public.appointment_internal_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_internal_notes_appointment ON public.appointment_internal_notes(appointment_id);

ALTER TABLE public.appointment_internal_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer reads own internal notes"
  ON public.appointment_internal_notes FOR SELECT
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer writes own internal notes"
  ON public.appointment_internal_notes FOR INSERT
  WITH CHECK (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer updates own internal notes"
  ON public.appointment_internal_notes FOR UPDATE
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer deletes own internal notes"
  ON public.appointment_internal_notes FOR DELETE
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE TRIGGER trg_internal_notes_updated_at
  BEFORE UPDATE ON public.appointment_internal_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- =============================================
-- 3) TAGS
-- =============================================
CREATE TABLE IF NOT EXISTS public.appointment_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'bordo' CHECK (color IN ('bordo','amber','green','blue','gray','red')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (appointment_id, label)
);

CREATE INDEX IF NOT EXISTS idx_tags_appointment ON public.appointment_tags(appointment_id);

ALTER TABLE public.appointment_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer reads own tags"
  ON public.appointment_tags FOR SELECT
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer writes own tags"
  ON public.appointment_tags FOR INSERT
  WITH CHECK (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer deletes own tags"
  ON public.appointment_tags FOR DELETE
  USING (public.is_lawyer_for_appointment(appointment_id));


-- =============================================
-- 4) ACTION LOG
-- =============================================
CREATE TABLE IF NOT EXISTS public.appointment_action_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  actor_user_id UUID,
  action_type TEXT NOT NULL,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_action_log_appointment ON public.appointment_action_log(appointment_id);

ALTER TABLE public.appointment_action_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer reads action log for own appointment"
  ON public.appointment_action_log FOR SELECT
  USING (public.is_lawyer_for_appointment(appointment_id));

CREATE POLICY "Lawyer writes action log for own appointment"
  ON public.appointment_action_log FOR INSERT
  WITH CHECK (public.is_lawyer_for_appointment(appointment_id) AND actor_user_id = auth.uid());


-- =============================================
-- 5) RPC: request_appointment_reschedule
-- =============================================
CREATE OR REPLACE FUNCTION public.request_appointment_reschedule(
  p_appointment_id UUID,
  p_proposed_date DATE,
  p_proposed_start TIME,
  p_proposed_end TIME,
  p_reason TEXT DEFAULT NULL
)
RETURNS TABLE(success BOOLEAN, message TEXT, request_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_lawyer_id UUID;
  v_client_user UUID;
  v_request_id UUID;
BEGIN
  IF NOT public.is_lawyer_for_appointment(p_appointment_id) THEN
    RETURN QUERY SELECT false, 'Bu randevu üzerinde yetkiniz yok.'::text, NULL::uuid;
    RETURN;
  END IF;

  SELECT l.id INTO v_lawyer_id
  FROM public.lawyers l WHERE l.user_id = auth.uid();

  INSERT INTO public.appointment_reschedule_requests
    (appointment_id, requested_by_lawyer_id, proposed_date, proposed_start_time, proposed_end_time, reason)
  VALUES (p_appointment_id, v_lawyer_id, p_proposed_date, p_proposed_start, p_proposed_end, p_reason)
  RETURNING id INTO v_request_id;

  -- Notify client
  SELECT c.user_id INTO v_client_user
  FROM public.appointments a
  JOIN public.clients c ON c.id = a.client_id
  WHERE a.id = p_appointment_id;

  IF v_client_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (
      v_client_user,
      '🗓️ Yeni Tarih Önerisi',
      'Avukatınız randevu için yeni bir tarih önerdi: ' ||
        to_char(p_proposed_date, 'DD.MM.YYYY') || ' ' || to_char(p_proposed_start, 'HH24:MI'),
      'reschedule_proposed',
      v_request_id,
      'reschedule_request'
    );
  END IF;

  INSERT INTO public.appointment_action_log (appointment_id, actor_user_id, action_type, payload)
  VALUES (p_appointment_id, auth.uid(), 'reschedule_requested',
          jsonb_build_object('date', p_proposed_date, 'start', p_proposed_start, 'end', p_proposed_end));

  RETURN QUERY SELECT true, 'Yeni tarih önerisi müvekkile gönderildi.'::text, v_request_id;
END;
$$;


-- =============================================
-- 6) RPC: respond_to_reschedule
-- =============================================
CREATE OR REPLACE FUNCTION public.respond_to_reschedule(
  p_request_id UUID,
  p_accept BOOLEAN,
  p_note TEXT DEFAULT NULL
)
RETURNS TABLE(success BOOLEAN, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_req RECORD;
  v_lawyer_user UUID;
BEGIN
  SELECT r.*, a.client_id, a.lawyer_id
  INTO v_req
  FROM public.appointment_reschedule_requests r
  JOIN public.appointments a ON a.id = r.appointment_id
  WHERE r.id = p_request_id
  FOR UPDATE;

  IF v_req IS NULL THEN
    RETURN QUERY SELECT false, 'Talep bulunamadı.'::text; RETURN;
  END IF;

  IF NOT public.is_client_for_appointment(v_req.appointment_id) THEN
    RETURN QUERY SELECT false, 'Sadece ilgili müvekkil yanıtlayabilir.'::text; RETURN;
  END IF;

  IF v_req.status <> 'pending' THEN
    RETURN QUERY SELECT false, 'Bu talep zaten yanıtlanmış.'::text; RETURN;
  END IF;

  IF p_accept THEN
    UPDATE public.appointment_reschedule_requests
    SET status='accepted', client_response_note=p_note, responded_at=now(), updated_at=now()
    WHERE id = p_request_id;

    UPDATE public.appointments
    SET appointment_date = v_req.proposed_date,
        start_time = v_req.proposed_start_time,
        end_time   = v_req.proposed_end_time,
        updated_at = now()
    WHERE id = v_req.appointment_id;
  ELSE
    UPDATE public.appointment_reschedule_requests
    SET status='rejected', client_response_note=p_note, responded_at=now(), updated_at=now()
    WHERE id = p_request_id;
  END IF;

  -- Notify lawyer
  SELECT l.user_id INTO v_lawyer_user
  FROM public.lawyers l WHERE l.id = v_req.lawyer_id;

  IF v_lawyer_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (
      v_lawyer_user,
      CASE WHEN p_accept THEN '✅ Yeni Tarih Kabul Edildi' ELSE '❌ Yeni Tarih Reddedildi' END,
      CASE WHEN p_accept THEN 'Müvekkil önerdiğiniz tarihi kabul etti.'
           ELSE 'Müvekkil önerdiğiniz tarihi reddetti.' END,
      'reschedule_response', p_request_id, 'reschedule_request'
    );
  END IF;

  INSERT INTO public.appointment_action_log (appointment_id, actor_user_id, action_type, payload)
  VALUES (v_req.appointment_id, auth.uid(),
          CASE WHEN p_accept THEN 'reschedule_accepted' ELSE 'reschedule_rejected' END,
          jsonb_build_object('request_id', p_request_id));

  RETURN QUERY SELECT true,
    CASE WHEN p_accept THEN 'Yeni tarih kabul edildi ve randevu güncellendi.'
         ELSE 'Yeni tarih reddedildi.' END;
END;
$$;


-- =============================================
-- 7) RPC: request_documents_from_client
-- =============================================
CREATE OR REPLACE FUNCTION public.request_documents_from_client(
  p_appointment_id UUID,
  p_message TEXT
)
RETURNS TABLE(success BOOLEAN, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_client_user UUID;
BEGIN
  IF NOT public.is_lawyer_for_appointment(p_appointment_id) THEN
    RETURN QUERY SELECT false, 'Bu randevu üzerinde yetkiniz yok.'::text; RETURN;
  END IF;

  SELECT c.user_id INTO v_client_user
  FROM public.appointments a
  JOIN public.clients c ON c.id = a.client_id
  WHERE a.id = p_appointment_id;

  IF v_client_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (
      v_client_user,
      '📎 Belge / Bilgi Talebi',
      COALESCE(p_message, 'Avukatınız sizden ek belge / bilgi talep etti.'),
      'document_request', p_appointment_id, 'appointment'
    );
  END IF;

  INSERT INTO public.appointment_action_log (appointment_id, actor_user_id, action_type, payload)
  VALUES (p_appointment_id, auth.uid(), 'documents_requested',
          jsonb_build_object('message', p_message));

  RETURN QUERY SELECT true, 'Belge talebi müvekkile iletildi.'::text;
END;
$$;
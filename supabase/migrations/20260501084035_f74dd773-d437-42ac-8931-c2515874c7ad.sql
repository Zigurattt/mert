
-- 1) case_listings: visibility + selected_lawyer_id
ALTER TABLE public.case_listings
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS selected_lawyer_id uuid REFERENCES public.lawyers(id);

-- Mevcut "active" ilanları havuzdan çek (Faz 6 uyum)
UPDATE public.case_listings
SET visibility = 'private',
    status = CASE WHEN status = 'active' THEN 'draft' ELSE status END,
    updated_at = now()
WHERE visibility <> 'private' OR status = 'active';

-- 2) case_listings RLS sıkılaştır: avukat sadece kendisinin selected_lawyer_id olduğu kayıtları görür
DROP POLICY IF EXISTS "Lawyers can view active case listings" ON public.case_listings;
DROP POLICY IF EXISTS "Lawyers view active case listings" ON public.case_listings;
DROP POLICY IF EXISTS "Anyone can view active listings" ON public.case_listings;
DROP POLICY IF EXISTS "Public can view active case listings" ON public.case_listings;

CREATE POLICY "Lawyers view only selected case listings"
ON public.case_listings
FOR SELECT
USING (
  selected_lawyer_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = public.case_listings.selected_lawyer_id
      AND l.user_id = auth.uid()
  )
);

-- 3) case_applications: yeni INSERT engelle (deprecated)
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename='case_applications' AND cmd='INSERT' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.case_applications', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "case_applications_insert_locked"
ON public.case_applications
FOR INSERT
WITH CHECK (false);

-- 4) consultation_requests yeni tablo
CREATE TABLE IF NOT EXISTS public.consultation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_listing_id uuid NOT NULL REFERENCES public.case_listings(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','expired','withdrawn')),
  client_message text,
  lawyer_response text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '72 hours')
);

-- Aynı vaka + aynı avukat için tek talep
CREATE UNIQUE INDEX IF NOT EXISTS consultation_requests_unique_pair
  ON public.consultation_requests(case_listing_id, lawyer_id);

-- Aynı vaka için aynı anda tek pending
CREATE UNIQUE INDEX IF NOT EXISTS consultation_requests_one_pending_per_case
  ON public.consultation_requests(case_listing_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS consultation_requests_lawyer_status_idx
  ON public.consultation_requests(lawyer_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS consultation_requests_client_status_idx
  ON public.consultation_requests(client_id, status, created_at DESC);

ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;

-- RLS: müvekkil kendi taleplerini
CREATE POLICY "Clients view own consultation requests"
ON public.consultation_requests
FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
);

-- RLS: avukat kendisine gelen talepleri
CREATE POLICY "Lawyers view incoming consultation requests"
ON public.consultation_requests
FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid())
);

-- RLS: müvekkil kendi talebini oluşturur
CREATE POLICY "Clients create own consultation requests"
ON public.consultation_requests
FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.case_listings cl
    JOIN public.clients c ON c.id = cl.client_id
    WHERE cl.id = case_listing_id AND c.user_id = auth.uid()
  )
);

-- RLS: avukat kendi talebini günceller (kabul/ret)
CREATE POLICY "Lawyers update own incoming requests"
ON public.consultation_requests
FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid())
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid())
);

-- RLS: müvekkil kendi pending talebini geri çekebilir
CREATE POLICY "Clients withdraw own pending requests"
ON public.consultation_requests
FOR UPDATE
USING (
  status = 'pending'
  AND EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
);

-- updated_at trigger
DROP TRIGGER IF EXISTS trg_consultation_requests_updated_at ON public.consultation_requests;
CREATE TRIGGER trg_consultation_requests_updated_at
BEFORE UPDATE ON public.consultation_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5) Avukat kabul edince case_listings.selected_lawyer_id set, status -> matched
CREATE OR REPLACE FUNCTION public.on_consultation_request_responded()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_client_user uuid;
BEGIN
  IF NEW.status = OLD.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status IN ('accepted','declined') THEN
    NEW.responded_at := now();
  END IF;

  IF NEW.status = 'accepted' THEN
    UPDATE public.case_listings
    SET selected_lawyer_id = NEW.lawyer_id,
        lawyer_id = NEW.lawyer_id,
        status = 'matched',
        updated_at = now()
    WHERE id = NEW.case_listing_id;

    SELECT c.user_id INTO v_client_user FROM public.clients c WHERE c.id = NEW.client_id;
    IF v_client_user IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
      VALUES (v_client_user,
              '✅ Avukat Talebinizi Kabul Etti',
              'Strateji görüşmesi talebiniz kabul edildi. Randevu adımına geçebilirsiniz.',
              'consultation_request_accepted', NEW.id, 'consultation_request');
    END IF;

  ELSIF NEW.status = 'declined' THEN
    SELECT c.user_id INTO v_client_user FROM public.clients c WHERE c.id = NEW.client_id;
    IF v_client_user IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
      VALUES (v_client_user,
              'ℹ️ Avukat Talebinizi Reddetti',
              'Rehberden başka bir avukat seçerek yeni bir Strateji Görüşmesi Talebi gönderebilirsiniz.',
              'consultation_request_declined', NEW.id, 'consultation_request');
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_consultation_request_responded ON public.consultation_requests;
CREATE TRIGGER trg_consultation_request_responded
BEFORE UPDATE OF status ON public.consultation_requests
FOR EACH ROW EXECUTE FUNCTION public.on_consultation_request_responded();

-- 6) INSERT trigger: yeni talep gelince avukata bildirim
CREATE OR REPLACE FUNCTION public.notify_lawyer_on_consultation_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_user uuid;
  v_client_name text;
BEGIN
  SELECT l.user_id INTO v_lawyer_user FROM public.lawyers l WHERE l.id = NEW.lawyer_id;
  SELECT c.name INTO v_client_name FROM public.clients c WHERE c.id = NEW.client_id;

  IF v_lawyer_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (v_lawyer_user,
            '📩 Yeni Strateji Görüşmesi Talebi',
            COALESCE(v_client_name, 'Bir müvekkil') || ' size strateji görüşmesi talebi gönderdi. 72 saat içinde yanıtlayın.',
            'consultation_request_received', NEW.id, 'consultation_request');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_consultation_request_inserted ON public.consultation_requests;
CREATE TRIGGER trg_consultation_request_inserted
AFTER INSERT ON public.consultation_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_lawyer_on_consultation_request();

-- 7) Süresi dolan talepleri işaretleyen helper (cron'dan çağrılabilir)
CREATE OR REPLACE FUNCTION public.expire_consultation_requests()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_count integer;
BEGIN
  WITH expired AS (
    UPDATE public.consultation_requests
    SET status = 'expired', updated_at = now()
    WHERE status = 'pending' AND expires_at < now()
    RETURNING id, client_id
  )
  SELECT COUNT(*) INTO v_count FROM expired;

  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  SELECT c.user_id,
         '⏱️ Talebinizin Süresi Doldu',
         'Avukat 72 saat içinde yanıt vermedi. Rehberden başka bir avukata yeni talep gönderebilirsiniz.',
         'consultation_request_expired', cr.id, 'consultation_request'
  FROM public.consultation_requests cr
  JOIN public.clients c ON c.id = cr.client_id
  WHERE cr.status = 'expired' AND cr.updated_at > now() - interval '5 minutes';

  RETURN v_count;
END;
$$;

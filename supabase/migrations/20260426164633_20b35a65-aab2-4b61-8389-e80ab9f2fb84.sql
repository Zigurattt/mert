
-- 1. Yeni statüleri CHECK kısıtına ekle
ALTER TABLE public.consultation_deposits
  DROP CONSTRAINT IF EXISTS consultation_deposits_status_check;

ALTER TABLE public.consultation_deposits
  ADD CONSTRAINT consultation_deposits_status_check
  CHECK (status IN (
    'proposed', 'paid', 'consulted', 'decision_pending',
    'credited_to_case', 'released_to_lawyer', 'refunded',
    'expired', 'closed_no_case'
  ));

-- 2. Karar bilgisi kolonları
ALTER TABLE public.consultation_deposits
  ADD COLUMN IF NOT EXISTS decision_outcome TEXT
    CHECK (decision_outcome IN ('case_opened', 'additional_session', 'no_case')),
  ADD COLUMN IF NOT EXISTS decision_made_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS linked_appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS decision_metadata JSONB DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_consultation_deposits_decision
  ON public.consultation_deposits(status)
  WHERE status = 'decision_pending';

-- 3. Görüşme tamamlandığında avukata bildirim göndermek için trigger güncellemesi
CREATE OR REPLACE FUNCTION public.notify_lawyer_post_consultation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_user_id UUID;
  v_client_name TEXT;
  v_case_title TEXT;
BEGIN
  -- Sadece consulted'a yeni geçen kayıtlar için
  IF NEW.status = 'consulted' AND (OLD.status IS DISTINCT FROM 'consulted') THEN
    -- Otomatik decision_pending'e taşı
    NEW.status := 'decision_pending';

    -- Avukat user_id ve müvekkil bilgisi
    SELECT l.user_id INTO v_lawyer_user_id
    FROM public.lawyers l WHERE l.id = NEW.lawyer_id;

    SELECT c.name INTO v_client_name
    FROM public.clients c WHERE c.id = NEW.client_id;

    SELECT cl.title INTO v_case_title
    FROM public.case_listings cl WHERE cl.id = NEW.case_listing_id;

    IF v_lawyer_user_id IS NOT NULL THEN
      INSERT INTO public.notifications (
        user_id, title, message, type, related_id, related_type
      ) VALUES (
        v_lawyer_user_id,
        '🎯 Görüşme Tamamlandı — Şimdi karar verin',
        'Müvekkil ' || COALESCE(v_client_name, '') ||
        ' ile ön değerlendirme görüşmesi tamamlandı' ||
        CASE WHEN v_case_title IS NOT NULL THEN ' (' || v_case_title || ')' ELSE '' END ||
        '. Lütfen sonucu sisteme yansıtın: dava açılacak, ek görüşme gerekli ya da dava açılmayacak.',
        'action_required',
        NEW.id,
        'consultation_deposit'
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_lawyer_post_consultation ON public.consultation_deposits;
CREATE TRIGGER trg_notify_lawyer_post_consultation
  BEFORE UPDATE ON public.consultation_deposits
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_lawyer_post_consultation();

-- 4. Avukatın kararını atomik kaydeden RPC
CREATE OR REPLACE FUNCTION public.record_consultation_decision(
  p_deposit_id UUID,
  p_outcome TEXT,
  p_linked_appointment_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE(success BOOLEAN, message TEXT, new_status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_id UUID;
  v_deposit RECORD;
  v_new_status TEXT;
  v_client_user_id UUID;
BEGIN
  -- Yetki: kararı sadece avukat verebilir
  SELECT id INTO v_lawyer_id FROM public.lawyers WHERE user_id = auth.uid();
  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Sadece avukatlar karar kaydedebilir.'::TEXT, NULL::TEXT;
    RETURN;
  END IF;

  SELECT * INTO v_deposit
  FROM public.consultation_deposits
  WHERE id = p_deposit_id
    AND lawyer_id = v_lawyer_id
  FOR UPDATE;

  IF v_deposit IS NULL THEN
    RETURN QUERY SELECT false, 'Görüşme kaydı bulunamadı veya size ait değil.'::TEXT, NULL::TEXT;
    RETURN;
  END IF;

  IF v_deposit.status NOT IN ('consulted', 'decision_pending') THEN
    RETURN QUERY SELECT false,
      ('Bu görüşme için karar verilemez. Mevcut durum: ' || v_deposit.status)::TEXT,
      v_deposit.status::TEXT;
    RETURN;
  END IF;

  IF p_outcome NOT IN ('case_opened', 'additional_session', 'no_case') THEN
    RETURN QUERY SELECT false, 'Geçersiz karar türü.'::TEXT, NULL::TEXT;
    RETURN;
  END IF;

  -- Sonuca göre yeni statüyü belirle
  IF p_outcome = 'case_opened' THEN
    -- Plan oluşturuldu, müvekkil onayını bekleyecek; mahsup ileride credit_consultation_to_case ile yapılır
    v_new_status := 'decision_pending';
  ELSIF p_outcome = 'additional_session' THEN
    v_new_status := 'decision_pending';
  ELSE -- no_case
    v_new_status := 'closed_no_case';
  END IF;

  UPDATE public.consultation_deposits
  SET decision_outcome = p_outcome,
      decision_made_at = now(),
      linked_appointment_id = COALESCE(p_linked_appointment_id, linked_appointment_id),
      decision_metadata = COALESCE(decision_metadata, '{}'::jsonb) || COALESCE(p_metadata, '{}'::jsonb),
      status = v_new_status,
      updated_at = now()
  WHERE id = p_deposit_id;

  -- Müvekkile bildirim
  SELECT c.user_id INTO v_client_user_id
  FROM public.clients c WHERE c.id = v_deposit.client_id;

  IF v_client_user_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (
      v_client_user_id,
      CASE p_outcome
        WHEN 'case_opened' THEN '⚖️ Dava Açılış Kararı Alındı'
        WHEN 'additional_session' THEN '🔁 Ek Bir Ön Görüşme Önerildi'
        ELSE '📁 Dava Açılmama Kararı'
      END,
      CASE p_outcome
        WHEN 'case_opened' THEN 'Avukatınız dava açılış sürecini başlattı. Ödeme planı ve hizmet sözleşmesi için panelinizi ziyaret edin.'
        WHEN 'additional_session' THEN 'Avukatınız bir ön görüşme daha yapılmasını önerdi. Ön görüşme talebinizi panelinizden inceleyebilirsiniz.'
        ELSE 'Görüşme sonucunda dava açılmama kararı alındı. Ön görüşme bedeli avukatın emeği için değerlendirildi.'
      END,
      'consultation_decision',
      p_deposit_id,
      'consultation_deposit'
    );
  END IF;

  RETURN QUERY SELECT true, 'Karar kaydedildi.'::TEXT, v_new_status::TEXT;
END;
$$;

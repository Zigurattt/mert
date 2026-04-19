-- 1. Lawyers tablosuna nöbetçi alanları ekle
ALTER TABLE public.lawyers
  ADD COLUMN IF NOT EXISTS is_emergency_ready BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS emergency_ready_since TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS emergency_suspended_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS emergency_no_show_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS emergency_acceptance_deadline_minutes INTEGER NOT NULL DEFAULT 5;

CREATE INDEX IF NOT EXISTS idx_lawyers_emergency_ready 
  ON public.lawyers(is_emergency_ready) 
  WHERE is_emergency_ready = true;

-- 2. Urgent consultations: kabul + 30 dk görüşme deadline
ALTER TABLE public.urgent_consultations
  ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meeting_must_start_by TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meeting_started_at TIMESTAMPTZ;

-- 3. Nöbet modunu aç/kapat (men kontrolü ile)
CREATE OR REPLACE FUNCTION public.toggle_emergency_ready(p_enabled BOOLEAN)
RETURNS TABLE(success BOOLEAN, message TEXT, is_ready BOOLEAN, suspended_until TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_id UUID;
  v_suspended TIMESTAMPTZ;
BEGIN
  SELECT id, emergency_suspended_until INTO v_lawyer_id, v_suspended
  FROM public.lawyers WHERE user_id = auth.uid();

  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Avukat profili bulunamadı.'::TEXT, false, NULL::TIMESTAMPTZ;
    RETURN;
  END IF;

  IF p_enabled = true AND v_suspended IS NOT NULL AND v_suspended > now() THEN
    RETURN QUERY SELECT false, 
      'Acil moddan geçici olarak men edildiniz. Tekrar açma zamanı: ' || to_char(v_suspended, 'DD.MM.YYYY HH24:MI'),
      false, v_suspended;
    RETURN;
  END IF;

  UPDATE public.lawyers
  SET is_emergency_ready = p_enabled,
      emergency_ready_since = CASE WHEN p_enabled THEN now() ELSE NULL END,
      updated_at = now()
  WHERE id = v_lawyer_id;

  RETURN QUERY SELECT true,
    CASE WHEN p_enabled THEN 'Acil danışmanlık moduna geçtiniz.' ELSE 'Acil mod kapatıldı.' END,
    p_enabled, v_suspended;
END;
$$;

-- 4. accept_urgent_consultation güncellendi: sadece nöbetçiler + 30 dk deadline
CREATE OR REPLACE FUNCTION public.accept_urgent_consultation(p_urgent_id uuid)
RETURNS TABLE(success boolean, message text, urgent_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE 
  v_lawyer_id UUID; 
  v_is_ready BOOLEAN;
  v_suspended TIMESTAMPTZ;
  v_updated INTEGER;
BEGIN
  SELECT id, is_emergency_ready, emergency_suspended_until 
  INTO v_lawyer_id, v_is_ready, v_suspended
  FROM public.lawyers WHERE user_id = auth.uid();
  
  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Sadece avukatlar kabul edebilir.'::TEXT, p_urgent_id; RETURN;
  END IF;

  IF v_suspended IS NOT NULL AND v_suspended > now() THEN
    RETURN QUERY SELECT false, 'Acil moddan men edildiniz.'::TEXT, p_urgent_id; RETURN;
  END IF;

  IF v_is_ready = false THEN
    RETURN QUERY SELECT false, 'Önce "Acil Danışmanlık Modu"nu açmalısınız.'::TEXT, p_urgent_id; RETURN;
  END IF;

  -- Atomik kilit: SELECT FOR UPDATE + UPDATE
  UPDATE public.urgent_consultations
  SET status = 'matched', 
      matched_lawyer_id = v_lawyer_id, 
      matched_at = now(),
      accepted_at = now(),
      meeting_must_start_by = now() + interval '30 minutes',
      updated_at = now()
  WHERE id = p_urgent_id 
    AND status = 'broadcasting' 
    AND expires_at > now() 
    AND matched_lawyer_id IS NULL;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated = 0 THEN
    RETURN QUERY SELECT false, 'Bu talep zaten alındı veya süresi doldu.'::TEXT, p_urgent_id; RETURN;
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  SELECT c.user_id, '✅ Avukat Bulundu!',
         'Acil danışmanlık talebiniz kabul edildi. Görüşme 30 dakika içinde başlayacak.',
         'urgent_matched', uc.id, 'urgent_consultation'
  FROM public.urgent_consultations uc
  JOIN public.clients c ON c.id = uc.client_id WHERE uc.id = p_urgent_id;

  RETURN QUERY SELECT true, 'Talep kabul edildi. 30 dakika içinde görüşmeyi başlatın.'::TEXT, p_urgent_id;
END;
$$;

-- 5. Kabul edip katılmayan avukatları cezalandır (cron için)
CREATE OR REPLACE FUNCTION public.expire_urgent_no_show()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE 
  v_count INTEGER := 0;
  r RECORD;
BEGIN
  FOR r IN
    SELECT uc.id, uc.matched_lawyer_id, uc.client_id
    FROM public.urgent_consultations uc
    WHERE uc.status = 'matched'
      AND uc.meeting_started_at IS NULL
      AND uc.meeting_must_start_by < now()
  LOOP
    UPDATE public.urgent_consultations
    SET status = 'no_show', updated_at = now()
    WHERE id = r.id;

    -- Avukatın no-show sayacını artır, 3'te men et
    UPDATE public.lawyers
    SET emergency_no_show_count = emergency_no_show_count + 1,
        is_emergency_ready = false,
        emergency_ready_since = NULL,
        emergency_suspended_until = CASE 
          WHEN emergency_no_show_count + 1 >= 3 THEN now() + interval '7 days'
          ELSE now() + interval '24 hours'
        END,
        updated_at = now()
    WHERE id = r.matched_lawyer_id;

    -- Müvekkile bildir
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    SELECT c.user_id, '⚠️ Avukat Görüşmeye Katılmadı',
           'Acil talebiniz için yedek avukat aranıyor. Ödemeniz korunmaktadır.',
           'urgent_no_show', r.id, 'urgent_consultation'
    FROM public.clients c WHERE c.id = r.client_id;

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;
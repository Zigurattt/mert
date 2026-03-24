
-- =====================================================
-- SECURE FILE UPLOAD HARDENING
-- Sıkılaştırılmış dosya yükleme güvenliği
-- =====================================================

-- 1. file_uploads tablosuna ek güvenlik sütunları ekle
ALTER TABLE public.file_uploads
  ADD COLUMN IF NOT EXISTS original_name TEXT,
  ADD COLUMN IF NOT EXISTS sanitized_name TEXT,
  ADD COLUMN IF NOT EXISTS magic_bytes_valid BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS extension_valid BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS quarantined BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS quarantine_reason TEXT,
  ADD COLUMN IF NOT EXISTS av_scan_provider TEXT,
  ADD COLUMN IF NOT EXISTS av_scan_result JSONB,
  ADD COLUMN IF NOT EXISTS download_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS bucket_name TEXT,
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;

-- 2. file_scan_logs tablosuna ek sütunlar
ALTER TABLE public.file_scan_logs
  ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'internal',
  ADD COLUMN IF NOT EXISTS file_size BIGINT,
  ADD COLUMN IF NOT EXISTS mime_type TEXT,
  ADD COLUMN IF NOT EXISTS magic_bytes_match BOOLEAN,
  ADD COLUMN IF NOT EXISTS extension_blocked BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS scan_duration_ms INTEGER,
  ADD COLUMN IF NOT EXISTS raw_response JSONB;

-- 3. Karantinaya alınan dosyalar için özel tablo
CREATE TABLE IF NOT EXISTS public.quarantined_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  file_upload_id UUID REFERENCES public.file_uploads(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  bucket_name TEXT NOT NULL,
  quarantine_reason TEXT NOT NULL,
  threat_details JSONB,
  reported_by UUID,                     -- user_id or NULL for system
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quarantined_files_upload ON public.quarantined_files(file_upload_id);
CREATE INDEX IF NOT EXISTS idx_quarantined_files_resolved ON public.quarantined_files(resolved, created_at DESC);

ALTER TABLE public.quarantined_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage quarantined files"
ON public.quarantined_files FOR ALL TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER update_quarantined_files_updated_at
BEFORE UPDATE ON public.quarantined_files
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Dosya erişim log'u (signed URL kullanım takibi)
CREATE TABLE IF NOT EXISTS public.file_access_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  file_upload_id UUID REFERENCES public.file_uploads(id) ON DELETE SET NULL,
  file_path TEXT NOT NULL,
  bucket_name TEXT NOT NULL,
  access_type TEXT NOT NULL DEFAULT 'download',  -- 'download', 'preview', 'signed_url'
  signed_url_expires_at TIMESTAMP WITH TIME ZONE,
  ip_address INET,
  user_agent TEXT,
  success BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_file_access_logs_user ON public.file_access_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_file_access_logs_file ON public.file_access_logs(file_upload_id);
CREATE INDEX IF NOT EXISTS idx_file_access_logs_created ON public.file_access_logs(created_at DESC);

ALTER TABLE public.file_access_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all file access logs"
ON public.file_access_logs FOR SELECT TO authenticated
USING (public.is_admin(auth.uid()));

CREATE POLICY "Users can view their own file access logs"
ON public.file_access_logs FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "System can insert file access logs"
ON public.file_access_logs FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- 5. Finansal işlemler için idempotency key desteği
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS duplicate_of UUID REFERENCES public.payment_transactions(id),
  ADD COLUMN IF NOT EXISTS ip_address INET,
  ADD COLUMN IF NOT EXISTS risk_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS risk_flags JSONB DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_payment_transactions_idempotency ON public.payment_transactions(idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_payment_transactions_client_recent ON public.payment_transactions(client_id, created_at DESC);

-- 6. Çift ödeme koruması fonksiyonu
CREATE OR REPLACE FUNCTION public.check_duplicate_payment(
  p_client_id UUID,
  p_amount NUMERIC,
  p_appointment_id UUID,
  p_transaction_type TEXT,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS TABLE(is_duplicate BOOLEAN, existing_id UUID, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_id UUID;
BEGIN
  -- Idempotency key ile kontrol (en güvenilir yöntem)
  IF p_idempotency_key IS NOT NULL THEN
    SELECT id INTO v_existing_id
    FROM public.payment_transactions
    WHERE idempotency_key = p_idempotency_key
    LIMIT 1;

    IF v_existing_id IS NOT NULL THEN
      RETURN QUERY SELECT true, v_existing_id, 'Bu işlem daha önce gerçekleştirildi (idempotency key eşleşti)'::TEXT;
      RETURN;
    END IF;
  END IF;

  -- Son 60 saniye içinde aynı istemci, tutar, randevu ve işlem tipi
  SELECT id INTO v_existing_id
  FROM public.payment_transactions
  WHERE client_id = p_client_id
    AND amount = p_amount
    AND appointment_id = p_appointment_id
    AND transaction_type = p_transaction_type
    AND status IN ('completed', 'pending')
    AND created_at > now() - interval '60 seconds'
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    RETURN QUERY SELECT true, v_existing_id, 'Yinelenen ödeme tespit edildi (60 saniye içinde aynı işlem)'::TEXT;
    RETURN;
  END IF;

  RETURN QUERY SELECT false, NULL::UUID, 'Yeni işlem'::TEXT;
END;
$$;

-- 7. Finansal işlem riski değerlendirme fonksiyonu
CREATE OR REPLACE FUNCTION public.assess_payment_risk(
  p_client_id UUID,
  p_amount NUMERIC
)
RETURNS TABLE(risk_score INTEGER, risk_flags JSONB)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_score INTEGER := 0;
  v_flags JSONB := '[]'::jsonb;
  v_recent_count INTEGER;
  v_daily_total NUMERIC;
BEGIN
  -- Son 5 dakikada 3'ten fazla işlem → yüksek risk
  SELECT COUNT(*) INTO v_recent_count
  FROM public.payment_transactions
  WHERE client_id = p_client_id
    AND created_at > now() - interval '5 minutes';

  IF v_recent_count >= 3 THEN
    v_score := v_score + 40;
    v_flags := v_flags || '["rapid_successive_transactions"]'::jsonb;
  END IF;

  -- Günlük toplam 50.000 TL üzeri → risk flag
  SELECT COALESCE(SUM(amount), 0) INTO v_daily_total
  FROM public.payment_transactions
  WHERE client_id = p_client_id
    AND created_at > now() - interval '24 hours'
    AND status = 'completed';

  IF (v_daily_total + p_amount) > 50000 THEN
    v_score := v_score + 30;
    v_flags := v_flags || '["high_daily_volume"]'::jsonb;
  END IF;

  -- Tek işlemde 10.000 TL üzeri → dikkat
  IF p_amount > 10000 THEN
    v_score := v_score + 20;
    v_flags := v_flags || '["large_single_transaction"]'::jsonb;
  END IF;

  RETURN QUERY SELECT v_score, v_flags;
END;
$$;

-- 1) AAÜT 2026 sabit oranlar tablosu
CREATE TABLE IF NOT EXISTS public.aaut_consultation_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rate_type text NOT NULL UNIQUE,
  amount numeric NOT NULL,
  effective_year int NOT NULL,
  legal_basis text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.aaut_consultation_rates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read AAUT rates" ON public.aaut_consultation_rates;
CREATE POLICY "Anyone can read AAUT rates"
ON public.aaut_consultation_rates FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Only admins can modify AAUT rates" ON public.aaut_consultation_rates;
CREATE POLICY "Only admins can modify AAUT rates"
ON public.aaut_consultation_rates FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.aaut_consultation_rates (rate_type, amount, effective_year, legal_basis)
VALUES
  ('oral_consultation', 4000, 2026, '2026 AAÜT - Sözlü Danışma 1 saat'),
  ('written_opinion',   6000, 2026, '2026 AAÜT - Yazılı Mütalaa'),
  ('strategy_session',  4000, 2026, '2026 AAÜT - Strateji Danışmanlığı (sözlü ile eş)')
ON CONFLICT (rate_type) DO UPDATE
  SET amount = EXCLUDED.amount,
      effective_year = EXCLUDED.effective_year,
      legal_basis = EXCLUDED.legal_basis,
      updated_at = now();

-- 2) consultation_deposits: session_mode + session_format
ALTER TABLE public.consultation_deposits
  ADD COLUMN IF NOT EXISTS session_mode text NOT NULL DEFAULT 'with_credit_option',
  ADD COLUMN IF NOT EXISTS session_format text NOT NULL DEFAULT 'video';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'consultation_deposits_session_mode_check'
  ) THEN
    ALTER TABLE public.consultation_deposits
      ADD CONSTRAINT consultation_deposits_session_mode_check
      CHECK (session_mode IN ('consultation_only', 'with_credit_option'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'consultation_deposits_session_format_check'
  ) THEN
    ALTER TABLE public.consultation_deposits
      ADD CONSTRAINT consultation_deposits_session_format_check
      CHECK (session_format IN ('video', 'written_opinion', 'phone'));
  END IF;
END$$;

-- 3) case_applications.consultation_fee_proposed default 4000
ALTER TABLE public.case_applications
  ALTER COLUMN consultation_fee_proposed SET DEFAULT 4000;

-- 4) propose_strategy_session RPC (sabit AAÜT fiyatı)
CREATE OR REPLACE FUNCTION public.propose_strategy_session(
  p_application_id uuid,
  p_session_mode text DEFAULT 'with_credit_option'
)
RETURNS TABLE(success boolean, message text, fee numeric, application_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_lawyer_id uuid;
  v_app_lawyer uuid;
  v_fee numeric;
BEGIN
  IF p_session_mode NOT IN ('consultation_only', 'with_credit_option') THEN
    RETURN QUERY SELECT false, 'Geçersiz görüşme modu.'::text, 0::numeric, p_application_id;
    RETURN;
  END IF;

  SELECT id INTO v_lawyer_id FROM public.lawyers WHERE user_id = auth.uid();
  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Sadece avukatlar stratejik görüşme önerebilir.'::text, 0::numeric, p_application_id;
    RETURN;
  END IF;

  SELECT lawyer_id INTO v_app_lawyer FROM public.case_applications WHERE id = p_application_id;
  IF v_app_lawyer IS NULL OR v_app_lawyer <> v_lawyer_id THEN
    RETURN QUERY SELECT false, 'Bu başvuru size ait değil.'::text, 0::numeric, p_application_id;
    RETURN;
  END IF;

  -- AAÜT 2026 sabit ücreti çek
  SELECT amount INTO v_fee
  FROM public.aaut_consultation_rates
  WHERE rate_type = 'strategy_session'
  ORDER BY effective_year DESC LIMIT 1;

  IF v_fee IS NULL THEN
    v_fee := 4000;
  END IF;

  UPDATE public.case_applications
  SET consultation_fee_proposed = v_fee,
      consultation_status = 'proposed',
      updated_at = now()
  WHERE id = p_application_id;

  RETURN QUERY SELECT true, 'Stratejik görüşme önerildi.'::text, v_fee, p_application_id;
END;
$$;

-- 5) Auto-credit trigger: yeni randevu açıldığında son 30 gün içindeki uygun deposit'i otomatik mahsup et
CREATE OR REPLACE FUNCTION public.auto_credit_on_appointment_from_consultation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_deposit_id uuid;
BEGIN
  IF NEW.lawyer_id IS NULL OR NEW.client_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT d.id INTO v_deposit_id
  FROM public.consultation_deposits d
  WHERE d.lawyer_id = NEW.lawyer_id
    AND d.client_id = NEW.client_id
    AND d.session_mode = 'with_credit_option'
    AND d.status = 'consulted'
    AND d.credited_appointment_id IS NULL
    AND d.consulted_at > now() - interval '30 days'
  ORDER BY d.consulted_at DESC
  LIMIT 1;

  IF v_deposit_id IS NOT NULL THEN
    PERFORM public.credit_consultation_to_case(v_deposit_id, NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_credit_consultation ON public.appointments;
CREATE TRIGGER trg_auto_credit_consultation
AFTER INSERT ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.auto_credit_on_appointment_from_consultation();
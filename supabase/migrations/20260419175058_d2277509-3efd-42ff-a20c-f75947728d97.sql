-- ========================================
-- FAZ A: Mahsup Edilebilir Ön Görüşme (Deposit) Sistemi
-- ========================================

-- 1. case_applications tablosuna yeni alanlar
ALTER TABLE public.case_applications
  ADD COLUMN IF NOT EXISTS consultation_fee_proposed numeric,
  ADD COLUMN IF NOT EXISTS consultation_status text NOT NULL DEFAULT 'not_required'
    CHECK (consultation_status IN ('not_required', 'proposed', 'paid', 'completed', 'cancelled'));

-- 2. installment_payments tablosuna mahsup alanı
ALTER TABLE public.installment_payments
  ADD COLUMN IF NOT EXISTS credit_from_consultation numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS consultation_deposit_id uuid;

-- 3. Yeni tablo: consultation_deposits
CREATE TABLE IF NOT EXISTS public.consultation_deposits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_application_id uuid NOT NULL REFERENCES public.case_applications(id) ON DELETE CASCADE,
  case_listing_id uuid NOT NULL REFERENCES public.case_listings(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,

  -- Tutarlar
  consultation_amount numeric NOT NULL CHECK (consultation_amount > 0),
  platform_fee numeric NOT NULL DEFAULT 499,
  bank_fee numeric NOT NULL DEFAULT 0,
  grand_total numeric NOT NULL,

  -- Statü ve ödeme
  status text NOT NULL DEFAULT 'proposed'
    CHECK (status IN ('proposed', 'paid', 'consulted', 'credited_to_case', 'released_to_lawyer', 'refunded', 'expired')),
  payment_status text NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'processing', 'paid', 'failed', 'refunded')),
  iyzico_token text,

  -- Zaman çizelgesi
  paid_at timestamptz,
  consulted_at timestamptz,
  auto_release_date timestamptz,
  refunded_at timestamptz,
  refund_reason text,

  -- Mahsup
  credited_appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL,
  credited_at timestamptz,

  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT one_deposit_per_application UNIQUE (case_application_id)
);

CREATE INDEX IF NOT EXISTS idx_consultation_deposits_client ON public.consultation_deposits(client_id);
CREATE INDEX IF NOT EXISTS idx_consultation_deposits_lawyer ON public.consultation_deposits(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_consultation_deposits_listing ON public.consultation_deposits(case_listing_id);
CREATE INDEX IF NOT EXISTS idx_consultation_deposits_status ON public.consultation_deposits(status);
CREATE INDEX IF NOT EXISTS idx_consultation_deposits_auto_release ON public.consultation_deposits(auto_release_date) WHERE status = 'consulted';

-- FK from installment_payments → consultation_deposits
ALTER TABLE public.installment_payments
  DROP CONSTRAINT IF EXISTS installment_payments_consultation_deposit_fk;
ALTER TABLE public.installment_payments
  ADD CONSTRAINT installment_payments_consultation_deposit_fk
  FOREIGN KEY (consultation_deposit_id) REFERENCES public.consultation_deposits(id) ON DELETE SET NULL;

-- 4. RLS
ALTER TABLE public.consultation_deposits ENABLE ROW LEVEL SECURITY;

-- Müvekkil kendi depozitolarını görür
CREATE POLICY "Clients view own consultation deposits"
  ON public.consultation_deposits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = consultation_deposits.client_id AND c.user_id = auth.uid()
    )
  );

-- Avukat kendi depozitolarını görür
CREATE POLICY "Lawyers view own consultation deposits"
  ON public.consultation_deposits FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.lawyers l
      WHERE l.id = consultation_deposits.lawyer_id AND l.user_id = auth.uid()
    )
  );

-- Admin tüm depozitoları görür
CREATE POLICY "Admins view all consultation deposits"
  ON public.consultation_deposits FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Müvekkil kendi depozitosunu oluşturur (avukat önerisi sonrası)
CREATE POLICY "Clients create own consultation deposits"
  ON public.consultation_deposits FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = consultation_deposits.client_id AND c.user_id = auth.uid()
    )
  );

-- Sadece admin status güncelleyebilir (geri kalanı service role webhook ile)
CREATE POLICY "Admins update consultation deposits"
  ON public.consultation_deposits FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. Trigger: updated_at
CREATE TRIGGER trg_consultation_deposits_updated_at
  BEFORE UPDATE ON public.consultation_deposits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6. RPC: calculate_consultation_total
CREATE OR REPLACE FUNCTION public.calculate_consultation_total(p_consultation_amount numeric)
RETURNS TABLE(
  consultation_amount numeric,
  platform_fee numeric,
  subtotal numeric,
  bank_fee numeric,
  grand_total numeric,
  fee_label text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_platform numeric := 499;
  v_subtotal numeric;
  v_grand numeric;
  v_bank numeric;
BEGIN
  IF p_consultation_amount IS NULL OR p_consultation_amount <= 0 THEN
    RAISE EXCEPTION 'Geçerli bir görüşme tutarı giriniz.';
  END IF;

  v_subtotal := ROUND(p_consultation_amount + v_platform, 2);
  v_grand    := ROUND(v_subtotal / 0.975, 2);
  v_bank     := ROUND(v_grand - v_subtotal, 2);

  RETURN QUERY SELECT
    p_consultation_amount,
    v_platform,
    v_subtotal,
    v_bank,
    v_grand,
    'Ön Analiz ve Görüşme Bedeli'::text;
END;
$$;

-- 7. RPC: propose_consultation_fee (avukat çağırır)
CREATE OR REPLACE FUNCTION public.propose_consultation_fee(
  p_application_id uuid,
  p_amount numeric
)
RETURNS TABLE(success boolean, message text, application_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_id uuid;
  v_app_lawyer uuid;
BEGIN
  SELECT id INTO v_lawyer_id FROM public.lawyers WHERE user_id = auth.uid();
  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Sadece avukatlar ön görüşme bedeli önerebilir.'::text, p_application_id;
    RETURN;
  END IF;

  SELECT lawyer_id INTO v_app_lawyer FROM public.case_applications WHERE id = p_application_id;
  IF v_app_lawyer IS NULL OR v_app_lawyer <> v_lawyer_id THEN
    RETURN QUERY SELECT false, 'Bu başvuru size ait değil.'::text, p_application_id;
    RETURN;
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN QUERY SELECT false, 'Geçerli bir tutar giriniz.'::text, p_application_id;
    RETURN;
  END IF;

  UPDATE public.case_applications
  SET consultation_fee_proposed = p_amount,
      consultation_status = 'proposed',
      updated_at = now()
  WHERE id = p_application_id;

  RETURN QUERY SELECT true, 'Ön görüşme bedeli önerildi.'::text, p_application_id;
END;
$$;

-- 8. RPC: credit_consultation_to_case
-- Anlaşma olduğunda ön görüşme tutarı ilk taksite mahsup edilir
CREATE OR REPLACE FUNCTION public.credit_consultation_to_case(
  p_deposit_id uuid,
  p_appointment_id uuid
)
RETURNS TABLE(success boolean, message text, credit_amount numeric)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deposit RECORD;
  v_first_installment_id uuid;
  v_lawyer_user uuid;
  v_client_user uuid;
BEGIN
  SELECT * INTO v_deposit
  FROM public.consultation_deposits
  WHERE id = p_deposit_id
    AND status IN ('paid', 'consulted')
    AND credited_appointment_id IS NULL
  FOR UPDATE;

  IF v_deposit IS NULL THEN
    RETURN QUERY SELECT false, 'Mahsup edilebilir depozito bulunamadı.'::text, 0::numeric;
    RETURN;
  END IF;

  -- İlk taksiti bul (en düşük installment_number)
  SELECT id INTO v_first_installment_id
  FROM public.installment_payments
  WHERE appointment_id = p_appointment_id
  ORDER BY installment_number ASC
  LIMIT 1;

  IF v_first_installment_id IS NOT NULL THEN
    UPDATE public.installment_payments
    SET credit_from_consultation = v_deposit.consultation_amount,
        consultation_deposit_id = v_deposit.id,
        lawyer_net_amount = GREATEST(lawyer_net_amount - v_deposit.consultation_amount, 0),
        updated_at = now()
    WHERE id = v_first_installment_id;
  END IF;

  UPDATE public.consultation_deposits
  SET status = 'credited_to_case',
      credited_appointment_id = p_appointment_id,
      credited_at = now(),
      updated_at = now()
  WHERE id = p_deposit_id;

  -- Bildirim
  SELECT l.user_id INTO v_lawyer_user FROM public.lawyers l WHERE l.id = v_deposit.lawyer_id;
  SELECT c.user_id INTO v_client_user FROM public.clients c WHERE c.id = v_deposit.client_id;

  IF v_lawyer_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (v_lawyer_user, '✅ Ön Görüşme Davaya Mahsup Edildi',
            'Müvekkil ile anlaşma sağlandı. ' || v_deposit.consultation_amount || ' TL ilk taksitten düşüldü.',
            'consultation_credited', p_appointment_id, 'appointment');
  END IF;

  IF v_client_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (v_client_user, '💚 Ön Görüşme Bedeliniz Mahsup Edildi',
            'Daha önce ödediğiniz ' || v_deposit.consultation_amount || ' TL toplam dava ücretinizden düşüldü.',
            'consultation_credited', p_appointment_id, 'appointment');
  END IF;

  RETURN QUERY SELECT true, 'Ön görüşme bedeli ilk taksite mahsup edildi.'::text, v_deposit.consultation_amount;
END;
$$;

-- 9. Trigger: ödeme tamamlandığında auto_release_date set et
CREATE OR REPLACE FUNCTION public.set_consultation_auto_release()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- consulted statüsüne geçtiğinde 48 saatlik geri sayım başlar
  IF NEW.status = 'consulted' AND (OLD.status IS DISTINCT FROM 'consulted') THEN
    NEW.consulted_at := COALESCE(NEW.consulted_at, now());
    NEW.auto_release_date := now() + interval '48 hours';
  END IF;

  -- paid olduğunda case_applications senkronize et
  IF NEW.status = 'paid' AND (OLD.status IS DISTINCT FROM 'paid') THEN
    NEW.paid_at := COALESCE(NEW.paid_at, now());
    UPDATE public.case_applications
    SET consultation_status = 'paid', updated_at = now()
    WHERE id = NEW.case_application_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_consultation_auto_release ON public.consultation_deposits;
CREATE TRIGGER trg_consultation_auto_release
  BEFORE UPDATE ON public.consultation_deposits
  FOR EACH ROW EXECUTE FUNCTION public.set_consultation_auto_release();
-- Faz 2 — SaaS Pivot: Platform komisyonlarını sıfırla
-- TBB Reklam Yasağı (9 Ağustos 2024) uyumu

-- 1) Hibrit fee hesaplayıcı: tüm platform payları 0
CREATE OR REPLACE FUNCTION public.calculate_hybrid_fees(
  p_lawyer_net numeric,
  p_service_type text DEFAULT 'STANDARD'::text
)
RETURNS TABLE(
  lawyer_net_amount numeric,
  lawyer_gross_amount numeric,
  lawyer_platform_fee numeric,
  client_platform_fee numeric,
  subtotal numeric,
  bank_fee numeric,
  grand_total numeric,
  fee_label_lawyer text,
  fee_label_client text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_lawyer_gross NUMERIC;
  v_lawyer_fee   NUMERIC := 0;  -- FAZ 2: komisyon kaldırıldı
  v_client_fee   NUMERIC := 0;  -- FAZ 2: komisyon kaldırıldı
  v_subtotal     NUMERIC;
  v_bank_fee     NUMERIC;
  v_grand_total  NUMERIC;
BEGIN
  -- Tüm hizmet türlerinde avukatın net = brüt (komisyon yok)
  v_lawyer_gross := p_lawyer_net;
  v_subtotal     := p_lawyer_net;

  -- Banka/POS bedeli (gerçek maliyet, komisyon değil) — korunur
  v_grand_total := ROUND(v_subtotal / 0.975, 2);
  v_bank_fee    := ROUND(v_grand_total - v_subtotal, 2);

  RETURN QUERY SELECT
    p_lawyer_net,
    v_lawyer_gross,
    v_lawyer_fee,
    v_client_fee,
    v_subtotal,
    v_bank_fee,
    v_grand_total,
    'Aylık Yazılım Lisans Bedeli'::TEXT,
    'Güvenli Ödeme İşlem Bedeli'::TEXT;
END;
$function$;

-- 2) Eski installment hesaplayıcı: komisyonu sıfırla
CREATE OR REPLACE FUNCTION public.calculate_installment_fees(
  p_lawyer_net numeric,
  p_payment_method text DEFAULT 'credit_card'::text
)
RETURNS TABLE(
  lawyer_net_amount numeric,
  lawyer_gross_amount numeric,
  lawyer_platform_fee numeric,
  client_platform_fee numeric,
  subtotal numeric,
  bank_fee numeric,
  grand_total numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_lawyer_gross NUMERIC;
  v_subtotal     NUMERIC;
  v_bank_fee     NUMERIC;
  v_grand_total  NUMERIC;
BEGIN
  -- FAZ 2: komisyon kaldırıldı, net = brüt = subtotal
  v_lawyer_gross := p_lawyer_net;
  v_subtotal     := p_lawyer_net;
  v_grand_total  := ROUND(v_subtotal / 0.975, 2);
  v_bank_fee     := ROUND(v_grand_total - v_subtotal, 2);

  RETURN QUERY SELECT
    p_lawyer_net,
    v_lawyer_gross,
    0::NUMERIC,        -- lawyer_platform_fee
    0::NUMERIC,        -- client_platform_fee
    v_subtotal,
    v_bank_fee,
    v_grand_total;
END;
$function$;

-- 3) Konsültasyon toplam: 499 TL platform payı kaldırıldı
CREATE OR REPLACE FUNCTION public.calculate_consultation_total(
  p_consultation_amount numeric
)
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
SET search_path TO 'public'
AS $function$
DECLARE
  v_subtotal numeric;
  v_grand    numeric;
  v_bank     numeric;
BEGIN
  IF p_consultation_amount IS NULL OR p_consultation_amount <= 0 THEN
    RAISE EXCEPTION 'Geçerli bir görüşme tutarı giriniz.';
  END IF;

  -- FAZ 2: platform payı kaldırıldı
  v_subtotal := p_consultation_amount;
  v_grand    := ROUND(v_subtotal / 0.975, 2);
  v_bank     := ROUND(v_grand - v_subtotal, 2);

  RETURN QUERY SELECT
    p_consultation_amount,
    0::NUMERIC,        -- platform_fee
    v_subtotal,
    v_bank,
    v_grand,
    'Avukat Hizmet Bedeli (Komisyonsuz)'::text;
END;
$function$;

-- 4) calculate_appointment_fees trigger: komisyon hesaplamayı sıfırla
CREATE OR REPLACE FUNCTION public.calculate_appointment_fees()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.lawyer_net_amount IS NOT NULL THEN
    -- FAZ 2: komisyon kaldırıldı, brüt = net
    NEW.lawyer_gross_amount := NEW.lawyer_net_amount;
    NEW.platform_fee        := 0;
    -- Yalnızca banka/POS bedeli (%2.5)
    NEW.grand_total := ROUND(NEW.lawyer_net_amount / 0.975, 2);
    NEW.bank_fee    := ROUND(NEW.grand_total - NEW.lawyer_net_amount, 2);
  END IF;
  RETURN NEW;
END;
$function$;
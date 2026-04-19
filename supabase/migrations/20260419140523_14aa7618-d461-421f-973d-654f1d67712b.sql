-- ============================================================================
-- HİBRİT ÜCRET MODELİ — TBB Reklam Yasağı Uyumlu (9 Ağustos 2024)
-- Tüm "komisyon/aracılık" yerine "Sistem İşletim / Yazılım Lisans Bedeli"
-- ============================================================================

-- 1) AAÜT 2025-2026 Lookup Table (uzmanlık → maktu alt sınır)
CREATE TABLE IF NOT EXISTS public.aaut_lookup_table (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  specialization TEXT NOT NULL UNIQUE,
  base_fee     NUMERIC NOT NULL,
  court_type   TEXT,
  description  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.aaut_lookup_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "AAÜT lookup herkese açık okuma"
  ON public.aaut_lookup_table FOR SELECT
  USING (true);

CREATE POLICY "Sadece admin AAÜT günceller"
  ON public.aaut_lookup_table FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- AAÜT 2025-2026 (4 Kasım 2025 R.G. Sayı 33067) verileri
INSERT INTO public.aaut_lookup_table (specialization, base_fee, court_type, description) VALUES
  ('Sulh Hukuk',          30000, 'SULH_HUKUK',      'Sulh Hukuk Mahkemeleri (Kira tahliye, kat mülkiyeti vb.)'),
  ('Asliye Hukuk',        45000, 'ASLIYE',          'Asliye Hukuk Mahkemeleri'),
  ('Tüketici',            22500, 'TUKETICI',        'Tüketici Mahkemeleri'),
  ('Aile Hukuku',         45000, 'ASLIYE',          'Asliye Hukuk (Aile)'),
  ('İş Hukuku',           45000, 'ASLIYE',          'İş Mahkemeleri (Asliye)'),
  ('Ticaret Hukuku',      45000, 'ASLIYE',          'Asliye Ticaret Mahkemeleri'),
  ('Gayrimenkul Hukuku',  45000, 'ASLIYE',          'Asliye Hukuk (Gayrimenkul)'),
  ('Miras Hukuku',        45000, 'ASLIYE',          'Asliye Hukuk (Miras)'),
  ('İcra İflas Hukuku',    9000, 'ICRA_TAKIBI',     'İcra Daireleri'),
  ('Sigorta Hukuku',      45000, 'ASLIYE',          'Asliye Hukuk (Sigorta)'),
  ('İnşaat Hukuku',       45000, 'ASLIYE',          'Asliye Hukuk (İnşaat)'),
  ('Bilişim Hukuku',      45000, 'ASLIYE',          'Asliye Hukuk (Bilişim)'),
  ('Tıbbi Malpraktis',    45000, 'ASLIYE',          'Asliye Hukuk (Tıbbi Sorumluluk)'),
  ('Vergi Hukuku',        30000, 'VERGI_DURUSMASIZ','Vergi Mahkemeleri'),
  ('Ceza Hukuku',         45000, 'ASLIYE',          'Asliye Ceza Mahkemeleri'),
  ('Ağır Ceza',           65000, 'AGIR_CEZA',       'Ağır Ceza Mahkemeleri'),
  ('Fikri Sınai Haklar',  55000, 'FIKRI_SINAI',     'Fikri ve Sınai Haklar Mahkemeleri'),
  ('İdare Hukuku',        30000, 'IDARE_DURUSMASIZ','İdare Mahkemeleri')
ON CONFLICT (specialization) DO UPDATE
  SET base_fee = EXCLUDED.base_fee,
      court_type = EXCLUDED.court_type,
      description = EXCLUDED.description,
      updated_at = now();

-- 2) Dava Talebi Açma Bedeli tablosu (Senaryo A)
CREATE TABLE IF NOT EXISTS public.case_listing_fees (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_listing_id   UUID REFERENCES public.case_listings(id) ON DELETE CASCADE,
  client_id         UUID NOT NULL,
  specialization    TEXT NOT NULL,
  aaut_base_fee     NUMERIC NOT NULL,
  fee_amount        NUMERIC NOT NULL,
  fee_label         TEXT NOT NULL DEFAULT 'Dosya Arşivleme ve Sistem Giriş Bedeli',
  status            TEXT NOT NULL DEFAULT 'pending',
  iyzico_token      TEXT,
  paid_at           TIMESTAMPTZ,
  refunded_at       TIMESTAMPTZ,
  refund_reason     TEXT,
  expires_at        TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '48 hours'),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.case_listing_fees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Müvekkil kendi giriş bedelini görür"
  ON public.case_listing_fees FOR SELECT
  USING (EXISTS (SELECT 1 FROM clients c WHERE c.id = client_id AND c.user_id = auth.uid()));

CREATE POLICY "Admin tüm giriş bedellerini görür"
  ON public.case_listing_fees FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Müvekkil kendi giriş bedelini oluşturur"
  ON public.case_listing_fees FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM clients c WHERE c.id = client_id AND c.user_id = auth.uid()));

CREATE POLICY "Edge function/admin günceller"
  ON public.case_listing_fees FOR UPDATE
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE INDEX idx_case_listing_fees_status ON public.case_listing_fees(status);
CREATE INDEX idx_case_listing_fees_listing ON public.case_listing_fees(case_listing_id);

CREATE TRIGGER update_case_listing_fees_updated_at
  BEFORE UPDATE ON public.case_listing_fees
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) Cuma Payout Batch tablosu (Faz 4 hazırlık)
CREATE TABLE IF NOT EXISTS public.pending_payouts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id           UUID NOT NULL,
  source_type         TEXT NOT NULL,
  source_id           UUID NOT NULL,
  net_amount          NUMERIC NOT NULL,
  platform_fee        NUMERIC NOT NULL DEFAULT 0,
  status              TEXT NOT NULL DEFAULT 'pending',
  batch_id            UUID,
  earned_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  scheduled_payout_at TIMESTAMPTZ,
  transferred_at      TIMESTAMPTZ,
  notes               TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pending_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Avukat kendi hakedişini görür"
  ON public.pending_payouts FOR SELECT
  USING (EXISTS (SELECT 1 FROM lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid()));

CREATE POLICY "Admin tüm hakedişleri görür"
  ON public.pending_payouts FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE INDEX idx_pending_payouts_lawyer ON public.pending_payouts(lawyer_id, status);
CREATE INDEX idx_pending_payouts_batch ON public.pending_payouts(batch_id);

CREATE TRIGGER update_pending_payouts_updated_at
  BEFORE UPDATE ON public.pending_payouts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4) Hibrit ücret hesaplama fonksiyonu (TR yorumlu)
-- Yeni model: %5 müvekkil + %5 avukat (toplam ~%10)
-- Minimum 500 TL platform payı
CREATE OR REPLACE FUNCTION public.calculate_hybrid_fees(
  p_lawyer_net NUMERIC,
  p_service_type TEXT DEFAULT 'STANDARD'
)
RETURNS TABLE(
  lawyer_net_amount   NUMERIC,
  lawyer_gross_amount NUMERIC,
  lawyer_platform_fee NUMERIC,
  client_platform_fee NUMERIC,
  subtotal            NUMERIC,
  bank_fee            NUMERIC,
  grand_total         NUMERIC,
  fee_label_lawyer    TEXT,
  fee_label_client    TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_gross NUMERIC;
  v_lawyer_fee   NUMERIC;
  v_client_fee   NUMERIC;
  v_subtotal     NUMERIC;
  v_bank_fee     NUMERIC;
  v_grand_total  NUMERIC;
  v_min_platform NUMERIC := 500;
BEGIN
  -- Mikro hizmetler: sabit platform payı
  IF p_service_type = 'CONSULTATION_BASIC' THEN
    v_lawyer_gross := p_lawyer_net;
    v_lawyer_fee   := 0;
    v_client_fee   := 499;
  ELSIF p_service_type = 'CONSULTATION_EXPRESS' THEN
    v_lawyer_gross := p_lawyer_net;
    v_lawyer_fee   := 0;
    v_client_fee   := 999;
  ELSIF p_service_type = 'PETITION' THEN
    v_lawyer_gross := p_lawyer_net;
    v_lawyer_fee   := 0;
    v_client_fee   := 599;
  ELSE
    -- Standart dava dosyası: %5 + %5
    v_lawyer_gross := ROUND(p_lawyer_net / 0.95, 2);
    v_lawyer_fee   := ROUND(v_lawyer_gross - p_lawyer_net, 2);
    v_client_fee   := ROUND(v_lawyer_gross * 0.05, 2);
    -- Minimum 500 TL toplam platform payı (her iki taraftan toplam)
    IF (v_lawyer_fee + v_client_fee) < v_min_platform THEN
      v_client_fee := v_min_platform - v_lawyer_fee;
    END IF;
  END IF;

  v_subtotal    := ROUND(v_lawyer_gross + v_client_fee, 2);
  -- %2.5 banka/POS bedeli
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
    'Yazılım Lisans ve Altyapı Kullanım Bedeli'::TEXT,
    'Sistem İşletim ve Arşivleme Hizmet Bedeli'::TEXT;
END;
$$;

-- 5) AAÜT bazlı dava açma bedeli hesaplama
CREATE OR REPLACE FUNCTION public.calculate_case_listing_opening_fee(
  p_specialization TEXT
)
RETURNS TABLE(
  aaut_base_fee NUMERIC,
  fee_amount    NUMERIC,
  fee_label     TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_base NUMERIC;
  v_fee  NUMERIC;
BEGIN
  SELECT base_fee INTO v_base
  FROM public.aaut_lookup_table
  WHERE specialization = p_specialization
  LIMIT 1;

  -- Eşleşme yoksa Asliye Hukuk varsayılan
  IF v_base IS NULL THEN
    v_base := 45000;
  END IF;

  -- AAÜT alt sınırı × %5, minimum 500 TL
  v_fee := GREATEST(ROUND(v_base * 0.05, 2), 500);

  RETURN QUERY SELECT
    v_base,
    v_fee,
    'Dosya Arşivleme ve Sistem Giriş Bedeli'::TEXT;
END;
$$;

-- 6) Eski auto_calc_installment_fees trigger'ını yeni hibrit modele çevir
CREATE OR REPLACE FUNCTION public.auto_calc_installment_fees()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE r RECORD;
BEGIN
  IF NEW.lawyer_net_amount IS NOT NULL AND NEW.lawyer_net_amount > 0 THEN
    SELECT * INTO r FROM public.calculate_hybrid_fees(
      NEW.lawyer_net_amount,
      'STANDARD'
    );
    NEW.lawyer_gross_amount := r.lawyer_gross_amount;
    NEW.lawyer_platform_fee := r.lawyer_platform_fee;
    NEW.client_platform_fee := r.client_platform_fee;
    NEW.subtotal            := r.subtotal;
    NEW.bank_fee            := r.bank_fee;
    NEW.grand_total         := r.grand_total;
  END IF;
  RETURN NEW;
END;
$$;
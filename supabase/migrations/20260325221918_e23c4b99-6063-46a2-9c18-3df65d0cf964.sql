
-- ============================================================
-- FIX: Add missing columns to installment_payments first,
-- then add trigger, then create remaining tables
-- ============================================================

-- Add all missing columns to existing installment_payments table
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='plan_id') THEN
    ALTER TABLE public.installment_payments ADD COLUMN plan_id UUID;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='lawyer_net_amount') THEN
    ALTER TABLE public.installment_payments ADD COLUMN lawyer_net_amount NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='lawyer_gross_amount') THEN
    ALTER TABLE public.installment_payments ADD COLUMN lawyer_gross_amount NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='lawyer_platform_fee') THEN
    ALTER TABLE public.installment_payments ADD COLUMN lawyer_platform_fee NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='client_platform_fee') THEN
    ALTER TABLE public.installment_payments ADD COLUMN client_platform_fee NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='subtotal') THEN
    ALTER TABLE public.installment_payments ADD COLUMN subtotal NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='eft_receipt_url') THEN
    ALTER TABLE public.installment_payments ADD COLUMN eft_receipt_url TEXT;
  END IF;
END $$;

-- Ensure payment_method column exists (may already exist)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='payment_method') THEN
    ALTER TABLE public.installment_payments ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'credit_card';
  END IF;
END $$;

-- Ensure bank_fee and grand_total columns exist
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='bank_fee') THEN
    ALTER TABLE public.installment_payments ADD COLUMN bank_fee NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='installment_payments' AND column_name='grand_total') THEN
    ALTER TABLE public.installment_payments ADD COLUMN grand_total NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

-- ============================================================
-- payment_plans TABLE (create if not exists with full schema)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_plans (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id    UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  lawyer_id         UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  client_id         UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  total_case_fee    NUMERIC(12,2) NOT NULL DEFAULT 0,
  status            TEXT NOT NULL DEFAULT 'active',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='payment_plans' AND column_name='total_case_fee') THEN
    ALTER TABLE public.payment_plans ADD COLUMN total_case_fee NUMERIC(12,2) NOT NULL DEFAULT 0;
  END IF;
END $$;

ALTER TABLE public.payment_plans ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_plans' AND policyname='Lawyers can manage own payment plans') THEN
    CREATE POLICY "Lawyers can manage own payment plans"
      ON public.payment_plans FOR ALL
      USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_plans' AND policyname='Clients can view own payment plans') THEN
    CREATE POLICY "Clients can view own payment plans"
      ON public.payment_plans FOR SELECT
      USING (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_plans' AND policyname='Admins can manage all payment plans') THEN
    CREATE POLICY "Admins can manage all payment plans"
      ON public.payment_plans FOR ALL
      USING (public.is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='update_payment_plans_updated_at') THEN
    CREATE TRIGGER update_payment_plans_updated_at
      BEFORE UPDATE ON public.payment_plans
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Now add FK from installment_payments.plan_id → payment_plans
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'installment_payments' AND kcu.column_name = 'plan_id' AND tc.constraint_type = 'FOREIGN KEY'
  ) THEN
    ALTER TABLE public.installment_payments
      ADD CONSTRAINT installment_payments_plan_id_fkey
      FOREIGN KEY (plan_id) REFERENCES public.payment_plans(id) ON DELETE SET NULL;
  END IF;
END $$;

-- ============================================================
-- lawyer_subscriptions TABLE (if not exists from previous migration)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.lawyer_subscriptions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id   UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL DEFAULT 'free',
  status      TEXT NOT NULL DEFAULT 'active',
  expires_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lawyer_subscriptions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='lawyer_subscriptions' AND policyname='Lawyers can manage own subscription') THEN
    CREATE POLICY "Lawyers can manage own subscription"
      ON public.lawyer_subscriptions FOR ALL
      USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='lawyer_subscriptions' AND policyname='Admins can manage all subscriptions') THEN
    CREATE POLICY "Admins can manage all subscriptions"
      ON public.lawyer_subscriptions FOR ALL
      USING (public.is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='update_lawyer_subscriptions_updated_at') THEN
    CREATE TRIGGER update_lawyer_subscriptions_updated_at
      BEFORE UPDATE ON public.lawyer_subscriptions
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- ============================================================
-- subscription_invoices TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.subscription_invoices (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id       UUID REFERENCES public.lawyer_subscriptions(id) ON DELETE SET NULL,
  lawyer_id             UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  amount                NUMERIC(12,2) NOT NULL DEFAULT 1490,
  status                TEXT NOT NULL DEFAULT 'pending',
  iyzico_payment_id     TEXT,
  payment_method        TEXT DEFAULT 'credit_card',
  invoice_period_start  TIMESTAMPTZ,
  invoice_period_end    TIMESTAMPTZ,
  paid_at               TIMESTAMPTZ,
  failure_reason        TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.subscription_invoices ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='subscription_invoices' AND policyname='Lawyers can view own invoices') THEN
    CREATE POLICY "Lawyers can view own invoices"
      ON public.subscription_invoices FOR SELECT
      USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='subscription_invoices' AND policyname='Admins can manage all invoices') THEN
    CREATE POLICY "Admins can manage all invoices"
      ON public.subscription_invoices FOR ALL
      USING (public.is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='update_subscription_invoices_updated_at') THEN
    CREATE TRIGGER update_subscription_invoices_updated_at
      BEFORE UPDATE ON public.subscription_invoices
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- ============================================================
-- DB FUNCTION: calculate_installment_fees
-- ============================================================
CREATE OR REPLACE FUNCTION public.calculate_installment_fees(
  p_lawyer_net NUMERIC,
  p_payment_method TEXT DEFAULT 'credit_card'
)
RETURNS TABLE (
  lawyer_net_amount     NUMERIC,
  lawyer_gross_amount   NUMERIC,
  lawyer_platform_fee   NUMERIC,
  client_platform_fee   NUMERIC,
  subtotal              NUMERIC,
  bank_fee              NUMERIC,
  grand_total           NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_lawyer_gross  NUMERIC;
  v_lawyer_fee    NUMERIC;
  v_client_fee    NUMERIC;
  v_subtotal      NUMERIC;
  v_bank_fee      NUMERIC;
  v_grand_total   NUMERIC;
BEGIN
  -- Lawyer gross = net / 0.94 (platform takes 6% from lawyer)
  v_lawyer_gross  := ROUND(p_lawyer_net / 0.94, 2);
  v_lawyer_fee    := ROUND(v_lawyer_gross - p_lawyer_net, 2);
  -- Client pays 6% on top of lawyer gross
  v_client_fee    := ROUND(v_lawyer_gross * 0.06, 2);
  v_subtotal      := ROUND(v_lawyer_gross + v_client_fee, 2);
  -- Bank/POS: 2.5% only for credit card
  IF p_payment_method = 'credit_card' THEN
    v_grand_total := ROUND(v_subtotal / 0.975, 2);
    v_bank_fee    := ROUND(v_grand_total - v_subtotal, 2);
  ELSE
    v_grand_total := v_subtotal;
    v_bank_fee    := 0;
  END IF;
  RETURN QUERY SELECT p_lawyer_net, v_lawyer_gross, v_lawyer_fee, v_client_fee, v_subtotal, v_bank_fee, v_grand_total;
END;
$$;

-- TRIGGER FUNCTION: auto-fill fee columns on installment_payments
CREATE OR REPLACE FUNCTION public.auto_calc_installment_fees()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE r RECORD;
BEGIN
  IF NEW.lawyer_net_amount IS NOT NULL AND NEW.lawyer_net_amount > 0 THEN
    SELECT * INTO r FROM public.calculate_installment_fees(
      NEW.lawyer_net_amount,
      COALESCE(NEW.payment_method, 'credit_card')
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

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='trg_auto_calc_installment_fees') THEN
    CREATE TRIGGER trg_auto_calc_installment_fees
      BEFORE INSERT OR UPDATE OF lawyer_net_amount, payment_method
      ON public.installment_payments
      FOR EACH ROW EXECUTE FUNCTION public.auto_calc_installment_fees();
  END IF;
END $$;

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_installment_payments_plan_id ON public.installment_payments(plan_id);
CREATE INDEX IF NOT EXISTS idx_payment_plans_appointment_id ON public.payment_plans(appointment_id);
CREATE INDEX IF NOT EXISTS idx_payment_plans_lawyer_id ON public.payment_plans(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_subscription_invoices_lawyer_id ON public.subscription_invoices(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_subscription_invoices_subscription_id ON public.subscription_invoices(subscription_id);

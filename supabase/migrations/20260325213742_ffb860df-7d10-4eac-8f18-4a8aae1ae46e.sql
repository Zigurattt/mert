-- Fix lawyer_reviews: add is_visible if not exists
ALTER TABLE public.lawyer_reviews ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true;

-- Ensure RLS policies exist on lawyer_reviews
DROP POLICY IF EXISTS "Anyone can view visible reviews" ON public.lawyer_reviews;
CREATE POLICY "Anyone can view visible reviews"
  ON public.lawyer_reviews FOR SELECT
  USING (is_visible = true);

DROP POLICY IF EXISTS "Clients can insert reviews for their completed appointments" ON public.lawyer_reviews;
CREATE POLICY "Clients can insert reviews for their completed appointments"
  ON public.lawyer_reviews FOR INSERT
  WITH CHECK (
    client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Clients can view their own reviews" ON public.lawyer_reviews;
CREATE POLICY "Clients can view their own reviews"
  ON public.lawyer_reviews FOR SELECT
  USING (client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Admins can manage reviews" ON public.lawyer_reviews;
CREATE POLICY "Admins can manage reviews"
  ON public.lawyer_reviews FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- lawyer_financial_profiles
CREATE TABLE IF NOT EXISTS public.lawyer_financial_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL UNIQUE,
  iban_encrypted TEXT,
  tax_number TEXT,
  company_type TEXT DEFAULT 'individual',
  bank_name TEXT,
  account_holder_name TEXT,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP WITH TIME ZONE,
  verified_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.lawyer_financial_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lawyers can manage their own financial profile" ON public.lawyer_financial_profiles;
CREATE POLICY "Lawyers can manage their own financial profile"
  ON public.lawyer_financial_profiles FOR ALL
  USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()))
  WITH CHECK (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));
DROP POLICY IF EXISTS "Admins can manage all financial profiles" ON public.lawyer_financial_profiles;
CREATE POLICY "Admins can manage all financial profiles"
  ON public.lawyer_financial_profiles FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));
DROP TRIGGER IF EXISTS update_lawyer_financial_profiles_updated_at ON public.lawyer_financial_profiles;
CREATE TRIGGER update_lawyer_financial_profiles_updated_at
  BEFORE UPDATE ON public.lawyer_financial_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- lawyer_subscriptions
CREATE TABLE IF NOT EXISTS public.lawyer_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL UNIQUE,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  payment_method TEXT,
  last_payment_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.lawyer_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lawyers can view their own subscription" ON public.lawyer_subscriptions;
CREATE POLICY "Lawyers can view their own subscription"
  ON public.lawyer_subscriptions FOR SELECT
  USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));
DROP POLICY IF EXISTS "Admins can manage all subscriptions" ON public.lawyer_subscriptions;
CREATE POLICY "Admins can manage all subscriptions"
  ON public.lawyer_subscriptions FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));
DROP TRIGGER IF EXISTS update_lawyer_subscriptions_updated_at ON public.lawyer_subscriptions;
CREATE TRIGGER update_lawyer_subscriptions_updated_at
  BEFORE UPDATE ON public.lawyer_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- payment_disputes
CREATE TABLE IF NOT EXISTS public.payment_disputes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL,
  client_id UUID NOT NULL,
  lawyer_id UUID NOT NULL,
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  amount_disputed NUMERIC,
  status TEXT NOT NULL DEFAULT 'open',
  admin_notes TEXT,
  resolved_by UUID,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolution TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.payment_disputes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Clients can create disputes" ON public.payment_disputes;
CREATE POLICY "Clients can create disputes"
  ON public.payment_disputes FOR INSERT
  WITH CHECK (client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid()));
DROP POLICY IF EXISTS "Clients can view their own disputes" ON public.payment_disputes;
CREATE POLICY "Clients can view their own disputes"
  ON public.payment_disputes FOR SELECT
  USING (client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid()));
DROP POLICY IF EXISTS "Lawyers can view disputes about them" ON public.payment_disputes;
CREATE POLICY "Lawyers can view disputes about them"
  ON public.payment_disputes FOR SELECT
  USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));
DROP POLICY IF EXISTS "Admins can manage all disputes" ON public.payment_disputes;
CREATE POLICY "Admins can manage all disputes"
  ON public.payment_disputes FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));
DROP TRIGGER IF EXISTS update_payment_disputes_updated_at ON public.payment_disputes;
CREATE TRIGGER update_payment_disputes_updated_at
  BEFORE UPDATE ON public.payment_disputes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Pricing auto-calculation trigger
CREATE OR REPLACE FUNCTION public.calculate_appointment_pricing()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.lawyer_net_amount IS NOT NULL AND NEW.lawyer_net_amount > 0 THEN
    NEW.lawyer_gross_amount := ROUND(NEW.lawyer_net_amount / 0.94, 2);
    NEW.platform_fee := ROUND(
      (NEW.lawyer_gross_amount * 0.06) + (NEW.lawyer_gross_amount - NEW.lawyer_net_amount), 2
    );
    NEW.grand_total := ROUND(
      (NEW.lawyer_gross_amount + (NEW.lawyer_gross_amount * 0.06)) / 0.975, 2
    );
    NEW.bank_fee := ROUND(
      NEW.grand_total - (NEW.lawyer_gross_amount + (NEW.lawyer_gross_amount * 0.06)), 2
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_calculate_appointment_pricing ON public.appointments;
CREATE TRIGGER trigger_calculate_appointment_pricing
  BEFORE INSERT OR UPDATE OF lawyer_net_amount
  ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.calculate_appointment_pricing();
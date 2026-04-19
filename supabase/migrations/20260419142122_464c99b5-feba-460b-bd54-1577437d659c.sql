-- Phase 2: Case Listing draft + opening fee linking

-- Add status enum support for 'draft' (already string) — no schema change needed,
-- but ensure case_listings allows 'draft' status by default for new flow.
-- Existing 'status' default is 'active'; we'll set to 'draft' from app.

-- Add iyzico_token to case_listing_fees if missing (already exists in schema)
-- Just verify column exists by adding only if missing
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='case_listing_fees' AND column_name='iyzico_token'
  ) THEN
    ALTER TABLE public.case_listing_fees ADD COLUMN iyzico_token TEXT;
  END IF;
END $$;

-- Index for fast webhook lookup by token
CREATE INDEX IF NOT EXISTS idx_case_listing_fees_iyzico_token
  ON public.case_listing_fees(iyzico_token)
  WHERE iyzico_token IS NOT NULL;

-- Trigger: when case_listing_fees.status -> 'paid', activate the linked case_listing
CREATE OR REPLACE FUNCTION public.activate_case_listing_on_fee_paid()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'paid' AND (OLD.status IS DISTINCT FROM 'paid') AND NEW.case_listing_id IS NOT NULL THEN
    UPDATE public.case_listings
    SET status = 'active', updated_at = now()
    WHERE id = NEW.case_listing_id AND status = 'draft';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_activate_case_listing_on_fee_paid ON public.case_listing_fees;
CREATE TRIGGER trg_activate_case_listing_on_fee_paid
  AFTER UPDATE ON public.case_listing_fees
  FOR EACH ROW
  EXECUTE FUNCTION public.activate_case_listing_on_fee_paid();

-- Auto-refund: if 48 hours pass with no lawyer applications, mark fee as eligible_for_refund
-- (actual refund handled by edge function / pg_cron in later phase)
CREATE OR REPLACE FUNCTION public.check_case_listing_refund_eligibility()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.case_listing_fees clf
  SET status = 'eligible_for_refund', updated_at = now()
  WHERE clf.status = 'paid'
    AND clf.paid_at < now() - interval '48 hours'
    AND NOT EXISTS (
      SELECT 1 FROM public.case_applications ca
      WHERE ca.case_listing_id = clf.case_listing_id
    );
END;
$$;
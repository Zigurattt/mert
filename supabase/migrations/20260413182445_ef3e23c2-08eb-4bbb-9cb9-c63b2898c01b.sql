
-- Add max installment count to lawyer payment plans (lawyer sets this)
ALTER TABLE public.lawyer_payment_plans
ADD COLUMN IF NOT EXISTS max_installment_count integer NOT NULL DEFAULT 1;

-- Add client's installment selection to installment_payments
ALTER TABLE public.installment_payments
ADD COLUMN IF NOT EXISTS selected_installment_count integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS selected_bank text;

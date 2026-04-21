-- Subscription invoices: ek kolonlar
ALTER TABLE public.subscription_invoices
  ADD COLUMN IF NOT EXISTS billing_period TEXT DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS idempotency_key TEXT,
  ADD COLUMN IF NOT EXISTS iyzico_token TEXT,
  ADD COLUMN IF NOT EXISTS iyzico_payment_id TEXT,
  ADD COLUMN IF NOT EXISTS plan TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS subscription_invoices_idempotency_key_uniq
  ON public.subscription_invoices(idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS subscription_invoices_iyzico_payment_uniq
  ON public.subscription_invoices(iyzico_payment_id)
  WHERE iyzico_payment_id IS NOT NULL;

-- Lawyer subscriptions: ek kolonlar
ALTER TABLE public.lawyer_subscriptions
  ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_invoice_id UUID,
  ADD COLUMN IF NOT EXISTS billing_period TEXT DEFAULT 'monthly';
-- Phase 5A: EFT payment requests (mock + webhook target)
CREATE TABLE IF NOT EXISTS public.eft_payment_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('installment','case_listing_fee','urgent_consultation','payment_request','micro_service','appointment_deposit')),
  target_id UUID NOT NULL,
  amount NUMERIC NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'awaiting_transfer' CHECK (status IN ('awaiting_transfer','paid','expired','amount_mismatch','cancelled')),
  recipient_iban TEXT,
  recipient_name TEXT,
  recipient_bank TEXT,
  sender_iban TEXT,
  sender_name TEXT,
  transfer_reference TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '48 hours'),
  paid_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_eft_reference ON public.eft_payment_requests(reference_code);
CREATE INDEX IF NOT EXISTS idx_eft_user ON public.eft_payment_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_eft_status ON public.eft_payment_requests(status);
CREATE INDEX IF NOT EXISTS idx_eft_target ON public.eft_payment_requests(target_type, target_id);

ALTER TABLE public.eft_payment_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own EFT requests"
ON public.eft_payment_requests FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users create own EFT requests"
ON public.eft_payment_requests FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all EFT requests"
ON public.eft_payment_requests FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_eft_requests_updated_at
BEFORE UPDATE ON public.eft_payment_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Phase 5B: Micro service requests (fixed-fee fast services)
CREATE TABLE IF NOT EXISTS public.micro_service_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL CHECK (service_type IN ('CONSULTATION_BASIC','CONSULTATION_EXPRESS','PETITION','CONTRACT_LEASE')),
  lawyer_net_amount NUMERIC NOT NULL,
  platform_fee NUMERIC NOT NULL,
  bank_fee NUMERIC NOT NULL,
  grand_total NUMERIC NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment','in_progress','delivered','completed','cancelled','refunded')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded','failed')),
  iyzico_token TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  delivery_notes TEXT,
  delivery_file_path TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_micro_client ON public.micro_service_requests(client_id);
CREATE INDEX IF NOT EXISTS idx_micro_lawyer ON public.micro_service_requests(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_micro_status ON public.micro_service_requests(status);
CREATE INDEX IF NOT EXISTS idx_micro_iyzico ON public.micro_service_requests(iyzico_token);

ALTER TABLE public.micro_service_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients view own micro service requests"
ON public.micro_service_requests FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = micro_service_requests.client_id AND c.user_id = auth.uid())
);

CREATE POLICY "Lawyers view assigned micro service requests"
ON public.micro_service_requests FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = micro_service_requests.lawyer_id AND l.user_id = auth.uid())
);

CREATE POLICY "Clients create own micro service requests"
ON public.micro_service_requests FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = micro_service_requests.client_id AND c.user_id = auth.uid())
);

CREATE POLICY "Lawyers update assigned micro service requests"
ON public.micro_service_requests FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = micro_service_requests.lawyer_id AND l.user_id = auth.uid())
);

CREATE POLICY "Admins manage all micro service requests"
ON public.micro_service_requests FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_micro_service_updated_at
BEFORE UPDATE ON public.micro_service_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Notify lawyer when a new paid micro service comes in
CREATE OR REPLACE FUNCTION public.notify_lawyer_on_micro_service_paid()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.payment_status = 'paid' AND (OLD.payment_status IS DISTINCT FROM 'paid') THEN
    NEW.status := 'in_progress';
    NEW.paid_at := now();
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    SELECT l.user_id,
           '⚡ Yeni Hızlı Hizmet Talebi',
           'Müvekkil ödemeyi tamamladı. Hizmet türü: ' || NEW.service_type || '. Hemen başlayın.',
           'micro_service_paid', NEW.id, 'micro_service_request'
    FROM public.lawyers l WHERE l.id = NEW.lawyer_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER notify_micro_service_paid
BEFORE UPDATE ON public.micro_service_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_lawyer_on_micro_service_paid();
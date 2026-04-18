
CREATE TABLE public.client_payment_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL DEFAULT 'Hukuki danışmanlık ücreti',
  status TEXT NOT NULL DEFAULT 'pending',
  iyzico_token TEXT,
  paid_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cpr_client ON public.client_payment_requests(client_id, status);
CREATE INDEX idx_cpr_lawyer ON public.client_payment_requests(lawyer_id, status);

ALTER TABLE public.client_payment_requests ENABLE ROW LEVEL SECURITY;

-- Lawyer: kendi taleplerini görebilir
CREATE POLICY "Lawyer reads own payment requests"
ON public.client_payment_requests FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = client_payment_requests.lawyer_id
    AND l.user_id = auth.uid()
  )
);

-- Lawyer: kendi adına talep oluşturabilir
CREATE POLICY "Lawyer creates own payment requests"
ON public.client_payment_requests FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = client_payment_requests.lawyer_id
    AND l.user_id = auth.uid()
  )
);

-- Lawyer: kendi taleplerini iptal/güncelleme yapabilir
CREATE POLICY "Lawyer updates own payment requests"
ON public.client_payment_requests FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = client_payment_requests.lawyer_id
    AND l.user_id = auth.uid()
  )
);

-- Müvekkil: kendisi için oluşturulan talepleri görebilir
CREATE POLICY "Client reads own payment requests"
ON public.client_payment_requests FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.clients c
    WHERE c.id = client_payment_requests.client_id
    AND c.user_id = auth.uid()
  )
);

CREATE TRIGGER trg_cpr_updated_at
BEFORE UPDATE ON public.client_payment_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

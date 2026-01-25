-- Avukat tarafından belirlenen ödeme planları tablosu
CREATE TABLE public.lawyer_payment_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL,
  total_amount NUMERIC NOT NULL,
  upfront_amount NUMERIC NOT NULL DEFAULT 0,
  installment_count INTEGER NOT NULL DEFAULT 1,
  installment_amount NUMERIC NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'credit_card', -- 'credit_card', 'bank_transfer', 'mixed'
  bank_transfer_enabled BOOLEAN NOT NULL DEFAULT false,
  bank_details JSONB, -- {bank_name, iban, account_holder}
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'active', 'completed', 'cancelled'
  client_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Taksit ödemeleri tablosu
CREATE TABLE public.installment_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  payment_plan_id UUID NOT NULL REFERENCES public.lawyer_payment_plans(id) ON DELETE CASCADE,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  client_id UUID NOT NULL,
  installment_number INTEGER NOT NULL,
  amount NUMERIC NOT NULL,
  due_date DATE NOT NULL,
  payment_method TEXT, -- 'credit_card', 'bank_transfer'
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'overdue', 'cancelled'
  paid_at TIMESTAMPTZ,
  transaction_id UUID REFERENCES public.payment_transactions(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Havale/EFT dekont yüklemeleri tablosu
CREATE TABLE public.bank_transfer_receipts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  installment_payment_id UUID REFERENCES public.installment_payments(id) ON DELETE CASCADE,
  payment_plan_id UUID REFERENCES public.lawyer_payment_plans(id) ON DELETE CASCADE,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  client_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  transfer_date DATE,
  sender_name TEXT,
  sender_iban TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'lawyer_approved', 'admin_approved', 'rejected'
  lawyer_verified BOOLEAN DEFAULT false,
  lawyer_verified_at TIMESTAMPTZ,
  lawyer_verified_by UUID,
  admin_verified BOOLEAN DEFAULT false,
  admin_verified_at TIMESTAMPTZ,
  admin_verified_by UUID,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS politikaları
ALTER TABLE public.lawyer_payment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.installment_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_transfer_receipts ENABLE ROW LEVEL SECURITY;

-- lawyer_payment_plans RLS
CREATE POLICY "Lawyers can view their own payment plans"
  ON public.lawyer_payment_plans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.lawyers l
      WHERE l.id = lawyer_payment_plans.lawyer_id AND l.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      JOIN public.clients c ON c.id = a.client_id
      WHERE a.id = lawyer_payment_plans.appointment_id AND c.user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Lawyers can create payment plans"
  ON public.lawyer_payment_plans FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.lawyers l
      WHERE l.id = lawyer_payment_plans.lawyer_id AND l.user_id = auth.uid()
    )
  );

CREATE POLICY "Lawyers can update their own payment plans"
  ON public.lawyer_payment_plans FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.lawyers l
      WHERE l.id = lawyer_payment_plans.lawyer_id AND l.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      JOIN public.clients c ON c.id = a.client_id
      WHERE a.id = lawyer_payment_plans.appointment_id AND c.user_id = auth.uid()
    )
  );

-- installment_payments RLS
CREATE POLICY "Users can view their installments"
  ON public.installment_payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = installment_payments.client_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.lawyer_payment_plans lpp
      JOIN public.lawyers l ON l.id = lpp.lawyer_id
      WHERE lpp.id = installment_payments.payment_plan_id AND l.user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Users can update their installments"
  ON public.installment_payments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.lawyer_payment_plans lpp
      JOIN public.lawyers l ON l.id = lpp.lawyer_id
      WHERE lpp.id = installment_payments.payment_plan_id AND l.user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Users can update installment status"
  ON public.installment_payments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = installment_payments.client_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.lawyer_payment_plans lpp
      JOIN public.lawyers l ON l.id = lpp.lawyer_id
      WHERE lpp.id = installment_payments.payment_plan_id AND l.user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

-- bank_transfer_receipts RLS
CREATE POLICY "Users can view their receipts"
  ON public.bank_transfer_receipts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = bank_transfer_receipts.client_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      JOIN public.lawyers l ON l.id = a.lawyer_id
      WHERE a.id = bank_transfer_receipts.appointment_id AND l.user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

CREATE POLICY "Clients can upload receipts"
  ON public.bank_transfer_receipts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = bank_transfer_receipts.client_id AND c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update receipts"
  ON public.bank_transfer_receipts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.clients c
      WHERE c.id = bank_transfer_receipts.client_id AND c.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.appointments a
      JOIN public.lawyers l ON l.id = a.lawyer_id
      WHERE a.id = bank_transfer_receipts.appointment_id AND l.user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

-- Trigger for updated_at
CREATE TRIGGER update_lawyer_payment_plans_updated_at
  BEFORE UPDATE ON public.lawyer_payment_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_installment_payments_updated_at
  BEFORE UPDATE ON public.installment_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bank_transfer_receipts_updated_at
  BEFORE UPDATE ON public.bank_transfer_receipts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Index for faster lookups
CREATE INDEX idx_lawyer_payment_plans_appointment ON public.lawyer_payment_plans(appointment_id);
CREATE INDEX idx_lawyer_payment_plans_lawyer ON public.lawyer_payment_plans(lawyer_id);
CREATE INDEX idx_installment_payments_plan ON public.installment_payments(payment_plan_id);
CREATE INDEX idx_installment_payments_appointment ON public.installment_payments(appointment_id);
CREATE INDEX idx_bank_transfer_receipts_appointment ON public.bank_transfer_receipts(appointment_id);
CREATE INDEX idx_bank_transfer_receipts_status ON public.bank_transfer_receipts(status);
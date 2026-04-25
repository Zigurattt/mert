-- Müvekkilin asıl dava ücreti için oluşturduğu plan tasarıları/önerileri
CREATE TABLE public.payment_plan_proposals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE SET NULL,
  application_id UUID REFERENCES public.case_applications(id) ON DELETE SET NULL,
  case_listing_id UUID REFERENCES public.case_listings(id) ON DELETE SET NULL,
  case_title TEXT,
  status TEXT NOT NULL DEFAULT 'draft', -- draft | proposed | accepted | rejected | withdrawn
  total_amount NUMERIC NOT NULL DEFAULT 0,
  down_payment NUMERIC NOT NULL DEFAULT 0,
  down_payment_mode TEXT NOT NULL DEFAULT 'percent', -- 'percent' | 'amount'
  down_payment_value NUMERIC NOT NULL DEFAULT 0,
  installments INTEGER NOT NULL DEFAULT 1,
  payment_method TEXT NOT NULL DEFAULT 'mixed', -- credit | eft | mixed
  custom_eft_amount NUMERIC NOT NULL DEFAULT 0,
  plan_rows JSONB NOT NULL DEFAULT '[]'::jsonb,
  client_note TEXT,
  lawyer_response_note TEXT,
  proposed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ppp_client ON public.payment_plan_proposals(client_id);
CREATE INDEX idx_ppp_lawyer ON public.payment_plan_proposals(lawyer_id);
CREATE INDEX idx_ppp_application ON public.payment_plan_proposals(application_id);
CREATE INDEX idx_ppp_status ON public.payment_plan_proposals(status);

ALTER TABLE public.payment_plan_proposals ENABLE ROW LEVEL SECURITY;

-- Müvekkil kendi tasarılarını görebilir/yönetebilir
CREATE POLICY "Clients view own proposals"
ON public.payment_plan_proposals FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
);

CREATE POLICY "Clients insert own proposals"
ON public.payment_plan_proposals FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
);

CREATE POLICY "Clients update own draft/proposed"
ON public.payment_plan_proposals FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
  AND status IN ('draft','proposed','withdrawn')
);

CREATE POLICY "Clients delete own draft"
ON public.payment_plan_proposals FOR DELETE
USING (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
  AND status = 'draft'
);

-- Avukat kendisine yapılan önerileri görebilir/yanıtlayabilir (proposed/accepted/rejected)
CREATE POLICY "Lawyer view proposals to them"
ON public.payment_plan_proposals FOR SELECT
USING (
  status <> 'draft'
  AND EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid())
);

CREATE POLICY "Lawyer respond to proposals"
ON public.payment_plan_proposals FOR UPDATE
USING (
  status = 'proposed'
  AND EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid())
);

-- Admin tam erişim
CREATE POLICY "Admins manage proposals"
ON public.payment_plan_proposals FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- updated_at trigger
CREATE TRIGGER trg_ppp_updated_at
BEFORE UPDATE ON public.payment_plan_proposals
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Bildirim tetikleyici: status değişimlerinde her iki tarafa bildirim
CREATE OR REPLACE FUNCTION public.notify_payment_plan_proposal_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_client_user UUID;
  v_lawyer_user UUID;
BEGIN
  SELECT user_id INTO v_client_user FROM public.clients WHERE id = NEW.client_id;
  IF NEW.lawyer_id IS NOT NULL THEN
    SELECT user_id INTO v_lawyer_user FROM public.lawyers WHERE id = NEW.lawyer_id;
  END IF;

  -- draft -> proposed: avukata bildirim
  IF TG_OP = 'UPDATE' AND OLD.status = 'draft' AND NEW.status = 'proposed' AND v_lawyer_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (v_lawyer_user,
      '📝 Yeni Ödeme Planı Önerisi',
      'Müvekkilden yeni bir ödeme planı önerisi geldi. İncelemek için panele gidin.',
      'payment_plan_proposal', NEW.id, 'payment_plan_proposal');
  END IF;

  -- proposed -> accepted/rejected: müvekkile bildirim
  IF TG_OP = 'UPDATE' AND OLD.status = 'proposed' AND NEW.status IN ('accepted','rejected') AND v_client_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (v_client_user,
      CASE WHEN NEW.status='accepted' THEN '✅ Plan Öneriniz Onaylandı' ELSE '❌ Plan Öneriniz Reddedildi' END,
      CASE WHEN NEW.status='accepted'
           THEN 'Avukatınız ödeme planı önerinizi onayladı.'
           ELSE COALESCE('Avukatınız öneriyi reddetti. Not: ' || NEW.lawyer_response_note, 'Avukatınız öneriyi reddetti.') END,
      'payment_plan_proposal', NEW.id, 'payment_plan_proposal');
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_ppp_notify
AFTER UPDATE ON public.payment_plan_proposals
FOR EACH ROW EXECUTE FUNCTION public.notify_payment_plan_proposal_changes();
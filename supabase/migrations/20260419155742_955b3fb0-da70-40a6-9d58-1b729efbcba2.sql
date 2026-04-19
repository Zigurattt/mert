-- ============================================================================
-- PHASE 3: 999 TL EKSPRES DANIŞMANLIK
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.urgent_consultations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id           UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  specialization      TEXT NOT NULL,
  description         TEXT,
  lawyer_net_amount   NUMERIC NOT NULL DEFAULT 4000,
  platform_fee        NUMERIC NOT NULL DEFAULT 999,
  bank_fee            NUMERIC NOT NULL DEFAULT 0,
  grand_total         NUMERIC NOT NULL,
  iyzico_token        TEXT,
  payment_status      TEXT NOT NULL DEFAULT 'pending',
  paid_at             TIMESTAMPTZ,
  status              TEXT NOT NULL DEFAULT 'awaiting_payment',
  broadcast_started_at TIMESTAMPTZ,
  expires_at          TIMESTAMPTZ,
  matched_lawyer_id   UUID REFERENCES public.lawyers(id),
  matched_at          TIMESTAMPTZ,
  appointment_id      UUID REFERENCES public.appointments(id),
  refunded_at         TIMESTAMPTZ,
  refund_reason       TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_urgent_client          ON public.urgent_consultations(client_id);
CREATE INDEX IF NOT EXISTS idx_urgent_status          ON public.urgent_consultations(status);
CREATE INDEX IF NOT EXISTS idx_urgent_expires         ON public.urgent_consultations(expires_at);
CREATE INDEX IF NOT EXISTS idx_urgent_iyzico_token    ON public.urgent_consultations(iyzico_token);
CREATE INDEX IF NOT EXISTS idx_urgent_specialization  ON public.urgent_consultations(specialization);

ALTER TABLE public.urgent_consultations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Client views own urgent consultations"
ON public.urgent_consultations FOR SELECT
USING (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = urgent_consultations.client_id AND c.user_id = auth.uid()));

CREATE POLICY "Client creates own urgent consultations"
ON public.urgent_consultations FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = urgent_consultations.client_id AND c.user_id = auth.uid()));

CREATE POLICY "Lawyers view broadcasting in their specialization"
ON public.urgent_consultations FOR SELECT
USING (
  status = 'broadcasting'
  AND EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.user_id = auth.uid()
      AND (l.specialization = urgent_consultations.specialization
           OR urgent_consultations.specialization = ANY(string_to_array(l.specialization, ',')))
  )
);

CREATE POLICY "Matched lawyer views own urgent consultation"
ON public.urgent_consultations FOR SELECT
USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = urgent_consultations.matched_lawyer_id AND l.user_id = auth.uid()));

CREATE POLICY "Client cancels own urgent consultation"
ON public.urgent_consultations FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.clients c WHERE c.id = urgent_consultations.client_id AND c.user_id = auth.uid())
  AND status IN ('awaiting_payment', 'broadcasting')
);

CREATE POLICY "Admin manages urgent consultations"
ON public.urgent_consultations FOR ALL
USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_urgent_consultations_updated_at
BEFORE UPDATE ON public.urgent_consultations
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.start_urgent_broadcast_on_paid()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.payment_status = 'paid' AND (OLD.payment_status IS DISTINCT FROM 'paid') THEN
    NEW.status := 'broadcasting';
    NEW.broadcast_started_at := now();
    NEW.expires_at := now() + interval '30 minutes';
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    SELECT l.user_id,
           '🚨 ACİL: 30 Dakika İçinde Görüşme',
           'Yeni acil danışmanlık talebi (' || NEW.specialization || '). Hızlı kabul edin.',
           'urgent_consultation', NEW.id, 'urgent_consultation'
    FROM public.lawyers l
    WHERE l.specialization = NEW.specialization
       OR NEW.specialization = ANY(string_to_array(l.specialization, ','));
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_urgent_broadcast_on_paid
BEFORE UPDATE ON public.urgent_consultations
FOR EACH ROW EXECUTE FUNCTION public.start_urgent_broadcast_on_paid();

CREATE OR REPLACE FUNCTION public.accept_urgent_consultation(p_urgent_id UUID)
RETURNS TABLE(success BOOLEAN, message TEXT, urgent_id UUID)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_lawyer_id UUID; v_updated INTEGER;
BEGIN
  SELECT id INTO v_lawyer_id FROM public.lawyers WHERE user_id = auth.uid();
  IF v_lawyer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Sadece avukatlar kabul edebilir.'::TEXT, p_urgent_id; RETURN;
  END IF;

  UPDATE public.urgent_consultations
  SET status = 'matched', matched_lawyer_id = v_lawyer_id, matched_at = now(), updated_at = now()
  WHERE id = p_urgent_id AND status = 'broadcasting' AND expires_at > now() AND matched_lawyer_id IS NULL;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated = 0 THEN
    RETURN QUERY SELECT false, 'Bu talep zaten alındı veya süresi doldu.'::TEXT, p_urgent_id; RETURN;
  END IF;

  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  SELECT c.user_id, '✅ Avukat Bulundu!',
         'Acil danışmanlık talebiniz kabul edildi. Görüşme bağlantısı için tıklayın.',
         'urgent_matched', uc.id, 'urgent_consultation'
  FROM public.urgent_consultations uc
  JOIN public.clients c ON c.id = uc.client_id WHERE uc.id = p_urgent_id;

  RETURN QUERY SELECT true, 'Talep kabul edildi.'::TEXT, p_urgent_id;
END; $$;

CREATE OR REPLACE FUNCTION public.expire_urgent_consultations()
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count INTEGER;
BEGIN
  WITH expired AS (
    UPDATE public.urgent_consultations
    SET status = 'expired', updated_at = now()
    WHERE status = 'broadcasting' AND expires_at < now() AND matched_lawyer_id IS NULL
    RETURNING id, client_id
  )
  SELECT COUNT(*) INTO v_count FROM expired;

  INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
  SELECT c.user_id, '⚠️ Acil Talep Süresi Doldu',
         '30 dakika içinde uygun avukat bulunamadı. Ödemeniz iade işlemine alınmıştır.',
         'urgent_expired', uc.id, 'urgent_consultation'
  FROM public.urgent_consultations uc
  JOIN public.clients c ON c.id = uc.client_id
  WHERE uc.status = 'expired' AND uc.refunded_at IS NULL AND uc.payment_status = 'paid';

  RETURN v_count;
END; $$;
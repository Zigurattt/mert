
-- Fix lawyer_reviews policies using actual column names
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='lawyer_reviews' AND policyname='Public reviews viewable by all') THEN
    CREATE POLICY "Public reviews viewable by all"
      ON public.lawyer_reviews FOR SELECT
      USING (
        is_published = true
        OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid())
        OR public.is_admin(auth.uid())
      );
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='lawyer_reviews' AND policyname='Clients can insert own reviews') THEN
    CREATE POLICY "Clients can insert own reviews"
      ON public.lawyer_reviews FOR INSERT
      WITH CHECK (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='lawyer_reviews' AND policyname='Clients can update own reviews') THEN
    CREATE POLICY "Clients can update own reviews"
      ON public.lawyer_reviews FOR UPDATE
      USING (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='update_lawyer_reviews_updated_at') THEN
    CREATE TRIGGER update_lawyer_reviews_updated_at
      BEFORE UPDATE ON public.lawyer_reviews
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- payment_disputes
CREATE TABLE IF NOT EXISTS public.payment_disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  resolution_note TEXT,
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  amount NUMERIC(12,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_disputes ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_disputes' AND policyname='Clients can view own disputes') THEN
    CREATE POLICY "Clients can view own disputes"
      ON public.payment_disputes FOR SELECT
      USING (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_disputes' AND policyname='Clients can create disputes') THEN
    CREATE POLICY "Clients can create disputes"
      ON public.payment_disputes FOR INSERT
      WITH CHECK (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_id AND c.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_disputes' AND policyname='Lawyers can view disputes on their appointments') THEN
    CREATE POLICY "Lawyers can view disputes on their appointments"
      ON public.payment_disputes FOR SELECT
      USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = lawyer_id AND l.user_id = auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='payment_disputes' AND policyname='Admins can manage all disputes') THEN
    CREATE POLICY "Admins can manage all disputes"
      ON public.payment_disputes FOR ALL
      USING (public.is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname='update_payment_disputes_updated_at') THEN
    CREATE TRIGGER update_payment_disputes_updated_at
      BEFORE UPDATE ON public.payment_disputes
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Pricing trigger on appointments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_calculate_appointment_pricing'
      AND tgrelid = 'public.appointments'::regclass
  ) THEN
    CREATE TRIGGER trg_calculate_appointment_pricing
      BEFORE INSERT OR UPDATE OF lawyer_net_amount ON public.appointments
      FOR EACH ROW EXECUTE FUNCTION public.calculate_appointment_pricing();
  END IF;
END $$;

-- Phase 4: Friday weekly payout automation

-- 1. lawyer_payout_batches: weekly batch records
CREATE TABLE IF NOT EXISTS public.lawyer_payout_batches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  gross_amount NUMERIC NOT NULL DEFAULT 0,
  platform_fee_total NUMERIC NOT NULL DEFAULT 0,
  bank_fee_total NUMERIC NOT NULL DEFAULT 0,
  net_payout_amount NUMERIC NOT NULL DEFAULT 0,
  item_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','approved','transferred','failed','cancelled')),
  iban TEXT,
  bank_name TEXT,
  transfer_reference TEXT,
  transfer_receipt_path TEXT,
  approved_by UUID,
  approved_at TIMESTAMP WITH TIME ZONE,
  transferred_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (lawyer_id, week_start)
);

CREATE INDEX IF NOT EXISTS idx_payout_batches_lawyer ON public.lawyer_payout_batches(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_payout_batches_status ON public.lawyer_payout_batches(status);
CREATE INDEX IF NOT EXISTS idx_payout_batches_week ON public.lawyer_payout_batches(week_start, week_end);

-- 2. lawyer_payout_batch_items: individual lines per batch
CREATE TABLE IF NOT EXISTS public.lawyer_payout_batch_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES public.lawyer_payout_batches(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('appointment','installment','urgent_consultation','quick_payment','case_listing_fee')),
  source_id UUID NOT NULL,
  appointment_id UUID,
  amount NUMERIC NOT NULL,
  description TEXT,
  released_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (source_type, source_id)
);

CREATE INDEX IF NOT EXISTS idx_payout_items_batch ON public.lawyer_payout_batch_items(batch_id);
CREATE INDEX IF NOT EXISTS idx_payout_items_appointment ON public.lawyer_payout_batch_items(appointment_id);

-- 3. RLS
ALTER TABLE public.lawyer_payout_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_payout_batch_items ENABLE ROW LEVEL SECURITY;

-- Lawyers can view their own batches
CREATE POLICY "Lawyers view own payout batches"
ON public.lawyer_payout_batches
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_payout_batches.lawyer_id
    AND l.user_id = auth.uid()
  )
);

CREATE POLICY "Admins manage payout batches"
ON public.lawyer_payout_batches
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Lawyers view own payout items"
ON public.lawyer_payout_batch_items
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.lawyer_payout_batches b
    JOIN public.lawyers l ON l.id = b.lawyer_id
    WHERE b.id = lawyer_payout_batch_items.batch_id
    AND l.user_id = auth.uid()
  )
);

CREATE POLICY "Admins manage payout items"
ON public.lawyer_payout_batch_items
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 4. Trigger: updated_at
CREATE TRIGGER update_payout_batches_updated_at
BEFORE UPDATE ON public.lawyer_payout_batches
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Build batches: aggregates released funds for the week
CREATE OR REPLACE FUNCTION public.build_weekly_payout_batches(p_week_start DATE DEFAULT NULL)
RETURNS TABLE(batch_id UUID, lawyer_id UUID, net_payout_amount NUMERIC, item_count INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_week_start DATE;
  v_week_end DATE;
  r RECORD;
  v_batch_id UUID;
BEGIN
  -- Default: previous Friday → current Thursday
  IF p_week_start IS NULL THEN
    v_week_start := (now()::date - ((EXTRACT(DOW FROM now())::INT + 2) % 7));
  ELSE
    v_week_start := p_week_start;
  END IF;
  v_week_end := v_week_start + INTERVAL '6 days';

  -- Aggregate eligible appointments per lawyer
  FOR r IN
    SELECT 
      a.lawyer_id,
      SUM(COALESCE(a.lawyer_net_amount, 0)) AS net_total,
      SUM(COALESCE(a.lawyer_gross_amount, a.lawyer_net_amount, 0)) AS gross_total,
      SUM(COALESCE(a.platform_fee, 0) + COALESCE(a.lawyer_gross_amount - a.lawyer_net_amount, 0)) AS platform_fee_total,
      SUM(COALESCE(a.bank_fee, 0)) AS bank_fee_total,
      COUNT(*) AS item_count,
      array_agg(a.id) AS appointment_ids
    FROM public.appointments a
    WHERE a.payment_release_status = 'released'
      AND a.status = 'completed'
      AND a.auto_release_date::date BETWEEN v_week_start AND v_week_end
      AND NOT EXISTS (
        SELECT 1 FROM public.lawyer_payout_batch_items it
        WHERE it.source_type = 'appointment' AND it.source_id = a.id
      )
    GROUP BY a.lawyer_id
  LOOP
    -- Pull lawyer IBAN
    INSERT INTO public.lawyer_payout_batches (
      lawyer_id, week_start, week_end,
      gross_amount, platform_fee_total, bank_fee_total,
      net_payout_amount, item_count, status,
      iban, bank_name
    )
    SELECT
      r.lawyer_id, v_week_start, v_week_end,
      r.gross_total, r.platform_fee_total, r.bank_fee_total,
      r.net_total, r.item_count, 'queued',
      lfp.iban, lfp.bank_name
    FROM public.lawyers l
    LEFT JOIN public.lawyer_financial_profiles lfp ON lfp.lawyer_id = l.id
    WHERE l.id = r.lawyer_id
    ON CONFLICT (lawyer_id, week_start) DO UPDATE
      SET gross_amount = lawyer_payout_batches.gross_amount + EXCLUDED.gross_amount,
          platform_fee_total = lawyer_payout_batches.platform_fee_total + EXCLUDED.platform_fee_total,
          bank_fee_total = lawyer_payout_batches.bank_fee_total + EXCLUDED.bank_fee_total,
          net_payout_amount = lawyer_payout_batches.net_payout_amount + EXCLUDED.net_payout_amount,
          item_count = lawyer_payout_batches.item_count + EXCLUDED.item_count,
          updated_at = now()
    RETURNING id INTO v_batch_id;

    -- Insert item lines
    INSERT INTO public.lawyer_payout_batch_items (batch_id, source_type, source_id, appointment_id, amount, description, released_at)
    SELECT v_batch_id, 'appointment', a.id, a.id, COALESCE(a.lawyer_net_amount,0), 'Hakediş - randevu', a.auto_release_date
    FROM public.appointments a
    WHERE a.id = ANY(r.appointment_ids)
    ON CONFLICT (source_type, source_id) DO NOTHING;

    -- Notify lawyer
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    SELECT l.user_id,
           '💰 Haftalık Hakediş Hazır',
           'Bu hafta için hakedişiniz: ' || ROUND(r.net_total, 2) || ' TL. Cuma günü IBAN''ınıza transfer edilecektir.',
           'payout_queued', v_batch_id, 'payout_batch'
    FROM public.lawyers l WHERE l.id = r.lawyer_id;

    RETURN QUERY SELECT v_batch_id, r.lawyer_id, r.net_total, r.item_count::INT;
  END LOOP;
END;
$$;

-- 6. Mark batch as transferred
CREATE OR REPLACE FUNCTION public.mark_payout_transferred(
  p_batch_id UUID,
  p_transfer_reference TEXT,
  p_receipt_path TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE v_lawyer_user UUID;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can mark payouts as transferred';
  END IF;

  UPDATE public.lawyer_payout_batches
  SET status = 'transferred',
      transferred_at = now(),
      transfer_reference = p_transfer_reference,
      transfer_receipt_path = COALESCE(p_receipt_path, transfer_receipt_path),
      notes = COALESCE(p_notes, notes),
      approved_by = auth.uid(),
      approved_at = COALESCE(approved_at, now()),
      updated_at = now()
  WHERE id = p_batch_id AND status IN ('queued','approved');

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  SELECT l.user_id INTO v_lawyer_user
  FROM public.lawyer_payout_batches b
  JOIN public.lawyers l ON l.id = b.lawyer_id
  WHERE b.id = p_batch_id;

  IF v_lawyer_user IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id, related_type)
    VALUES (
      v_lawyer_user,
      '✅ Hakediş Transferi Tamamlandı',
      'Hakedişiniz IBAN''ınıza transfer edildi. Referans: ' || p_transfer_reference,
      'payout_transferred',
      p_batch_id,
      'payout_batch'
    );
  END IF;

  RETURN TRUE;
END;
$$;
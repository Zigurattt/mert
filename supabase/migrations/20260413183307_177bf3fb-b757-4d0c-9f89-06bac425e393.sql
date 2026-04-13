
-- Add linked step columns to installment_payments
ALTER TABLE public.installment_payments
ADD COLUMN IF NOT EXISTS linked_step_id uuid REFERENCES public.case_file_steps(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS linked_step_title text;

-- Create trigger function: when a case_file_step is completed, unlock linked payment
CREATE OR REPLACE FUNCTION public.unlock_payment_on_step_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only fire when step is marked completed
  IF NEW.is_completed = true AND (OLD.is_completed IS DISTINCT FROM true) THEN
    UPDATE public.installment_payments
    SET status = 'payable', updated_at = now()
    WHERE linked_step_id = NEW.id
      AND status = 'pending';
  END IF;
  RETURN NEW;
END;
$$;

-- Attach trigger to case_file_steps
DROP TRIGGER IF EXISTS trg_unlock_payment_on_step ON public.case_file_steps;
CREATE TRIGGER trg_unlock_payment_on_step
  AFTER UPDATE ON public.case_file_steps
  FOR EACH ROW
  EXECUTE FUNCTION public.unlock_payment_on_step_completion();

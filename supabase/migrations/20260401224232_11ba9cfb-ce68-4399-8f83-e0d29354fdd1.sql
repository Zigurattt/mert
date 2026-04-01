-- Add auto_release_date column to appointments
ALTER TABLE public.appointments
ADD COLUMN IF NOT EXISTS auto_release_date TIMESTAMPTZ DEFAULT NULL;

-- Create index for the auto-release cron job to efficiently find releasable appointments
CREATE INDEX IF NOT EXISTS idx_appointments_auto_release
ON public.appointments (auto_release_date)
WHERE auto_release_date IS NOT NULL AND payment_release_status IS DISTINCT FROM 'released';

-- Trigger: when status changes to 'completed', set auto_release_date to 48h later
CREATE OR REPLACE FUNCTION public.set_auto_release_date()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM 'completed') THEN
    NEW.auto_release_date := now() + interval '48 hours';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_auto_release_date ON public.appointments;
CREATE TRIGGER trg_set_auto_release_date
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.set_auto_release_date();

-- Backfill: set auto_release_date for already completed appointments that haven't been released
UPDATE public.appointments
SET auto_release_date = updated_at + interval '48 hours'
WHERE status = 'completed'
  AND auto_release_date IS NULL
  AND (payment_release_status IS NULL OR payment_release_status != 'released');
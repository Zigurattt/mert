-- Fix security definer issue with update_updated_at_column function
-- This function only updates timestamps and doesn't need elevated privileges

DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;

-- Recreate the function without SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- Recreate all the triggers that were dropped due to CASCADE
CREATE TRIGGER update_lawyers_updated_at
BEFORE UPDATE ON public.lawyers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_clients_updated_at
BEFORE UPDATE ON public.clients
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lawyer_availability_updated_at
BEFORE UPDATE ON public.lawyer_availability
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_google_tokens_updated_at
BEFORE UPDATE ON public.google_tokens
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_case_listings_updated_at
BEFORE UPDATE ON public.case_listings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_case_applications_updated_at
BEFORE UPDATE ON public.case_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_settings_updated_at
BEFORE UPDATE ON public.user_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lawyer_schedule_settings_updated_at
BEFORE UPDATE ON public.lawyer_schedule_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- Fix the check_daily_listing_limit function to remove unnecessary SECURITY DEFINER
-- This function only checks if a client has created a listing today, which doesn't require elevated privileges

DROP FUNCTION IF EXISTS public.check_daily_listing_limit(uuid);

-- Recreate without SECURITY DEFINER - RLS policies will handle access control
CREATE OR REPLACE FUNCTION public.check_daily_listing_limit(client_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- Check if client has already created a listing today
  -- RLS policies on case_listings will ensure proper access control
  RETURN NOT EXISTS (
    SELECT 1 
    FROM public.case_listings 
    WHERE client_id = client_uuid 
    AND DATE(created_at) = CURRENT_DATE
  );
END;
$function$;
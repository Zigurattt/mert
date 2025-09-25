-- Review and potentially fix the check_daily_listing_limit function
-- This function checks if a client has already created a listing today
-- It doesn't need SECURITY DEFINER since it only reads from case_listings table
-- with proper RLS policies

-- Drop and recreate without SECURITY DEFINER
DROP FUNCTION IF EXISTS public.check_daily_listing_limit(uuid);

CREATE OR REPLACE FUNCTION public.check_daily_listing_limit(client_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  -- Check if client has already created a listing today
  -- This function will respect RLS policies on case_listings
  RETURN NOT EXISTS (
    SELECT 1 
    FROM public.case_listings 
    WHERE client_id = client_uuid 
    AND DATE(created_at) = CURRENT_DATE
  );
END;
$function$;
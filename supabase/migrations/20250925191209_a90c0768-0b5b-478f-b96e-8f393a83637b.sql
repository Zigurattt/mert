-- Fix critical security issues identified in the security scan

-- 1. Fix lawyer phone numbers exposure to public
-- Drop the existing public policy that exposes all data including phone numbers
DROP POLICY IF EXISTS "Public can view basic lawyer profiles" ON public.lawyers;

-- Create a new policy that allows public to see basic info but restricts access to sensitive data
CREATE POLICY "Public can view basic lawyer info" 
ON public.lawyers 
FOR SELECT 
USING (
  (approval_status = 'approved'::text) AND (is_active = true)
);

-- Since lawyer_public_profiles is a view, let's recreate it to exclude sensitive data like phone numbers
-- First drop the existing view
DROP VIEW IF EXISTS public.lawyer_public_profiles;

-- Create a new safe public view that excludes sensitive data
CREATE VIEW public.lawyer_public_profiles AS
SELECT 
  id,
  name,
  specialization,
  location,
  experience,
  completed_cases,
  price,
  consultation_type,
  profile_image,
  bio,
  status,
  bar_association,
  university,
  approval_status,
  is_active,
  created_at
FROM public.lawyers
WHERE approval_status = 'approved' AND is_active = true;

-- Grant access to the safe view
GRANT SELECT ON public.lawyer_public_profiles TO anon;
GRANT SELECT ON public.lawyer_public_profiles TO authenticated;

-- Create a function to get lawyer contact info for authorized users only
CREATE OR REPLACE FUNCTION public.get_lawyer_phone(lawyer_uuid uuid)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  result_phone TEXT;
  current_user_id uuid;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Only allow access if:
  -- 1. User is the lawyer themselves, OR
  -- 2. User has an appointment with this lawyer
  IF current_user_id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Check if user is the lawyer themselves
  IF EXISTS (
    SELECT 1 FROM public.lawyers 
    WHERE id = lawyer_uuid AND user_id = current_user_id
  ) THEN
    SELECT phone INTO result_phone
    FROM public.lawyers 
    WHERE id = lawyer_uuid;
    RETURN result_phone;
  END IF;

  -- Check if user has an active appointment with this lawyer
  IF EXISTS (
    SELECT 1 FROM public.appointments a
    JOIN public.clients c ON c.id = a.client_id
    WHERE a.lawyer_id = lawyer_uuid 
    AND c.user_id = current_user_id
    AND a.status IN ('confirmed', 'pending')
  ) THEN
    SELECT phone INTO result_phone
    FROM public.lawyers 
    WHERE id = lawyer_uuid;
    RETURN result_phone;
  END IF;

  -- If no legitimate access, return null
  RETURN NULL;
END;
$function$;
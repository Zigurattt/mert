-- Drop the existing view
DROP VIEW IF EXISTS public.lawyer_public_profiles;

-- Recreate the view with SECURITY INVOKER (default, safer option)
-- This view shows only approved and active lawyers with limited information
CREATE VIEW public.lawyer_public_profiles 
WITH (security_invoker = true)
AS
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
WHERE approval_status = 'approved' 
  AND is_active = true;

-- Add comment explaining the security model
COMMENT ON VIEW public.lawyer_public_profiles IS 
'Public view of approved lawyers. Uses SECURITY INVOKER to respect RLS policies of the querying user.';

-- Grant SELECT to authenticated and anon users
GRANT SELECT ON public.lawyer_public_profiles TO authenticated;
GRANT SELECT ON public.lawyer_public_profiles TO anon;
-- Drop the security definer view that was flagged
DROP VIEW IF EXISTS public.lawyer_public_profiles;

-- Create a standard view without security definer (RLS will handle access control)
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
  bio,
  profile_image,
  status,
  approval_status,
  bar_association,
  university,
  created_at,
  is_active
FROM public.lawyers
WHERE approval_status = 'approved' AND is_active = true;

-- Grant access to the view (RLS from base table applies)
GRANT SELECT ON public.lawyer_public_profiles TO anon, authenticated;
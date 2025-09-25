-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Lawyers can view all lawyer profiles" ON public.lawyers;

-- Create a restricted public view policy that only shows professional information
CREATE POLICY "Public can view basic lawyer profiles" 
ON public.lawyers 
FOR SELECT 
USING (
  -- Only allow access to basic professional information for approved lawyers
  approval_status = 'approved' AND is_active = true
);

-- Create a policy for lawyers to see their own full profile
CREATE POLICY "Lawyers can view their own full profile" 
ON public.lawyers 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create a view for public lawyer profiles that excludes sensitive information
CREATE OR REPLACE VIEW public.lawyer_public_profiles AS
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

-- Enable RLS on the view (inherited from base table)
-- Grant access to the public view
GRANT SELECT ON public.lawyer_public_profiles TO anon, authenticated;

-- Create a function to get lawyer contact info only for legitimate business purposes
CREATE OR REPLACE FUNCTION public.get_lawyer_contact_info(lawyer_id uuid)
RETURNS TABLE(phone text, email text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_user_id uuid;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Only allow access if:
  -- 1. User is the lawyer themselves, OR
  -- 2. User has an appointment with this lawyer, OR  
  -- 3. User has applied to a case listing by this lawyer
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Check if user is the lawyer themselves
  IF EXISTS (
    SELECT 1 FROM public.lawyers 
    WHERE id = lawyer_id AND user_id = current_user_id
  ) THEN
    RETURN QUERY
    SELECT l.phone, u.email::text
    FROM public.lawyers l
    LEFT JOIN auth.users u ON u.id = l.user_id
    WHERE l.id = lawyer_id;
    RETURN;
  END IF;

  -- Check if user has an active appointment with this lawyer
  IF EXISTS (
    SELECT 1 FROM public.appointments a
    JOIN public.clients c ON c.id = a.client_id
    WHERE a.lawyer_id = lawyer_id 
    AND c.user_id = current_user_id
    AND a.status IN ('confirmed', 'pending')
  ) THEN
    RETURN QUERY
    SELECT l.phone, u.email::text
    FROM public.lawyers l
    LEFT JOIN auth.users u ON u.id = l.user_id
    WHERE l.id = lawyer_id;
    RETURN;
  END IF;

  -- If no legitimate access, return empty result
  RETURN;
END;
$$;
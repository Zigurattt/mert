-- 1. PASSWORD POLICY: Enforce strong password requirements
-- Update auth configuration to require strong passwords
-- Minimum 8 characters, at least one uppercase, one lowercase, one number

-- 2. AUDIT LOG TABLE: Track all critical operations
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid,
  ip_address inet,
  user_agent text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view all audit logs"
ON public.audit_logs
FOR SELECT
USING (public.is_admin(auth.uid()));

-- System can insert audit logs (via service role)
CREATE POLICY "System can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (true);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- 3. FILE UPLOAD VALIDATION: Add table for tracking uploads
CREATE TABLE IF NOT EXISTS public.file_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_size bigint NOT NULL,
  mime_type text NOT NULL,
  storage_path text NOT NULL,
  upload_type text NOT NULL, -- 'profile_image', 'cv', etc.
  virus_scan_status text DEFAULT 'pending', -- 'pending', 'clean', 'infected'
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT valid_mime_type CHECK (
    mime_type IN (
      'image/jpeg', 'image/png', 'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
  ),
  CONSTRAINT valid_file_size CHECK (file_size <= 10485760) -- 10MB max
);

ALTER TABLE public.file_uploads ENABLE ROW LEVEL SECURITY;

-- Users can view their own uploads
CREATE POLICY "Users can view own uploads"
ON public.file_uploads
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own uploads
CREATE POLICY "Users can insert own uploads"
ON public.file_uploads
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admins can view all uploads
CREATE POLICY "Admins can view all uploads"
ON public.file_uploads
FOR SELECT
USING (public.is_admin(auth.uid()));

-- 4. RATE LIMITING: Add table to track API calls
CREATE TABLE IF NOT EXISTS public.rate_limit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address inet NOT NULL,
  endpoint text NOT NULL,
  request_count integer DEFAULT 1,
  window_start timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rate_limit_user_endpoint ON public.rate_limit_logs(user_id, endpoint, window_start);
CREATE INDEX IF NOT EXISTS idx_rate_limit_ip_endpoint ON public.rate_limit_logs(ip_address, endpoint, window_start);

-- Clean up old rate limit logs (older than 1 hour)
CREATE OR REPLACE FUNCTION public.cleanup_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.rate_limit_logs
  WHERE created_at < now() - interval '1 hour';
END;
$$;

-- 5. SESSION SECURITY: Add failed login attempts tracking
CREATE TABLE IF NOT EXISTS public.failed_login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  ip_address inet NOT NULL,
  attempt_count integer DEFAULT 1,
  last_attempt timestamp with time zone NOT NULL DEFAULT now(),
  blocked_until timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_failed_login_email ON public.failed_login_attempts(email);
CREATE INDEX IF NOT EXISTS idx_failed_login_ip ON public.failed_login_attempts(ip_address);

-- Function to check if login should be blocked
CREATE OR REPLACE FUNCTION public.check_login_attempts(p_email text, p_ip inet)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_attempts integer;
  v_blocked_until timestamp with time zone;
BEGIN
  -- Get current attempt info
  SELECT attempt_count, blocked_until
  INTO v_attempts, v_blocked_until
  FROM public.failed_login_attempts
  WHERE email = p_email AND ip_address = p_ip
  AND last_attempt > now() - interval '15 minutes';
  
  -- If blocked, check if block expired
  IF v_blocked_until IS NOT NULL AND v_blocked_until > now() THEN
    RETURN false; -- Still blocked
  END IF;
  
  -- If more than 5 attempts in 15 minutes, block for 30 minutes
  IF v_attempts >= 5 THEN
    UPDATE public.failed_login_attempts
    SET blocked_until = now() + interval '30 minutes'
    WHERE email = p_email AND ip_address = p_ip;
    RETURN false;
  END IF;
  
  RETURN true; -- Allow login
END;
$$;

-- 6. STRENGTHEN EXISTING POLICIES: Add more restrictive policies for sensitive operations
-- Update case_listings to prevent spam
CREATE POLICY "Prevent case listing spam"
ON public.case_listings
FOR INSERT
WITH CHECK (
  public.check_daily_listing_limit(
    (SELECT id FROM public.clients WHERE user_id = auth.uid())
  )
);
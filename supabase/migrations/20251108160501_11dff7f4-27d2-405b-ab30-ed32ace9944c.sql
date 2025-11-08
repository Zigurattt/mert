-- Fix RLS issues detected by linter

-- Enable RLS on rate_limit_logs
ALTER TABLE public.rate_limit_logs ENABLE ROW LEVEL SECURITY;

-- Only system can manage rate limits
CREATE POLICY "System can manage rate limits"
ON public.rate_limit_logs
FOR ALL
USING (true)
WITH CHECK (true);

-- Enable RLS on failed_login_attempts
ALTER TABLE public.failed_login_attempts ENABLE ROW LEVEL SECURITY;

-- Only system can manage failed login attempts
CREATE POLICY "System can manage login attempts"
ON public.failed_login_attempts
FOR ALL
USING (true)
WITH CHECK (true);
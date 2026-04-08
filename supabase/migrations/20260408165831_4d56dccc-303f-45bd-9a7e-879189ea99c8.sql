
-- 1. Enable RLS on lawyer_reviews
ALTER TABLE public.lawyer_reviews ENABLE ROW LEVEL SECURITY;

-- Add policies for lawyer_reviews
CREATE POLICY "Anyone can view lawyer reviews"
ON public.lawyer_reviews FOR SELECT
USING (true);

CREATE POLICY "Clients can create reviews for their appointments"
ON public.lawyer_reviews FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE a.id = lawyer_reviews.appointment_id
    AND c.user_id = auth.uid()
    AND a.status = 'completed'
  )
);

CREATE POLICY "Clients can update their own reviews"
ON public.lawyer_reviews FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE a.id = lawyer_reviews.appointment_id
    AND c.user_id = auth.uid()
  )
);

CREATE POLICY "Clients can delete their own reviews"
ON public.lawyer_reviews FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE a.id = lawyer_reviews.appointment_id
    AND c.user_id = auth.uid()
  )
);

-- 2. Fix client_balances: remove overly permissive policy, keep client read
DROP POLICY IF EXISTS "System can manage balances" ON public.client_balances;

CREATE POLICY "System manages balances via trigger"
ON public.client_balances FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 3. Fix failed_login_attempts: restrict to service_role only
DROP POLICY IF EXISTS "System can manage login attempts" ON public.failed_login_attempts;

CREATE POLICY "Service role manages login attempts"
ON public.failed_login_attempts FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 4. Fix file_scan_logs: restrict to service_role only
DROP POLICY IF EXISTS "Service role manages scan logs" ON public.file_scan_logs;

CREATE POLICY "Service role only manages scan logs"
ON public.file_scan_logs FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 5. Fix payment_transactions: restrict ALL policy to service_role
DROP POLICY IF EXISTS "System can manage transactions" ON public.payment_transactions;

CREATE POLICY "Service role manages transactions"
ON public.payment_transactions FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 6. Fix service_contracts: restrict ALL to service_role
DROP POLICY IF EXISTS "System can manage contracts" ON public.service_contracts;

CREATE POLICY "Service role manages contracts"
ON public.service_contracts FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 7. Fix rate_limit_logs: restrict to service_role
DROP POLICY IF EXISTS "System can manage rate limits" ON public.rate_limit_logs;

CREATE POLICY "Service role manages rate limits"
ON public.rate_limit_logs FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 8. Fix lawyer_rejection_limits: restrict to service_role
DROP POLICY IF EXISTS "System can manage rejection limits" ON public.lawyer_rejection_limits;

CREATE POLICY "Service role manages rejection limits"
ON public.lawyer_rejection_limits FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

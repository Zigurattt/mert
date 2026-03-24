
-- Fix overly permissive system-level policies
-- These are tables where "system" operations need to be restricted

-- appointment_reminders: only system/admin should insert
DROP POLICY IF EXISTS "System can manage reminders" ON public.appointment_reminders;

CREATE POLICY "Admins can view appointment reminders"
ON public.appointment_reminders FOR SELECT TO authenticated
USING (is_admin(auth.uid()));

CREATE POLICY "System can insert reminders"
ON public.appointment_reminders FOR INSERT
WITH CHECK (
  -- Must reference a valid appointment belonging to authenticated user
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id WHERE c.user_id = auth.uid()
    UNION
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id WHERE l.user_id = auth.uid()
  ) OR is_admin(auth.uid())
);

-- admin_otp_verifications: tighten — only the user or admin
DROP POLICY IF EXISTS "System can manage admin OTPs" ON public.admin_otp_verifications;

CREATE POLICY "Users can manage their own OTPs"
ON public.admin_otp_verifications FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all OTPs"
ON public.admin_otp_verifications FOR SELECT TO authenticated
USING (is_admin(auth.uid()));

-- failed_login_attempts: service role only (public insert for brute-force tracking)
-- Keep permissive for the security system to work
-- These are already correctly structured for the security system

-- file_scan_logs: keep permissive for antivirus service
-- client_balances: keep "System can manage balances" for payment processing
-- case_timeline: keep "System can insert timeline events" for workflow triggers

-- Tighten appointment_workflow_history insert - should be authenticated
DROP POLICY IF EXISTS "System can insert workflow history" ON public.appointment_workflow_history;

CREATE POLICY "Authenticated users can insert workflow history"
ON public.appointment_workflow_history FOR INSERT TO authenticated
WITH CHECK (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id WHERE c.user_id = auth.uid()
    UNION
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id WHERE l.user_id = auth.uid()
  ) OR is_admin(auth.uid())
);

-- case_timeline: restrict to authenticated + ownership
DROP POLICY IF EXISTS "System can insert timeline events" ON public.case_timeline;

CREATE POLICY "Authenticated users can insert timeline events"
ON public.case_timeline FOR INSERT TO authenticated
WITH CHECK (
  case_listing_id IN (
    SELECT cl.id FROM case_listings cl
    JOIN clients c ON c.id = cl.client_id WHERE c.user_id = auth.uid()
    UNION
    SELECT cl.id FROM case_listings cl
    JOIN lawyers l ON l.id = cl.lawyer_id WHERE l.user_id = auth.uid()
  ) OR is_admin(auth.uid())
);

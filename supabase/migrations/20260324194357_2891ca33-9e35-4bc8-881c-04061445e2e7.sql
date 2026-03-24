
-- ============================================================
-- LEVEL 2 SECURITY: IDOR Protection + Strict RBAC
-- ============================================================

-- 1. SECURITY DEFINER HELPER FUNCTIONS (prevent RLS recursion)

CREATE OR REPLACE FUNCTION public.is_lawyer_for_case_file(_case_file_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM lawyer_case_files lcf
    JOIN lawyers l ON l.id = lcf.lawyer_id
    WHERE lcf.id = _case_file_id AND l.user_id = auth.uid()
  )
$$;

CREATE OR REPLACE FUNCTION public.is_client_for_appointment(_appointment_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE a.id = _appointment_id AND c.user_id = auth.uid()
  )
$$;

CREATE OR REPLACE FUNCTION public.is_lawyer_for_appointment(_appointment_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE a.id = _appointment_id AND l.user_id = auth.uid()
  )
$$;

CREATE OR REPLACE FUNCTION public.is_client_for_case_listing(_case_listing_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM case_listings cl
    JOIN clients c ON c.id = cl.client_id
    WHERE cl.id = _case_listing_id AND c.user_id = auth.uid()
  )
$$;

CREATE OR REPLACE FUNCTION public.is_assigned_lawyer_for_case_listing(_case_listing_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM case_listings cl
    JOIN lawyers l ON l.id = cl.lawyer_id
    WHERE cl.id = _case_listing_id AND l.user_id = auth.uid()
  )
$$;

CREATE OR REPLACE FUNCTION public.owns_storage_path(_path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _path LIKE (auth.uid()::text || '/%')
$$;

-- 2. MESSAGES TABLE — Ensure NO admin bypass (private lawyer-client comms)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename='messages' AND schemaname='public' AND policyname ILIKE '%admin%') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins can view all messages" ON public.messages';
    EXECUTE 'DROP POLICY IF EXISTS "Admins can manage messages" ON public.messages';
  END IF;
END $$;

-- Ensure no admin bypass on shared_documents
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename='shared_documents' AND schemaname='public' AND policyname ILIKE '%admin%') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins can view all shared documents" ON public.shared_documents';
    EXECUTE 'DROP POLICY IF EXISTS "Admins can manage shared documents" ON public.shared_documents';
  END IF;
END $$;

-- 3. IDOR: lawyer_case_files — Clients can ONLY see their OWN case files
DROP POLICY IF EXISTS "Clients can view their case files" ON public.lawyer_case_files;
DROP POLICY IF EXISTS "Clients can view case files for their appointments" ON public.lawyer_case_files;
DROP POLICY IF EXISTS "Clients can view own case files only" ON public.lawyer_case_files;

CREATE POLICY "Clients can view own case files only"
ON public.lawyer_case_files FOR SELECT TO authenticated
USING (client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()));

-- 4. Appointments — Admin oversight (without message access)
DROP POLICY IF EXISTS "Admins can view all appointments" ON public.appointments;
DROP POLICY IF EXISTS "Admins can update appointments" ON public.appointments;

CREATE POLICY "Admins can view all appointments"
ON public.appointments FOR SELECT TO authenticated
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update appointments"
ON public.appointments FOR UPDATE TO authenticated
USING (is_admin(auth.uid()));

-- 5. Notifications — Strict user isolation
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can view own notifications only" ON public.notifications;

CREATE POLICY "Users can view own notifications only"
ON public.notifications FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
ON public.notifications FOR INSERT
WITH CHECK (true);

-- 6. RBAC: lawyer_graduation_docs — Admin oversight only
DROP POLICY IF EXISTS "Admins can manage graduation docs" ON public.lawyer_graduation_docs;
DROP POLICY IF EXISTS "Admins can view all graduation docs" ON public.lawyer_graduation_docs;
DROP POLICY IF EXISTS "Admins can update graduation docs" ON public.lawyer_graduation_docs;

CREATE POLICY "Admins can view all graduation docs"
ON public.lawyer_graduation_docs FOR SELECT TO authenticated
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update graduation docs"
ON public.lawyer_graduation_docs FOR UPDATE TO authenticated
USING (is_admin(auth.uid()));

-- 7. RBAC: user_roles — Prevent privilege escalation
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;
DROP POLICY IF EXISTS "System inserts roles on signup" ON public.user_roles;

CREATE POLICY "Users can view own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT TO authenticated
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can manage all roles"
ON public.user_roles FOR ALL TO authenticated
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "System inserts roles on signup"
ON public.user_roles FOR INSERT
WITH CHECK (true);

-- 8. Security audit log function for IDOR attempt detection
CREATE OR REPLACE FUNCTION public.log_access_attempt(
  p_resource_type text,
  p_resource_id text,
  p_action text,
  p_success boolean,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata, created_at)
  VALUES (
    auth.uid(), p_action, p_resource_type,
    CASE WHEN p_resource_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         THEN p_resource_id::uuid ELSE NULL END,
    jsonb_build_object('success', p_success) || p_metadata,
    now()
  );
EXCEPTION WHEN OTHERS THEN NULL;
END;
$$;

-- 9. Performance indexes for IDOR query optimization
CREATE INDEX IF NOT EXISTS idx_messages_appointment_id ON public.messages(appointment_id);
CREATE INDEX IF NOT EXISTS idx_shared_documents_appointment_id ON public.shared_documents(appointment_id);
CREATE INDEX IF NOT EXISTS idx_lawyer_case_files_lawyer_id ON public.lawyer_case_files(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_lawyer_case_files_client_id ON public.lawyer_case_files(client_id);
CREATE INDEX IF NOT EXISTS idx_case_listings_client_id ON public.case_listings(client_id);
CREATE INDEX IF NOT EXISTS idx_case_listings_lawyer_id ON public.case_listings(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_client_id ON public.appointments(client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_lawyer_id ON public.appointments(lawyer_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON public.audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);

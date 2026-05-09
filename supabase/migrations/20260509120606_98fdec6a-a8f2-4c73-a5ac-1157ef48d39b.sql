
DROP POLICY IF EXISTS "System can insert doc versions" ON public.document_versions;
CREATE POLICY "Only admin manual insert doc versions"
ON public.document_versions FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

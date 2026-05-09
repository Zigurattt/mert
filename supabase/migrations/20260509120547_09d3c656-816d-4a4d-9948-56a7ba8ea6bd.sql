
ALTER TABLE public.generated_case_documents
  ADD COLUMN IF NOT EXISTS parent_document_id uuid REFERENCES public.generated_case_documents(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS public.document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.generated_case_documents(id) ON DELETE CASCADE,
  version int NOT NULL,
  doc_model jsonb,
  content_html text,
  content_markdown text,
  field_values jsonb,
  status text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_doc_versions_doc ON public.document_versions(document_id, version DESC);

CREATE TABLE IF NOT EXISTS public.document_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.generated_case_documents(id) ON DELETE CASCADE,
  format text NOT NULL CHECK (format IN ('docx','pdf','udf','html')),
  byte_size int,
  downloaded_by uuid,
  downloaded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_doc_downloads_doc ON public.document_downloads(document_id, downloaded_at DESC);

ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_downloads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lawyer can view own doc versions" ON public.document_versions;
CREATE POLICY "Lawyer can view own doc versions"
ON public.document_versions FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.generated_case_documents d
    WHERE d.id = document_versions.document_id
      AND (d.lawyer_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  )
);
DROP POLICY IF EXISTS "System can insert doc versions" ON public.document_versions;
CREATE POLICY "System can insert doc versions"
ON public.document_versions FOR INSERT TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Lawyer can view own downloads" ON public.document_downloads;
CREATE POLICY "Lawyer can view own downloads"
ON public.document_downloads FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.generated_case_documents d
    WHERE d.id = document_downloads.document_id
      AND (d.lawyer_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  )
);
DROP POLICY IF EXISTS "Lawyer can insert own downloads" ON public.document_downloads;
CREATE POLICY "Lawyer can insert own downloads"
ON public.document_downloads FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.generated_case_documents d
    WHERE d.id = document_downloads.document_id
      AND d.lawyer_id = auth.uid()
  )
);

CREATE OR REPLACE FUNCTION public.snapshot_document_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (
    NEW.doc_model IS DISTINCT FROM OLD.doc_model
    OR NEW.content_html IS DISTINCT FROM OLD.content_html
    OR NEW.status IS DISTINCT FROM OLD.status
  ) THEN
    INSERT INTO public.document_versions (
      document_id, version, doc_model, content_html, content_markdown, field_values, status, created_by
    ) VALUES (
      OLD.id,
      COALESCE(OLD.version, 1),
      OLD.doc_model,
      OLD.content_html,
      OLD.content_markdown,
      OLD.field_values,
      OLD.status,
      auth.uid()
    );
    NEW.version := COALESCE(OLD.version, 1) + 1;
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_snapshot_document_version ON public.generated_case_documents;
CREATE TRIGGER trg_snapshot_document_version
BEFORE UPDATE ON public.generated_case_documents
FOR EACH ROW EXECUTE FUNCTION public.snapshot_document_version();

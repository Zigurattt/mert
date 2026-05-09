
-- 1. saved_legal_decisions: çoklu cihaz senkron için device_label + unique constraint
ALTER TABLE public.saved_legal_decisions
  ADD COLUMN IF NOT EXISTS device_label text;

CREATE UNIQUE INDEX IF NOT EXISTS saved_legal_decisions_user_doc_unique
  ON public.saved_legal_decisions(user_id, document_id);

-- 2. mcp_query_log: kullanıcı kendi loglarını görebilsin
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='mcp_query_log' AND policyname='Users select own mcp logs'
  ) THEN
    EXECUTE 'CREATE POLICY "Users select own mcp logs" ON public.mcp_query_log FOR SELECT TO authenticated USING (auth.uid() = user_id)';
  END IF;
END $$;

-- 3. legal_research_exports — kullanıcının dışa aktarım geçmişi
CREATE TABLE IF NOT EXISTS public.legal_research_exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  format text NOT NULL CHECK (format IN ('md','pdf','html')),
  query text,
  result_count integer NOT NULL DEFAULT 0,
  title text,
  storage_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.legal_research_exports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users select own exports"
  ON public.legal_research_exports FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users insert own exports"
  ON public.legal_research_exports FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own exports"
  ON public.legal_research_exports FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 4. document_precedent_citations — üretilen belgenin kaynakçası
CREATE TABLE IF NOT EXISTS public.document_precedent_citations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  generated_document_id uuid NOT NULL REFERENCES public.generated_case_documents(id) ON DELETE CASCADE,
  cite_index integer NOT NULL,
  document_id text,
  court text,
  case_number text,
  decision_date text,
  source_url text,
  excerpt text,
  source text DEFAULT 'yargi-mcp',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(generated_document_id, cite_index)
);

CREATE INDEX IF NOT EXISTS dpc_doc_idx
  ON public.document_precedent_citations(generated_document_id);

ALTER TABLE public.document_precedent_citations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer reads citations of own document"
  ON public.document_precedent_citations FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.generated_case_documents g
    WHERE g.id = generated_document_id AND g.lawyer_id = auth.uid()
  ));

CREATE POLICY "Lawyer inserts citations of own document"
  ON public.document_precedent_citations FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.generated_case_documents g
    WHERE g.id = generated_document_id AND g.lawyer_id = auth.uid()
  ));

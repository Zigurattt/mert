
-- Otomatik Dava Belgesi Üretim Sistemi tabloları

CREATE TABLE public.generated_case_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id text NOT NULL,
  template_title text NOT NULL,
  template_category text NOT NULL,
  specialization text NOT NULL,

  -- Davayla ilişki — bu alanların biri zorunlu
  case_listing_id uuid REFERENCES public.case_listings(id) ON DELETE CASCADE,
  case_file_id uuid REFERENCES public.lawyer_case_files(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES public.appointments(id) ON DELETE CASCADE,

  lawyer_id uuid NOT NULL,
  client_id uuid,

  field_values jsonb NOT NULL DEFAULT '{}'::jsonb,
  content_html text,
  content_markdown text,

  version integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','generating','finalized','signed','archived')),

  ai_model text,
  ai_prompt_tokens integer,
  ai_completion_tokens integer,
  generation_ms integer,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finalized_at timestamptz,

  CONSTRAINT generated_case_documents_one_parent CHECK (
    (case_listing_id IS NOT NULL)::int +
    (case_file_id IS NOT NULL)::int +
    (appointment_id IS NOT NULL)::int >= 1
  )
);

CREATE INDEX idx_gcd_lawyer ON public.generated_case_documents(lawyer_id);
CREATE INDEX idx_gcd_client ON public.generated_case_documents(client_id);
CREATE INDEX idx_gcd_case_listing ON public.generated_case_documents(case_listing_id);
CREATE INDEX idx_gcd_case_file ON public.generated_case_documents(case_file_id);
CREATE INDEX idx_gcd_template ON public.generated_case_documents(template_id);

ALTER TABLE public.generated_case_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyer reads own generated docs"
  ON public.generated_case_documents FOR SELECT
  TO authenticated
  USING (lawyer_id = auth.uid() OR client_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Lawyer inserts own generated docs"
  ON public.generated_case_documents FOR INSERT
  TO authenticated
  WITH CHECK (lawyer_id = auth.uid() AND has_role(auth.uid(), 'lawyer'::app_role));

CREATE POLICY "Lawyer updates own generated docs"
  ON public.generated_case_documents FOR UPDATE
  TO authenticated
  USING (lawyer_id = auth.uid())
  WITH CHECK (lawyer_id = auth.uid());

CREATE POLICY "Lawyer deletes own draft docs"
  ON public.generated_case_documents FOR DELETE
  TO authenticated
  USING (lawyer_id = auth.uid() AND status = 'draft');

CREATE POLICY "Admin manages all generated docs"
  ON public.generated_case_documents FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Müvekkilden bilgi/alan toplama
CREATE TABLE public.document_field_collection (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  generated_document_id uuid REFERENCES public.generated_case_documents(id) ON DELETE CASCADE,
  template_id text NOT NULL,
  field_key text NOT NULL,
  field_label text NOT NULL,
  field_type text NOT NULL,
  help_text text,
  lawyer_id uuid NOT NULL,
  client_id uuid NOT NULL,
  case_listing_id uuid REFERENCES public.case_listings(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','answered','cancelled')),
  answer_value text,
  answered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_dfc_lawyer ON public.document_field_collection(lawyer_id);
CREATE INDEX idx_dfc_client ON public.document_field_collection(client_id);
CREATE INDEX idx_dfc_doc ON public.document_field_collection(generated_document_id);

ALTER TABLE public.document_field_collection ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parties read own field collection"
  ON public.document_field_collection FOR SELECT
  TO authenticated
  USING (lawyer_id = auth.uid() OR client_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Lawyer creates field requests"
  ON public.document_field_collection FOR INSERT
  TO authenticated
  WITH CHECK (lawyer_id = auth.uid() AND has_role(auth.uid(), 'lawyer'::app_role));

CREATE POLICY "Client answers own field requests"
  ON public.document_field_collection FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid() OR lawyer_id = auth.uid())
  WITH CHECK (client_id = auth.uid() OR lawyer_id = auth.uid());

CREATE POLICY "Lawyer deletes own pending requests"
  ON public.document_field_collection FOR DELETE
  TO authenticated
  USING (lawyer_id = auth.uid() AND status = 'pending');

-- updated_at trigger
CREATE TRIGGER trg_gcd_updated
  BEFORE UPDATE ON public.generated_case_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_dfc_updated
  BEFORE UPDATE ON public.document_field_collection
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

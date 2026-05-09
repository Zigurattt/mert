-- Faz 5: Belge otomasyonu için lawyer_case_documents tablosunu genişletme
-- 1) case_file_id, template_id, production_mode, category_label kolonları
-- 2) document_type CHECK kısıtını kaldır (artık serbest etiket)

ALTER TABLE public.lawyer_case_documents 
  DROP CONSTRAINT IF EXISTS valid_document_type;

ALTER TABLE public.lawyer_case_documents
  ADD COLUMN IF NOT EXISTS case_file_id UUID REFERENCES public.lawyer_case_files(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS template_id TEXT,
  ADD COLUMN IF NOT EXISTS production_mode TEXT DEFAULT 'upload',
  ADD COLUMN IF NOT EXISTS category_label TEXT,
  ADD COLUMN IF NOT EXISTS source_label TEXT;

CREATE INDEX IF NOT EXISTS idx_lawyer_case_documents_case_file_id ON public.lawyer_case_documents(case_file_id);
CREATE INDEX IF NOT EXISTS idx_lawyer_case_documents_template_id ON public.lawyer_case_documents(template_id);

-- RLS'yi appointment_id veya case_listing_id veya case_file_id üzerinden çalışacak şekilde güncelle
DROP POLICY IF EXISTS "Lawyers can manage their own documents" ON public.lawyer_case_documents;
CREATE POLICY "Lawyers can manage their own documents"
ON public.lawyer_case_documents FOR ALL
USING (
  lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
)
WITH CHECK (
  lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
);
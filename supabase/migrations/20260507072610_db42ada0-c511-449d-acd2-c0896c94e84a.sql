ALTER TABLE public.generated_case_documents
  ADD COLUMN IF NOT EXISTS doc_model jsonb,
  ADD COLUMN IF NOT EXISTS download_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_downloaded_format text,
  ADD COLUMN IF NOT EXISTS last_downloaded_at timestamptz;
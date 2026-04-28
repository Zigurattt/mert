-- Add folder column to shared_documents for client folder organization
ALTER TABLE public.shared_documents 
ADD COLUMN IF NOT EXISTS folder TEXT NOT NULL DEFAULT 'Genel';

CREATE INDEX IF NOT EXISTS idx_shared_documents_appointment_folder 
  ON public.shared_documents(appointment_id, folder);

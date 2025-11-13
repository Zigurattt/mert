-- Create case documents table
CREATE TABLE IF NOT EXISTS public.case_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_listing_id UUID NOT NULL,
  uploaded_by UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.case_documents ENABLE ROW LEVEL SECURITY;

-- Policies for case documents
CREATE POLICY "Clients can upload documents to their cases"
ON public.case_documents
FOR INSERT
WITH CHECK (
  uploaded_by = auth.uid() AND
  case_listing_id IN (
    SELECT id FROM case_listings
    WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
  )
);

CREATE POLICY "Lawyers can upload documents to assigned cases"
ON public.case_documents
FOR INSERT
WITH CHECK (
  uploaded_by = auth.uid() AND
  case_listing_id IN (
    SELECT id FROM case_listings
    WHERE lawyer_id IN (SELECT id FROM lawyers WHERE user_id = auth.uid())
  )
);

CREATE POLICY "Clients can view documents for their cases"
ON public.case_documents
FOR SELECT
USING (
  case_listing_id IN (
    SELECT id FROM case_listings
    WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid())
  )
);

CREATE POLICY "Lawyers can view documents for assigned cases"
ON public.case_documents
FOR SELECT
USING (
  case_listing_id IN (
    SELECT id FROM case_listings
    WHERE lawyer_id IN (SELECT id FROM lawyers WHERE user_id = auth.uid())
  )
);

CREATE POLICY "Users can delete their own uploaded documents"
ON public.case_documents
FOR DELETE
USING (uploaded_by = auth.uid());

-- Create storage bucket for case documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('case-documents', 'case-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for case documents
CREATE POLICY "Users can upload case documents"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'case-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their case documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'case-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their case documents"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'case-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Create appointment reminders table
CREATE TABLE IF NOT EXISTS public.appointment_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL,
  reminder_type TEXT NOT NULL, -- '24h', '1h'
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.appointment_reminders ENABLE ROW LEVEL SECURITY;

-- Policy for system to manage reminders
CREATE POLICY "System can manage reminders"
ON public.appointment_reminders
FOR ALL
USING (true)
WITH CHECK (true);

-- Add trigger to update updated_at
CREATE TRIGGER update_case_documents_updated_at
BEFORE UPDATE ON public.case_documents
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
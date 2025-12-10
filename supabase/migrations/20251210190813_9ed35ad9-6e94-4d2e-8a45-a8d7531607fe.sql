-- Create shared_documents table for file sharing between lawyers and clients
CREATE TABLE public.shared_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create notes table for lawyer notes about clients
CREATE TABLE public.lawyer_client_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on shared_documents
ALTER TABLE public.shared_documents ENABLE ROW LEVEL SECURITY;

-- Enable RLS on lawyer_client_notes
ALTER TABLE public.lawyer_client_notes ENABLE ROW LEVEL SECURITY;

-- RLS policies for shared_documents
CREATE POLICY "Clients can view shared documents for their appointments"
ON public.shared_documents
FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
  )
);

CREATE POLICY "Lawyers can view shared documents for their appointments"
ON public.shared_documents
FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
  )
);

CREATE POLICY "Clients can upload documents to paid appointments"
ON public.shared_documents
FOR INSERT
WITH CHECK (
  sender_id = auth.uid() AND
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
    AND a.payment_status = 'paid'
    AND a.status = 'confirmed'
  )
);

CREATE POLICY "Lawyers can upload documents to paid appointments"
ON public.shared_documents
FOR INSERT
WITH CHECK (
  sender_id = auth.uid() AND
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
    AND a.payment_status = 'paid'
    AND a.status = 'confirmed'
  )
);

CREATE POLICY "Users can delete their own uploaded documents"
ON public.shared_documents
FOR DELETE
USING (sender_id = auth.uid());

-- RLS policies for lawyer_client_notes
CREATE POLICY "Lawyers can manage their own notes"
ON public.lawyer_client_notes
FOR ALL
USING (
  lawyer_id IN (
    SELECT id FROM lawyers WHERE user_id = auth.uid()
  )
);

-- Create storage bucket for shared documents if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('shared-documents', 'shared-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for shared-documents bucket
CREATE POLICY "Users can view shared documents"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'shared-documents' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Users can upload shared documents"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'shared-documents' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Users can delete their own shared documents"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'shared-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Add realtime for shared_documents
ALTER PUBLICATION supabase_realtime ADD TABLE shared_documents;
ALTER TABLE shared_documents REPLICA IDENTITY FULL;
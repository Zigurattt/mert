-- Service contracts table - stores contract acceptance records
CREATE TABLE public.service_contracts (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE,
    case_listing_id UUID REFERENCES public.case_listings(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
    client_accepted BOOLEAN DEFAULT false,
    client_accepted_at TIMESTAMP WITH TIME ZONE,
    lawyer_accepted BOOLEAN DEFAULT false,
    lawyer_accepted_at TIMESTAMP WITH TIME ZONE,
    contract_version TEXT NOT NULL DEFAULT '1.0',
    contract_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Lawyer required case documents table
CREATE TABLE public.lawyer_case_documents (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE,
    case_listing_id UUID REFERENCES public.case_listings(id) ON DELETE CASCADE,
    lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
    document_type TEXT NOT NULL, -- 'vekalet_kaydi', 'tensip_tutanagi', 'taraf_bilgileri'
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
    verification_notes TEXT,
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT valid_document_type CHECK (document_type IN ('vekalet_kaydi', 'tensip_tutanagi', 'taraf_bilgileri'))
);

-- Add payment_release_status to appointments
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS payment_release_status TEXT DEFAULT 'held',
ADD COLUMN IF NOT EXISTS documents_verified BOOLEAN DEFAULT false;

-- Enable RLS
ALTER TABLE public.service_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lawyer_case_documents ENABLE ROW LEVEL SECURITY;

-- RLS policies for service_contracts
CREATE POLICY "Clients can view their own contracts"
ON public.service_contracts FOR SELECT
USING (client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()));

CREATE POLICY "Lawyers can view their own contracts"
ON public.service_contracts FOR SELECT
USING (lawyer_id IN (SELECT id FROM lawyers WHERE user_id = auth.uid()));

CREATE POLICY "System can manage contracts"
ON public.service_contracts FOR ALL
USING (true) WITH CHECK (true);

-- RLS policies for lawyer_case_documents
CREATE POLICY "Lawyers can manage their own documents"
ON public.lawyer_case_documents FOR ALL
USING (lawyer_id IN (SELECT id FROM lawyers WHERE user_id = auth.uid()));

CREATE POLICY "Clients can view documents for their cases"
ON public.lawyer_case_documents FOR SELECT
USING (
    appointment_id IN (SELECT id FROM appointments WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()))
    OR case_listing_id IN (SELECT id FROM case_listings WHERE client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()))
);

CREATE POLICY "Admins can manage all documents"
ON public.lawyer_case_documents FOR ALL
USING (is_admin(auth.uid()));

-- Create storage bucket for case documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('case-legal-documents', 'case-legal-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for case-legal-documents bucket
CREATE POLICY "Lawyers can upload case documents"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'case-legal-documents' AND auth.uid() IN (SELECT user_id FROM lawyers));

CREATE POLICY "Lawyers can view their case documents"
ON storage.objects FOR SELECT
USING (bucket_id = 'case-legal-documents' AND auth.uid() IN (SELECT user_id FROM lawyers));

CREATE POLICY "Clients can view case documents for their cases"
ON storage.objects FOR SELECT
USING (bucket_id = 'case-legal-documents');

CREATE POLICY "Admins can manage all case documents"
ON storage.objects FOR ALL
USING (bucket_id = 'case-legal-documents' AND is_admin(auth.uid()));
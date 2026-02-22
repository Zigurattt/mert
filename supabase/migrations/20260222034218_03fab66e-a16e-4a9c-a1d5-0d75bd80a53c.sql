
-- Create saved_lawyers table for clients to save/favorite lawyers
CREATE TABLE public.saved_lawyers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL,
  lawyer_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(client_id, lawyer_id)
);

-- Enable RLS
ALTER TABLE public.saved_lawyers ENABLE ROW LEVEL SECURITY;

-- Clients can view their own saved lawyers
CREATE POLICY "Clients can view their saved lawyers"
ON public.saved_lawyers
FOR SELECT
USING (client_id IN (SELECT clients.id FROM clients WHERE clients.user_id = auth.uid()));

-- Clients can save lawyers
CREATE POLICY "Clients can save lawyers"
ON public.saved_lawyers
FOR INSERT
WITH CHECK (client_id IN (SELECT clients.id FROM clients WHERE clients.user_id = auth.uid()));

-- Clients can unsave lawyers
CREATE POLICY "Clients can unsave lawyers"
ON public.saved_lawyers
FOR DELETE
USING (client_id IN (SELECT clients.id FROM clients WHERE clients.user_id = auth.uid()));

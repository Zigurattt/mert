-- Create client_hearings table for tracking court hearings per client
CREATE TABLE public.client_hearings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  lawyer_id uuid NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL,
  case_file_id uuid REFERENCES public.lawyer_case_files(id) ON DELETE SET NULL,
  hearing_date timestamp with time zone NOT NULL,
  court_name text,
  hearing_type text DEFAULT 'durusma',
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_client_hearings_lawyer ON public.client_hearings(lawyer_id);
CREATE INDEX idx_client_hearings_client ON public.client_hearings(client_id);
CREATE INDEX idx_client_hearings_date ON public.client_hearings(hearing_date);

ALTER TABLE public.client_hearings ENABLE ROW LEVEL SECURITY;

-- Lawyers manage their own client hearings
CREATE POLICY "Lawyers view own hearings"
ON public.client_hearings FOR SELECT
USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = client_hearings.lawyer_id AND l.user_id = auth.uid()));

CREATE POLICY "Lawyers insert own hearings"
ON public.client_hearings FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = client_hearings.lawyer_id AND l.user_id = auth.uid()));

CREATE POLICY "Lawyers update own hearings"
ON public.client_hearings FOR UPDATE
USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = client_hearings.lawyer_id AND l.user_id = auth.uid()));

CREATE POLICY "Lawyers delete own hearings"
ON public.client_hearings FOR DELETE
USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = client_hearings.lawyer_id AND l.user_id = auth.uid()));

-- Clients can view their own hearings
CREATE POLICY "Clients view own hearings"
ON public.client_hearings FOR SELECT
USING (EXISTS (SELECT 1 FROM public.clients c WHERE c.id = client_hearings.client_id AND c.user_id = auth.uid()));

-- Updated_at trigger
CREATE TRIGGER update_client_hearings_updated_at
BEFORE UPDATE ON public.client_hearings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
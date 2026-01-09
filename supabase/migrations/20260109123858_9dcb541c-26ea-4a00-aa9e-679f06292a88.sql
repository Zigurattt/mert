-- Müvekkil soru cevapları tablosu
CREATE TABLE public.client_question_answers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id),
  specialization TEXT NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  calculated_impact_percent NUMERIC DEFAULT 0,
  nispi_amount NUMERIC DEFAULT 0,
  total_price NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.client_question_answers ENABLE ROW LEVEL SECURITY;

-- Clients can view and insert their own answers
CREATE POLICY "Clients can view their own answers"
ON public.client_question_answers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.clients c 
    WHERE c.id = client_question_answers.client_id 
    AND c.user_id = auth.uid()
  )
);

CREATE POLICY "Clients can insert their own answers"
ON public.client_question_answers
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.clients c 
    WHERE c.id = client_question_answers.client_id 
    AND c.user_id = auth.uid()
  )
);

CREATE POLICY "Clients can update their own answers"
ON public.client_question_answers
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.clients c 
    WHERE c.id = client_question_answers.client_id 
    AND c.user_id = auth.uid()
  )
);

-- Lawyers can view answers for their appointments
CREATE POLICY "Lawyers can view answers for their appointments"
ON public.client_question_answers
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.appointments a
    JOIN public.lawyers l ON l.id = a.lawyer_id
    WHERE a.id = client_question_answers.appointment_id
    AND l.user_id = auth.uid()
  )
);

-- Create index for faster queries
CREATE INDEX idx_client_question_answers_appointment ON public.client_question_answers(appointment_id);
CREATE INDEX idx_client_question_answers_client ON public.client_question_answers(client_id);

-- Add trigger for updating updated_at
CREATE TRIGGER update_client_question_answers_updated_at
BEFORE UPDATE ON public.client_question_answers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
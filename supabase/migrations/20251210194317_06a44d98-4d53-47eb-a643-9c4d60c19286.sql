
-- Create meeting_transcripts table for storing video call transcripts
CREATE TABLE public.meeting_transcripts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  room_name TEXT NOT NULL,
  transcript_content JSONB NOT NULL DEFAULT '[]',
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER,
  participants TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.meeting_transcripts ENABLE ROW LEVEL SECURITY;

-- Clients can view transcripts for their appointments
CREATE POLICY "Clients can view their meeting transcripts"
ON public.meeting_transcripts
FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
  )
);

-- Lawyers can view transcripts for their appointments
CREATE POLICY "Lawyers can view their meeting transcripts"
ON public.meeting_transcripts
FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
  )
);

-- Users can insert transcripts for their appointments
CREATE POLICY "Users can insert meeting transcripts"
ON public.meeting_transcripts
FOR INSERT
WITH CHECK (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
    UNION
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
  )
);

-- Users can update transcripts for their appointments
CREATE POLICY "Users can update meeting transcripts"
ON public.meeting_transcripts
FOR UPDATE
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
    UNION
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
  )
);

-- Create trigger for updated_at
CREATE TRIGGER update_meeting_transcripts_updated_at
BEFORE UPDATE ON public.meeting_transcripts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster lookups
CREATE INDEX idx_meeting_transcripts_appointment_id ON public.meeting_transcripts(appointment_id);
CREATE INDEX idx_meeting_transcripts_room_name ON public.meeting_transcripts(room_name);

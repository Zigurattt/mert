-- Create meeting_type enum
CREATE TYPE public.meeting_type AS ENUM ('danismanlik', 'dava', 'arabuluculuk', 'diger');

-- Create meetings table
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL,
  client_id UUID NOT NULL,
  meeting_type public.meeting_type NOT NULL DEFAULT 'danismanlik',
  room_id TEXT NOT NULL UNIQUE,
  join_url TEXT NOT NULL,
  start_at TIMESTAMPTZ NOT NULL,
  open_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_meetings_lawyer ON public.meetings(lawyer_id, start_at DESC);
CREATE INDEX IF NOT EXISTS idx_meetings_client ON public.meetings(client_id, start_at DESC);
CREATE INDEX IF NOT EXISTS idx_meetings_open_at ON public.meetings(open_at);
CREATE INDEX IF NOT EXISTS idx_meetings_appointment ON public.meetings(appointment_id);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON public.meetings(status);

-- Enable RLS
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for meetings
CREATE POLICY "Lawyers can view their meetings"
ON public.meetings FOR SELECT
USING (
  lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
);

CREATE POLICY "Clients can view their meetings"
ON public.meetings FOR SELECT
USING (
  client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid())
);

CREATE POLICY "Lawyers can update their meetings"
ON public.meetings FOR UPDATE
USING (
  lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
);

-- Add meeting_participants table for tracking join events
CREATE TABLE IF NOT EXISTS public.meeting_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  user_role TEXT NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meeting_participants_meeting ON public.meeting_participants(meeting_id);
CREATE INDEX IF NOT EXISTS idx_meeting_participants_user ON public.meeting_participants(user_id);

-- Enable RLS for meeting_participants
ALTER TABLE public.meeting_participants ENABLE ROW LEVEL SECURITY;

-- RLS Policies for meeting_participants
CREATE POLICY "Users can view their meeting participations"
ON public.meeting_participants FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their participation"
ON public.meeting_participants FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Trigger for updated_at
CREATE TRIGGER update_meetings_updated_at
BEFORE UPDATE ON public.meetings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
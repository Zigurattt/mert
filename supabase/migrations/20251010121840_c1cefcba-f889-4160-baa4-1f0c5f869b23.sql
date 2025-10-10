-- Create video meeting logs table
CREATE TABLE IF NOT EXISTS public.video_meeting_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  room_name TEXT NOT NULL,
  participant_id TEXT NOT NULL,
  participant_name TEXT NOT NULL,
  participant_role TEXT NOT NULL CHECK (participant_role IN ('lawyer', 'client')),
  event_type TEXT NOT NULL CHECK (event_type IN ('join', 'leave')),
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.video_meeting_logs ENABLE ROW LEVEL SECURITY;

-- Lawyers can view logs for their appointments
CREATE POLICY "Lawyers can view their meeting logs"
ON public.video_meeting_logs
FOR SELECT
USING (
  appointment_id IN (
    SELECT id FROM public.appointments 
    WHERE lawyer_id IN (
      SELECT id FROM public.lawyers WHERE user_id = auth.uid()
    )
  )
);

-- Clients can view logs for their appointments
CREATE POLICY "Clients can view their meeting logs"
ON public.video_meeting_logs
FOR SELECT
USING (
  appointment_id IN (
    SELECT id FROM public.appointments 
    WHERE client_id IN (
      SELECT id FROM public.clients WHERE user_id = auth.uid()
    )
  )
);

-- Both can insert logs
CREATE POLICY "Users can insert meeting logs"
ON public.video_meeting_logs
FOR INSERT
WITH CHECK (
  appointment_id IN (
    SELECT id FROM public.appointments 
    WHERE 
      lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
      OR client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid())
  )
);

-- Create index for better performance
CREATE INDEX idx_video_meeting_logs_appointment ON public.video_meeting_logs(appointment_id);
CREATE INDEX idx_video_meeting_logs_timestamp ON public.video_meeting_logs(timestamp);
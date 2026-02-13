
-- Meeting recordings table
CREATE TABLE public.meeting_recordings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id TEXT NOT NULL,
  room_name TEXT NOT NULL,
  recorded_by TEXT NOT NULL,
  recorded_by_role TEXT NOT NULL CHECK (recorded_by_role IN ('lawyer', 'client')),
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL DEFAULT 'video/webm',
  duration_seconds INTEGER,
  lawyer_id TEXT,
  client_id TEXT,
  lawyer_name TEXT,
  client_name TEXT,
  consultation_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.meeting_recordings ENABLE ROW LEVEL SECURITY;

-- Both lawyer and client of the appointment can view recordings
CREATE POLICY "Users can view their meeting recordings"
  ON public.meeting_recordings FOR SELECT
  USING (
    lawyer_id IN (SELECT id::text FROM public.lawyers WHERE user_id = auth.uid())
    OR client_id IN (SELECT id::text FROM public.clients WHERE user_id = auth.uid())
  );

-- Only the recorder can insert
CREATE POLICY "Users can insert their own recordings"
  ON public.meeting_recordings FOR INSERT
  WITH CHECK (
    recorded_by IN (
      (SELECT id::text FROM public.lawyers WHERE user_id = auth.uid()),
      (SELECT id::text FROM public.clients WHERE user_id = auth.uid())
    )
  );

-- Storage bucket for recordings
INSERT INTO storage.buckets (id, name, public) VALUES ('meeting-recordings', 'meeting-recordings', false);

-- Storage policies
CREATE POLICY "Authenticated users can upload recordings"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'meeting-recordings' AND auth.role() = 'authenticated');

CREATE POLICY "Users can view their meeting recordings files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'meeting-recordings' AND auth.role() = 'authenticated'
  );

-- Trigger for updated_at
CREATE TRIGGER update_meeting_recordings_updated_at
  BEFORE UPDATE ON public.meeting_recordings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

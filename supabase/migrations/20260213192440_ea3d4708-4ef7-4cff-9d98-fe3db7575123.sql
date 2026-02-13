
-- Add verification_token column to meeting_transcripts
ALTER TABLE public.meeting_transcripts 
ADD COLUMN IF NOT EXISTS verification_token TEXT UNIQUE;

-- Add lawyer/client metadata columns
ALTER TABLE public.meeting_transcripts 
ADD COLUMN IF NOT EXISTS lawyer_name TEXT,
ADD COLUMN IF NOT EXISTS client_name TEXT,
ADD COLUMN IF NOT EXISTS consultation_type TEXT;

-- Create index on verification_token for fast lookups
CREATE INDEX IF NOT EXISTS idx_meeting_transcripts_verification_token 
ON public.meeting_transcripts (verification_token) WHERE verification_token IS NOT NULL;

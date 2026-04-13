
ALTER TABLE public.meeting_transcripts 
ADD COLUMN IF NOT EXISTS content_hash TEXT,
ADD COLUMN IF NOT EXISTS verification_signature TEXT,
ADD COLUMN IF NOT EXISTS token_generated_at TIMESTAMPTZ;

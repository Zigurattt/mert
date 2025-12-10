
-- Add reply_to_id column for message replies
ALTER TABLE public.messages 
ADD COLUMN reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL;

-- Create index for faster reply lookups
CREATE INDEX idx_messages_reply_to_id ON public.messages(reply_to_id);

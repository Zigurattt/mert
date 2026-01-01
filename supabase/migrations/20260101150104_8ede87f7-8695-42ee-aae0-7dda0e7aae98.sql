-- Create message_reactions table to store reactions persistently
CREATE TABLE public.message_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id, emoji)
);

-- Enable RLS
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

-- Create policies
-- Users can view reactions on messages they have access to (same appointment)
CREATE POLICY "Users can view reactions on accessible messages"
ON public.message_reactions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.messages m
    JOIN public.appointments a ON m.appointment_id = a.id
    WHERE m.id = message_reactions.message_id
    AND (
      a.client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid())
      OR a.lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
    )
  )
);

-- Users can add reactions to messages they have access to
CREATE POLICY "Users can add reactions to accessible messages"
ON public.message_reactions
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.messages m
    JOIN public.appointments a ON m.appointment_id = a.id
    WHERE m.id = message_reactions.message_id
    AND (
      a.client_id IN (SELECT id FROM public.clients WHERE user_id = auth.uid())
      OR a.lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
    )
  )
);

-- Users can delete their own reactions
CREATE POLICY "Users can delete their own reactions"
ON public.message_reactions
FOR DELETE
USING (auth.uid() = user_id);

-- Enable realtime for reactions
ALTER TABLE public.message_reactions REPLICA IDENTITY FULL;

-- Add table to realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'message_reactions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
  END IF;
END $$;
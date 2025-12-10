-- Add columns for message editing and file attachments
ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS edited_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS is_deleted boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS attachment_url text,
ADD COLUMN IF NOT EXISTS attachment_type text,
ADD COLUMN IF NOT EXISTS attachment_name text;

-- Update RLS policy to allow message updates (for editing)
DROP POLICY IF EXISTS "Users can update message read status" ON public.messages;

CREATE POLICY "Users can update their own messages" 
ON public.messages 
FOR UPDATE 
USING (
  sender_id = auth.uid() OR
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON (c.id = a.client_id)
    WHERE c.user_id = auth.uid()
    UNION
    SELECT a.id FROM appointments a
    JOIN lawyers l ON (l.id = a.lawyer_id)
    WHERE l.user_id = auth.uid()
  )
);

-- Add delete policy for messages
CREATE POLICY "Users can delete their own messages" 
ON public.messages 
FOR DELETE 
USING (sender_id = auth.uid());
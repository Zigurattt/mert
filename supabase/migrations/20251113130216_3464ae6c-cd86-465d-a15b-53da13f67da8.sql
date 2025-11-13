-- Add payment status to appointments
ALTER TABLE appointments 
ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded'));

-- Create messages table for secure communication
CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Clients can send messages only for paid appointments they own
CREATE POLICY "Clients can insert messages for paid appointments"
ON public.messages
FOR INSERT
WITH CHECK (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
    AND a.payment_status = 'paid'
    AND a.status = 'confirmed'
  )
  AND sender_id = auth.uid()
);

-- Lawyers can send messages only for paid appointments assigned to them
CREATE POLICY "Lawyers can insert messages for paid appointments"
ON public.messages
FOR INSERT
WITH CHECK (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
    AND a.payment_status = 'paid'
    AND a.status = 'confirmed'
  )
  AND sender_id = auth.uid()
);

-- Clients can view messages for their appointments
CREATE POLICY "Clients can view their appointment messages"
ON public.messages
FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
  )
);

-- Lawyers can view messages for their appointments
CREATE POLICY "Lawyers can view their appointment messages"
ON public.messages
FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
  )
);

-- Users can update their own messages (mark as read)
CREATE POLICY "Users can update message read status"
ON public.messages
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

-- Add realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_messages_appointment_id ON messages(appointment_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- Trigger to update updated_at
CREATE TRIGGER update_messages_updated_at
BEFORE UPDATE ON messages
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
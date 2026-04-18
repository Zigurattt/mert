-- 1) Add power_of_attorney_expires_at to lawyer_case_files
ALTER TABLE public.lawyer_case_files
  ADD COLUMN IF NOT EXISTS power_of_attorney_expires_at TIMESTAMPTZ NULL;

-- 2) Create lawyer_client_quick_messages log table
CREATE TABLE IF NOT EXISTS public.lawyer_client_quick_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp','sms','email','copy')),
  message_type TEXT NOT NULL CHECK (message_type IN ('status_report','payment_reminder','payment_link','custom','document_request')),
  subject TEXT NULL,
  body TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lcqm_lawyer ON public.lawyer_client_quick_messages(lawyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lcqm_client ON public.lawyer_client_quick_messages(client_id, created_at DESC);

ALTER TABLE public.lawyer_client_quick_messages ENABLE ROW LEVEL SECURITY;

-- Lawyers can read their own quick messages
CREATE POLICY "Lawyers view own quick messages"
ON public.lawyer_client_quick_messages
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_id AND l.user_id = auth.uid()
  )
);

-- Lawyers can insert quick messages for themselves
CREATE POLICY "Lawyers insert own quick messages"
ON public.lawyer_client_quick_messages
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.lawyers l
    WHERE l.id = lawyer_id AND l.user_id = auth.uid()
  )
);

-- Admins can view all
CREATE POLICY "Admins view all quick messages"
ON public.lawyer_client_quick_messages
FOR SELECT
TO authenticated
USING (public.is_admin(auth.uid()));
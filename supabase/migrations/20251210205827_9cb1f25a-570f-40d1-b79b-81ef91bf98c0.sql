-- Add workflow tracking columns to appointments
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS workflow_status text DEFAULT 'deposit_pending',
ADD COLUMN IF NOT EXISTS deposit_paid_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS lawyer_response_deadline timestamp with time zone,
ADD COLUMN IF NOT EXISTS remaining_payment_deadline timestamp with time zone,
ADD COLUMN IF NOT EXISTS document_upload_deadline timestamp with time zone,
ADD COLUMN IF NOT EXISTS document_correction_deadline timestamp with time zone,
ADD COLUMN IF NOT EXISTS admin_approval_deadline timestamp with time zone,
ADD COLUMN IF NOT EXISTS cancellation_reason text,
ADD COLUMN IF NOT EXISTS cancelled_by text,
ADD COLUMN IF NOT EXISTS penalty_amount numeric DEFAULT 0;

-- workflow_status values:
-- deposit_pending: Waiting for deposit payment
-- awaiting_lawyer_response: Lawyer has 48h to accept/reject
-- awaiting_remaining_payment: Client has 72h to pay remaining
-- awaiting_documents: Lawyer has 5 days to upload documents
-- awaiting_admin_approval: Admin has 3 days to approve
-- awaiting_document_correction: Lawyer has 48h to fix rejected documents
-- completed: All steps done, payment released
-- cancelled: Cancelled at any step

-- Add document correction tracking to lawyer_case_documents
ALTER TABLE public.lawyer_case_documents
ADD COLUMN IF NOT EXISTS correction_attempts integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_rejection_reason text;

-- Create workflow history table for audit trail
CREATE TABLE IF NOT EXISTS public.appointment_workflow_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  action text NOT NULL,
  action_by text, -- 'client', 'lawyer', 'admin', 'system'
  action_by_user_id uuid,
  reason text,
  amount numeric,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.appointment_workflow_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for workflow history
CREATE POLICY "Clients can view their appointment workflow history"
ON public.appointment_workflow_history FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN clients c ON c.id = a.client_id
    WHERE c.user_id = auth.uid()
  )
);

CREATE POLICY "Lawyers can view their appointment workflow history"
ON public.appointment_workflow_history FOR SELECT
USING (
  appointment_id IN (
    SELECT a.id FROM appointments a
    JOIN lawyers l ON l.id = a.lawyer_id
    WHERE l.user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all workflow history"
ON public.appointment_workflow_history FOR SELECT
USING (is_admin(auth.uid()));

CREATE POLICY "System can insert workflow history"
ON public.appointment_workflow_history FOR INSERT
WITH CHECK (true);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_appointments_workflow_status ON public.appointments(workflow_status);
CREATE INDEX IF NOT EXISTS idx_appointments_deadlines ON public.appointments(lawyer_response_deadline, remaining_payment_deadline, document_upload_deadline);
CREATE INDEX IF NOT EXISTS idx_workflow_history_appointment ON public.appointment_workflow_history(appointment_id);
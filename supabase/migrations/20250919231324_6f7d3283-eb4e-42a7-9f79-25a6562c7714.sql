-- Add approval status fields to lawyers table
ALTER TABLE public.lawyers 
ADD COLUMN IF NOT EXISTS approval_status text DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS approved_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS approved_by text,
ADD COLUMN IF NOT EXISTS rejection_reason text,
ADD COLUMN IF NOT EXISTS registration_date timestamp with time zone DEFAULT now();

-- Create check constraint for approval status
ALTER TABLE public.lawyers 
ADD CONSTRAINT approval_status_check 
CHECK (approval_status IN ('pending', 'approved', 'rejected'));

-- Update existing lawyers to approved status for backward compatibility
UPDATE public.lawyers 
SET approval_status = 'approved', 
    approved_at = created_at,
    approved_by = 'system_migration'
WHERE approval_status = 'pending';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_lawyers_approval_status ON public.lawyers(approval_status);
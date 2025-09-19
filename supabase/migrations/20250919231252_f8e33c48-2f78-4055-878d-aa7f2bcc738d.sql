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

-- Add comment for clarity
COMMENT ON COLUMN public.lawyers.approval_status IS 'Lawyer approval status: pending, approved, rejected';
COMMENT ON COLUMN public.lawyers.approved_at IS 'When the lawyer was approved';
COMMENT ON COLUMN public.lawyers.approved_by IS 'Who approved the lawyer (admin)';
COMMENT ON COLUMN public.lawyers.rejection_reason IS 'Reason for rejection if status is rejected';
COMMENT ON COLUMN public.lawyers.registration_date IS 'When the lawyer registered';

-- Update existing lawyers to approved status for backward compatibility
UPDATE public.lawyers 
SET approval_status = 'approved', 
    approved_at = created_at,
    approved_by = 'system_migration'
WHERE approval_status = 'pending';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_lawyers_approval_status ON public.lawyers(approval_status);

-- Update RLS policies to consider approval status
DROP POLICY IF EXISTS "Lawyers can view all lawyer profiles" ON public.lawyers;

CREATE POLICY "Lawyers can view approved lawyer profiles" 
ON public.lawyers 
FOR SELECT 
USING (approval_status = 'approved' OR user_id = auth.uid());

-- Create policy for admins to manage approval status (will be handled by admin functions)
CREATE POLICY "Lawyers can update their own profile except approval fields" 
ON public.lawyers 
FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id AND 
  approval_status = OLD.approval_status AND
  approved_at = OLD.approved_at AND
  approved_by = OLD.approved_by AND
  bar_registry_number = OLD.bar_registry_number AND
  registration_date = OLD.registration_date
);

-- Admin IP Whitelist table
CREATE TABLE IF NOT EXISTS public.admin_ip_whitelist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL,
  label text DEFAULT 'Manuel',
  is_active boolean DEFAULT true,
  added_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_ip_whitelist ENABLE ROW LEVEL SECURITY;

-- Only admins can view/manage whitelist (via service role in edge function)
-- No direct client access - all management through edge function
CREATE POLICY "No direct access to whitelist"
  ON public.admin_ip_whitelist
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Index for fast lookups
CREATE INDEX idx_admin_ip_whitelist_active 
  ON public.admin_ip_whitelist (is_active) 
  WHERE is_active = true;

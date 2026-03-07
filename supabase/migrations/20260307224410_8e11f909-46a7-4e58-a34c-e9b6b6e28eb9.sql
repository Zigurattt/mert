-- Admin 2FA OTP table
CREATE TABLE IF NOT EXISTS public.admin_otp_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  otp_code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '10 minutes'),
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_otp_verifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "System can manage admin OTPs" ON public.admin_otp_verifications FOR ALL USING (true) WITH CHECK (true);

-- Lawyer graduation documents table
CREATE TABLE IF NOT EXISTS public.lawyer_graduation_docs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  bar_doc_path TEXT,
  bar_doc_name TEXT,
  bar_doc_status TEXT NOT NULL DEFAULT 'pending',
  bar_rejection_reason TEXT,
  graduation_doc_path TEXT,
  graduation_doc_name TEXT,
  graduation_doc_status TEXT NOT NULL DEFAULT 'pending',
  graduation_rejection_reason TEXT,
  qr_extracted_code TEXT,
  qr_raw_data TEXT,
  qr_verified_at TIMESTAMP WITH TIME ZONE,
  qr_verified_by UUID,
  overall_status TEXT NOT NULL DEFAULT 'pending',
  ban_reason TEXT,
  banned_at TIMESTAMP WITH TIME ZONE,
  banned_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  rejection_category TEXT,
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.lawyer_graduation_docs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage all graduation docs" ON public.lawyer_graduation_docs FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Lawyers can view their own graduation docs" ON public.lawyer_graduation_docs FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Lawyers can insert their own graduation docs" ON public.lawyer_graduation_docs FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Lawyers can update their own graduation docs" ON public.lawyer_graduation_docs FOR UPDATE USING (user_id = auth.uid());

-- QR code scan logs
CREATE TABLE IF NOT EXISTS public.qr_scan_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scanned_by UUID NOT NULL,
  lawyer_graduation_doc_id UUID REFERENCES public.lawyer_graduation_docs(id),
  raw_qr_data TEXT NOT NULL,
  extracted_code TEXT,
  is_valid BOOLEAN NOT NULL DEFAULT false,
  is_manual_entry BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.qr_scan_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage QR scan logs" ON public.qr_scan_logs FOR ALL USING (is_admin(auth.uid()));

-- Add banned columns to lawyers if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lawyers' AND column_name='is_banned') THEN
    ALTER TABLE public.lawyers ADD COLUMN is_banned BOOLEAN NOT NULL DEFAULT false;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lawyers' AND column_name='ban_reason') THEN
    ALTER TABLE public.lawyers ADD COLUMN ban_reason TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lawyers' AND column_name='banned_at') THEN
    ALTER TABLE public.lawyers ADD COLUMN banned_at TIMESTAMP WITH TIME ZONE;
  END IF;
END $$;

-- Trigger for updated_at on graduation docs
CREATE TRIGGER update_lawyer_graduation_docs_updated_at
  BEFORE UPDATE ON public.lawyer_graduation_docs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate OTP
CREATE OR REPLACE FUNCTION public.generate_admin_otp(p_user_id UUID, p_email TEXT)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_otp TEXT;
BEGIN
  v_otp := lpad(floor(random() * 1000000)::TEXT, 6, '0');
  UPDATE public.admin_otp_verifications SET used_at = now() WHERE user_id = p_user_id AND used_at IS NULL;
  INSERT INTO public.admin_otp_verifications (user_id, email, otp_code, expires_at)
  VALUES (p_user_id, p_email, v_otp, now() + interval '10 minutes');
  RETURN v_otp;
END;
$$;

-- Function to verify OTP
CREATE OR REPLACE FUNCTION public.verify_admin_otp(p_user_id UUID, p_otp TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_valid BOOLEAN := false;
BEGIN
  UPDATE public.admin_otp_verifications
  SET used_at = now()
  WHERE user_id = p_user_id AND otp_code = p_otp AND used_at IS NULL AND expires_at > now()
  RETURNING true INTO v_valid;
  RETURN COALESCE(v_valid, false);
END;
$$;

-- Storage bucket for graduation documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('lawyer-graduation-docs', 'lawyer-graduation-docs', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Lawyers can upload graduation docs to storage"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'lawyer-graduation-docs' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users and admins can view graduation docs storage"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'lawyer-graduation-docs' AND (auth.uid()::text = (storage.foldername(name))[1] OR is_admin(auth.uid())));
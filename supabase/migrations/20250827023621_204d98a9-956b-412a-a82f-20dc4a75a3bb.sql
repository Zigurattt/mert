-- Add missing fields to lawyers table
ALTER TABLE public.lawyers 
ADD COLUMN IF NOT EXISTS phone text,
ADD COLUMN IF NOT EXISTS cv_file text,
ADD COLUMN IF NOT EXISTS bar_registry_number text,
ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;

-- Create storage buckets for profile images and CVs
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('lawyer-profiles', 'lawyer-profiles', true),
  ('lawyer-cvs', 'lawyer-cvs', false)
ON CONFLICT (id) DO NOTHING;

-- Create policies for lawyer profile images (public bucket)
CREATE POLICY "Lawyer profile images are publicly accessible" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'lawyer-profiles');

CREATE POLICY "Lawyers can upload their own profile image" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'lawyer-profiles' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Lawyers can update their own profile image" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'lawyer-profiles' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Lawyers can delete their own profile image" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'lawyer-profiles' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create policies for lawyer CVs (private bucket)
CREATE POLICY "Lawyers can view their own CV" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'lawyer-cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Lawyers can upload their own CV" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'lawyer-cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Lawyers can update their own CV" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'lawyer-cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Lawyers can delete their own CV" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'lawyer-cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
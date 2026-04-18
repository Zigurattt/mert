
ALTER TABLE public.lawyer_graduation_docs
  ADD COLUMN IF NOT EXISTS bar_doc_uploaded_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS graduation_doc_uploaded_at TIMESTAMP WITH TIME ZONE;

-- Allow lawyers to delete their own files in storage (within app-enforced 30-min window)
CREATE POLICY "Lawyers can delete their own graduation docs storage"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'lawyer-graduation-docs'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

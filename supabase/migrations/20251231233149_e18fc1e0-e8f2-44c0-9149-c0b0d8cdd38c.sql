-- Avukat dava/dosya yönetim sistemi tabloları

-- Ana dosya tablosu
CREATE TABLE public.lawyer_case_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  
  -- Dosya bilgileri
  file_number VARCHAR(50), -- Dosya numarası (opsiyonel)
  title VARCHAR(255) NOT NULL, -- Dosya başlığı
  description TEXT, -- Dosya açıklaması
  
  -- Rol ve tür seçimi
  lawyer_role VARCHAR(50) NOT NULL DEFAULT 'lawyer', -- lawyer, mediator, reconciler
  case_type VARCHAR(50) NOT NULL, -- civil_case, execution, criminal, administrative, mediation, reconciliation
  case_subtype VARCHAR(100), -- Alt tür
  
  -- Durum
  status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, closed, archived
  progress_percentage INTEGER DEFAULT 0,
  
  -- Notlar
  general_notes TEXT, -- Genel dosya notları
  
  -- Tarihler
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  closed_at TIMESTAMP WITH TIME ZONE
);

-- Dosya adımları/workflow tablosu
CREATE TABLE public.case_file_steps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_file_id UUID NOT NULL REFERENCES public.lawyer_case_files(id) ON DELETE CASCADE,
  
  -- Adım bilgileri
  step_order INTEGER NOT NULL, -- Sıralama
  title VARCHAR(255) NOT NULL, -- Adım başlığı
  description TEXT, -- Kısa açıklama
  required_documents TEXT[], -- Gerekli belge listesi
  
  -- Durum
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Manuel ekleme
  is_manual BOOLEAN DEFAULT FALSE, -- Avukat tarafından manuel eklendi mi
  is_optional BOOLEAN DEFAULT FALSE, -- Zorunlu / opsiyonel
  
  -- Avukat notu
  lawyer_notes TEXT,
  
  -- Tarihler
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Adım belgeleri tablosu
CREATE TABLE public.case_file_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_file_id UUID NOT NULL REFERENCES public.lawyer_case_files(id) ON DELETE CASCADE,
  step_id UUID REFERENCES public.case_file_steps(id) ON DELETE SET NULL,
  
  -- Belge bilgileri
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  document_label VARCHAR(255), -- Belge etiketi (örn: "Cevap Dilekçesi")
  
  -- Tarihler
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Dosya notları tablosu (zaman damgalı)
CREATE TABLE public.case_file_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_file_id UUID NOT NULL REFERENCES public.lawyer_case_files(id) ON DELETE CASCADE,
  step_id UUID REFERENCES public.case_file_steps(id) ON DELETE SET NULL, -- NULL ise genel not
  
  content TEXT NOT NULL,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS Politikaları
ALTER TABLE public.lawyer_case_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_file_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_file_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_file_notes ENABLE ROW LEVEL SECURITY;

-- Avukatlar sadece kendi dosyalarını görebilir
CREATE POLICY "Lawyers can view their own case files"
ON public.lawyer_case_files FOR SELECT
USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));

CREATE POLICY "Lawyers can create their own case files"
ON public.lawyer_case_files FOR INSERT
WITH CHECK (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));

CREATE POLICY "Lawyers can update their own case files"
ON public.lawyer_case_files FOR UPDATE
USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));

CREATE POLICY "Lawyers can delete their own case files"
ON public.lawyer_case_files FOR DELETE
USING (lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid()));

-- Adımlar için RLS
CREATE POLICY "Lawyers can view case file steps"
ON public.case_file_steps FOR SELECT
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can create case file steps"
ON public.case_file_steps FOR INSERT
WITH CHECK (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can update case file steps"
ON public.case_file_steps FOR UPDATE
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can delete case file steps"
ON public.case_file_steps FOR DELETE
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

-- Belgeler için RLS
CREATE POLICY "Lawyers can view case file documents"
ON public.case_file_documents FOR SELECT
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can create case file documents"
ON public.case_file_documents FOR INSERT
WITH CHECK (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can delete case file documents"
ON public.case_file_documents FOR DELETE
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

-- Notlar için RLS
CREATE POLICY "Lawyers can view case file notes"
ON public.case_file_notes FOR SELECT
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can create case file notes"
ON public.case_file_notes FOR INSERT
WITH CHECK (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can update case file notes"
ON public.case_file_notes FOR UPDATE
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

CREATE POLICY "Lawyers can delete case file notes"
ON public.case_file_notes FOR DELETE
USING (case_file_id IN (
  SELECT id FROM public.lawyer_case_files 
  WHERE lawyer_id IN (SELECT id FROM public.lawyers WHERE user_id = auth.uid())
));

-- İlerleme yüzdesini otomatik hesaplayan trigger
CREATE OR REPLACE FUNCTION public.update_case_file_progress()
RETURNS TRIGGER AS $$
DECLARE
  total_steps INTEGER;
  completed_steps INTEGER;
  new_progress INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_steps 
  FROM public.case_file_steps 
  WHERE case_file_id = COALESCE(NEW.case_file_id, OLD.case_file_id);
  
  SELECT COUNT(*) INTO completed_steps 
  FROM public.case_file_steps 
  WHERE case_file_id = COALESCE(NEW.case_file_id, OLD.case_file_id) AND is_completed = true;
  
  IF total_steps > 0 THEN
    new_progress := (completed_steps * 100) / total_steps;
  ELSE
    new_progress := 0;
  END IF;
  
  UPDATE public.lawyer_case_files 
  SET progress_percentage = new_progress, updated_at = now()
  WHERE id = COALESCE(NEW.case_file_id, OLD.case_file_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_progress_on_step_change
AFTER INSERT OR UPDATE OR DELETE ON public.case_file_steps
FOR EACH ROW
EXECUTE FUNCTION public.update_case_file_progress();

-- Storage bucket for case file documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('case-file-documents', 'case-file-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Lawyers can upload case file documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'case-file-documents' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Lawyers can view their case file documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'case-file-documents' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Lawyers can delete their case file documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'case-file-documents' AND
  auth.uid() IS NOT NULL
);

-- İndeksler
CREATE INDEX idx_lawyer_case_files_lawyer_id ON public.lawyer_case_files(lawyer_id);
CREATE INDEX idx_lawyer_case_files_client_id ON public.lawyer_case_files(client_id);
CREATE INDEX idx_case_file_steps_case_file_id ON public.case_file_steps(case_file_id);
CREATE INDEX idx_case_file_documents_case_file_id ON public.case_file_documents(case_file_id);
CREATE INDEX idx_case_file_notes_case_file_id ON public.case_file_notes(case_file_id);
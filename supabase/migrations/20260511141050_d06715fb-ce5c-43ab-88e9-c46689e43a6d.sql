CREATE TABLE public.case_file_hearings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_file_id UUID REFERENCES public.lawyer_case_files(id) ON DELETE CASCADE,
  lawyer_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'Duruşma',
  hearing_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  segments JSONB NOT NULL DEFAULT '[]'::jsonb,
  roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  summary TEXT,
  action_items JSONB DEFAULT '[]'::jsonb,
  document_suggestions JSONB DEFAULT '[]'::jsonb,
  roadmap JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_case_file_hearings_lawyer ON public.case_file_hearings(lawyer_id, hearing_date DESC);
CREATE INDEX idx_case_file_hearings_case ON public.case_file_hearings(case_file_id);

ALTER TABLE public.case_file_hearings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyers select own hearings"
  ON public.case_file_hearings FOR SELECT
  USING (auth.uid() = lawyer_id);

CREATE POLICY "Lawyers insert own hearings"
  ON public.case_file_hearings FOR INSERT
  WITH CHECK (auth.uid() = lawyer_id);

CREATE POLICY "Lawyers update own hearings"
  ON public.case_file_hearings FOR UPDATE
  USING (auth.uid() = lawyer_id);

CREATE POLICY "Lawyers delete own hearings"
  ON public.case_file_hearings FOR DELETE
  USING (auth.uid() = lawyer_id);

CREATE TRIGGER update_case_file_hearings_updated_at
  BEFORE UPDATE ON public.case_file_hearings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
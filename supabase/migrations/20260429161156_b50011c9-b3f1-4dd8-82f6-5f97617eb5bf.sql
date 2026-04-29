-- ============== HUB_HEARINGS ==============
CREATE TABLE public.hub_hearings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('hearing','deadline','service')),
  title TEXT NOT NULL,
  case_ref TEXT,
  date DATE NOT NULL,
  time TIME,
  note TEXT,
  done BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hub_hearings ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_hub_hearings_user ON public.hub_hearings(user_id, date);

CREATE POLICY "hub_hearings_select_own" ON public.hub_hearings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "hub_hearings_insert_own" ON public.hub_hearings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "hub_hearings_update_own" ON public.hub_hearings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "hub_hearings_delete_own" ON public.hub_hearings FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER hub_hearings_updated_at BEFORE UPDATE ON public.hub_hearings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============== HUB_TASKS ==============
CREATE TABLE public.hub_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  case_ref TEXT,
  due DATE,
  priority TEXT NOT NULL DEFAULT 'med' CHECK (priority IN ('low','med','high')),
  done BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hub_tasks ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_hub_tasks_user ON public.hub_tasks(user_id, done, due);

CREATE POLICY "hub_tasks_select_own" ON public.hub_tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "hub_tasks_insert_own" ON public.hub_tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "hub_tasks_update_own" ON public.hub_tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "hub_tasks_delete_own" ON public.hub_tasks FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER hub_tasks_updated_at BEFORE UPDATE ON public.hub_tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============== HUB_NOTES ==============
CREATE TABLE public.hub_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  case_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hub_notes ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_hub_notes_user ON public.hub_notes(user_id, updated_at DESC);

CREATE POLICY "hub_notes_select_own" ON public.hub_notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "hub_notes_insert_own" ON public.hub_notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "hub_notes_update_own" ON public.hub_notes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "hub_notes_delete_own" ON public.hub_notes FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER hub_notes_updated_at BEFORE UPDATE ON public.hub_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============== HUB_TIMELINE ==============
CREATE TABLE public.hub_timeline (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  stage TEXT NOT NULL CHECK (stage IN ('created','payment','petition','hearing','decision','custom')),
  title TEXT NOT NULL,
  case_ref TEXT,
  date DATE NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.hub_timeline ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_hub_timeline_user ON public.hub_timeline(user_id, date DESC);

CREATE POLICY "hub_timeline_select_own" ON public.hub_timeline FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "hub_timeline_insert_own" ON public.hub_timeline FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "hub_timeline_update_own" ON public.hub_timeline FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "hub_timeline_delete_own" ON public.hub_timeline FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER hub_timeline_updated_at BEFORE UPDATE ON public.hub_timeline
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
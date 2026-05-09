-- 1) MCP sorgu denetim logu
CREATE TABLE public.mcp_query_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tool TEXT NOT NULL,
  args_hash TEXT,
  status TEXT NOT NULL DEFAULT 'ok',
  latency_ms INTEGER,
  result_count INTEGER,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_mcp_query_log_user ON public.mcp_query_log(user_id, created_at DESC);
CREATE INDEX idx_mcp_query_log_tool ON public.mcp_query_log(tool);

ALTER TABLE public.mcp_query_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own MCP logs"
ON public.mcp_query_log FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins view all MCP logs"
ON public.mcp_query_log FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "System inserts MCP logs"
ON public.mcp_query_log FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 2) Avukatın kaydettiği kararlar
CREATE TABLE public.saved_legal_decisions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  court TEXT,
  case_number TEXT,
  decision_date TEXT,
  title TEXT NOT NULL,
  summary TEXT,
  document_id TEXT,
  source_url TEXT,
  markdown_excerpt TEXT,
  tags TEXT[] DEFAULT '{}'::text[],
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_saved_decisions_user ON public.saved_legal_decisions(user_id, created_at DESC);
CREATE INDEX idx_saved_decisions_tags ON public.saved_legal_decisions USING GIN(tags);

ALTER TABLE public.saved_legal_decisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own saved decisions"
ON public.saved_legal_decisions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users insert own saved decisions"
ON public.saved_legal_decisions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own saved decisions"
ON public.saved_legal_decisions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users delete own saved decisions"
ON public.saved_legal_decisions FOR DELETE
USING (auth.uid() = user_id);

CREATE TRIGGER update_saved_legal_decisions_updated_at
BEFORE UPDATE ON public.saved_legal_decisions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
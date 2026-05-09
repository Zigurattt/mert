
-- Precedent cache for Yargı MCP results
CREATE TABLE IF NOT EXISTS public.precedent_cache (
  document_id text PRIMARY KEY,
  court text,
  chamber text,
  case_number text,
  decision_date text,
  court_type text,
  title text,
  summary text,
  raw_md text,
  source_url text,
  fetched_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_precedent_cache_court_type ON public.precedent_cache(court_type);
CREATE INDEX IF NOT EXISTS idx_precedent_cache_fetched_at ON public.precedent_cache(fetched_at DESC);

ALTER TABLE public.precedent_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyers and admins can read precedent cache"
ON public.precedent_cache FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'lawyer') OR public.has_role(auth.uid(), 'admin')
);

-- Search query cache (TTL 24h, enforced in code)
CREATE TABLE IF NOT EXISTS public.precedent_search_cache (
  query_hash text PRIMARY KEY,
  args jsonb NOT NULL,
  result jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_precedent_search_fetched_at ON public.precedent_search_cache(fetched_at DESC);

ALTER TABLE public.precedent_search_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lawyers and admins can read search cache"
ON public.precedent_search_cache FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'lawyer') OR public.has_role(auth.uid(), 'admin')
);

-- Corpus documents (Anayasa, kanun maddeleri)
CREATE TABLE IF NOT EXISTS public.corpus_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,           -- 'anayasa', 'tmk', 'tbk', 'hmk', ...
  identifier text NOT NULL,       -- 'madde-2', 'TMK-166'
  title text,
  body text NOT NULL,
  meta jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source, identifier)
);

CREATE INDEX IF NOT EXISTS idx_corpus_source ON public.corpus_documents(source);

ALTER TABLE public.corpus_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read corpus"
ON public.corpus_documents FOR SELECT
TO authenticated
USING (true);


CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE public.precedent_cache
  ADD COLUMN IF NOT EXISTS embedding vector(1536);

ALTER TABLE public.corpus_documents
  ADD COLUMN IF NOT EXISTS embedding vector(1536);

CREATE INDEX IF NOT EXISTS precedent_cache_embedding_idx
  ON public.precedent_cache USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

CREATE INDEX IF NOT EXISTS corpus_documents_embedding_idx
  ON public.corpus_documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 50);

CREATE OR REPLACE FUNCTION public.match_precedents(
  query_embedding vector(1536),
  match_count int DEFAULT 10,
  min_similarity float DEFAULT 0.5
)
RETURNS TABLE (
  document_id text,
  court text,
  chamber text,
  case_number text,
  decision_date text,
  court_type text,
  summary text,
  similarity float
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'lawyer') OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only lawyers/admins can perform semantic precedent search';
  END IF;

  RETURN QUERY
  SELECT pc.document_id, pc.court, pc.chamber, pc.case_number,
         pc.decision_date, pc.court_type, pc.summary,
         1 - (pc.embedding <=> query_embedding) AS similarity
  FROM public.precedent_cache pc
  WHERE pc.embedding IS NOT NULL
    AND 1 - (pc.embedding <=> query_embedding) > min_similarity
  ORDER BY pc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

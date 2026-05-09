// Anlamsal emsal arama — precedent_cache içinde pgvector ile hibrit destek.
import { supabase } from "@/integrations/supabase/client";

export interface SemanticPrecedentMatch {
  document_id: string;
  court: string | null;
  chamber: string | null;
  case_number: string | null;
  decision_date: string | null;
  court_type: string | null;
  summary: string | null;
  similarity: number; // 0..1
}

export async function semanticSearchPrecedents(
  query: string,
  opts: { limit?: number; minSimilarity?: number } = {},
): Promise<SemanticPrecedentMatch[]> {
  if (!query || query.trim().length < 5) return [];
  try {
    const { data, error } = await supabase.functions.invoke("precedent-semantic-search", {
      body: { query, limit: opts.limit ?? 10, minSimilarity: opts.minSimilarity ?? 0.55 },
    });
    if (error) {
      console.warn("[semanticSearch] error", error);
      return [];
    }
    return (data?.matches ?? []) as SemanticPrecedentMatch[];
  } catch (e) {
    console.warn("[semanticSearch] threw", e);
    return [];
  }
}

// Kullanıcı sorgusunu embed eder ve match_precedents() ile en benzer K kararı döner.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const LOVABLE_KEY = Deno.env.get("LOVABLE_API_KEY")!;

async function embed(text: string): Promise<{ vec: number[]; unavailable?: boolean; status?: number }> {
  if (!LOVABLE_KEY) return { vec: [], unavailable: true };
  const r = await fetch("https://ai.gateway.lovable.dev/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "google/text-embedding-004", input: text.slice(0, 8000) }),
  });
  if (r.status === 404 || r.status === 402 || r.status === 403) {
    // embeddings not enabled for this workspace — fall back gracefully
    return { vec: [], unavailable: true, status: r.status };
  }
  if (!r.ok) throw new Error(`embed http ${r.status}`);
  const j = await r.json();
  return { vec: j.data?.[0]?.embedding ?? [] };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization") || "";
    const sb = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });

    const { query, limit = 10, minSimilarity = 0.55 } = await req.json();
    if (!query || typeof query !== "string") {
      return new Response(JSON.stringify({ error: "query required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { vec, unavailable } = await embed(query);
    if (unavailable) {
      return new Response(JSON.stringify({ matches: [], semanticUnavailable: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!vec.length) {
      return new Response(JSON.stringify({ matches: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data, error } = await sb.rpc("match_precedents", {
      query_embedding: vec as any,
      match_count: Math.min(Number(limit), 30),
      min_similarity: Number(minSimilarity),
    });
    if (error) throw error;
    return new Response(JSON.stringify({ matches: data ?? [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e), matches: [] }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

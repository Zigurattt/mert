// Bir veya daha fazla precedent_cache satırı için Lovable AI Gateway üzerinden
// embedding üretir ve `embedding` sütununa yazar. Lawyer/admin tetikler.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_KEY = Deno.env.get("LOVABLE_API_KEY")!;

async function embed(texts: string[]): Promise<number[][]> {
  const r = await fetch("https://ai.gateway.lovable.dev/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "google/text-embedding-004", input: texts }),
  });
  if (!r.ok) throw new Error(`embed http ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return (j.data || []).map((d: any) => d.embedding as number[]);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const sb = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Number(body.limit ?? 50), 100);
    const ids: string[] | undefined = body.documentIds;

    let q = sb.from("precedent_cache").select("document_id, court, summary, raw_md").is("embedding", null).limit(limit);
    if (ids?.length) q = sb.from("precedent_cache").select("document_id, court, summary, raw_md").in("document_id", ids);

    const { data, error } = await q;
    if (error) throw error;
    if (!data?.length) {
      return new Response(JSON.stringify({ embedded: 0 }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const inputs = data.map((r: any) =>
      [r.court, r.summary, (r.raw_md || "").slice(0, 4000)].filter(Boolean).join("\n").slice(0, 8000),
    );
    const vecs = await embed(inputs);

    let ok = 0;
    for (let i = 0; i < data.length; i++) {
      const v = vecs[i];
      if (!v) continue;
      const { error: upErr } = await sb
        .from("precedent_cache")
        .update({ embedding: v as any })
        .eq("document_id", (data[i] as any).document_id);
      if (!upErr) ok++;
    }
    return new Response(JSON.stringify({ embedded: ok }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

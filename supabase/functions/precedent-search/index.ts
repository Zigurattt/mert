// DB-backed search cache for searchBedestenUnified.
// 24h TTL. Falls through to yargi-mcp-proxy on miss.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TTL_HOURS = 24;

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { args } = await req.json();
    if (!args || typeof args !== "object") {
      return new Response(JSON.stringify({ error: "args required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const queryHash = await sha256(JSON.stringify(args));
    const { data: cached } = await supabase
      .from("precedent_search_cache")
      .select("*")
      .eq("query_hash", queryHash)
      .maybeSingle();

    if (cached?.result) {
      const ageH = (Date.now() - new Date(cached.fetched_at).getTime()) / 3600000;
      if (ageH < TTL_HOURS) {
        return new Response(JSON.stringify({ cached: true, result: cached.result }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const mcpUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/yargi-mcp-proxy`;
    const mcpResp = await fetch(mcpUrl, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify({ tool: "search_bedesten_unified", args }),
    });
    if (!mcpResp.ok) {
      return new Response(JSON.stringify({ error: "MCP failed", status: mcpResp.status }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const mcpJson = await mcpResp.json();
    const text = mcpJson?.result?.content?.[0]?.text;
    let parsed: any = text;
    if (typeof text === "string" && (text.trim().startsWith("{") || text.trim().startsWith("["))) {
      try { parsed = JSON.parse(text); } catch { /* noop */ }
    }

    try {
      await supabase.from("precedent_search_cache").upsert({
        query_hash: queryHash,
        args,
        result: parsed,
        fetched_at: new Date().toISOString(),
      });
    } catch (e) { console.warn("search cache write failed:", e); }

    return new Response(JSON.stringify({ cached: false, result: parsed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

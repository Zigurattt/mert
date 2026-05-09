// Yargı MCP Durum / Sağlık paneli — kullanıcı bazlı son sorgular + canlılık probu.
// GET → { live, latencyMs, last20: [...], avg1m, avg1d, p95 }

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const MCP_URL = Deno.env.get("YARGIMCP_URL") ?? "https://yargimcp.surucu.dev/mcp";

async function probeMcp(): Promise<{ live: boolean; latencyMs: number; error?: string }> {
  const t0 = Date.now();
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 7000);
    const res = await fetch(MCP_URL, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: crypto.randomUUID(),
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "lovable-status-probe", version: "1.0.0" },
        },
      }),
    });
    clearTimeout(t);
    const ok = res.ok;
    return { live: ok, latencyMs: Date.now() - t0, error: ok ? undefined : `HTTP ${res.status}` };
  } catch (e) {
    return { live: false, latencyMs: Date.now() - t0, error: (e as Error).message };
  }
}

function percentile(values: number[], p: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor(p * sorted.length));
  return sorted[idx];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: claims, error: authErr } = await supabase.auth.getClaims(authHeader.replace("Bearer ", ""));
  if (authErr || !claims?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const userId = claims.claims.sub as string;

  const since1d = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const since1m = new Date(Date.now() - 60 * 1000).toISOString();

  // Paralel: probe + son 20 + 24 saatlik latency
  const [probe, last20Resp, dayResp] = await Promise.all([
    probeMcp(),
    supabase
      .from("mcp_query_log")
      .select("tool, status, latency_ms, result_count, error_message, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("mcp_query_log")
      .select("latency_ms, status, created_at")
      .eq("user_id", userId)
      .gte("created_at", since1d),
  ]);

  const last20 = last20Resp.data ?? [];
  const dayRows = dayResp.data ?? [];
  const dayLat = dayRows.map((r: any) => r.latency_ms).filter((n: number) => Number.isFinite(n));
  const minRows = dayRows.filter((r: any) => r.created_at >= since1m);
  const minLat = minRows.map((r: any) => r.latency_ms).filter((n: number) => Number.isFinite(n));
  const errCount24h = dayRows.filter((r: any) => r.status !== "ok").length;

  const body = {
    probe,
    user_metrics: {
      last20,
      count_1m: minRows.length,
      count_24h: dayRows.length,
      errors_24h: errCount24h,
      avg_ms_1m: minLat.length ? Math.round(minLat.reduce((a: number, b: number) => a + b, 0) / minLat.length) : null,
      avg_ms_24h: dayLat.length ? Math.round(dayLat.reduce((a: number, b: number) => a + b, 0) / dayLat.length) : null,
      p95_ms_24h: percentile(dayLat, 0.95),
    },
  };
  return new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});

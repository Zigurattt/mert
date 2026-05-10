// DB-backed search cache + single-flight + stale-while-revalidate.
// Cache misses are coalesced via precedent_inflight to prevent thundering-herd
// on yargi-mcp-proxy. On upstream failure, serves stale (≤30d) or returns
// official portal URL (Yargıtay/Danıştay/UYAP/AYM).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FRESH_HOURS = 24 * 7;       // 7 gün taze
const STALE_MAX_HOURS = 24 * 30;  // 30 güne kadar bayat servis edilebilir
const INFLIGHT_TTL_SEC = 30;
const INFLIGHT_POLL_MS = 200;
const INFLIGHT_MAX_WAIT_MS = 8000;

// Isolate-içi sıcak LRU
const HOT = new Map<string, { value: any; at: number }>();
const HOT_MAX = 200;
const HOT_TTL_MS = 60_000;

function hotGet(k: string) {
  const v = HOT.get(k);
  if (!v) return null;
  if (Date.now() - v.at > HOT_TTL_MS) { HOT.delete(k); return null; }
  return v.value;
}
function hotSet(k: string, value: any) {
  if (HOT.size >= HOT_MAX) { const first = HOT.keys().next().value; if (first) HOT.delete(first); }
  HOT.set(k, { value, at: Date.now() });
}

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function waitUntil(p: Promise<unknown>): void {
  // @ts-ignore
  if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
    // @ts-ignore
    EdgeRuntime.waitUntil(p.catch(() => {}));
  } else { p.catch(() => {}); }
}

function buildPortalFallback(args: any) {
  const phrase: string = args?.phrase ?? args?.query ?? "";
  const courtTypes: string[] = args?.court_types ?? [];
  const q = encodeURIComponent(phrase || "");
  const links: { label: string; url: string }[] = [];
  if (!courtTypes.length || courtTypes.includes("YARGITAYKARARI"))
    links.push({ label: "Yargıtay Karar Arama", url: `https://karararama.yargitay.gov.tr/?aranan=${q}` });
  if (!courtTypes.length || courtTypes.includes("DANISTAYKARAR"))
    links.push({ label: "Danıştay Karar Arama", url: `https://karararama.danistay.gov.tr/?aranan=${q}` });
  if (!courtTypes.length || courtTypes.includes("AYMKARARI"))
    links.push({ label: "Anayasa Mahkemesi Kararları", url: `https://kararlarbilgibankasi.anayasa.gov.tr/?KararAra=${q}` });
  links.push({ label: "UYAP Emsal Karar", url: `https://emsal.uyap.gov.tr/#search/${q}` });
  return {
    portal_fallback: true,
    message: "Yargı veritabanı şu anda yanıt vermiyor. Aşağıdaki resmi kaynaklardan arama yapabilirsiniz.",
    links,
  };
}

async function callMcp(authHeader: string, args: any): Promise<any | null> {
  const mcpUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/yargi-mcp-proxy`;
  const r = await fetch(mcpUrl, {
    method: "POST",
    headers: { Authorization: authHeader, "Content-Type": "application/json" },
    body: JSON.stringify({ tool: "search_bedesten_unified", args }),
  });
  if (!r.ok) return null;
  const j = await r.json();
  const text = j?.result?.content?.[0]?.text;
  if (typeof text === "string" && (text.trim().startsWith("{") || text.trim().startsWith("["))) {
    try { return JSON.parse(text); } catch { return text; }
  }
  return text ?? j?.result ?? null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    const { args } = await req.json();
    if (!args || typeof args !== "object") {
      return new Response(JSON.stringify({ error: "args required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const queryHash = await sha256(JSON.stringify(args));

    // 0) hot LRU
    const hot = hotGet(queryHash);
    if (hot) {
      return new Response(JSON.stringify({ cached: true, hot: true, result: hot }), {
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
      });
    }

    // 1) cache lookup
    const { data: cached } = await supabase
      .from("precedent_search_cache")
      .select("*").eq("query_hash", queryHash).maybeSingle();

    const ageH = cached?.fetched_at
      ? (Date.now() - new Date(cached.fetched_at).getTime()) / 3600000
      : Infinity;

    // FRESH HIT
    if (cached?.result && ageH < FRESH_HOURS) {
      hotSet(queryHash, cached.result);
      return new Response(JSON.stringify({ cached: true, result: cached.result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
      });
    }

    // STALE-WHILE-REVALIDATE: serve stale, refresh in background (single-flight)
    if (cached?.result && ageH < STALE_MAX_HOURS) {
      waitUntil((async () => {
        const { data: acquired } = await supabase.rpc("precedent_inflight_acquire", {
          _query_hash: queryHash, _ttl_seconds: INFLIGHT_TTL_SEC,
        });
        if (!acquired) return;
        try {
          const fresh = await callMcp(auth, args);
          if (fresh != null) {
            await supabase.from("precedent_search_cache").upsert({
              query_hash: queryHash, args, result: fresh, fetched_at: new Date().toISOString(),
            });
          }
        } finally {
          await supabase.rpc("precedent_inflight_release", { _query_hash: queryHash });
        }
      })());
      hotSet(queryHash, cached.result);
      return new Response(JSON.stringify({ cached: true, stale: true, age_hours: Math.round(ageH), result: cached.result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=60, stale-while-revalidate=86400" },
      });
    }

    // MISS — single-flight
    const { data: acquired } = await supabase.rpc("precedent_inflight_acquire", {
      _query_hash: queryHash, _ttl_seconds: INFLIGHT_TTL_SEC,
    });

    if (acquired === false) {
      // Başka istek halihazırda fetch ediyor — cache'i poll et
      const deadline = Date.now() + INFLIGHT_MAX_WAIT_MS;
      while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, INFLIGHT_POLL_MS));
        const { data: probe } = await supabase
          .from("precedent_search_cache").select("result, fetched_at")
          .eq("query_hash", queryHash).maybeSingle();
        if (probe?.result) {
          const a = (Date.now() - new Date(probe.fetched_at).getTime()) / 3600000;
          if (a < FRESH_HOURS) {
            hotSet(queryHash, probe.result);
            return new Response(JSON.stringify({ cached: true, coalesced: true, result: probe.result }), {
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }
        }
      }
      // Timeout — düşüp kendi çağrımızı yapacağız (failsafe)
    }

    let fresh: any = null;
    let mcpError = false;
    try { fresh = await callMcp(auth, args); }
    catch { mcpError = true; }
    finally {
      await supabase.rpc("precedent_inflight_release", { _query_hash: queryHash }).then(() => {}, () => {});
    }

    if (fresh != null) {
      hotSet(queryHash, fresh);
      waitUntil(supabase.from("precedent_search_cache").upsert({
        query_hash: queryHash, args, result: fresh, fetched_at: new Date().toISOString(),
      }) as any);
      return new Response(JSON.stringify({ cached: false, result: fresh }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // FAILOVER 1: bayat sonucu serve et
    if (cached?.result) {
      return new Response(JSON.stringify({
        cached: true, stale: true, age_hours: Math.round(ageH),
        upstream_failed: true, result: cached.result,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // FAILOVER 2: portal yönlendirme
    return new Response(JSON.stringify({
      cached: false, upstream_failed: true,
      result: buildPortalFallback(args),
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

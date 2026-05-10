// DB-backed cache for full precedent documents (Bedesten via yargi-mcp-proxy).
// Returns clean markdown. On cache miss, calls MCP, parses, and persists.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TTL_DAYS = 365;
const STALE_MAX_DAYS = 730;
const INFLIGHT_TTL_SEC = 30;
const INFLIGHT_POLL_MS = 200;
const INFLIGHT_MAX_WAIT_MS = 8000;

function waitUntil(p: Promise<unknown>): void {
  // @ts-ignore
  if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
    // @ts-ignore
    EdgeRuntime.waitUntil(p.catch(() => {}));
  } else { p.catch(() => {}); }
}

function extractMarkdown(parsed: any): string {
  if (parsed == null) return "";
  if (typeof parsed === "string") {
    const t = parsed.trim();
    if (t.startsWith("{") || t.startsWith("[")) {
      try { return extractMarkdown(JSON.parse(t)); } catch { /* noop */ }
    }
    return parsed;
  }
  if (Array.isArray(parsed)) return parsed.map(extractMarkdown).filter(Boolean).join("\n\n");
  if (typeof parsed === "object") {
    for (const k of ["markdown_content", "markdownContent", "markdown", "content", "text", "body", "html", "data"]) {
      const v = (parsed as any)[k];
      if (typeof v === "string" && v.trim()) {
        if (k === "html") return v.replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
        return v;
      }
      if (v && typeof v === "object") {
        const nested = extractMarkdown(v);
        if (nested) return nested;
      }
    }
  }
  return String(parsed);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { documentId } = await req.json();
    if (!documentId || typeof documentId !== "string") {
      return new Response(JSON.stringify({ error: "documentId required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Cache check
    const { data: cached } = await supabase
      .from("precedent_cache")
      .select("*")
      .eq("document_id", documentId)
      .maybeSingle();

    if (cached?.raw_md) {
      const ageDays = (Date.now() - new Date(cached.fetched_at).getTime()) / 86400000;
      if (ageDays < TTL_DAYS) {
        return new Response(JSON.stringify({ cached: true, markdown: cached.raw_md, meta: cached }), {
          headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
        });
      }
    }

    // Single-flight: çok sayıda paralel istek upstream'e tek seferde gitsin.
    const inflightKey = `doc:${documentId}`;
    const { data: acquired } = await supabase.rpc("precedent_inflight_acquire", {
      _query_hash: inflightKey, _ttl_seconds: INFLIGHT_TTL_SEC,
    });

    if (acquired === false) {
      const deadline = Date.now() + INFLIGHT_MAX_WAIT_MS;
      while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, INFLIGHT_POLL_MS));
        const { data: probe } = await supabase
          .from("precedent_cache").select("raw_md, fetched_at")
          .eq("document_id", documentId).maybeSingle();
        if (probe?.raw_md) {
          return new Response(JSON.stringify({ cached: true, coalesced: true, markdown: probe.raw_md }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }
    }

    // Cache miss → call yargi-mcp-proxy
    const mcpUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/yargi-mcp-proxy`;
    let upstreamFailed = false;
    let md = "";
    try {
      const mcpResp = await fetch(mcpUrl, {
        method: "POST",
        headers: { Authorization: auth, "Content-Type": "application/json" },
        body: JSON.stringify({ tool: "get_bedesten_document_markdown", args: { documentId } }),
      });
      if (!mcpResp.ok) {
        upstreamFailed = true;
      } else {
        const mcpJson = await mcpResp.json();
        const text = mcpJson?.result?.content?.[0]?.text;
        let parsed: any = text;
        if (typeof text === "string" && (text.trim().startsWith("{") || text.trim().startsWith("["))) {
          try { parsed = JSON.parse(text); } catch { /* noop */ }
        }
        md = extractMarkdown(parsed);
      }
    } catch { upstreamFailed = true; }
    finally {
      await supabase.rpc("precedent_inflight_release", { _query_hash: inflightKey }).then(() => {}, () => {});
    }

    if (upstreamFailed || !md) {
      // Bayat varsa onu döndür
      if (cached?.raw_md) {
        const ageDays = (Date.now() - new Date(cached.fetched_at).getTime()) / 86400000;
        if (ageDays < STALE_MAX_DAYS) {
          return new Response(JSON.stringify({
            cached: true, stale: true, upstream_failed: true,
            age_days: Math.round(ageDays), markdown: cached.raw_md,
          }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      }
      return new Response(JSON.stringify({
        error: "Belge şu anda alınamıyor. Lütfen kısa süre sonra tekrar deneyin.",
        upstream_failed: true,
      }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "30" } });
    }

    waitUntil(supabase.from("precedent_cache").upsert({
      document_id: documentId, raw_md: md, fetched_at: new Date().toISOString(),
    }) as any);

    return new Response(JSON.stringify({ cached: false, markdown: md }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

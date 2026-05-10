// Yargı MCP Proxy — binlerce eşzamanlı kullanıcıya dayanıklı.
//
// Koruma katmanları:
//   1) DB tabanlı kullanıcı kotası (tier'a göre 10/30/120 dk)
//   2) Global token bucket (sistem geneli sn'de 20 upstream isteği)
//   3) Devre kesici (60 sn'de 10 hata → OPEN; bayat cache fallback için 503)
//   4) MCP session keep-alive (5 dk) — initialize tekrarını engeller
//   5) Async audit log (yanıt yolunu bloklamaz)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MCP_URL = Deno.env.get("YARGIMCP_URL") ?? "https://yargimcp.surucu.dev/mcp";
const MCP_TIMEOUT_MS = 25_000;

// Isolate-içi MCP session cache (5 dk)
type SessionEntry = { sid: string; expiresAt: number };
let sessionCache: SessionEntry | null = null;
const SESSION_TTL_MS = 5 * 60_000;

async function hashArgs(obj: unknown): Promise<string> {
  const data = new TextEncoder().encode(JSON.stringify(obj ?? {}));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function parseSSE(text: string): unknown | null {
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try { return JSON.parse(payload); } catch { /* next */ }
    }
  }
  return null;
}

interface McpResponse {
  result?: any;
  error?: { code: number; message: string };
  sessionId?: string;
}

async function mcpRaw(method: string, params: Record<string, unknown> | undefined, sessionId?: string): Promise<McpResponse> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), MCP_TIMEOUT_MS);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  let res: Response;
  try {
    res = await fetch(MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", id: crypto.randomUUID(), method, params: params ?? {} }),
      signal: ctrl.signal,
    });
  } finally { clearTimeout(t); }

  const newSession = res.headers.get("Mcp-Session-Id") ?? sessionId;
  const ct = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}: ${text.slice(0, 300)}`);

  let parsed: any = null;
  if (ct.includes("text/event-stream")) parsed = parseSSE(text);
  else if (ct.includes("application/json")) parsed = JSON.parse(text);
  else { try { parsed = JSON.parse(text); } catch { parsed = parseSSE(text); } }
  if (!parsed) throw new Error("MCP empty/unparseable response");
  return { result: parsed.result, error: parsed.error, sessionId: newSession ?? undefined };
}

async function ensureSession(): Promise<string | undefined> {
  const now = Date.now();
  if (sessionCache && sessionCache.expiresAt > now) return sessionCache.sid;
  const init = await mcpRaw("initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "lovable-yargi-bridge", version: "2.0.0" },
  });
  if (init.error) throw new Error(`MCP initialize: ${init.error.message}`);
  const sid = init.sessionId;
  // Best-effort initialized notification
  if (sid) {
    try {
      await fetch(MCP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "Mcp-Session-Id": sid,
        },
        body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }),
      });
    } catch { /* notification */ }
  }
  if (sid) sessionCache = { sid, expiresAt: now + SESSION_TTL_MS };
  return sid;
}

async function callTool(toolName: string, toolArgs: Record<string, unknown>): Promise<unknown> {
  let sid = await ensureSession();
  try {
    const r = await mcpRaw("tools/call", { name: toolName, arguments: toolArgs }, sid);
    if (r.error) throw new Error(`MCP tool: ${r.error.message}`);
    return r.result;
  } catch (e) {
    // Session may have expired upstream → re-init once
    sessionCache = null;
    const msg = (e as Error).message;
    if (/session|404|invalid/i.test(msg)) {
      sid = await ensureSession();
      const r = await mcpRaw("tools/call", { name: toolName, arguments: toolArgs }, sid);
      if (r.error) throw new Error(`MCP tool: ${r.error.message}`);
      return r.result;
    }
    throw e;
  }
}

function admin(): ReturnType<typeof createClient> {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

function waitUntil(p: Promise<unknown>): void {
  // @ts-ignore — Deno Deploy
  if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
    // @ts-ignore
    EdgeRuntime.waitUntil(p.catch(() => {}));
  } else {
    p.catch(() => {});
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // ---- Auth ----
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: claimsData, error: authErr } = await userClient.auth.getClaims(
    authHeader.replace("Bearer ", ""),
  );
  if (authErr || !claimsData?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const userId = claimsData.claims.sub as string;
  const adm = admin();

  // ---- Body ----
  let body: { tool?: string; args?: Record<string, unknown> } = {};
  try { body = await req.json(); } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const tool = (body.tool || "").trim();
  const args = body.args && typeof body.args === "object" ? body.args : {};
  if (!tool) {
    return new Response(JSON.stringify({ error: "Missing 'tool'" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // ---- Per-user rate limit ----
  const { data: rateRows } = await adm.rpc("mcp_check_and_increment", { _user_id: userId });
  const rate = Array.isArray(rateRows) ? rateRows[0] : rateRows;
  if (rate && rate.allowed === false) {
    return new Response(JSON.stringify({
      error: "Rate limit exceeded",
      tier: rate.tier, used: rate.used, max: rate.max_count,
      retryAfter: rate.reset_in_seconds,
    }), {
      status: 429,
      headers: {
        ...corsHeaders, "Content-Type": "application/json",
        "Retry-After": String(rate.reset_in_seconds ?? 60),
      },
    });
  }

  // ---- Circuit breaker ----
  const { data: cbRows } = await adm.rpc("mcp_circuit_can_request");
  const cb = Array.isArray(cbRows) ? cbRows[0] : cbRows;
  if (cb && cb.allowed === false) {
    return new Response(JSON.stringify({
      ok: false, error: "circuit_open",
      message: "Yargı MCP servisi geçici olarak kullanılamıyor. Lütfen birkaç dakika sonra tekrar deneyin veya resmi kaynakları kullanın.",
      circuit_state: "open",
    }), {
      status: 503, headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "60" },
    });
  }

  // ---- Global token bucket (kısa backoff ile bir kez retry) ----
  let gotToken = false;
  for (let i = 0; i < 3; i++) {
    const { data: tok } = await adm.rpc("mcp_take_global_token");
    if (tok === true) { gotToken = true; break; }
    await new Promise((r) => setTimeout(r, 100 + Math.floor(Math.random() * 200)));
  }
  if (!gotToken) {
    return new Response(JSON.stringify({
      error: "global_capacity",
      message: "Sistem yoğun, lütfen birkaç saniye sonra tekrar deneyin.",
      retryAfter: 2,
    }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "2" },
    });
  }

  // ---- Upstream çağrısı ----
  const startedAt = Date.now();
  const argsHash = await hashArgs(args);
  let status = "ok";
  let errorMsg: string | null = null;
  let result: unknown = null;
  let httpStatus = 200;
  let resultCount: number | null = null;

  try {
    result = await callTool(tool, args);
    const r = result as any;
    if (r?.isError) {
      status = "tool_error";
      errorMsg = String(r?.content?.[0]?.text ?? "tool returned isError");
      httpStatus = 502;
    } else {
      try {
        const txt = r?.content?.[0]?.text;
        if (typeof txt === "string") {
          const j = JSON.parse(txt);
          if (Array.isArray(j)) resultCount = j.length;
          else if (Array.isArray(j?.results)) resultCount = j.results.length;
          else if (Array.isArray(j?.decisions)) resultCount = j.decisions.length;
          else if (Array.isArray(j?.items)) resultCount = j.items.length;
        }
      } catch { /* metin */ }
    }
  } catch (err) {
    status = "error";
    errorMsg = (err as Error).message;
    httpStatus = 502;
  }

  const latency = Date.now() - startedAt;

  // ---- Devre kesici güncelle + audit (asenkron) ----
  waitUntil((async () => {
    try {
      if (status === "ok") await adm.rpc("mcp_circuit_record_success");
      else await adm.rpc("mcp_circuit_record_failure");
    } catch { /* best-effort */ }
    try {
      await adm.from("mcp_query_log").insert({
        user_id: userId,
        tool,
        args_hash: argsHash,
        status,
        latency_ms: latency,
        result_count: resultCount,
        error_message: errorMsg?.slice(0, 1000) ?? null,
      });
    } catch { /* audit best-effort */ }
  })());

  if (status !== "ok") {
    return new Response(
      JSON.stringify({ ok: false, error: errorMsg, tool, latency_ms: latency }),
      { status: httpStatus, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  return new Response(
    JSON.stringify({ ok: true, tool, latency_ms: latency, result }),
    {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "private, max-age=60",
      },
    },
  );
});

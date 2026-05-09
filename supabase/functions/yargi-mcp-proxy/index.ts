// Yargı MCP Proxy — Türk hukuk veritabanlarına (Yargıtay, Danıştay, AYM, KVKK,
// KİK, Rekabet, Sayıştay, BDDK, GİB, Uyuşmazlık, Sigorta Tahkim, Emsal/UYAP)
// MCP Streamable HTTP üzerinden tek noktadan erişim sağlar.
//
// Akış:
//   client → /yargi-mcp-proxy { tool, args }
//        → MCP JSON-RPC (initialize → tools/call) → yargimcp.surucu.dev/mcp
//   Streamable HTTP'de 'Accept: application/json, text/event-stream' ZORUNLU
//   (yoksa MCP server 406 döner).
//
// Auth: Supabase JWT zorunlu. Rate limit: kullanıcı başına dakikada 30.
// Audit: mcp_query_log tablosuna yazılır.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MCP_URL = Deno.env.get("YARGIMCP_URL") ?? "https://yargimcp.surucu.dev/mcp";
const MCP_TIMEOUT_MS = 25_000;

// In-memory rate limiter (dakika penceresi)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 30;

function checkRate(userId: string): { ok: boolean; retryAfter?: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(userId);
  if (!bucket || bucket.resetAt < now) {
    rateBuckets.set(userId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { ok: true };
  }
  if (bucket.count >= RATE_MAX) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true };
}

async function hashArgs(obj: unknown): Promise<string> {
  const data = new TextEncoder().encode(JSON.stringify(obj ?? {}));
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// SSE yanıtını parse et — `data: {json}\n\n` formatı.
function parseSSE(text: string): unknown | null {
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        return JSON.parse(payload);
      } catch {
        // sonraki satıra devam
      }
    }
  }
  return null;
}

interface McpCallOptions {
  method: string;
  params?: Record<string, unknown>;
  sessionId?: string;
}

interface McpResponse {
  result?: unknown;
  error?: { code: number; message: string };
  sessionId?: string;
}

async function mcpCall({ method, params, sessionId }: McpCallOptions): Promise<McpResponse> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), MCP_TIMEOUT_MS);
  const body = {
    jsonrpc: "2.0",
    id: crypto.randomUUID(),
    method,
    params: params ?? {},
  };

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    // Streamable HTTP spec — yoksa 406 Not Acceptable
    Accept: "application/json, text/event-stream",
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;

  let res: Response;
  try {
    res = await fetch(MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (err) {
    clearTimeout(t);
    throw new Error(`MCP fetch failed: ${(err as Error).message}`);
  }
  clearTimeout(t);

  const newSession = res.headers.get("Mcp-Session-Id") ?? sessionId;
  const ct = res.headers.get("content-type") ?? "";
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`MCP HTTP ${res.status}: ${text.slice(0, 500)}`);
  }

  let parsed: any = null;
  if (ct.includes("text/event-stream")) {
    parsed = parseSSE(text);
  } else if (ct.includes("application/json")) {
    parsed = JSON.parse(text);
  } else {
    // Fallback: önce JSON dene, sonra SSE
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = parseSSE(text);
    }
  }

  if (!parsed) {
    throw new Error("MCP empty/unparseable response");
  }
  return { result: parsed.result, error: parsed.error, sessionId: newSession ?? undefined };
}

async function initAndCallTool(toolName: string, toolArgs: Record<string, unknown>): Promise<unknown> {
  // 1) initialize
  const init = await mcpCall({
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "lovable-yargi-bridge", version: "1.0.0" },
    },
  });
  if (init.error) throw new Error(`MCP initialize error: ${init.error.message}`);
  const sid = init.sessionId;

  // 2) initialized notification (best-effort, bazı sunucular bekler)
  try {
    await fetch(MCP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(sid ? { "Mcp-Session-Id": sid } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }),
    });
  } catch {
    /* notification — yanıt zorunlu değil */
  }

  // 3) tools/call
  const call = await mcpCall({
    method: "tools/call",
    params: { name: toolName, arguments: toolArgs },
    sessionId: sid,
  });
  if (call.error) throw new Error(`MCP tool error: ${call.error.message}`);
  return call.result;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Auth
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: claimsData, error: authErr } = await supabase.auth.getClaims(
    authHeader.replace("Bearer ", ""),
  );
  if (authErr || !claimsData?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const userId = claimsData.claims.sub as string;

  // Rate limit
  const rate = checkRate(userId);
  if (!rate.ok) {
    return new Response(
      JSON.stringify({ error: "Rate limit exceeded", retryAfter: rate.retryAfter }),
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": String(rate.retryAfter ?? 60),
        },
      },
    );
  }

  // Body
  let body: { tool?: string; args?: Record<string, unknown> } = {};
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const tool = (body.tool || "").trim();
  const args = body.args && typeof body.args === "object" ? body.args : {};
  if (!tool) {
    return new Response(JSON.stringify({ error: "Missing 'tool'" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const startedAt = Date.now();
  const argsHash = await hashArgs(args);
  let status = "ok";
  let errorMsg: string | null = null;
  let result: unknown = null;
  let httpStatus = 200;
  let resultCount: number | null = null;

  try {
    result = await initAndCallTool(tool, args);
    // tools/call sonucu genelde { content: [{ type: "text", text: "..." }], isError? }
    const r = result as any;
    if (r?.isError) {
      status = "tool_error";
      errorMsg = String(r?.content?.[0]?.text ?? "tool returned isError");
      httpStatus = 502;
    } else {
      // Sonuç sayısını kabaca tahmin et (içerikte JSON varsa)
      try {
        const txt = r?.content?.[0]?.text;
        if (typeof txt === "string") {
          const j = JSON.parse(txt);
          if (Array.isArray(j)) resultCount = j.length;
          else if (Array.isArray(j?.results)) resultCount = j.results.length;
          else if (Array.isArray(j?.decisions)) resultCount = j.decisions.length;
          else if (Array.isArray(j?.items)) resultCount = j.items.length;
        }
      } catch {
        /* metin değil */
      }
    }
  } catch (err) {
    status = "error";
    errorMsg = (err as Error).message;
    httpStatus = 502;
  }

  const latency = Date.now() - startedAt;

  // Audit log (best-effort)
  try {
    await supabase.from("mcp_query_log").insert({
      user_id: userId,
      tool,
      args_hash: argsHash,
      status,
      latency_ms: latency,
      result_count: resultCount,
      error_message: errorMsg?.slice(0, 1000) ?? null,
    });
  } catch {
    /* audit best-effort */
  }

  if (status !== "ok") {
    return new Response(
      JSON.stringify({ ok: false, error: errorMsg, tool, latency_ms: latency }),
      {
        status: httpStatus,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  return new Response(
    JSON.stringify({ ok: true, tool, latency_ms: latency, result }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});

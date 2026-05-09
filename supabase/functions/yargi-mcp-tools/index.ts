// Yargı MCP Tools — `tools/list` discovery + 1 saat in-memory cache.
// Frontend dropdown/filtreleri buradan beslenir.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const MCP_URL = Deno.env.get("YARGIMCP_URL") ?? "https://yargimcp.surucu.dev/mcp";
const CACHE_TTL_MS = 60 * 60 * 1000;

let cache: { at: number; tools: unknown } | null = null;

function parseSSE(text: string): any | null {
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("data:")) {
      const p = line.slice(5).trim();
      if (!p || p === "[DONE]") continue;
      try {
        return JSON.parse(p);
      } catch {
        /* skip */
      }
    }
  }
  return null;
}

async function rpc(method: string, params: unknown, sid?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (sid) headers["Mcp-Session-Id"] = sid;
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ jsonrpc: "2.0", id: crypto.randomUUID(), method, params }),
  });
  const newSid = res.headers.get("Mcp-Session-Id") ?? sid;
  const ct = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}: ${text.slice(0, 300)}`);
  let data: any;
  if (ct.includes("text/event-stream")) data = parseSSE(text);
  else data = JSON.parse(text);
  return { data, sid: newSid };
}

async function fetchTools() {
  const init = await rpc("initialize", {
    protocolVersion: "2024-11-05",
    capabilities: {},
    clientInfo: { name: "lovable-yargi-bridge", version: "1.0.0" },
  });
  const sid = init.sid ?? undefined;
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
    /* ignore */
  }
  const list = await rpc("tools/list", {}, sid);
  return list.data?.result?.tools ?? [];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const now = Date.now();
  if (cache && now - cache.at < CACHE_TTL_MS) {
    return new Response(JSON.stringify({ ok: true, cached: true, tools: cache.tools }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const tools = await fetchTools();
    cache = { at: now, tools };
    return new Response(JSON.stringify({ ok: true, cached: false, tools }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: (err as Error).message }),
      {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});

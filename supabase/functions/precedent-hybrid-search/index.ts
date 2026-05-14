// Hibrit emsal arama orkestratörü.
// Sıra: A=yargi-mcp (mevcut proxy) → B=Veni MCP v2 → C=Veni MCP v1.
// İlk başarılı (non-empty) sağlayıcı kazanır. Diğerleri için kısa timeout + abort.
//
// Adapted-from concepts: VeniAI-Hukuk-EmsalKarar-MCPServer (MIT). Bkz. THIRD_PARTY_NOTICES.md

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const PROVIDER_TIMEOUT_MS = 8_000;

interface Decision {
  id: string;
  source: string;
  court: string;
  caseNumber?: string;
  date?: string;
  birim?: string;
  title: string;
  summary?: string;
  documentId?: string;
  sourceUrl?: string;
  raw?: unknown;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("provider_timeout")), ms);
    p.then((v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); });
  });
}

// --- Provider A: existing yargi-mcp-proxy ---
async function providerYargiMcp(authHeader: string, body: any): Promise<Decision[]> {
  const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/yargi-mcp-proxy`;
  const phrase = body?.phrase ?? body?.query ?? "";
  const args: Record<string, unknown> = {
    phrase,
    court_types: body?.court_types ?? ["YARGITAYKARARI", "DANISTAYKARAR", "ISTINAFHUKUK"],
    pageNumber: body?.pageNumber ?? body?.page ?? 1,
  };
  if (body?.birimAdi) args.birimAdi = body.birimAdi;
  if (body?.kararTarihiStart) args.kararTarihiStart = body.kararTarihiStart;
  if (body?.kararTarihiEnd) args.kararTarihiEnd = body.kararTarihiEnd;

  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: authHeader, "Content-Type": "application/json" },
    body: JSON.stringify({ tool: "search_bedesten_unified", args }),
  });
  if (!res.ok) throw new Error(`yargi-mcp ${res.status}`);
  const data = await res.json();
  if (!data?.ok) throw new Error(data?.error || "yargi-mcp error");
  const text = data?.result?.content?.[0]?.text;
  let parsed: any = null;
  if (typeof text === "string") {
    try { parsed = JSON.parse(text); } catch { parsed = text; }
  }
  return normalizeBedesten(parsed);
}

// --- Provider B/C: Veni MCP HTTP shim (JSON-RPC streamable HTTP) ---
async function providerVeni(endpoint: string, token: string | undefined, query: string): Promise<Decision[]> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: crypto.randomUUID(),
      method: "tools/call",
      params: { name: "yargitay_search_optimized", arguments: { query } },
    }),
  });
  if (!res.ok) throw new Error(`veni ${res.status}`);
  const ct = res.headers.get("content-type") ?? "";
  const txt = await res.text();
  let payload: any;
  if (ct.includes("text/event-stream")) {
    for (const line of txt.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        try { payload = JSON.parse(line.slice(5).trim()); break; } catch { /* next */ }
      }
    }
  } else {
    payload = JSON.parse(txt);
  }
  const inner = payload?.result?.content?.[0]?.text;
  let parsed: any = null;
  if (typeof inner === "string") {
    try { parsed = JSON.parse(inner); } catch { parsed = inner; }
  } else if (payload?.result) parsed = payload.result;
  return normalizeVeni(parsed);
}

// --- Normalizers ---
function normalizeBedesten(parsed: any): Decision[] {
  if (!parsed) return [];
  const list: any[] =
    Array.isArray(parsed) ? parsed
    : Array.isArray(parsed.results) ? parsed.results
    : Array.isArray(parsed.decisions) ? parsed.decisions
    : Array.isArray(parsed.data) ? parsed.data
    : Array.isArray(parsed.items) ? parsed.items
    : [];
  return list.map((d, i) => ({
    id: String(d.documentId ?? d.id ?? i),
    source: String(d.itemType ?? "bedesten").toLowerCase(),
    court: d.itemType ?? d.kararTuru ?? d.court ?? "Mahkeme",
    caseNumber: d.esasNo && d.kararNo ? `${d.esasNo} E. - ${d.kararNo} K.` : (d.kararNo || d.esasNo),
    date: d.kararTarihi ?? d.tarih,
    birim: d.birimAdi ?? d.daire,
    title: d.title ?? d.kararBasligi ?? d.itemType ?? "Karar",
    summary: d.summary ?? d.ozet ?? d.snippet,
    documentId: d.documentId ?? d.id,
    sourceUrl: d.url ?? d.sourceUrl,
    raw: d,
  }));
}

function normalizeVeni(parsed: any): Decision[] {
  if (!parsed) return [];
  const list: any[] = Array.isArray(parsed?.results) ? parsed.results
    : Array.isArray(parsed) ? parsed : [];
  return list.map((d, i) => ({
    id: String(d.id ?? `${d.esasNo ?? ""}-${d.kararNo ?? ""}-${i}`),
    source: "yargitay-veni",
    court: "Yargıtay",
    birim: d.daire,
    caseNumber: d.esasNo && d.kararNo ? `${d.esasNo} E. - ${d.kararNo} K.` : undefined,
    date: d.kararTarihi,
    title: d.daire ? `Yargıtay ${d.daire}` : "Yargıtay Kararı",
    summary: typeof d.icerik === "string" ? d.icerik.slice(0, 500) : undefined,
    raw: d,
  }));
}

interface ProviderResult {
  name: string;
  ok: boolean;
  count: number;
  latency_ms: number;
  error?: string;
  results?: Decision[];
}

async function tryProvider(name: string, fn: () => Promise<Decision[]>): Promise<ProviderResult> {
  const t0 = Date.now();
  try {
    const results = await withTimeout(fn(), PROVIDER_TIMEOUT_MS);
    return { name, ok: true, count: results.length, latency_ms: Date.now() - t0, results };
  } catch (e) {
    return { name, ok: false, count: 0, latency_ms: Date.now() - t0, error: (e as Error).message };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const body = await req.json().catch(() => ({}));
  const query = String(body?.phrase ?? body?.query ?? "").trim();
  if (!query) {
    return new Response(JSON.stringify({ error: "Missing query" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const veniV2 = Deno.env.get("VENI_MCP_V2_URL");
  const veniV2Tok = Deno.env.get("VENI_MCP_V2_TOKEN") ?? undefined;
  const veniV1 = Deno.env.get("VENI_MCP_V1_URL");
  const veniV1Tok = Deno.env.get("VENI_MCP_V1_TOKEN") ?? undefined;

  const chain: Array<{ name: string; fn: () => Promise<Decision[]> }> = [
    { name: "yargi-mcp", fn: () => providerYargiMcp(auth, body) },
  ];
  if (veniV2) chain.push({ name: "veni-v2", fn: () => providerVeni(veniV2, veniV2Tok, query) });
  if (veniV1) chain.push({ name: "veni-v1", fn: () => providerVeni(veniV1, veniV1Tok, query) });

  const attempts: ProviderResult[] = [];
  let winner: ProviderResult | null = null;
  for (const p of chain) {
    const r = await tryProvider(p.name, p.fn);
    attempts.push({ ...r, results: undefined }); // strip results from telemetry
    if (r.ok && r.count > 0) { winner = r; break; }
  }

  if (!winner) {
    return new Response(JSON.stringify({
      ok: false, error: "all_providers_failed", attempts,
    }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  return new Response(JSON.stringify({
    ok: true,
    provider: winner.name,
    latency_ms: winner.latency_ms,
    attempts,
    result: { content: [{ type: "text", text: JSON.stringify({ results: winner.results }) }] },
  }), {
    headers: {
      ...corsHeaders, "Content-Type": "application/json",
      "Cache-Control": "private, max-age=60",
    },
  });
});

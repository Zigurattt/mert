// Yargı MCP — frontend wrapper.
// callTool → yargi-mcp-proxy edge function'ını çağırır.
// MCP `tools/call` sonucu genelde { content: [{ type: "text", text: "{json}" }] }
// formatında gelir; parseToolResult ile JSON'a açar.

import { supabase } from "@/integrations/supabase/client";
import { YARGI_MCP_TOOLS, type YargiToolName } from "./tools";
import type {
  NormalizedDecision,
  YargiCallResponse,
  YargiSearchFilters,
} from "./types";

// In-flight dedup: aynı tool+args için aynı anda çoklu çağrı tek isteğe birleşir.
const _toolInflight = new Map<string, Promise<any>>();

async function _invokeWithBackoff(tool: string, args: Record<string, unknown>): Promise<any> {
  let lastErr: any = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error } = await supabase.functions.invoke("yargi-mcp-proxy", { body: { tool, args } });
    if (!error) return data;
    lastErr = error;
    // Retry only on 429 with Retry-After
    const ctx: any = (error as any)?.context;
    const status = ctx?.status ?? ctx?.response?.status;
    if (status === 429 && attempt === 0) {
      let waitMs = 1500;
      try {
        const ra = ctx?.response?.headers?.get?.("Retry-After");
        if (ra) waitMs = Math.min(8000, Math.max(500, Number(ra) * 1000));
      } catch { /* noop */ }
      await new Promise((r) => setTimeout(r, waitMs + Math.floor(Math.random() * 250)));
      continue;
    }
    break;
  }
  throw lastErr;
}

export async function callYargiTool<T = unknown>(
  tool: YargiToolName | string,
  args: Record<string, unknown> = {},
): Promise<YargiCallResponse<T>> {
  const key = `${tool}:${JSON.stringify(args)}`;
  const existing = _toolInflight.get(key);
  if (existing) return existing as Promise<YargiCallResponse<T>>;
  const p = (async () => {
    try {
      const data = await _invokeWithBackoff(tool, args);
      return data as YargiCallResponse<T>;
    } catch (err: any) {
      return { ok: false, tool, latency_ms: 0, error: err?.message ?? "MCP çağrı hatası" } as YargiCallResponse<T>;
    }
  })().finally(() => _toolInflight.delete(key));
  _toolInflight.set(key, p);
  return p;
}

/** MCP tools/call sonucundaki text payload'ı JSON'a açar. */
export function parseToolResult<T = any>(result: unknown): T | string | null {
  if (!result) return null;
  const r = result as any;
  const text: string | undefined = r?.content?.[0]?.text ?? r?.text;
  if (typeof text !== "string") return (r?.content ?? null) as T | null;
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return text;
    }
  }
  return text;
}

/** "konu" + filtreler → birleşik Bedesten araması (Yargıtay+Danıştay+yerel+istinaf+KYB). */
export async function searchBedestenUnified(
  filters: YargiSearchFilters,
): Promise<NormalizedDecision[]> {
  const phrase = filters.exactPhrase ? `"${filters.query}"` : filters.query;
  // NOT: search_bedesten_unified yalnız `phrase`, `court_types`, `pageNumber`,
  // `birimAdi`, `kararTarihiStart`, `kararTarihiEnd` parametrelerini kabul eder.
  // `pageSize` MCP server tarafında yok — gönderirsek 422 / isError döner.
  const args: Record<string, unknown> = {
    phrase,
    court_types: filters.courtTypes && filters.courtTypes.length
      ? filters.courtTypes
      : ["YARGITAYKARARI", "DANISTAYKARAR", "ISTINAFHUKUK"],
    pageNumber: filters.page ?? 1,
  };
  if (filters.birimAdi) args.birimAdi = filters.birimAdi;
  if (filters.kararTarihiStart) args.kararTarihiStart = filters.kararTarihiStart;
  if (filters.kararTarihiEnd) args.kararTarihiEnd = filters.kararTarihiEnd;

  const cacheKey = JSON.stringify(args);
  const cached = _searchCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < SEARCH_TTL_MS) return cached.data;

  // Search-level in-flight dedup
  const searchKey = `search:${cacheKey}`;
  const inflightSearch = _toolInflight.get(searchKey);
  if (inflightSearch) return inflightSearch as Promise<NormalizedDecision[]>;

  const p = (async () => {
    let parsed: unknown = null;
    let activeProvider: string | null = null;
    // 1) DB cache
    try {
      const { data: dbResp } = await supabase.functions.invoke("precedent-search", { body: { args } });
      if (dbResp && (dbResp as any).result) {
        parsed = (dbResp as any).result;
        activeProvider = "cache";
      }
    } catch (e) {
      console.warn("[precedent-search] cache call failed, falling back:", e);
    }
    // 2) Hibrit orkestratör (yargi-mcp + Veni v2 + Veni v1, fallback zinciri)
    if (!parsed) {
      try {
        const { data: hyb, error: hybErr } = await supabase.functions.invoke("precedent-hybrid-search", { body: args });
        if (!hybErr && (hyb as any)?.ok) {
          parsed = parseToolResult((hyb as any).result);
          activeProvider = (hyb as any).provider ?? "hybrid";
          (globalThis as any).__lastPrecedentProvider = activeProvider;
        }
      } catch (e) {
        console.warn("[precedent-hybrid-search] failed, falling back to direct MCP:", e);
      }
    }
    // 3) Son çare: doğrudan yargi-mcp
    if (!parsed) {
      const resp = await callYargiTool(YARGI_MCP_TOOLS.BEDESTEN_SEARCH, args);
      if (!resp.ok) throw new Error(resp.error || "Yargı MCP arama hatası");
      parsed = parseToolResult(resp.result);
      activeProvider = "yargi-mcp-direct";
    }
    (globalThis as any).__lastPrecedentProvider = activeProvider;
    const out = normalizeBedestenResults(parsed);
    _searchCache.set(cacheKey, { ts: Date.now(), data: out });
    return out;
  })().finally(() => _toolInflight.delete(searchKey));
  _toolInflight.set(searchKey, p);
  return p;
}

// In-memory cache: tam metin çekimi yavaş; aynı oturumda aynı belgeyi tekrar çağırma.
const _docCache = new Map<string, { md: string; ts: number }>();
const _docInflight = new Map<string, Promise<string>>();
const DOC_TTL_MS = 30 * 60 * 1000;

export async function getBedestenDocument(documentId: string): Promise<string> {
  const hit = _docCache.get(documentId);
  if (hit && Date.now() - hit.ts < DOC_TTL_MS) return hit.md;
  const inflight = _docInflight.get(documentId);
  if (inflight) return inflight;
  const p = (async () => {
    // DB-backed cache first
    try {
      const { data: dbResp } = await supabase.functions.invoke("precedent-fetch", { body: { documentId } });
      const md = (dbResp as any)?.markdown;
      if (typeof md === "string" && md.trim()) {
        _docCache.set(documentId, { md, ts: Date.now() });
        return md;
      }
    } catch (e) {
      console.warn("[precedent-fetch] cache call failed, falling back to MCP:", e);
    }
    const resp = await callYargiTool(YARGI_MCP_TOOLS.BEDESTEN_DOC, { documentId });
    if (!resp.ok) throw new Error(resp.error || "Belge alınamadı");
    const md = extractMarkdown(parseToolResult(resp.result));
    _docCache.set(documentId, { md, ts: Date.now() });
    return md;
  })().finally(() => _docInflight.delete(documentId));
  _docInflight.set(documentId, p);
  return p;
}

// Search cache (kısa TTL): aynı sorgu kısa sürede tekrar çağrıldığında anında dön.
const _searchCache = new Map<string, { ts: number; data: NormalizedDecision[] }>();
const SEARCH_TTL_MS = 5 * 60 * 1000;

/** MCP belge yanıtından okunabilir markdown/metin çıkarır; meta alanları yok sayar. */
function extractMarkdown(parsed: any): string {
  if (parsed == null) return "";
  if (typeof parsed === "string") {
    // Bazen string içinde JSON gelir
    const trimmed = parsed.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try { return extractMarkdown(JSON.parse(trimmed)); } catch { /* noop */ }
    }
    return parsed;
  }
  if (Array.isArray(parsed)) {
    return parsed.map(extractMarkdown).filter(Boolean).join("\n\n");
  }
  if (typeof parsed === "object") {
    const keys = [
      "markdown_content", "markdownContent", "markdown",
      "content", "text", "body", "html", "data",
    ];
    for (const k of keys) {
      const v = (parsed as any)[k];
      if (typeof v === "string" && v.trim()) {
        // HTML ise basit etiket temizliği
        if (k === "html") return v.replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
        return v;
      }
      if (v && typeof v === "object") {
        const nested = extractMarkdown(v);
        if (nested) return nested;
      }
    }
    return "";
  }
  return String(parsed);
}

/** Bedesten yanıtı çeşitli yapılarda gelebilir; tek tipe normalize eder. */
function normalizeBedestenResults(parsed: any): NormalizedDecision[] {
  if (!parsed) return [];
  const list: any[] =
    Array.isArray(parsed) ? parsed
    : Array.isArray(parsed.results) ? parsed.results
    : Array.isArray(parsed.decisions) ? parsed.decisions
    : Array.isArray(parsed.data) ? parsed.data
    : Array.isArray(parsed.items) ? parsed.items
    : [];
  const COURT_LABEL: Record<string, string> = {
    YARGITAYKARARI: "Yargıtay",
    DANISTAYKARAR: "Danıştay",
    ISTINAFHUKUK: "İstinaf (Hukuk)",
    YERELHUKUK: "Yerel Mahkeme (Hukuk)",
    KYB: "Kanun Yararına Bozma",
    EMSAL: "Emsal",
  };
  const safeStr = (v: any): string | undefined => {
    if (v == null) return undefined;
    if (typeof v === "string") return v;
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (typeof v === "object") {
      return v.name || v.label || v.title || v.text || v.value || v.tr || undefined;
    }
    return undefined;
  };
  const fmtDate = (v: any): string | undefined => {
    const s = safeStr(v);
    if (!s) return undefined;
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      const [, y, mo, d2] = m;
      // Geçersiz yılları (örn. 6006) düzelt: ilk 4 hane > 2100 ise son 4 haneyi al
      const yy = Number(y) > 2100 ? y.slice(-4) : y;
      return `${d2}.${mo}.${yy}`;
    }
    return s;
  };
  return list.map((d: any, i: number) => {
    const itemTypeRaw = safeStr(d.itemType) || safeStr(d.kararTuru) || safeStr(d.court) || safeStr(d.mahkeme) || "Mahkeme";
    const courtLabel = COURT_LABEL[itemTypeRaw] || itemTypeRaw;
    const birim = safeStr(d.birimAdi) || safeStr(d.daire);
    const courtFull = birim ? `${courtLabel} — ${birim}` : courtLabel;
    const esas = safeStr(d.esasNo);
    const karar = safeStr(d.kararNo);
    return {
      id: String(d.documentId ?? d.id ?? `${itemTypeRaw}-${i}`),
      source: itemTypeRaw.toLowerCase(),
      court: courtFull,
      caseNumber: esas && karar ? `${esas} E. - ${karar} K.` : (karar || esas || undefined),
      date: fmtDate(d.kararTarihi ?? d.tarih),
      birim,
      title: safeStr(d.title) || safeStr(d.kararBasligi) || courtFull,
      summary: safeStr(d.summary) || safeStr(d.ozet) || safeStr(d.snippet),
      documentId: safeStr(d.documentId) || safeStr(d.id),
      sourceUrl: safeStr(d.url) || safeStr(d.sourceUrl),
      raw: d,
    } as NormalizedDecision;
  });
}

/** Avukatın belge üreticide kullanması için: dava türünden anahtar kelime + paralel arama. */
export async function fetchPrecedentsForDocument(opts: {
  query: string;
  specialization?: string;
  limit?: number;
}): Promise<NormalizedDecision[]> {
  try {
    const list = await searchBedestenUnified({
      query: opts.query,
      pageSize: opts.limit ?? 5,
    });
    return list.slice(0, opts.limit ?? 5);
  } catch (err) {
    console.warn("[fetchPrecedentsForDocument] failed:", err);
    return [];
  }
}

export { YARGI_MCP_TOOLS } from "./tools";
export type { NormalizedDecision, YargiSearchFilters } from "./types";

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

export async function callYargiTool<T = unknown>(
  tool: YargiToolName | string,
  args: Record<string, unknown> = {},
): Promise<YargiCallResponse<T>> {
  const { data, error } = await supabase.functions.invoke("yargi-mcp-proxy", {
    body: { tool, args },
  });
  if (error) {
    return { ok: false, tool, latency_ms: 0, error: error.message };
  }
  return data as YargiCallResponse<T>;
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

  const resp = await callYargiTool(YARGI_MCP_TOOLS.BEDESTEN_SEARCH, args);
  if (!resp.ok) throw new Error(resp.error || "Yargı MCP arama hatası");
  return normalizeBedestenResults(parseToolResult(resp.result));
}

export async function getBedestenDocument(documentId: string): Promise<string> {
  const resp = await callYargiTool(YARGI_MCP_TOOLS.BEDESTEN_DOC, { documentId });
  if (!resp.ok) throw new Error(resp.error || "Belge alınamadı");
  const parsed = parseToolResult(resp.result);
  if (typeof parsed === "string") return parsed;
  if (parsed && typeof (parsed as any).markdown === "string") return (parsed as any).markdown;
  if (parsed && typeof (parsed as any).content === "string") return (parsed as any).content;
  return JSON.stringify(parsed, null, 2);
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
  return list.map((d: any, i: number) => {
    const courtType = d.itemType || d.kararTuru || d.court || d.mahkeme || "Mahkeme";
    return {
      id: String(d.documentId ?? d.id ?? `${courtType}-${i}`),
      source: String(courtType).toLowerCase(),
      court: String(courtType),
      caseNumber: d.esasNo && d.kararNo ? `${d.esasNo} E. - ${d.kararNo} K.` : (d.kararNo || d.esasNo || undefined),
      date: d.kararTarihi || d.tarih || undefined,
      birim: d.birimAdi || d.daire || undefined,
      title: d.title || d.kararBasligi || `${courtType} ${d.birimAdi ?? ""}`.trim(),
      summary: d.summary || d.ozet || d.snippet || undefined,
      documentId: d.documentId || d.id,
      sourceUrl: d.url || d.sourceUrl,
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

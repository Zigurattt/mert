// Yargı MCP — frontend tip tanımları

export interface YargiSearchFilters {
  /** Doğal dil veya anahtar kelime sorgusu */
  query: string;
  /** Bedesten birleşik aramada hangi mahkemelerde aranacağı */
  courtTypes?: string[];
  /** Yargıtay/Danıştay daire/kurul (ör. "9. Hukuk Dairesi") */
  birimAdi?: string;
  /** ISO 8601: 2020-01-01T00:00:00.000Z */
  kararTarihiStart?: string;
  kararTarihiEnd?: string;
  /** Çift tırnak içine alıp tam cümle araması yap */
  exactPhrase?: boolean;
  page?: number;
  pageSize?: number;
}

export interface NormalizedDecision {
  id: string;
  source: string;          // "yargitay" | "danistay" | "kvkk" | ...
  court: string;
  caseNumber?: string;
  date?: string;
  title: string;
  summary?: string;
  documentId?: string;
  sourceUrl?: string;
  birim?: string;
  raw?: unknown;
}

export interface YargiCallResponse<T = unknown> {
  ok: boolean;
  tool: string;
  latency_ms: number;
  result?: T;
  error?: string;
}

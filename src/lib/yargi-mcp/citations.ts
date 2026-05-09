// İçtihat sonuçlarını / kararları kaynakça formatına çeviren yardımcılar.
import type { NormalizedDecision } from "./types";

export interface CitationLike {
  documentId?: string;
  court?: string;
  caseNumber?: string | null;
  date?: string | null;
  decision_date?: string | null;
  case_number?: string | null;
  sourceUrl?: string | null;
  source_url?: string | null;
  title?: string;
  summary?: string | null;
}

/** TBB tarzı atıf: "Yargıtay 9. HD, 2023/123 E. - 2024/456 K., 15.03.2024" */
export function formatCitation(d: CitationLike, index?: number): string {
  const court = (d.court || "Mahkeme").trim();
  const caseNum = (d.caseNumber ?? d.case_number ?? "").toString().trim();
  const date = (d.date ?? d.decision_date ?? "").toString().trim();
  const parts = [court];
  if (caseNum) parts.push(caseNum);
  if (date) parts.push(date);
  const prefix = typeof index === "number" ? `[K${index}] ` : "";
  return `${prefix}${parts.join(", ")}`;
}

export interface CitationIssue {
  index: number;
  field: "court" | "caseNumber" | "date" | "sourceUrl";
  message: string;
}

export function validateCitations(list: CitationLike[]): CitationIssue[] {
  const issues: CitationIssue[] = [];
  list.forEach((d, i) => {
    const idx = i + 1;
    if (!d.court || d.court === "Mahkeme") issues.push({ index: idx, field: "court", message: "Mahkeme adı eksik" });
    const num = d.caseNumber ?? d.case_number;
    if (!num) issues.push({ index: idx, field: "caseNumber", message: "Esas/Karar numarası eksik" });
    const dt = d.date ?? d.decision_date;
    if (!dt) issues.push({ index: idx, field: "date", message: "Karar tarihi eksik" });
    const url = d.sourceUrl ?? d.source_url;
    if (!url) issues.push({ index: idx, field: "sourceUrl", message: "Kaynak bağlantısı eksik" });
  });
  return issues;
}

export function normalizedToCitation(d: NormalizedDecision): CitationLike {
  return {
    documentId: d.documentId,
    court: d.court,
    caseNumber: d.caseNumber,
    date: d.date,
    sourceUrl: d.sourceUrl,
    title: d.title,
    summary: d.summary,
  };
}

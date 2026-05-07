// Kanonik Belge Modeli — DOCX, PDF, UDF render hattının ortak girdisi.
// AI'nın tool-calling ile döndürdüğü structured output bu şemayla birebir eşleşir.

export type RunStyle = {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  uppercase?: boolean;
};

export interface DocRun extends RunStyle {
  text: string;
}

export type DocAlign = "left" | "right" | "center" | "justify";

export interface DocHeading {
  type: "heading";
  level: 1 | 2 | 3;
  runs: DocRun[];
  align?: DocAlign;
}

export interface DocParagraph {
  type: "paragraph";
  runs: DocRun[];
  align?: DocAlign;
  indent?: boolean; // 1.25 cm girinti
}

export interface DocList {
  type: "list";
  ordered: boolean;
  items: DocRun[][]; // her item bir run dizisi
}

export interface DocTable {
  type: "table";
  rows: DocRun[][][]; // [row][cell][run]
  header?: boolean;
}

export interface DocPageBreak {
  type: "pageBreak";
}

export interface DocSignature {
  type: "signature";
  date?: string;
  name: string;
  title?: string; // "Av." vb.
}

export interface DocBanner {
  type: "banner";
  text: string;
  variant?: "warning" | "info";
}

export type DocBlock =
  | DocHeading
  | DocParagraph
  | DocList
  | DocTable
  | DocPageBreak
  | DocSignature
  | DocBanner;

export interface DocModel {
  title: string;
  meta?: {
    docType?: string;
    courtType?: string;
    legalBasis?: string[];
    generatedAt?: string;
    aiModel?: string;
  };
  blocks: DocBlock[];
}

// ----- Helpers -----

export const REGULATORY_BANNER: DocBanner = {
  type: "banner",
  variant: "warning",
  text: "Bu belge yapay zekâ destekli bir taslaktır. Avukat incelemesi ve onayı olmadan resmi olarak kullanılmamalıdır.",
};

export function plainRun(text: string, style?: RunStyle): DocRun {
  return { text, ...style };
}

export function paragraph(text: string, opts: Partial<DocParagraph> = {}): DocParagraph {
  return { type: "paragraph", runs: [{ text }], align: "justify", indent: true, ...opts };
}

export function heading(text: string, level: 1 | 2 | 3 = 1): DocHeading {
  return { type: "heading", level, runs: [{ text, bold: true, uppercase: level === 1 }], align: level === 1 ? "center" : "left" };
}

// AI çıktısını sanitize et — markdown sembollerini temizle
export function stripMarkdownArtifacts(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|\s)[*_]([^*_\n]+)[*_](\s|$)/g, "$1$2$3")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[-•]\s+/gm, "");
}

// Düz metni basit DocModel'e çevir (legacy fallback)
export function plainTextToDocModel(text: string, title: string): DocModel {
  const cleaned = stripMarkdownArtifacts(text);
  const blocks: DocBlock[] = [REGULATORY_BANNER];
  for (const raw of cleaned.split(/\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ\s\d.,()/-]{4,}$/.test(line) && line.length < 100) {
      blocks.push(heading(line, 2));
    } else {
      blocks.push(paragraph(line));
    }
  }
  return { title, blocks };
}

export function flattenRuns(runs: DocRun[]): string {
  return runs.map((r) => (r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text)).join("");
}

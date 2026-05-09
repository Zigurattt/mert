// İçtihat arama sonuçlarını Markdown / yazdırılabilir HTML olarak dışa aktarır.
// PDF için window.print() köprü deseni (proje memory: PDF Generation Strategy).
import { supabase } from "@/integrations/supabase/client";
import { formatCitation, type CitationLike } from "./citations";

export interface ExportableDecision extends CitationLike {
  id?: string;
  keywords?: string[];
}

interface ExportMeta {
  title?: string;
  query?: string;
}

export function decisionsToMarkdown(list: ExportableDecision[], meta: ExportMeta = {}): string {
  const head = `# ${meta.title || "İçtihat Araştırma Raporu"}\n\n` +
    (meta.query ? `**Sorgu:** ${meta.query}\n` : "") +
    `**Tarih:** ${new Date().toLocaleString("tr-TR")}\n` +
    `**Toplam karar:** ${list.length}\n\n---\n\n`;
  const body = list.map((d, i) => {
    const cite = formatCitation(d, i + 1);
    const url = d.sourceUrl || d.source_url;
    const lines = [
      `## ${cite}`,
      d.title ? `**Konu:** ${d.title}` : "",
      d.summary ? `\n${d.summary}\n` : "",
      d.documentId ? `\n_MCP doküman id:_ \`${d.documentId}\`` : "",
      url ? `\n[Resmi kaynak](${url})` : "",
      "\n---\n",
    ].filter(Boolean);
    return lines.join("\n");
  }).join("\n");
  return head + body;
}

export function decisionsToPrintableHtml(list: ExportableDecision[], meta: ExportMeta = {}): string {
  const esc = (s: string) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rows = list.map((d, i) => {
    const cite = formatCitation(d, i + 1);
    const url = d.sourceUrl || d.source_url;
    return `
      <article style="margin-bottom:16pt;page-break-inside:avoid;">
        <h2 style="font-size:13pt;margin:0 0 4pt;">${esc(cite)}</h2>
        ${d.title ? `<div style="font-weight:600;margin-bottom:4pt;">${esc(d.title)}</div>` : ""}
        ${d.summary ? `<p style="text-align:justify;margin:4pt 0;">${esc(d.summary)}</p>` : ""}
        ${d.documentId ? `<div style="font-size:9pt;color:#555;">MCP doküman id: <code>${esc(d.documentId)}</code></div>` : ""}
        ${url ? `<div style="font-size:9pt;"><a href="${esc(url)}">${esc(url)}</a></div>` : ""}
      </article>`;
  }).join("");
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8">
    <title>${esc(meta.title || "İçtihat Araştırma Raporu")}</title>
    <style>
      @page { size: A4; margin: 2cm; }
      body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.45; color:#111; }
      h1 { font-size: 18pt; margin-bottom: 4pt; }
      .meta { color:#555; font-size: 10pt; margin-bottom: 16pt; }
      a { color:#0a58ca; }
    </style></head><body>
    <h1>${esc(meta.title || "İçtihat Araştırma Raporu")}</h1>
    <div class="meta">
      ${meta.query ? `<div><strong>Sorgu:</strong> ${esc(meta.query)}</div>` : ""}
      <div><strong>Tarih:</strong> ${esc(new Date().toLocaleString("tr-TR"))}</div>
      <div><strong>Toplam karar:</strong> ${list.length}</div>
    </div>
    ${rows}
    <script>window.addEventListener('load', () => setTimeout(() => window.print(), 300));</script>
  </body></html>`;
}

export function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function openPrintablePdf(html: string) {
  const w = window.open("", "_blank");
  if (!w) throw new Error("Pop-up engellendi — yazdırma penceresine izin verin.");
  w.document.open(); w.document.write(html); w.document.close();
}

export async function logExport(opts: { format: "md" | "pdf"; query?: string; resultCount: number; title?: string; }) {
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes.user?.id;
  if (!userId) return;
  await supabase.from("legal_research_exports").insert({
    user_id: userId,
    format: opts.format,
    query: opts.query ?? null,
    result_count: opts.resultCount,
    title: opts.title ?? null,
  });
}

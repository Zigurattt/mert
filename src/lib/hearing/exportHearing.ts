// Duruşma transkriptini DocModel'e dönüştürüp PDF/DOCX/TXT dışa aktarır.

import {
  type DocBlock,
  type DocModel,
  paragraph,
  heading,
} from "@/lib/documents/docModel";
import { exportDocument, type ExportFormat } from "@/lib/documents/exportService";
import type { SpeakerRole } from "@/lib/hearing/roles";

export interface HearingSegment {
  id: string;
  t: number; // saniye (kayıt başlangıcından)
  role: string; // role id
  text: string;
}

export interface HearingExportPayload {
  title: string;
  hearingDate: string;
  durationSeconds: number;
  roles: SpeakerRole[];
  segments: HearingSegment[];
  summary?: string;
  actionItems?: string[];
  documentSuggestions?: string[];
  roadmap?: string[];
}

function fmtTime(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(ss)}` : `${pad(m)}:${pad(ss)}`;
}

export function hearingToDocModel(p: HearingExportPayload): DocModel {
  const roleMap = new Map(p.roles.map((r) => [r.id, r.label]));
  const blocks: DocBlock[] = [];

  blocks.push(heading(p.title || "Duruşma Tutanağı (Avukat Kaydı)", 1));
  blocks.push(
    paragraph(
      `Tarih: ${new Date(p.hearingDate).toLocaleString("tr-TR")}  ·  Süre: ${fmtTime(
        p.durationSeconds
      )}  ·  Konuşmacı sayısı: ${new Set(p.segments.map((s) => s.role)).size}`,
      { align: "center", indent: false }
    )
  );

  if (p.summary) {
    blocks.push(heading("Özet", 2));
    blocks.push(paragraph(p.summary));
  }

  if (p.actionItems?.length) {
    blocks.push(heading("Yapılacaklar Listesi", 2));
    blocks.push({
      type: "list",
      ordered: true,
      items: p.actionItems.map((it) => [{ text: it }]),
    });
  }

  if (p.documentSuggestions?.length) {
    blocks.push(heading("Belge Önerileri", 2));
    blocks.push({
      type: "list",
      ordered: false,
      items: p.documentSuggestions.map((it) => [{ text: it }]),
    });
  }

  if (p.roadmap?.length) {
    blocks.push(heading("Sonraki Celse İçin Yol Haritası", 2));
    blocks.push({
      type: "list",
      ordered: true,
      items: p.roadmap.map((it) => [{ text: it }]),
    });
  }

  blocks.push(heading("Tam Transkript", 2));
  for (const seg of p.segments) {
    const roleLabel = roleMap.get(seg.role) || seg.role;
    blocks.push({
      type: "paragraph",
      runs: [
        { text: `[${fmtTime(seg.t)}] `, bold: false },
        { text: `${roleLabel}: `, bold: true },
        { text: seg.text },
      ],
      align: "left",
      indent: false,
    });
  }

  blocks.push(
    paragraph(
      "Not: Bu metin avukatın kişisel kaydı olup mahkemenin resmi tutanağı yerine geçmez. Duruşma kaydı için mahkeme başkanının izni alınmalıdır (CMK m. 183).",
      { align: "left", indent: false }
    )
  );

  return {
    title: p.title || "Durusma_Tutanagi",
    meta: { docType: "Duruşma Tutanağı (Avukat Notu)", generatedAt: new Date().toISOString() },
    blocks,
  };
}

export async function exportHearing(p: HearingExportPayload, format: ExportFormat): Promise<void> {
  const model = hearingToDocModel(p);
  await exportDocument(model, format);
}

export function exportHearingTxt(p: HearingExportPayload): void {
  const roleMap = new Map(p.roles.map((r) => [r.id, r.label]));
  const lines: string[] = [];
  lines.push(p.title || "Duruşma");
  lines.push(`Tarih: ${new Date(p.hearingDate).toLocaleString("tr-TR")}`);
  lines.push(`Süre: ${fmtTime(p.durationSeconds)}`);
  lines.push("");
  if (p.summary) { lines.push("=== ÖZET ==="); lines.push(p.summary); lines.push(""); }
  if (p.actionItems?.length) {
    lines.push("=== YAPILACAKLAR ===");
    p.actionItems.forEach((a, i) => lines.push(`${i + 1}. ${a}`));
    lines.push("");
  }
  if (p.documentSuggestions?.length) {
    lines.push("=== BELGE ÖNERİLERİ ===");
    p.documentSuggestions.forEach((a) => lines.push(`- ${a}`));
    lines.push("");
  }
  if (p.roadmap?.length) {
    lines.push("=== YOL HARİTASI ===");
    p.roadmap.forEach((a, i) => lines.push(`${i + 1}. ${a}`));
    lines.push("");
  }
  lines.push("=== TRANSKRİPT ===");
  for (const s of p.segments) {
    lines.push(`[${fmtTime(s.t)}] ${roleMap.get(s.role) || s.role}: ${s.text}`);
  }
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${(p.title || "durusma").replace(/\s+/g, "_")}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function downloadAudio(blob: Blob, title: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${(title || "durusma").replace(/\s+/g, "_")}.webm`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

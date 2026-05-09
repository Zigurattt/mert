// Belge kategorisi → Türkçe büyük harfli okunaklı etiket
import type { DocumentCategory } from "./types";

const MAP: Record<DocumentCategory, string> = {
  dilekce: "Dilekçe",
  sozlesme: "Sözleşme",
  ihtarname: "İhtarname",
  sikayet: "Şikayet",
  beyan: "Beyan",
  itiraz: "İtiraz",
  takip_talebi: "Takip Talebi",
  tutanak: "Tutanak",
  vekaletname: "Vekaletname",
};

export function categoryLabel(c: DocumentCategory | string | undefined): string {
  if (!c) return "Belge";
  return MAP[c as DocumentCategory] ?? String(c);
}

// Kategori temaları — TemplatePreviewDialog ve kart rozetlerinde kullanılır
export interface CategoryTheme {
  hex: string;          // ana renk (HSL/HEX)
  bg: string;           // hafif arka plan
  emoji: string;        // ikon
  watermark: string;    // önizleme su damgası
}

export const CATEGORY_THEMES: Record<DocumentCategory, CategoryTheme> = {
  dilekce:      { hex: "#4F46E5", bg: "#EEF2FF", emoji: "⚖️", watermark: "DİLEKÇE" },
  ihtarname:    { hex: "#D97706", bg: "#FFFBEB", emoji: "✉️", watermark: "İHTARNAME" },
  sozlesme:     { hex: "#059669", bg: "#ECFDF5", emoji: "📜", watermark: "SÖZLEŞME" },
  sikayet:      { hex: "#DC2626", bg: "#FEF2F2", emoji: "🛡️", watermark: "ŞİKAYET" },
  itiraz:       { hex: "#7C3AED", bg: "#F5F3FF", emoji: "↺",  watermark: "İTİRAZ" },
  takip_talebi: { hex: "#475569", bg: "#F1F5F9", emoji: "💼", watermark: "TAKİP TALEBİ" },
  beyan:        { hex: "#0D9488", bg: "#F0FDFA", emoji: "🗣️", watermark: "BEYAN" },
  tutanak:      { hex: "#0891B2", bg: "#ECFEFF", emoji: "📝", watermark: "TUTANAK" },
  vekaletname:  { hex: "#E11D48", bg: "#FFF1F2", emoji: "🖋️", watermark: "VEKALETNAME" },
};

export function categoryTheme(c: DocumentCategory | string | undefined): CategoryTheme {
  return CATEGORY_THEMES[(c as DocumentCategory)] ?? CATEGORY_THEMES.dilekce;
}

// Şablon → MCP otomatik sorgu üretici + bölüm yerleştirme heuristiği
import type { DocumentTemplate } from "@/constants/documentTemplates";
import type { PrecedentChoice } from "@/components/legal-tools/PrecedentContextStep";

export function buildAutoQuery(tpl: DocumentTemplate, fieldValues?: Record<string, string>): string {
  const parts = [
    tpl.title,
    tpl.subSpecialization || tpl.specialization,
    tpl.legalBasis?.[0],
  ].filter(Boolean);
  // küçük müvekkil bağlamı (ilk 1-2 alan)
  if (fieldValues) {
    const extras = Object.values(fieldValues).filter((v) => v && v.length < 60).slice(0, 2);
    parts.push(...extras);
  }
  return parts.join(" ").slice(0, 220);
}

export type SectionPlacement = "ACIKLAMA" | "HUKUKI_NEDENLER" | "KAYNAKCA";

export interface PrecedentPlacement extends PrecedentChoice {
  index: number;          // [K1], [K2]...
  placements: SectionPlacement[];
}

/**
 * Bir emsal kararın hangi bölüm(ler)e gideceğine karar verir.
 * Heuristik: ilk 2 emsal AÇIKLAMA + HUKUKI_NEDENLER + KAYNAKCA, kalanlar HUKUKI_NEDENLER + KAYNAKCA.
 */
export function planPlacements(list: PrecedentChoice[]): PrecedentPlacement[] {
  return list.map((p, i) => ({
    ...p,
    index: i + 1,
    placements:
      i < 2
        ? ["ACIKLAMA", "HUKUKI_NEDENLER", "KAYNAKCA"]
        : ["HUKUKI_NEDENLER", "KAYNAKCA"],
  }));
}

export function placementLabel(s: SectionPlacement): string {
  switch (s) {
    case "ACIKLAMA": return "AÇIKLAMA";
    case "HUKUKI_NEDENLER": return "HUKUKİ NEDENLER";
    case "KAYNAKCA": return "KAYNAKÇA";
  }
}

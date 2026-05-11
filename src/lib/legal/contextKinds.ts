// Bağlam kaynağı türleri — documentId prefix'lerine göre.
// edge function ve ContextHubPanel/DocumentNeuralGraph ortak kullanır.

export const HEARING_KIND = "hearing" as const;
export const PRIOR_KIND = "prior" as const;
export const NOTE_KIND = "note" as const;
export const EMSAL_KIND = "emsal" as const;

export type ContextKind = "emsal" | "hearing" | "prior" | "note";

export const PREFIXES = {
  hearing: "seed-hearing-",
  prior: "seed-prior-",
  note: "seed-note-",
};

export function kindFor(documentId: string): ContextKind {
  if (documentId.startsWith(PREFIXES.hearing)) return "hearing";
  if (documentId.startsWith(PREFIXES.prior)) return "prior";
  if (documentId.startsWith(PREFIXES.note)) return "note";
  return "emsal";
}

export function kindLabel(k: ContextKind): string {
  switch (k) {
    case "emsal": return "İçtihat";
    case "hearing": return "Duruşma";
    case "prior": return "Önceki Belge";
    case "note": return "Not";
  }
}

export function kindTag(k: ContextKind): string {
  // AI prompt'unda görünecek köşeli parantez etiketi
  switch (k) {
    case "emsal": return "K";   // mevcut sistemle uyum (Karar)
    case "hearing": return "D"; // Duruşma
    case "prior": return "B";   // Belge
    case "note": return "N";    // Not
  }
}

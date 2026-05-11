// Duruşma Dinleyici — sabit ve kullanıcı tanımlı konuşmacı rolleri.

export interface SpeakerRole {
  id: string;
  label: string;
  badge: string; // tek harf
  color: string; // tailwind sınıfı (border + bg-soft)
  shortcut?: string; // klavye kısayolu (1-9)
  fixed?: boolean;
}

export const FIXED_ROLES: SpeakerRole[] = [
  { id: "hakim", label: "Hâkim", badge: "H", color: "border-amber-500/60 bg-amber-500/10 text-amber-200", shortcut: "1", fixed: true },
  { id: "savci", label: "Savcı", badge: "S", color: "border-rose-500/60 bg-rose-500/10 text-rose-200", shortcut: "2", fixed: true },
  { id: "ben", label: "Ben (Avukat)", badge: "B", color: "border-emerald-500/60 bg-emerald-500/10 text-emerald-200", shortcut: "3", fixed: true },
  { id: "karsi-avukat", label: "Karşı Avukat", badge: "K", color: "border-orange-500/60 bg-orange-500/10 text-orange-200", shortcut: "4", fixed: true },
  { id: "muvekkil", label: "Müvekkil", badge: "M", color: "border-sky-500/60 bg-sky-500/10 text-sky-200", shortcut: "5", fixed: true },
  { id: "karsi-muvekkil", label: "Karşı Müvekkil", badge: "Ŋ", color: "border-violet-500/60 bg-violet-500/10 text-violet-200", shortcut: "6", fixed: true },
  { id: "tanik", label: "Tanık", badge: "T", color: "border-teal-500/60 bg-teal-500/10 text-teal-200", shortcut: "7", fixed: true },
  { id: "sanik", label: "Sanık", badge: "Ş", color: "border-red-500/60 bg-red-500/10 text-red-200", shortcut: "8", fixed: true },
  { id: "bilirkisi", label: "Bilirkişi", badge: "Bi", color: "border-cyan-500/60 bg-cyan-500/10 text-cyan-200", shortcut: "9", fixed: true },
  { id: "katip", label: "Kâtip", badge: "Kâ", color: "border-stone-400/60 bg-stone-400/10 text-stone-200", fixed: true },
];

const CUSTOM_PALETTE = [
  "border-fuchsia-500/60 bg-fuchsia-500/10 text-fuchsia-200",
  "border-lime-500/60 bg-lime-500/10 text-lime-200",
  "border-pink-500/60 bg-pink-500/10 text-pink-200",
  "border-yellow-500/60 bg-yellow-500/10 text-yellow-200",
  "border-indigo-500/60 bg-indigo-500/10 text-indigo-200",
];

export function makeCustomRole(label: string, existingCount: number): SpeakerRole {
  const cleaned = label.trim().slice(0, 40) || "Konuşmacı";
  const badge = cleaned.slice(0, 2).toUpperCase();
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: cleaned,
    badge,
    color: CUSTOM_PALETTE[existingCount % CUSTOM_PALETTE.length],
    fixed: false,
  };
}

export function findRole(roles: SpeakerRole[], id: string | null | undefined): SpeakerRole | undefined {
  if (!id) return undefined;
  return roles.find((r) => r.id === id);
}

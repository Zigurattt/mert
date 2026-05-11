// Duruşma Dinleyici — sabit ve kullanıcı tanımlı konuşmacı rolleri.
// Site teması: yalnızca siyah/beyaz. Aktif = ters kontrast (foreground bg + background text).
// Pasif = background bg + foreground text. Rol ayrımı için TEK harf rozet kullanılır.

export interface SpeakerRole {
  id: string;
  label: string;
  badge: string; // tek harf
  /** Pasif (seçili değil) durum için tailwind sınıfları — site temasıyla uyumlu, sadece siyah/beyaz */
  color: string;
  shortcut?: string; // klavye kısayolu (1-9)
  fixed?: boolean;
}

const PASSIVE = "border-foreground/30 bg-background text-foreground";

export const FIXED_ROLES: SpeakerRole[] = [
  { id: "hakim",          label: "Hâkim",           badge: "H",  color: PASSIVE, shortcut: "1", fixed: true },
  { id: "savci",          label: "Savcı",           badge: "S",  color: PASSIVE, shortcut: "2", fixed: true },
  { id: "ben",            label: "Ben (Avukat)",    badge: "B",  color: PASSIVE, shortcut: "3", fixed: true },
  { id: "karsi-avukat",   label: "Karşı Avukat",    badge: "K",  color: PASSIVE, shortcut: "4", fixed: true },
  { id: "muvekkil",       label: "Müvekkil",        badge: "M",  color: PASSIVE, shortcut: "5", fixed: true },
  { id: "karsi-muvekkil", label: "Karşı Müvekkil",  badge: "Ŋ",  color: PASSIVE, shortcut: "6", fixed: true },
  { id: "tanik",          label: "Tanık",           badge: "T",  color: PASSIVE, shortcut: "7", fixed: true },
  { id: "sanik",          label: "Sanık",           badge: "Ş",  color: PASSIVE, shortcut: "8", fixed: true },
  { id: "bilirkisi",      label: "Bilirkişi",       badge: "Bi", color: PASSIVE, shortcut: "9", fixed: true },
  { id: "katip",          label: "Kâtip",           badge: "Kâ", color: PASSIVE, fixed: true },
];

export function makeCustomRole(label: string, _existingCount: number): SpeakerRole {
  const cleaned = label.trim().slice(0, 40) || "Konuşmacı";
  const badge = cleaned.slice(0, 2).toUpperCase();
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: cleaned,
    badge,
    color: PASSIVE,
    fixed: false,
  };
}

export function findRole(roles: SpeakerRole[], id: string | null | undefined): SpeakerRole | undefined {
  if (!id) return undefined;
  return roles.find((r) => r.id === id);
}

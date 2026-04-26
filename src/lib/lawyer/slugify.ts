/**
 * TBB-uyumlu avukat profil sayfası için Türkçe-aware slug üretici.
 * DB'deki generate_lawyer_slug() fonksiyonu ile uyumlu çalışır;
 * client tarafında lawyer.slug yoksa fallback olarak kullanılır.
 */
export function slugifyLawyerName(name: string): string {
  if (!name) return "avukat";
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u",
    Ç: "c", Ğ: "g", I: "i", Ö: "o", Ş: "s", Ü: "u",
    â: "a", î: "i", û: "u", Â: "a", Î: "i", Û: "u",
  };
  let s = name
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .toLowerCase();
  s = s.replace(/[^a-z0-9]+/g, "-").replace(/(^-+|-+$)/g, "");
  return s || "avukat";
}

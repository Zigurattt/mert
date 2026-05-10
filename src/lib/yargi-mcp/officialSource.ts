// Resmi Türk hukuk kaynaklarına (Yargıtay, Danıştay, AYM, UYAP Emsal) zorunlu yönlendirme.
// 3. parti veri tabanları (Lexpera, Kazancı, HukukTürk, yargimcp.surucu.dev vb.) ASLA gösterilmez.

const TRUSTED = [
  "karararama.yargitay.gov.tr",
  "karararama.danistay.gov.tr",
  "kararlarbilgibankasi.anayasa.gov.tr",
  "emsal.uyap.gov.tr",
  "mevzuat.gov.tr",
  "uyap.gov.tr",
  "anayasa.gov.tr",
  "barobirlik.org.tr",
];

export function buildOfficialSourceUrl(court?: string | null, caseNumber?: string | null): string {
  const q = encodeURIComponent(`${court ?? ""} ${caseNumber ?? ""}`.trim());
  const c = (court ?? "").toLocaleLowerCase("tr-TR");
  if (c.includes("yargıtay") || c.includes("yargitay")) {
    return `https://karararama.yargitay.gov.tr/?aranan=${q}`;
  }
  if (c.includes("danıştay") || c.includes("danistay")) {
    return `https://karararama.danistay.gov.tr/?aranan=${q}`;
  }
  if (c.includes("anayasa")) {
    return `https://kararlarbilgibankasi.anayasa.gov.tr/?KararAra=${q}`;
  }
  return `https://emsal.uyap.gov.tr/#search/${q}`;
}

export function ensureOfficialSourceUrl(
  url: string | null | undefined,
  court?: string | null,
  caseNumber?: string | null,
): string {
  try {
    if (url) {
      const host = new URL(url).hostname.replace(/^www\./, "");
      if (TRUSTED.some((d) => host === d || host.endsWith(`.${d}`))) return url;
    }
  } catch { /* invalid url */ }
  return buildOfficialSourceUrl(court, caseNumber);
}

export function officialSourceLabel(court?: string | null): string {
  const c = (court ?? "").toLocaleLowerCase("tr-TR");
  if (c.includes("yargıtay") || c.includes("yargitay")) return "Yargıtay Karar Arama";
  if (c.includes("danıştay") || c.includes("danistay")) return "Danıştay Karar Arama";
  if (c.includes("anayasa")) return "AYM Kararlar Bilgi Bankası";
  return "UYAP Emsal Karar";
}

/**
 * vCard 3.0 (RFC 2426) generator for lawyer profiles.
 * Outputs a .vcf file that can be imported by iOS/Android/Outlook contacts.
 */

export interface LawyerVCardData {
  name: string;
  title?: string;
  /**
   * Akademik unvan (Dr., Doç., Prof.) — TBB Reklam Yasağı m.10/2 izin verilir.
   * "En İyi", "Uzman", "Lider" gibi sıfatlar yer alamaz.
   */
  academicTitle?: string | null;
  organization?: string;
  /** Baro Sicil Numarası — TBB beyaz liste */
  barRegistryNumber?: string | null;
  /** TBB Sicil Numarası — TBB beyaz liste */
  tbbRegistryNumber?: string | null;
  /** Vergi Dairesi adı — TBB beyaz liste */
  taxOffice?: string | null;
  /** Vergi / TCKN — TBB beyaz liste */
  taxNumber?: string | null;
  phone?: string | null;
  fax?: string | null;
  email?: string | null;
  addressFull?: string | null;
  city?: string | null;
  district?: string | null;
  /**
   * Nötr "İletişim/Rehber URL" — "Hizmet Al" gibi ticari çağrışım kullanılmaz.
   * Avukatın kendi sitesi yoksa platformun rehber profil URL'i kullanılabilir.
   */
  url?: string | null;
  urlLabel?: string | null;
  photoUrl?: string | null;
  note?: string | null;
}

const escape = (v?: string | null) =>
  (v ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");

/**
 * Fetches a remote image and converts it to a base64 string for embedding.
 * Returns null on any failure (CORS, network) so the vCard still works without a photo.
 */
async function fetchPhotoBase64(url: string): Promise<{ base64: string; type: string } | null> {
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) return null;
    const blob = await res.blob();
    const type = blob.type.includes("png") ? "PNG" : "JPEG";
    const buf = await blob.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return { base64: btoa(binary), type };
  } catch {
    return null;
  }
}

export async function buildLawyerVCard(data: LawyerVCardData): Promise<string> {
  const parts = (data.name || "").trim().split(/\s+/);
  const first = parts.shift() ?? "";
  const last = parts.join(" ");

  // Akademik unvan + "Avukat" — TBB beyaz liste sıfatları
  const fullTitle = [data.academicTitle, data.title].filter(Boolean).join(" ");

  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escape(last)};${escape(first)};${escape(data.academicTitle ?? "")};;`,
    `FN:${escape([data.academicTitle, "Av.", data.name].filter(Boolean).join(" "))}`,
  ];

  if (fullTitle) lines.push(`TITLE:${escape(fullTitle)}`);
  if (data.organization) lines.push(`ORG:${escape(data.organization)}`);
  if (data.phone) lines.push(`TEL;TYPE=WORK,VOICE:${escape(data.phone)}`);
  if (data.fax) lines.push(`TEL;TYPE=WORK,FAX:${escape(data.fax)}`);
  if (data.email) lines.push(`EMAIL;TYPE=WORK,INTERNET:${escape(data.email)}`);

  // Nötr URL — "Hizmet Al" gibi ticari etiket KULLANILMAZ
  if (data.url) {
    const label = (data.urlLabel ?? "İletişim / Rehber URL").trim();
    lines.push(`URL;TYPE=WORK:${escape(data.url)}`);
    lines.push(`X-URL-LABEL:${escape(label)}`);
  }

  if (data.addressFull || data.city || data.district) {
    // ADR: PO box;extended;street;city;region;postal;country
    lines.push(
      `ADR;TYPE=WORK:;;${escape(data.addressFull ?? "")};${escape(data.city ?? "")};${escape(
        data.district ?? "",
      )};;Türkiye`,
    );
  }

  // TBB Reklam Yasağı m.10/2 — beyaz listede yer alan resmi kayıt bilgileri
  // X- alanları RFC 2426 § 4'e göre özel uzantı olarak kabul edilir; sıfat içermez.
  if (data.barRegistryNumber)
    lines.push(`X-BAR-REGISTRY:${escape(data.barRegistryNumber)}`);
  if (data.tbbRegistryNumber)
    lines.push(`X-TBB-REGISTRY:${escape(data.tbbRegistryNumber)}`);
  if (data.taxOffice)
    lines.push(`X-TAX-OFFICE:${escape(data.taxOffice)}`);
  if (data.taxNumber)
    lines.push(`X-TAX-NUMBER:${escape(data.taxNumber)}`);

  if (data.note) lines.push(`NOTE:${escape(data.note)}`);

  if (data.photoUrl) {
    const photo = await fetchPhotoBase64(data.photoUrl);
    if (photo) {
      // RFC 2426: PHOTO;ENCODING=b;TYPE=JPEG: + base64
      lines.push(`PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`);
    }
  }

  lines.push("END:VCARD");
  return lines.join("\r\n");
}

export interface VCardDownloadResult {
  fileName: string;
  includedFields: string[]; // doldurulan alan etiketleri (Türkçe)
  missingFields: string[];  // eksik alan etiketleri (Türkçe) — boş bırakıldı
}

/**
 * Boş / "-" / "—" değerleri eksik kabul ederek vCard'a yazılmaz.
 * Böylece rehbere "telefon: -" gibi anlamsız satırlar girmez.
 */
const isFilled = (v?: string | null) => {
  if (v === undefined || v === null) return false;
  const t = String(v).trim();
  return t.length > 0 && t !== "-" && t !== "—";
};

export async function downloadLawyerVCard(data: LawyerVCardData): Promise<VCardDownloadResult> {
  // Eksik alanları temizle — "—" yerine boş bırak
  const cleaned: LawyerVCardData = {
    ...data,
    academicTitle: isFilled(data.academicTitle) ? data.academicTitle : null,
    phone: isFilled(data.phone) ? data.phone : null,
    fax: isFilled(data.fax) ? data.fax : null,
    email: isFilled(data.email) ? data.email : null,
    addressFull: isFilled(data.addressFull) ? data.addressFull : null,
    city: isFilled(data.city) ? data.city : null,
    district: isFilled(data.district) ? data.district : null,
    organization: isFilled(data.organization) ? data.organization : undefined,
    barRegistryNumber: isFilled(data.barRegistryNumber) ? data.barRegistryNumber : null,
    tbbRegistryNumber: isFilled(data.tbbRegistryNumber) ? data.tbbRegistryNumber : null,
    taxOffice: isFilled(data.taxOffice) ? data.taxOffice : null,
    taxNumber: isFilled(data.taxNumber) ? data.taxNumber : null,
    url: isFilled(data.url) ? data.url : null,
    urlLabel: isFilled(data.urlLabel) ? data.urlLabel : null,
    note: isFilled(data.note) ? data.note : null,
    photoUrl: isFilled(data.photoUrl) ? data.photoUrl : null,
  };

  const fieldChecks: Array<[string, boolean]> = [
    ["İsim", isFilled(cleaned.name)],
    ["Akademik Unvan", isFilled(cleaned.academicTitle)],
    ["Telefon", isFilled(cleaned.phone)],
    ["Faks", isFilled(cleaned.fax)],
    ["E-posta", isFilled(cleaned.email)],
    ["Adres", isFilled(cleaned.addressFull) || isFilled(cleaned.city) || isFilled(cleaned.district)],
    ["Baro / Kurum", isFilled(cleaned.organization)],
    ["Baro Sicil No", isFilled(cleaned.barRegistryNumber)],
    ["TBB Sicil No", isFilled(cleaned.tbbRegistryNumber)],
    ["Vergi Dairesi", isFilled(cleaned.taxOffice)],
    ["Vergi/TCKN", isFilled(cleaned.taxNumber)],
    ["İletişim/Rehber URL", isFilled(cleaned.url)],
    ["Çalışma Alanları", isFilled(cleaned.note)],
    ["Fotoğraf", isFilled(cleaned.photoUrl)],
  ];
  const includedFields = fieldChecks.filter(([, ok]) => ok).map(([k]) => k);
  const missingFields = fieldChecks.filter(([, ok]) => !ok).map(([k]) => k);

  const vcf = await buildLawyerVCard(cleaned);
  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = (cleaned.name || "kart").replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileName = `${safeName}.vcf`;
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { fileName, includedFields, missingFields };
}

/**
 * iOS / Android tespiti — toast'ta doğru ipucunu göstermek için.
 */
export function detectMobilePlatform(): "ios" | "android" | "desktop" {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

export function getRehberHint(platform: "ios" | "android" | "desktop"): string {
  if (platform === "ios") return "iOS: İndirilenler → .vcf dosyasına dokun → Kişilere Ekle.";
  if (platform === "android") return "Android: İndirilenler → .vcf dosyasını aç → Kişilere içe aktar.";
  return "Masaüstü: .vcf dosyasını çift tıklayıp Outlook / Kişiler uygulamasına ekleyebilirsiniz.";
}

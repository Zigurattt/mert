/**
 * vCard 3.0 (RFC 2426) generator for lawyer profiles.
 * Outputs a .vcf file that can be imported by iOS/Android/Outlook contacts.
 */

export interface LawyerVCardData {
  name: string;
  title?: string;
  organization?: string;
  phone?: string | null;
  email?: string | null;
  addressFull?: string | null;
  city?: string | null;
  district?: string | null;
  url?: string | null;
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

  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escape(last)};${escape(first)};;;`,
    `FN:${escape(data.name)}`,
  ];

  if (data.title) lines.push(`TITLE:${escape(data.title)}`);
  if (data.organization) lines.push(`ORG:${escape(data.organization)}`);
  if (data.phone) lines.push(`TEL;TYPE=WORK,VOICE:${escape(data.phone)}`);
  if (data.email) lines.push(`EMAIL;TYPE=WORK,INTERNET:${escape(data.email)}`);
  if (data.url) lines.push(`URL:${escape(data.url)}`);

  if (data.addressFull || data.city || data.district) {
    // ADR: PO box;extended;street;city;region;postal;country
    lines.push(
      `ADR;TYPE=WORK:;;${escape(data.addressFull ?? "")};${escape(data.city ?? "")};${escape(
        data.district ?? "",
      )};;Türkiye`,
    );
  }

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

export async function downloadLawyerVCard(data: LawyerVCardData): Promise<void> {
  const vcf = await buildLawyerVCard(data);
  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = (data.name || "kart").replace(/[^a-zA-Z0-9._-]/g, "_");
  a.href = url;
  a.download = `${safeName}.vcf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

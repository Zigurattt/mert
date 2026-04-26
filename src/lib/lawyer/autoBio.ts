/**
 * Otomatik Biyografi Üretici — TBB Reklam Yasağı Uyumlu
 *
 * Sadece avukatın girdiği YAPISAL/DOĞRULANABİLİR verilerden
 * (baro, sicil, mezuniyet, kıdem yılı, çalışma alanı, dil, şehir, çalışma şekli)
 * nesnel, övgüsüz ve karşılaştırma içermeyen bir biyografi metni üretir.
 *
 * Yasaklı: "uzman", "başarılı", "lider", "en iyi", "tecrübeli", "deneyimli"
 * gibi sübjektif/karşılaştırmalı ifadeler ASLA kullanılmaz.
 *
 * Kaynak: 1136 sk. + TBB Reklam Yasağı Yönetmeliği (09.08.2024) m.8/9.
 */

export interface AutoBioInput {
  name: string;
  barAssociation?: string | null;
  barRegistryNumber?: string | null;
  university?: string | null;
  experienceYears?: number | null;
  specializations: string[];
  foreignLanguages?: string[] | null;
  city?: string | null;
  district?: string | null;
  workMode?: string | null; // "office" | "remote" | "hybrid"
}

const workModeLabel = (mode?: string | null) => {
  switch ((mode ?? "").toLowerCase()) {
    case "office":
      return "yüz yüze ofis görüşmeleri";
    case "remote":
    case "online":
      return "çevrim içi görüşmeler";
    case "hybrid":
      return "yüz yüze ve çevrim içi görüşmeler";
    default:
      return null;
  }
};

const joinTr = (items: string[]): string => {
  const arr = items.filter(Boolean);
  if (arr.length === 0) return "";
  if (arr.length === 1) return arr[0];
  if (arr.length === 2) return `${arr[0]} ve ${arr[1]}`;
  return `${arr.slice(0, -1).join(", ")} ve ${arr[arr.length - 1]}`;
};

/**
 * Üretilen metin nesnel ve doğrulanabilir verilerle sınırlıdır.
 * Sübjektif sıfat, başarı iddiası, müvekkil sayısı, kazanç oranı içermez.
 */
export const generateLawyerAutoBio = (input: AutoBioInput): string[] => {
  const paragraphs: string[] = [];
  const namePrefix = `Av. ${input.name}`;

  // 1. Sicil & Baro tanıtımı (kimlik paragrafı)
  const identityParts: string[] = [];
  if (input.barAssociation) {
    identityParts.push(
      `${input.barAssociation}'na kayıtlı olarak avukatlık mesleğini icra etmektedir`
    );
  } else {
    identityParts.push("avukatlık mesleğini icra etmektedir");
  }
  if (input.barRegistryNumber) {
    identityParts.push(`Baro sicil numarası ${input.barRegistryNumber}'dir`);
  }
  paragraphs.push(`${namePrefix}, ${identityParts.join(". ")}.`);

  // 2. Eğitim & Kıdem (eğitim paragrafı)
  const eduParts: string[] = [];
  if (input.university) {
    eduParts.push(`${input.university} Hukuk Fakültesi mezunudur`);
  }
  if (typeof input.experienceYears === "number" && input.experienceYears > 0) {
    eduParts.push(
      `Mesleki kıdemi ${input.experienceYears} yıldır`
    );
  }
  if (eduParts.length > 0) {
    paragraphs.push(`${eduParts.join(". ")}.`);
  }

  // 3. Çalışma alanları (hizmet kapsamı paragrafı)
  if (input.specializations.length > 0) {
    paragraphs.push(
      `Hukuki danışmanlık ve dava takip hizmeti sunduğu başlıca çalışma alanları: ${joinTr(
        input.specializations
      )}.`
    );
  }

  // 4. Çalışma şekli & lokasyon
  const workParts: string[] = [];
  const wm = workModeLabel(input.workMode);
  if (wm) {
    workParts.push(`Müvekkilleriyle ${wm} yapmaktadır`);
  }
  const loc = [input.city, input.district].filter(Boolean).join(" / ");
  if (loc) {
    workParts.push(`Ofis adresi ${loc} bölgesinde bulunmaktadır`);
  }
  if (workParts.length > 0) {
    paragraphs.push(`${workParts.join(". ")}.`);
  }

  // 5. Yabancı dil
  if (input.foreignLanguages && input.foreignLanguages.length > 0) {
    paragraphs.push(
      `Mesleki iletişim dilleri: Türkçe ve ${joinTr(
        input.foreignLanguages
      )}.`
    );
  }

  // 6. Yasal dipnot (her zaman)
  paragraphs.push(
    `Bu biyografi, avukatın platforma girdiği yapısal mesleki bilgilerden otomatik olarak oluşturulmuştur; herhangi bir uzmanlık iddiası, başarı oranı veya karşılaştırmalı değerlendirme içermez.`
  );

  return paragraphs;
};

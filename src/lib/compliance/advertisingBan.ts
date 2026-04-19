/**
 * TBB Reklam Yasağı Yönetmeliği (9 Ağustos 2024 güncel) Uyumluluk Filtresi
 *
 * Avukatın kendi rızasıyla bile yasağı ihlal edememesi için merkezi
 * doğrulama modülü. Hem profil/biyografi alanlarında hem de mesajlaşmada
 * çağrılır. Server-side ek koruma için DB trigger
 * `validate_lawyer_profile_compliance` çalışır.
 */

// Madde 6/5 — Geçmiş kamu görevi unvanları yasak
export const FORBIDDEN_TITLES: { pattern: RegExp; label: string }[] = [
  { pattern: /eski\s+(c\.?\s*)?savcı/i, label: "Eski Savcı" },
  { pattern: /emekli\s+(savcı|hakim|yarg[ıi][çc]|noter)/i, label: "Emekli Yargıç/Savcı/Hakim/Noter" },
  { pattern: /eski\s+hakim/i, label: "Eski Hakim" },
  { pattern: /eski\s+yarg[ıi][çc]/i, label: "Eski Yargıç" },
  { pattern: /eski\s+noter/i, label: "Eski Noter" },
  { pattern: /eski\s+milletvekili/i, label: "Eski Milletvekili" },
  { pattern: /eski\s+bakan/i, label: "Eski Bakan" },
  { pattern: /eski\s+müfettiş/i, label: "Eski Müfettiş" },
  { pattern: /eski\s+kaymakam/i, label: "Eski Kaymakam" },
  { pattern: /eski\s+vali/i, label: "Eski Vali" },
];

// Madde 7 — Reklam/iddia içerikli ifadeler yasak
export const FORBIDDEN_CLAIMS: { pattern: RegExp; label: string }[] = [
  { pattern: /\ben\s+iyi\b/i, label: '"en iyi"' },
  { pattern: /garanti(li)?/i, label: '"garanti"' },
  { pattern: /%\s*100\s+(başarı|kazan)/i, label: '"%100 başarı/kazanç"' },
  { pattern: /kazan(ır|dırırım|dık|dırır)/i, label: '"kazanırım/kazandık"' },
  { pattern: /davayı\s+kazand/i, label: '"davayı kazandık"' },
  { pattern: /ödüllü/i, label: '"ödüllü"' },
  { pattern: /lider\s+avukat/i, label: '"lider avukat"' },
  { pattern: /başarı\s+oran/i, label: '"başarı oranı"' },
  { pattern: /\breferans(lar)?\b/i, label: '"referans"' },
  { pattern: /şampiyon/i, label: '"şampiyon"' },
  { pattern: /numara\s*1|no\.?\s*1\s+avukat/i, label: '"1 numara avukat"' },
];

export interface ValidationResult {
  ok: boolean;
  reason?: string;
  matchedTerm?: string;
  category?: "title" | "claim";
}

/**
 * Avukatın yazdığı serbest metinde TBB Reklam Yasağı'na aykırı bir ifade
 * olup olmadığını kontrol eder.
 */
export function validateLawyerText(text: string): ValidationResult {
  if (!text || typeof text !== "string") return { ok: true };

  const trimmed = text.trim();
  if (trimmed.length === 0) return { ok: true };

  for (const { pattern, label } of FORBIDDEN_TITLES) {
    if (pattern.test(trimmed)) {
      return {
        ok: false,
        category: "title",
        matchedTerm: label,
        reason: `TBB Reklam Yasağı (Madde 6): Geçmiş kamu görevi unvanı (${label}) profilde/mesajda kullanılamaz.`,
      };
    }
  }

  for (const { pattern, label } of FORBIDDEN_CLAIMS) {
    if (pattern.test(trimmed)) {
      return {
        ok: false,
        category: "claim",
        matchedTerm: label,
        reason: `TBB Reklam Yasağı (Madde 7): Reklam/iddia içerikli ifade (${label}) kullanılamaz.`,
      };
    }
  }

  return { ok: true };
}

export const COMPLIANCE_NOTICE =
  "TBB Reklam Yasağı uyarınca; geçmiş kamu görevleri (eski savcı/hakim/noter/milletvekili), referanslar, müvekkil isimleri, başarı oranları ve “en iyi/garanti” türü ifadeler yazılamaz. Sadece mesleki bilgiler (Baro sicil, eğitim, uzmanlık alanları) kullanılabilir.";

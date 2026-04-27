/**
 * Map server-side pairing/redeem error messages to user-friendly UI feedback.
 * Returns a structured object so the caller can show a toast and (optionally)
 * a retry-after countdown.
 */
export interface PairingFeedback {
  variant: "success" | "rate_limit" | "invalid" | "expired" | "wrong_role" | "self" | "missing_profile" | "auth" | "server";
  title: string;
  description: string;
  /** When set, UI should disable the redeem button for N seconds */
  retryAfterSeconds?: number;
}

export function interpretPairingMessage(
  raw: string | null | undefined,
  success: boolean,
): PairingFeedback {
  const msg = (raw ?? "").trim();
  if (success) {
    return {
      variant: "success",
      title: "🤝 Eşleşme tamamlandı",
      description: msg || "Avukatınızla başarıyla eşleştiniz.",
    };
  }

  // Rate-limit (server: "Çok fazla hatalı deneme. 10 dakika sonra tekrar deneyin.")
  if (/çok fazla|rate.?limit|too many/i.test(msg)) {
    return {
      variant: "rate_limit",
      title: "⏳ Çok fazla deneme",
      description:
        "Güvenlik nedeniyle 10 dakika boyunca yeni kod denemesi yapılamaz. Lütfen avukatınızla kodu doğrulayıp daha sonra tekrar deneyin.",
      retryAfterSeconds: 10 * 60,
    };
  }

  if (/geçersiz|invalid|bulunamad/i.test(msg) && /süresi|expired/i.test(msg)) {
    return {
      variant: "expired",
      title: "Kodun süresi dolmuş",
      description:
        "Bu eşleşme kodu artık geçerli değil. Avukatınızdan yeni bir kod oluşturmasını isteyin.",
    };
  }

  if (/geçersiz|invalid/i.test(msg)) {
    return {
      variant: "invalid",
      title: "Geçersiz kod",
      description:
        "Kodu kontrol edip tekrar deneyin. Format: AVK-XXXX-XXXX-XXXX (avukat) veya MVK-XXXX-XXXX-XXXX (müvekkil).",
    };
  }

  if (/kendi kodunuz|yourself/i.test(msg)) {
    return {
      variant: "self",
      title: "Kendi kodunuzu kullanamazsınız",
      description: "Bu kod size ait. Karşı tarafın kodunu girmelisiniz.",
    };
  }

  if (/bir avukata ait|bir müvekkile ait|wrong role/i.test(msg)) {
    return {
      variant: "wrong_role",
      title: "Hesap türü uyumsuz",
      description:
        msg || "Kod, mevcut hesap türünüzle uyumlu değil. Doğru hesapla giriş yapın.",
    };
  }

  if (/profili eksik|profile/i.test(msg)) {
    return {
      variant: "missing_profile",
      title: "Profil bilgisi eksik",
      description:
        "Eşleşme için her iki tarafın profili tamamlanmış olmalı. Lütfen profil sayfanızı kontrol edin.",
    };
  }

  if (/giriş yap|unauthenticated|auth/i.test(msg)) {
    return {
      variant: "auth",
      title: "Oturum gerekli",
      description: "Devam etmek için lütfen tekrar giriş yapın.",
    };
  }

  return {
    variant: "server",
    title: "Eşleşme başarısız",
    description: msg || "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
  };
}

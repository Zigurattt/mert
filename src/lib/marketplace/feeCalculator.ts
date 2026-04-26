/**
 * Hibrit Ücret Motoru — TBB Reklam Yasağı Uyumlu (9 Ağustos 2024)
 *
 * ⚠️ FAZ 2 PIVOT (SaaS Modeli):
 *   Platform artık avukat-müvekkil işlemleri üzerinden KOMİSYON ALMAZ.
 *   Avukatlardan yalnızca aylık sabit "Yazılım Lisans Bedeli" tahsil edilir
 *   (PricingSection / SubscriptionCheckout).
 *
 *   Hukuki statü: "Yazılım/Yer Sağlayıcı" — "Aracı Hizmet Sağlayıcı" DEĞİL.
 *
 *   Bu pivot sonrası:
 *     • STANDARD_CLIENT_RATE = 0      (eski %5 komisyon kaldırıldı)
 *     • STANDARD_LAWYER_RATE = 0      (eski %5 komisyon kaldırıldı)
 *     • MIN_STANDARD_PLATFORM_FEE = 0
 *     • FIXED_PLATFORM_FEES = tümü 0  (mikro hizmetlerde de komisyon yok)
 *     • BANK_FEE_RATE = %2.5 (gerçek POS maliyeti — komisyon değil)
 *
 *   API yüzeyi (calculate*, FEE_LABELS) geriye uyumluluk için korunur;
 *   tüm dönen platform_fee değerleri 0'dır. UI artık "Yazılım Lisans Bedeli"
 *   etiketini kullanmalıdır.
 *
 * TBB UYUM:
 *   "Komisyon", "aracılık", "kâr payı" terimleri kullanılamaz.
 *   Avukatın gelir paylaşımı yapılmaz; SaaS aboneliği uygulanır.
 */

// ============================================================================
// TBB ONAYLI ETİKET SÖZLÜĞÜ — UI'da bu sabitleri kullan, hardcode yazma
// ============================================================================
export const FEE_LABELS = {
  CLIENT_SIDE:        "Sistem İşletim ve Arşivleme Hizmet Bedeli",
  LAWYER_SIDE:        "Yazılım Lisans ve Altyapı Kullanım Bedeli",
  CASE_LISTING_FEE:   "Dosya Arşivleme ve Sistem Giriş Bedeli",
  CONSULTATION_FEE:   "Hukuki Danışmanlık Altyapı ve Güvenli Bağlantı Ücreti",
  EXPRESS_FEE:        "Öncelikli Yazılım Altyapı Erişimi ve Dijital Randevu Yönetim Bedeli",
  PETITION_FEE:       "Belge Üretimi ve Dijital Saklama Bedeli",
  BANK_FEE:           "Güvenli Ödeme İşlem Bedeli",
  PLATFORM_GENERIC:   "Platform Hizmet Bedeli",
} as const;

// Eski koddaki uyumluluk
export const PLATFORM_FEE_LABEL = FEE_LABELS.PLATFORM_GENERIC;

// ============================================================================
// HİZMET TÜRLERİ
// ============================================================================
export type ServiceType =
  | "STANDARD"               // Standart dava dosyası (%5+%5)
  | "CONSULTATION_BASIC"     // Sözlü danışmanlık 499 TL
  | "CONSULTATION_EXPRESS"   // Ekspres 30 dk 999 TL
  | "PETITION"               // Dilekçe / ihtarname 599 TL
  | "CONTRACT_LEASE";        // Kira sözleşmesi 750 TL

export type PaymentMethodType = "credit_card" | "eft_havale";

// FAZ 2 PIVOT — SaaS Modeli (TBB Reklam Yasağı uyumu):
// Platform artık avukat-müvekkil işlemleri üzerinden KOMİSYON ALMAZ.
// Avukatlardan yalnızca aylık sabit "Yazılım Lisans Bedeli" alınır
// (PricingSection / SubscriptionCheckout). Hukuki statü: "Yazılım Sağlayıcı".
//
// Bu nedenle tüm sabit platform payları sıfırlandı; mikro hizmetlerin
// avukat hizmet bedeli (lawyerNet) müvekkilden tam tahsil edilir.
export const FIXED_PLATFORM_FEES: Record<Exclude<ServiceType, "STANDARD">, number> = {
  CONSULTATION_BASIC:   0,
  CONSULTATION_EXPRESS: 0,
  PETITION:             0,
  CONTRACT_LEASE:       0,
};

export const MIN_STANDARD_PLATFORM_FEE = 0;     // FAZ 2: 500 → 0
export const STANDARD_CLIENT_RATE      = 0;     // FAZ 2: %5 → 0 (komisyon kaldırıldı)
export const STANDARD_LAWYER_RATE      = 0;     // FAZ 2: %5 → 0 (komisyon kaldırıldı)
export const BANK_FEE_RATE             = 0.025; // Banka/POS bedeli aynı (gerçek maliyet)
export const CASE_LISTING_OPENING_RATE = 0.05;  // AAÜT × %5 — sistem giriş bedeli (komisyon değil)

// ============================================================================
// HESAPLAMA SONUÇ TİPİ
// ============================================================================
export interface FeeBreakdown {
  serviceType:        ServiceType;
  lawyerNetAmount:    number;
  lawyerGrossAmount:  number;
  lawyerPlatformFee:  number;
  clientPlatformFee:  number;
  subtotal:           number;
  bankFee:            number;
  grandTotal:         number;
  paymentMethod:      PaymentMethodType;
  labelClient:        string;
  labelLawyer:        string;
}

// Eski koddaki backward-compat alias
export type InstallmentFeeBreakdown = FeeBreakdown;

const r2 = (n: number) => Math.round(n * 100) / 100;

// ============================================================================
// ANA HESAPLAMA — TÜM SENARYOLAR
// ============================================================================
export function calculateProjectFees(
  lawyerNet: number,
  serviceType: ServiceType = "STANDARD",
  paymentMethod: PaymentMethodType = "credit_card"
): FeeBreakdown {
  let lawyerGross: number;
  let lawyerFee:   number;
  let clientFee:   number;

  if (serviceType !== "STANDARD") {
    // Sabit platform payı modeli
    lawyerGross = lawyerNet;
    lawyerFee   = 0;
    clientFee   = FIXED_PLATFORM_FEES[serviceType];
  } else {
    // Standart dava: %5 + %5, minimum 500 TL toplam
    lawyerGross = r2(lawyerNet / (1 - STANDARD_LAWYER_RATE));
    lawyerFee   = r2(lawyerGross - lawyerNet);
    clientFee   = r2(lawyerGross * STANDARD_CLIENT_RATE);

    const totalPlatform = lawyerFee + clientFee;
    if (totalPlatform < MIN_STANDARD_PLATFORM_FEE) {
      clientFee = r2(MIN_STANDARD_PLATFORM_FEE - lawyerFee);
    }
  }

  const subtotal   = r2(lawyerGross + clientFee);
  const grandTotal = r2(subtotal / (1 - BANK_FEE_RATE));
  const bankFee    = r2(grandTotal - subtotal);

  return {
    serviceType,
    lawyerNetAmount:   lawyerNet,
    lawyerGrossAmount: lawyerGross,
    lawyerPlatformFee: lawyerFee,
    clientPlatformFee: clientFee,
    subtotal,
    bankFee,
    grandTotal,
    paymentMethod,
    labelClient: serviceType === "CONSULTATION_BASIC"
      ? FEE_LABELS.CONSULTATION_FEE
      : serviceType === "CONSULTATION_EXPRESS"
        ? FEE_LABELS.EXPRESS_FEE
        : serviceType === "PETITION"
          ? FEE_LABELS.PETITION_FEE
          : FEE_LABELS.CLIENT_SIDE,
    labelLawyer: FEE_LABELS.LAWYER_SIDE,
  };
}

// ============================================================================
// GERİYE UYUMLU API — ESKİ KODA DOKUNMADAN ÇALIŞIR
// ============================================================================
export function calculateInstallmentFees(
  lawyerNet: number,
  paymentMethod: PaymentMethodType = "credit_card"
): FeeBreakdown {
  return calculateProjectFees(lawyerNet, "STANDARD", paymentMethod);
}

export function splitIntoInstallments(
  totalLawyerNet: number,
  count: number,
  paymentMethod: PaymentMethodType = "credit_card"
): FeeBreakdown[] {
  if (count <= 0) return [];
  const perInstallmentNet = r2(totalLawyerNet / count);

  return Array.from({ length: count }, (_, i) => {
    const net = i === count - 1
      ? r2(totalLawyerNet - perInstallmentNet * (count - 1))
      : perInstallmentNet;
    return calculateProjectFees(net, "STANDARD", paymentMethod);
  });
}

// ============================================================================
// SENARYO A — Dava Talebi Açma Bedeli (AAÜT × %5)
// ============================================================================
export interface CaseListingFeeBreakdown {
  aautBaseFee:  number;
  feeAmount:    number;
  feeLabel:     string;
  bankFee:      number;
  grandTotal:   number;
}

export function calculateCaseListingOpeningFee(
  aautBaseFee: number
): CaseListingFeeBreakdown {
  const feeAmount  = Math.max(r2(aautBaseFee * CASE_LISTING_OPENING_RATE), MIN_STANDARD_PLATFORM_FEE);
  const grandTotal = r2(feeAmount / (1 - BANK_FEE_RATE));
  const bankFee    = r2(grandTotal - feeAmount);

  return {
    aautBaseFee,
    feeAmount,
    feeLabel: FEE_LABELS.CASE_LISTING_FEE,
    bankFee,
    grandTotal,
  };
}

// ============================================================================
// FORMAT YARDIMCILARI
// ============================================================================
export function formatTRY(amount: number): string {
  return amount.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " ₺";
}

// ============================================================================
// TAKSİT DURUM ETİKETLERİ (eski sistem ile uyumlu)
// ============================================================================
export const INSTALLMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:               { label: "Bekliyor",              color: "bg-amber-500/20 text-amber-600" },
  payable:               { label: "Ödeme Yapılabilir",     color: "bg-emerald-500/20 text-emerald-600" },
  paid_to_pool:          { label: "Havuza Ödendi",         color: "bg-blue-500/20 text-blue-600" },
  transferred_to_lawyer: { label: "Avukata Aktarıldı",     color: "bg-green-500/20 text-green-600" },
  eft_confirmed:         { label: "EFT Onaylandı",         color: "bg-teal-500/20 text-teal-600" },
};

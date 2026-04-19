/**
 * (Geriye Uyumluluk Katmanı)
 * Yeni hibrit ücret motoru `src/lib/marketplace/feeCalculator.ts` içindedir.
 * Bu dosya, eski %12 modelini import eden yerlerin kırılmaması için
 * köprü görevi görür ve yeni %5+%5 modelini uygular.
 */

import {
  calculateProjectFees,
  STANDARD_CLIENT_RATE,
  STANDARD_LAWYER_RATE,
  FEE_LABELS,
} from "@/lib/marketplace/feeCalculator";

// Eski oran isimleri — yeni modelde toplam ~%10 (5+5)
export const PLATFORM_FEE_RATE = STANDARD_CLIENT_RATE + STANDARD_LAWYER_RATE; // 0.10
export const PLATFORM_FEE_LABEL = FEE_LABELS.CLIENT_SIDE;

/**
 * Avukatın net tutarından müvekkil için toplam tutarı hesaplar.
 * Yeni model: %5 müvekkil + %5 avukat (avukat kesinti).
 */
export function calculateClientTotal(lawyerAmount: number): {
  lawyerAmount: number;
  platformFee: number;
  clientTotal: number;
  feeRate: number;
} {
  const breakdown = calculateProjectFees(lawyerAmount, "STANDARD");
  return {
    lawyerAmount,
    platformFee: breakdown.lawyerPlatformFee + breakdown.clientPlatformFee,
    clientTotal: breakdown.subtotal,
    feeRate: PLATFORM_FEE_RATE,
  };
}

/**
 * Müvekkil toplam tutarından avukata aktarılacak tutarı hesaplar.
 */
export function extractLawyerAmount(clientTotal: number): number {
  // clientTotal = lawyerGross + lawyerGross * 0.05 → lawyerGross = clientTotal / 1.05
  // lawyerNet = lawyerGross * 0.95
  const lawyerGross = clientTotal / (1 + STANDARD_CLIENT_RATE);
  return Math.round(lawyerGross * (1 - STANDARD_LAWYER_RATE));
}

/** TL formatında para birimi gösterimi */
export function formatTRY(amount: number): string {
  return amount.toLocaleString("tr-TR") + " ₺";
}

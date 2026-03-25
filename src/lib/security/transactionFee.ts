/**
 * Güvenli Ödeme ve Dijital Dosya Hizmet Bedeli
 *
 * Müvekkil ödemelerine eklenen platform hizmet bedeli.
 * Avukatın belirlediği tutara dokunulmaz — ek bedel müvekkil tarafından karşılanır.
 *
 * Örnek: Avukat 10.000 TL belirledi → Müvekkil 11.200 TL öder → Avukat 10.000 TL alır.
 */

export const PLATFORM_FEE_RATE = 0.12; // %12
export const PLATFORM_FEE_LABEL = "Güvenli Ödeme ve Dijital Dosya Hizmet Bedeli";

/**
 * Avukatın net tutarından müvekkil için toplam tutarı hesaplar.
 */
export function calculateClientTotal(lawyerAmount: number): {
  lawyerAmount: number;
  platformFee: number;
  clientTotal: number;
  feeRate: number;
} {
  const platformFee = Math.round(lawyerAmount * PLATFORM_FEE_RATE);
  const clientTotal = lawyerAmount + platformFee;
  return {
    lawyerAmount,
    platformFee,
    clientTotal,
    feeRate: PLATFORM_FEE_RATE,
  };
}

/**
 * Müvekkil toplam tutarından avukata aktarılacak tutarı hesaplar.
 */
export function extractLawyerAmount(clientTotal: number): number {
  return Math.round(clientTotal / (1 + PLATFORM_FEE_RATE));
}

/**
 * TL formatında para birimi gösterimi
 */
export function formatTRY(amount: number): string {
  return amount.toLocaleString("tr-TR") + " ₺";
}

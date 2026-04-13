/**
 * Marketplace Fee Calculator
 * 
 * Commission split:
 *   - Lawyer side: 6% of lawyer_gross (platform takes from lawyer)
 *   - Client side: 6% of lawyer_gross (client pays on top)
 *   - Total platform fee: ~12% effective
 * 
 * Bank/POS fee: 2.5% on ALL payment methods (credit card & EFT alike)
 * 
 * Example (lawyer_net = 10,000 TL, credit card):
 *   lawyer_gross       = 10,000 / 0.94 = 10,638.30 TL
 *   lawyer_platform_fee = 10,638.30 - 10,000 = 638.30 TL
 *   client_platform_fee = 10,638.30 × 0.06 = 638.30 TL
 *   subtotal           = 10,638.30 + 638.30 = 11,276.60 TL
 *   grand_total        = 11,276.60 / 0.975 = 11,565.74 TL
 *   bank_fee           = 11,565.74 - 11,276.60 = 289.14 TL
 */

export type PaymentMethodType = "credit_card" | "eft_havale";

export interface InstallmentFeeBreakdown {
  lawyerNetAmount:    number;
  lawyerGrossAmount:  number;
  lawyerPlatformFee:  number;
  clientPlatformFee:  number;
  subtotal:           number;
  bankFee:            number;
  grandTotal:         number;
  paymentMethod:      PaymentMethodType;
}

/** Precise 2-decimal rounding */
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Calculate full fee breakdown from the lawyer's net amount.
 * This mirrors the DB function `calculate_installment_fees`.
 */
export function calculateInstallmentFees(
  lawyerNet: number,
  paymentMethod: PaymentMethodType = "credit_card"
): InstallmentFeeBreakdown {
  const lawyerGross      = r2(lawyerNet / 0.94);
  const lawyerPlatFee    = r2(lawyerGross - lawyerNet);       // 6% of gross
  const clientPlatFee    = r2(lawyerGross * 0.06);             // 6% of gross
  const subtotal         = r2(lawyerGross + clientPlatFee);

  // Always apply 2.5% transaction fee regardless of payment method
  const grandTotal = r2(subtotal / 0.975);
  const bankFee = r2(grandTotal - subtotal);

  return {
    lawyerNetAmount:    lawyerNet,
    lawyerGrossAmount:  lawyerGross,
    lawyerPlatformFee:  lawyerPlatFee,
    clientPlatformFee:  clientPlatFee,
    subtotal,
    bankFee,
    grandTotal,
    paymentMethod,
  };
}

/**
 * Split a total case fee into N installments,
 * calculating fee breakdown per installment.
 */
export function splitIntoInstallments(
  totalLawyerNet: number,
  count: number,
  paymentMethod: PaymentMethodType = "credit_card"
): InstallmentFeeBreakdown[] {
  if (count <= 0) return [];
  const perInstallmentNet = r2(totalLawyerNet / count);

  return Array.from({ length: count }, (_, i) => {
    // Last installment absorbs rounding difference
    const net = i === count - 1
      ? r2(totalLawyerNet - perInstallmentNet * (count - 1))
      : perInstallmentNet;
    return calculateInstallmentFees(net, paymentMethod);
  });
}

/** Format TL currency */
export function formatTRY(amount: number): string {
  return amount.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₺";
}

/** Installment status label map */
export const INSTALLMENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:              { label: "Bekliyor",               color: "bg-amber-500/20 text-amber-600" },
  payable:              { label: "Ödeme Yapılabilir",      color: "bg-emerald-500/20 text-emerald-600" },
  paid_to_pool:         { label: "Havuza Ödendi",          color: "bg-blue-500/20 text-blue-600" },
  transferred_to_lawyer:{ label: "Avukata Aktarıldı",     color: "bg-green-500/20 text-green-600" },
  eft_confirmed:        { label: "EFT Onaylandı",          color: "bg-teal-500/20 text-teal-600" },
};

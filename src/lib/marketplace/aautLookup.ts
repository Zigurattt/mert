/**
 * AAÜT 2025-2026 Lookup — Uzmanlık → Maktu alt sınır
 * Kaynak: 4 Kasım 2025 tarihli Resmi Gazete (Sayı: 33067)
 *
 * Bu modül DB'deki `aaut_lookup_table` ile birebir senkronize tutulmalıdır.
 * Frontend hesaplama fallback'i olarak kullanılır; gerçek değer DB'den
 * `calculate_case_listing_opening_fee` RPC ile çekilir.
 */

import { supabase } from "@/integrations/supabase/client";

// Frontend fallback (DB ile birebir aynı)
export const AAUT_LOOKUP: Record<string, number> = {
  "Sulh Hukuk":          30000,
  "Asliye Hukuk":        45000,
  "Tüketici":            22500,
  "Tüketici Hukuku":     22500,
  "Aile Hukuku":         45000,
  "İş Hukuku":           45000,
  "Ticaret Hukuku":      45000,
  "Gayrimenkul Hukuku":  45000,
  "Miras Hukuku":        45000,
  "İcra İflas Hukuku":    9000,
  "Sigorta Hukuku":      45000,
  "İnşaat Hukuku":       45000,
  "Bilişim Hukuku":      45000,
  "Tıbbi Malpraktis":    45000,
  "Sağlık Hukuku":       45000,
  "Vergi Hukuku":        30000,
  "Gümrük Hukuku":       30000,
  "Ceza Hukuku":         45000,
  "Ağır Ceza":           65000,
  "Fikri Sınai Haklar":  55000,
  "Marka Hukuku":        55000,
  "Patent Hukuku":       55000,
  "Telif Hukuku":        45000,
  "İdare Hukuku":        30000,
  "Anayasa Hukuku":      45000,
  "İnsan Hakları":       45000,
  "Medeni Hukuk":        45000,
  "Bankacılık Hukuku":   45000,
  "Finans Hukuku":       45000,
  "Rekabet Hukuku":      55000,
  "Çevre Hukuku":        30000,
  "Enerji Hukuku":       45000,
  "Spor Hukuku":         30000,
  "Ulaştırma Hukuku":    30000,
  "Denizcilik Hukuku":   45000,
  "Havacılık Hukuku":    30000,
};

const DEFAULT_BASE = 45000; // Asliye Hukuk

export function getAautBaseFeeSync(specialization: string): number {
  return AAUT_LOOKUP[specialization] ?? DEFAULT_BASE;
}

/**
 * Resmi (DB tarafı) hesaplama — checkout öncesi kullan.
 * Müvekkil tarafından manipüle edilemez.
 */
export async function fetchCaseListingOpeningFee(
  specialization: string
): Promise<{ aautBaseFee: number; feeAmount: number; feeLabel: string }> {
  const { data, error } = await supabase.rpc("calculate_case_listing_opening_fee", {
    p_specialization: specialization,
  });

  if (error || !data || data.length === 0) {
    // Fallback: client-side hesap
    const base = getAautBaseFeeSync(specialization);
    return {
      aautBaseFee: base,
      feeAmount: Math.max(Math.round(base * 0.05), 500),
      feeLabel: "Dosya Arşivleme ve Sistem Giriş Bedeli",
    };
  }

  const row = data[0];
  return {
    aautBaseFee: Number(row.aaut_base_fee),
    feeAmount:   Number(row.fee_amount),
    feeLabel:    row.fee_label,
  };
}

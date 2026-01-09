// 2026 AAÜT Uyumlu Tüm Hukuki Hizmetler Listesi

import { COURT_BASE_FEES, CONSULTATION_FEES, PRICE_MODIFIERS, FeeType, LegalService, IS_TAKIBI_FEES } from './feeRules';

type ModifierKey = keyof typeof PRICE_MODIFIERS;

// Helper to create service objects
const createService = (
  id: string,
  name: string,
  feeType: FeeType,
  baseFee: number,
  courtType: keyof typeof COURT_BASE_FEES,
  modifiers: ModifierKey[] = [],
  arabuluculukBonus?: number
): LegalService => ({
  id,
  name,
  feeType,
  baseFee,
  courtType,
  applicableModifiers: modifiers,
  arabuluculukBonus,
});

// Common modifiers for different service types - Updated with new modifier IDs
const DAVA_MODIFIERS: ModifierKey[] = ['TARAF_SAYISI', 'COGRAFI_ZORLUK', 'DOSYA_KARMASIKLIGI', 'DELIL_TESPIT', 'ACILIYET', 'YARGI_SURECI', 'EKSTRA_SUREC'];
const IDARI_MODIFIERS: ModifierKey[] = ['DOSYA_KARMASIKLIGI', 'DELIL_TESPIT', 'ACILIYET'];
const CEZA_MODIFIERS: ModifierKey[] = ['TARAF_SAYISI', 'DOSYA_KARMASIKLIGI', 'COGRAFI_ZORLUK', 'ACILIYET'];

// ============= ALL LEGAL SERVICES BY CATEGORY =============
export const LEGAL_SERVICES: Record<string, LegalService[]> = {
  // ============= ARABULUCULUK =============
  'Arabuluculuk': [
    createService('arabuluculuk_ticari', 'Ticari Arabuluculuk', 'MAKTU_OR_NISPI', Math.round(COURT_BASE_FEES.ASLIYE * 1.25), 'ASLIYE', DAVA_MODIFIERS, 0.25),
    createService('arabuluculuk_is', 'İş Uyuşmazlıkları Arabuluculuğu', 'MAKTU_OR_NISPI', Math.round(COURT_BASE_FEES.ASLIYE * 1.25), 'ASLIYE', DAVA_MODIFIERS, 0.25),
    createService('arabuluculuk_tuketici', 'Tüketici Arabuluculuğu', 'MAKTU_OR_NISPI', Math.round(COURT_BASE_FEES.TUKETICI * 1.25), 'TUKETICI', DAVA_MODIFIERS, 0.25),
    createService('arabuluculuk_aile', 'Aile Arabuluculuğu', 'MAKTU', Math.round(COURT_BASE_FEES.ASLIYE * 1.25), 'ASLIYE', ['ACILIYET'], 0.25),
    createService('arabuluculuk_kira', 'Kira Uyuşmazlıkları Arabuluculuğu', 'MAKTU_OR_NISPI', Math.round(COURT_BASE_FEES.SULH_HUKUK * 1.25), 'SULH_HUKUK', DAVA_MODIFIERS, 0.25),
    createService('arabuluculuk_ortaklik', 'Ortaklık Uyuşmazlıkları', 'MAKTU_OR_NISPI', Math.round(COURT_BASE_FEES.ASLIYE * 1.25), 'ASLIYE', DAVA_MODIFIERS, 0.25),
    createService('arabuluculuk_miras', 'Miras Arabuluculuğu', 'MAKTU_OR_NISPI', Math.round(COURT_BASE_FEES.ASLIYE * 1.25), 'ASLIYE', DAVA_MODIFIERS, 0.25),
  ],

  // ============= UZLAŞTIRMA =============
  'Uzlaştırma': [
    createService('uzlastirma_ceza', 'Ceza Uzlaştırması', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
    createService('uzlastirma_trafik', 'Trafik Kazası Uzlaştırması', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
    createService('uzlastirma_hakaret', 'Hakaret/Tehdit Uzlaştırması', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
    createService('uzlastirma_mala_zarar', 'Mala Zarar Verme Uzlaştırması', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
    createService('uzlastirma_yaralama', 'Basit Yaralama Uzlaştırması', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
    createService('uzlastirma_sikayete_bagli', 'Şikayete Bağlı Suçlar', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
  ],

// ============= HUKUKI DANIŞMANLIK =============
  'Hukuki Danışmanlık': [
    { ...createService('danismanlik_genel', 'Genel Hukuki Danışmanlık (İlk 1 Saat)', 'MAKTU', CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT, 'ASLIYE', []), additionalHourFee: CONSULTATION_FEES.BURODA_SOZLU_EK_SAAT },
    { ...createService('danismanlik_online', 'Online Danışmanlık (İlk 1 Saat)', 'MAKTU', CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT, 'ASLIYE', []), additionalHourFee: CONSULTATION_FEES.BURODA_SOZLU_EK_SAAT },
    { ...createService('danismanlik_yerinde', 'Sözlü Danışmanlık - Yerinde (İlk 1 Saat)', 'MAKTU', CONSULTATION_FEES.GIDILEN_YERDE_ILK_SAAT, 'ASLIYE', []), additionalHourFee: CONSULTATION_FEES.GIDILEN_YERDE_EK_SAAT },
    { ...createService('danismanlik_yazili', 'Yazılı Hukuki Görüş (İlk 1 Saat)', 'MAKTU', CONSULTATION_FEES.YAZILI_GORUS_ILK_SAAT, 'ASLIYE', []), additionalHourFee: CONSULTATION_FEES.YAZILI_GORUS_EK_SAAT },
    createService('danismanlik_dilekce', 'Dilekçe/İhbarname/İhtarname Hazırlama', 'MAKTU', CONSULTATION_FEES.DILEKCE_IHBARNAME, 'ASLIYE', []),
    createService('danismanlik_kira_sozlesmesi', 'Kira Sözleşmesi Hazırlama', 'MAKTU', CONSULTATION_FEES.KIRA_SOZLESMESI, 'ASLIYE', []),
    createService('danismanlik_tuzuk_vasiyetname', 'Tüzük/Vasiyetname/Vakıf Senedi Hazırlama', 'MAKTU', CONSULTATION_FEES.TUZUK_VASIYETNAME, 'ASLIYE', []),
    createService('danismanlik_sirket_sozlesmesi', 'Şirket Ana Sözleşmesi/Devir/Birleşme', 'MAKTU', CONSULTATION_FEES.SIRKET_SOZLESMESI, 'ASLIYE', []),
  ],

  // ============= MEDENİ HUKUK =============
  'Medeni Hukuk': [
    createService('medeni_tazminat', 'Tazminat Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('medeni_sozlesme', 'Sözleşme İhlali', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('medeni_haksiz_fiil', 'Haksız Fiil', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('medeni_esya', 'Eşya Hukuku Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('medeni_kisilik', 'Kişi Varlığı Hakları', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['ACILIYET', 'DOSYA_KARMASIKLIGI']),
    createService('medeni_iyiniyetli', 'İyiniyetli Üçüncü Kişi', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= AİLE HUKUKU =============
  'Aile Hukuku': [
    createService('aile_bosanma', 'Boşanma Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DOSYA_KARMASIKLIGI', 'ACILIYET']),
    createService('aile_velayet', 'Velayet Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DELIL_TESPIT', 'ACILIYET']),
    createService('aile_nafaka', 'Nafaka Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('aile_mal_rejimi', 'Mal Rejimi Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('aile_evlilik_iptali', 'Evlilik İptali', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['ACILIYET']),
    createService('aile_nisan_iptali', 'Nişan İptali', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('aile_soybagi', 'Soybağı Tespiti', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DELIL_TESPIT']),
  ],

  // ============= TİCARET HUKUKU =============
  'Ticaret Hukuku': [
    createService('ticaret_sirket', 'Şirket Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ticaret_konkordato', 'Konkordato', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DOSYA_KARMASIKLIGI', 'TARAF_SAYISI']),
    createService('ticaret_kira', 'Kira Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.SULH_HUKUK, 'SULH_HUKUK', DAVA_MODIFIERS),
    createService('ticaret_sozlesmeler', 'Ticari Sözleşmeler (Dava)', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ticaret_marka', 'Marka Hukuku (Dava)', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('ticaret_rekabet', 'Rekabetle İlgili', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ticaret_dava', 'Ticari Dava', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= İŞ HUKUKU =============
  'İş Hukuku': [
    createService('is_alacak', 'İşçi Alacakları', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('is_kidem', 'Kıdem Tazminatı', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('is_ihbar', 'İhbar Tazminatı', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('is_mobbing', 'Mobbing Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('is_kaza', 'İş Kazası Tazminatı', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('is_sendikal', 'Sendikal Haklar', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['TARAF_SAYISI', 'DOSYA_KARMASIKLIGI']),
    createService('is_iade', 'İşe İade Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['ACILIYET', 'DOSYA_KARMASIKLIGI']),
  ],

  // ============= MİRAS HUKUKU =============
  'Miras Hukuku': [
    createService('miras_red', 'Mirasın Reddi', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DOSYA_KARMASIKLIGI']),
    createService('miras_mal_kacirma', 'Mirastan Mal Kaçırma', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('miras_vasiyet_iptal', 'Vasiyet İptal Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DELIL_TESPIT', 'DOSYA_KARMASIKLIGI']),
    createService('miras_tenkis', 'Tenkis Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('miras_taksim', 'Miras Taksimi', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('miras_sakli_pay', 'Saklı Pay Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= GAYRİMENKUL HUKUKU =============
  'Gayrimenkul Hukuku': [
    createService('gayrimenkul_tapu_iptal', 'Tapu İptali', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('gayrimenkul_tescil', 'Tescil Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('gayrimenkul_izale', 'İzale-i Şuyu', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('gayrimenkul_kamulastirma', 'Kamulaştırma', 'MAKTU_OR_NISPI', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('gayrimenkul_kat_mulkiyeti', 'Kat Mülkiyeti', 'MAKTU', COURT_BASE_FEES.SULH_HUKUK, 'SULH_HUKUK', ['TARAF_SAYISI', 'DOSYA_KARMASIKLIGI']),
    createService('gayrimenkul_emlak_vergisi', 'Emlak Vergisi', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
  ],

  // ============= İDARE HUKUKU =============
  'İdare Hukuku': [
    createService('idare_iptal', 'İptal Davası', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('idare_tam_yargi', 'Tam Yargı Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('idare_icra_edilemezlik', 'İcra Edilemezlik', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', ['ACILIYET']),
    createService('idare_personel', 'Personel Davaları', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('idare_vergi', 'Vergi Davaları', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('idare_imar', 'İmar Davaları', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
  ],

  // ============= VERGİ HUKUKU =============
  'Vergi Hukuku': [
    createService('vergi_dava', 'Vergi Davası', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('vergi_ceza', 'Ceza Kesme', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('vergi_tahakkuk', 'Tahakkuk İptali', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('vergi_kdv', 'KDV Davası', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('vergi_gelir', 'Gelir Vergisi', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('vergi_kurumlar', 'Kurumlar Vergisi', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
  ],

  // ============= İCRA İFLAS HUKUKU =============
  'İcra İflas Hukuku': [
    createService('icra_takip', 'İcra Takibi', 'MAKTU', COURT_BASE_FEES.ICRA_TAKIBI, 'ICRA_TAKIBI', ['TARAF_SAYISI', 'DOSYA_KARMASIKLIGI']),
    createService('icra_iflas', 'İflas Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['TARAF_SAYISI', 'DOSYA_KARMASIKLIGI']),
    createService('icra_menfi_tespit', 'Menfi Tespit', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('icra_istirdat', 'İstirdat Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('icra_konkordato', 'Konkordato Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['TARAF_SAYISI', 'DOSYA_KARMASIKLIGI']),
    createService('icra_haciz_iptal', 'Haciz İptali', 'MAKTU', COURT_BASE_FEES.ICRA_MAHKEMESI_DURUSMALI, 'ICRA_MAHKEMESI_DURUSMALI', ['ACILIYET']),
  ],

  // ============= SİGORTA HUKUKU =============
  'Sigorta Hukuku': [
    createService('sigorta_trafik', 'Trafik Sigortası Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('sigorta_kasko', 'Kasko Sigortası Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('sigorta_saglik', 'Sağlık Sigortası Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('sigorta_hayat', 'Hayat Sigortası Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('sigorta_is_kazasi', 'İş Kazası Sigortası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('sigorta_tazminat', 'Sigorta Tazminat Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= ULAŞTIRMA HUKUKU =============
  'Ulaştırma Hukuku': [
    createService('ulastirma_trafik', 'Trafik Kazası Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ulastirma_kargo', 'Kargo Hasarı Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ulastirma_denizcilik', 'Denizcilik Hukuku (Dava)', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ulastirma_havacilik', 'Havacılık Hukuku (Dava)', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ulastirma_demiryolu', 'Demiryolu Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('ulastirma_lojistik', 'Lojistik Sözleşmeleri (Dava)', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= ENERJİ HUKUKU =============
  'Enerji Hukuku': [
    createService('enerji_elektrik', 'Elektrik Enerjisi Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('enerji_dogalgaz', 'Doğalgaz Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('enerji_yenilenebilir', 'Yenilenebilir Enerji', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('enerji_maden', 'Maden Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('enerji_petrol', 'Petrol ve Gaz Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('enerji_lisans', 'Enerji Lisansları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= ÇEVRE HUKUKU =============
  'Çevre Hukuku': [
    createService('cevre_kirlilik', 'Çevre Kirliliği Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('cevre_ced', 'ÇED Raporları', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('cevre_atik', 'Atık Yönetimi Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('cevre_su', 'Su Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('cevre_orman', 'Orman Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('cevre_iklim', 'İklim Değişikliği Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
  ],

  // ============= SAĞLIK HUKUKU =============
  'Sağlık Hukuku': [
    createService('saglik_malpraktis', 'Tıbbi Malpraktis', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('saglik_hasta', 'Hasta Hakları', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['ACILIYET', 'DOSYA_KARMASIKLIGI']),
    createService('saglik_ilac', 'İlaç Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('saglik_sigorta', 'Sağlık Sigortası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('saglik_biyomedikal', 'Biyomedikal Hukuk', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('saglik_tesisler', 'Sağlık Tesisleri Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= SPOR HUKUKU =============
  'Spor Hukuku': [
    createService('spor_sozlesmeler', 'Sporcu Sözleşmeleri', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('spor_transfer', 'Transfer Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('spor_doping', 'Doping Davaları', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['DOSYA_KARMASIKLIGI', 'ACILIYET']),
    createService('spor_kulup', 'Spor Kulübü Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('spor_sponsorluk', 'Spor Sponsorluk', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('spor_hakem', 'Hakem Kararları', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['ACILIYET']),
  ],

  // ============= TELİF HUKUKU =============
  'Telif Hukuku': [
    createService('telif_eser', 'Eser Sahibi Hakları', 'MAKTU', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('telif_baglantili', 'Bağlantılı Haklar', 'MAKTU', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('telif_ihlal', 'Telif İhlali Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('telif_yazilim', 'Yazılım Telif Hakkı', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('telif_muzik', 'Müzik Telif Hakkı', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('telif_edebiyat', 'Edebiyat Eserleri', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
  ],

  // ============= PATENT HUKUKU =============
  'Patent Hukuku': [
    createService('patent_basvuru', 'Patent Başvurusu', 'MAKTU', CONSULTATION_FEES.SIRKET_SOZLESMESI, 'ASLIYE', ['DOSYA_KARMASIKLIGI']),
    createService('patent_ihlal', 'Patent İhlali Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('patent_faydali', 'Faydalı Model', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('patent_endustriyel', 'Endüstriyel Tasarım', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('patent_iptal', 'Patent İptali', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('patent_teknik', 'Teknik Buluşlar', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
  ],

  // ============= MARKA HUKUKU =============
  'Marka Hukuku': [
    createService('marka_tescil', 'Marka Tescili', 'MAKTU', CONSULTATION_FEES.SIRKET_SOZLESMESI, 'ASLIYE', ['DOSYA_KARMASIKLIGI']),
    createService('marka_ihlal', 'Marka İhlali Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('marka_iptal', 'Marka İptali', 'MAKTU', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('marka_cografi', 'Coğrafi İşaret', 'MAKTU', COURT_BASE_FEES.FSH, 'FSH', DAVA_MODIFIERS),
    createService('marka_lisans', 'Marka Lisansı', 'MAKTU', CONSULTATION_FEES.SIRKET_SOZLESMESI, 'ASLIYE', []),
    createService('marka_domain', 'Domain Uyuşmazlıkları', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= REKABET HUKUKU =============
  'Rekabet Hukuku': [
    createService('rekabet_haksiz', 'Haksız Rekabet', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('rekabet_kartel', 'Kartel İnceleme', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('rekabet_birlesme', 'Birleşme ve Devralma', 'MAKTU', CONSULTATION_FEES.SIRKET_SOZLESMESI, 'ASLIYE', ['DOSYA_KARMASIKLIGI']),
    createService('rekabet_hakimlik', 'Piyasada Hakimlik', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('rekabet_kurul', 'Rekabet Kurulu Davaları', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('rekabet_tuketici', 'Tüketici Rekabeti', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= BİLİŞİM HUKUKU =============
  'Bilişim Hukuku': [
    createService('bilisim_kvkk', 'Veri Koruma ve KVKK', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('bilisim_siber', 'Siber Güvenlik Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('bilisim_eticaret', 'E-Ticaret Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('bilisim_yazilim', 'Yazılım Lisans Sözleşmeleri', 'MAKTU', CONSULTATION_FEES.SIRKET_SOZLESMESI, 'ASLIYE', ['DOSYA_KARMASIKLIGI']),
    createService('bilisim_domain', 'Domain ve Hosting', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('bilisim_sosyal', 'Sosyal Medya Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('bilisim_dijital', 'Dijital İçerik Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('bilisim_blockchain', 'Blockchain ve Kripto', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= FİNANS HUKUKU =============
  'Finans Hukuku': [
    createService('finans_sermaye', 'Sermaye Piyasası Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('finans_borsa', 'Borsa İşlemleri', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('finans_yatirim', 'Yatırım Danışmanlığı', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('finans_fon', 'Fon Yönetimi', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('finans_risk', 'Risk Yönetimi', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('finans_turevler', 'Finansal Türevler', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('finans_leasing', 'Leasing ve Faktoring', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= BANKACILIK HUKUKU =============
  'Bankacılık Hukuku': [
    createService('banka_kredi', 'Kredi Sözleşmeleri', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('banka_mortgage', 'Mortgage ve Konut Kredisi', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('banka_kredi_karti', 'Kredi Kartı Uyuşmazlıkları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.TUKETICI, 'TUKETICI', DAVA_MODIFIERS),
    createService('banka_sorumluluk', 'Banka Sorumluluk Davaları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('banka_mevduat', 'Mevduat Sigortası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('banka_bddk', 'BDDK Düzenlemeleri', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('banka_elektronik', 'Elektronik Bankacılık', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= GÜMRÜK HUKUKU =============
  'Gümrük Hukuku': [
    createService('gumruk_vergi', 'Gümrük Vergileri', 'MAKTU', COURT_BASE_FEES.VERGI_DURUSMALI, 'VERGI_DURUSMALI', IDARI_MODIFIERS),
    createService('gumruk_ithalat', 'İthalat-İhracat Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('gumruk_birligi', 'Gümrük Birliği Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('gumruk_kacakcilik', 'Kaçakçılık Suçları', 'MAKTU', COURT_BASE_FEES.AGIR_CEZA, 'AGIR_CEZA', CEZA_MODIFIERS),
    createService('gumruk_mense', 'Menşe Kuralları', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('gumruk_tercihli', 'Tercihli Ticaret', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('gumruk_serbest', 'Serbest Bölgeler', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
  ],

  // ============= DENİZCİLİK HUKUKU =============
  'Denizcilik Hukuku': [
    createService('deniz_ticaret', 'Deniz Ticareti Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('deniz_ipotek', 'Gemi İpoteği', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('deniz_sigorta', 'Deniz Sigortaları', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('deniz_kargo', 'Kargo ve Navlun', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('deniz_kaza', 'Deniz Kazaları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('deniz_liman', 'Liman Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('deniz_balikcilik', 'Balıkçılık Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= HAVACILIK HUKUKU =============
  'Havacılık Hukuku': [
    createService('hava_yolcu', 'Havayolu Yolcu Hakları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('hava_kaza', 'Uçak Kazaları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('hava_sigorta', 'Havacılık Sigortaları', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('hava_kargo', 'Hava Kargo Taşımacılığı', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('hava_isletme', 'Havaalanı İşletmeciliği', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('hava_shgm', 'SHGM Düzenlemeleri', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('hava_drone', 'Drone ve İHA Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= İNSAN HAKLARI =============
  'İnsan Hakları': [
    createService('insan_aihm', 'Avrupa İnsan Hakları Mahkemesi', 'MAKTU', COURT_BASE_FEES.AYM_DIGER, 'AYM_DIGER', ['COGRAFI_ZORLUK', 'DOSYA_KARMASIKLIGI']),
    createService('insan_anayasal', 'Anayasal Haklar İhlali', 'MAKTU', COURT_BASE_FEES.AYM_BIREYSEL_DURUSMALI, 'AYM_BIREYSEL_DURUSMALI', ['ACILIYET', 'DOSYA_KARMASIKLIGI']),
    createService('insan_ifade', 'İfade Özgürlüğü', 'MAKTU', COURT_BASE_FEES.AYM_BIREYSEL_DURUSMALI, 'AYM_BIREYSEL_DURUSMALI', ['ACILIYET']),
    createService('insan_ozel', 'Özel Yaşamın Gizliliği', 'MAKTU', COURT_BASE_FEES.AYM_BIREYSEL_DURUSMALI, 'AYM_BIREYSEL_DURUSMALI', ['ACILIYET']),
    createService('insan_ayrimcilik', 'Ayrımcılık Yasağı', 'MAKTU', COURT_BASE_FEES.AYM_BIREYSEL_DURUSMALI, 'AYM_BIREYSEL_DURUSMALI', ['DOSYA_KARMASIKLIGI']),
    createService('insan_multeci', 'Mülteci ve Sığınmacı Hukuku', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('insan_cocuk', 'Çocuk Hakları', 'MAKTU', COURT_BASE_FEES.ASLIYE, 'ASLIYE', ['ACILIYET', 'DELIL_TESPIT']),
  ],

  // ============= ANAYASA HUKUKU =============
  'Anayasa Hukuku': [
    createService('anayasa_basvuru', 'Anayasa Mahkemesi Başvurusu', 'MAKTU', COURT_BASE_FEES.AYM_DIGER, 'AYM_DIGER', ['DOSYA_KARMASIKLIGI']),
    createService('anayasa_bireysel', 'Bireysel Başvuru', 'MAKTU', COURT_BASE_FEES.AYM_BIREYSEL_DURUSMALI, 'AYM_BIREYSEL_DURUSMALI', ['ACILIYET', 'DOSYA_KARMASIKLIGI']),
    createService('anayasa_norm', 'Norm Denetimi', 'MAKTU', COURT_BASE_FEES.AYM_DIGER, 'AYM_DIGER', ['DOSYA_KARMASIKLIGI']),
    createService('anayasa_temel', 'Temel Haklar ve Özgürlükler', 'MAKTU', COURT_BASE_FEES.AYM_BIREYSEL_DURUSMALI, 'AYM_BIREYSEL_DURUSMALI', ['DOSYA_KARMASIKLIGI']),
    createService('anayasa_devlet', 'Devlet Örgütü Hukuku', 'MAKTU', COURT_BASE_FEES.AYM_DIGER, 'AYM_DIGER', ['DOSYA_KARMASIKLIGI']),
    createService('anayasa_secim', 'Seçim Hukuku', 'MAKTU', COURT_BASE_FEES.AYM_DIGER, 'AYM_DIGER', ['ACILIYET']),
    createService('anayasa_parti', 'Parti Kapatma Davaları', 'MAKTU', COURT_BASE_FEES.YUCE_DIVAN, 'YUCE_DIVAN', ['DOSYA_KARMASIKLIGI']),
  ],

  // ============= CEZA HUKUKU =============
  'Ceza Hukuku': [
    createService('ceza_agir', 'Ağır Ceza Mahkemesi Davası', 'MAKTU', COURT_BASE_FEES.AGIR_CEZA, 'AGIR_CEZA', CEZA_MODIFIERS),
    createService('ceza_asliye', 'Asliye Ceza Mahkemesi Davası', 'MAKTU', COURT_BASE_FEES.ASLIYE_CEZA, 'ASLIYE_CEZA', CEZA_MODIFIERS),
    createService('ceza_sulh', 'Sulh Ceza Mahkemesi Davası', 'MAKTU', COURT_BASE_FEES.SULH_CEZA, 'SULH_CEZA', CEZA_MODIFIERS),
    createService('ceza_temyiz', 'Ceza Temyizi (Duruşmalı)', 'MAKTU', COURT_BASE_FEES.TEMYIZ_DURUSMALI, 'TEMYIZ_DURUSMALI', CEZA_MODIFIERS),
    createService('ceza_sorusturma', 'Soruşturma Aşaması Savunma', 'MAKTU', COURT_BASE_FEES.CEZA_SORUSTURMA, 'CEZA_SORUSTURMA', CEZA_MODIFIERS),
  ],

  // ============= TIBBİ MALPRAKTİS =============
  'Tıbbi Malpraktis': [
    createService('malpraktis_ameliyat', 'Ameliyat Hatası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('malpraktis_tani', 'Tanı Hatası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('malpraktis_ilac', 'İlaç Hatası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('malpraktis_dogum', 'Doğum Komplikasyonları', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('malpraktis_anestezi', 'Anestezi Hatası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('malpraktis_enfeksiyon', 'Enfeksiyon Kaynaklı', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('malpraktis_olum', 'Ölümle Sonuçlanan', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= İNŞAAT HUKUKU =============
  'İnşaat Hukuku': [
    createService('insaat_denetim', 'Yapı Denetim Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_sozlesme', 'İnşaat Sözleşmeleri', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_hasar', 'Yapı Hasarları', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_muteahhit', 'Müteahhitlik Hukuku', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_imar', 'İmar Planı Uyuşmazlıkları', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('insaat_izin', 'Yapı Kullanma İzni', 'MAKTU', COURT_BASE_FEES.IDARE_DURUSMALI, 'IDARE_DURUSMALI', IDARI_MODIFIERS),
    createService('insaat_kooperatif', 'Yapı Kooperatifleri', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_kentsel', 'Kentsel Dönüşüm', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_kat_karsiligi', 'Kat Karşılığı İnşaat Davası', 'NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
    createService('insaat_ayip', 'Yapı Ayıpları Davası', 'MAKTU_OR_NISPI', COURT_BASE_FEES.ASLIYE, 'ASLIYE', DAVA_MODIFIERS),
  ],

  // ============= TÜKETİCİ HUKUKU =============
  'Tüketici Hukuku': [
    createService('tuketici_hakem', 'Tüketici Hakem Heyeti Başvurusu', 'NISPI', IS_TAKIBI_FEES.TUKETICI_HAKEM_HEYETI_MAKTU, 'TUKETICI', DAVA_MODIFIERS),
    createService('tuketici_mahkeme', 'Tüketici Mahkemesi Davası', 'NISPI', COURT_BASE_FEES.TUKETICI, 'TUKETICI', DAVA_MODIFIERS),
    createService('tuketici_ayipli_mal', 'Ayıplı Mal/Hizmet Davası', 'NISPI', COURT_BASE_FEES.TUKETICI, 'TUKETICI', DAVA_MODIFIERS),
    createService('tuketici_kredi', 'Kredi Uyarlama Davası', 'MAKTU', COURT_BASE_FEES.TUKETICI_KREDI_UYARLAMA, 'TUKETICI', DAVA_MODIFIERS),
    createService('tuketici_sozlesme', 'Tüketici Sözleşmesi İptali', 'MAKTU', COURT_BASE_FEES.TUKETICI, 'TUKETICI', DAVA_MODIFIERS),
  ],
};

// ============= GET ALL SPECIALIZATIONS =============
export const SPECIALIZATION_LIST = Object.keys(LEGAL_SERVICES);

// ============= GET SERVICES BY SPECIALIZATION =============
export function getServicesBySpecialization(specialization: string): LegalService[] {
  return LEGAL_SERVICES[specialization] || [];
}

// ============= GET SERVICE BY ID =============
export function getServiceById(serviceId: string): LegalService | undefined {
  for (const services of Object.values(LEGAL_SERVICES)) {
    const found = services.find(s => s.id === serviceId);
    if (found) return found;
  }
  return undefined;
}

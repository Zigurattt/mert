// 2026 AAÜT (Avukatlık Asgari Ücret Tarifesi) Kuralları

// ============= FEE TYPES =============
export type FeeType = 'MAKTU' | 'NISPI' | 'MAKTU_OR_NISPI';

// ============= COURT BASE FEES (MAKTU) =============
export const COURT_BASE_FEES = {
  SULH_HUKUK: 30000,
  ASLIYE: 45000,
  TUKETICI: 22500,
  FSH: 55000,  // Fikri ve Sınai Haklar
  ASLIYE_CEZA: 45000,
  AGIR_CEZA: 65000,
  IDARE_DURUSMASIZ: 30000,
  IDARE_DURUSMALI: 40000,
  VERGI_DURUSMASIZ: 30000,
  VERGI_DURUSMALI: 40000,
  ICRA_TAKIBI: 9000,
  TAHLIYE_ICRASI: 20000,
  ICRA_MAHKEMESI_DURUSMASIZ: 11000,
  ICRA_MAHKEMESI_DURUSMALI: 18000,
  ISTINAF_TEK: 22000,
  ISTINAF_COK: 42000,
  TEMYIZ_DURUSMALI: 40000,
  AYM_BIREYSEL_DURUSMASIZ: 40000,
  AYM_BIREYSEL_DURUSMALI: 80000,
  AYM_DIGER: 90000,
  YUCE_DIVAN: 120000,
  CEZA_SORUSTURMA: 11000,
  SULH_CEZA: 18000,
} as const;

// ============= CONSULTATION FEES =============
export const CONSULTATION_FEES = {
  BURODA_SOZLU_ILK_SAAT: 4000,
  BURODA_SOZLU_EK_SAAT: 1800,
  GIDILEN_YERDE_ILK_SAAT: 7000,
  GIDILEN_YERDE_EK_SAAT: 3500,
  YAZILI_GORUSMELP_SAAT: 7000,
  YAZILI_GORUS_EK_SAAT: 3500,
  DILEKCE_IHBARNAME: 6500,
  KIRA_SOZLESMESI: 8000,
  TUZUK_VASIYETNAME: 32000,
  SIRKET_SOZLESMESI: 21000,
} as const;

// ============= CONSULTATION DURATIONS =============
export const CONSULTATION_DURATIONS = [
  { value: 45, label: '45 dakika' },
  { value: 60, label: '60 dakika' },
  { value: 90, label: '90 dakika' },
  { value: 120, label: '120 dakika' },
] as const;

// ============= MODIFIER PERCENTAGE OPTIONS =============
export const MODIFIER_PERCENTAGE_OPTIONS = [
  { value: 0, label: 'Uygulanmaz' },
  { value: 5, label: '%5' },
  { value: 10, label: '%10' },
  { value: 15, label: '%15' },
  { value: 20, label: '%20' },
  { value: 25, label: '%25' },
  { value: 30, label: '%30' },
] as const;

// ============= NISPI (PROGRESSIVE) FEE BRACKETS =============
export const NISPI_BRACKETS = [
  { limit: 600000, rate: 0.16 },
  { limit: 600000, rate: 0.15 },
  { limit: 1200000, rate: 0.14 },
  { limit: 1200000, rate: 0.13 },
  { limit: 1800000, rate: 0.11 },
  { limit: 2400000, rate: 0.08 },
  { limit: 3000000, rate: 0.05 },
  { limit: 3600000, rate: 0.03 },
  { limit: 4200000, rate: 0.02 },
  { limit: Infinity, rate: 0.01 },
] as const;

// ============= PRICE MODIFIERS (Avukat Panel) =============
export const PRICE_MODIFIERS = {
  DAVALI_SAYISI: { id: 'davali_sayisi', label: 'Ek Davalı Sayısı', rate: 0.15, perPerson: true, description: 'Davada taraf olarak yer alan ek davalı/davacı sayısı. Her ek kişi için belirlenen yüzde uygulanır.' },
  DOSYA_HACMI: { id: 'dosya_hacmi', label: 'Dosya Hacmi Yüksek', rate: 0.10, description: 'Dosyadaki belge, delil ve evrak sayısının normalin üzerinde olması durumu.' },
  BILIRKISI: { id: 'bilirkisi', label: 'Bilirkişi İncelemesi', rate: 0.15, description: 'Davada bilirkişi raporu veya teknik inceleme gerektiğinde uygulanır.' },
  KESIF: { id: 'kesif', label: 'Keşif Yapılması', rate: 0.15, description: 'Mahkemenin olay yerinde keşif yapması gereken durumlarda uygulanır.' },
  TEKNIK_UZMANLIK: { id: 'teknik_uzmanlik', label: 'Teknik/Uzmanlık Gerektiren Dosya', rate: 0.15, description: 'Özel teknik bilgi veya uzmanlık gerektiren karmaşık dosyalar için uygulanır.' },
  ACIL_ISLEM: { id: 'acil_islem', label: 'Acil İşlem', rate: 0.15, description: 'İvedi işlem gerektiren, süre bakımından kritik dosyalar için uygulanır.' },
  SEHIR_DISI: { id: 'sehir_disi', label: 'Şehir Dışı Duruşma', rate: 0.10, description: 'Duruşmanın avukatın bulunduğu şehir dışında yapılması durumu.' },
  ULUSLARARASI: { id: 'uluslararasi', label: 'Uluslararası Unsur', rate: 0.25, description: 'Yabancı taraf, uluslararası sözleşme veya yabancı hukuk unsuru içeren dosyalar.' },
} as const;

// ============= ADDITIONAL STAGE FEES =============
export const STAGE_FEES = {
  ICRA_TAKIBI: { id: 'icra_takibi', label: 'İcra Takibi', amount: 9000 },
  TAHLIYE_ICRASI: { id: 'tahliye_icrasi', label: 'Tahliye İcrası', amount: 20000 },
  ISTINAF_TEK: { id: 'istinaf_tek', label: 'İstinaf (Tek Duruşma)', amount: 22000 },
  ISTINAF_COK: { id: 'istinaf_cok', label: 'İstinaf (Çok Duruşma)', amount: 42000 },
  TEMYIZ: { id: 'temyiz', label: 'Temyiz Duruşması', amount: 40000 },
} as const;

// ============= CASE STAGES (Müvekkil Filter) =============
export const CASE_STAGES = [
  { id: 'ilk_derece', label: 'İlk Derece Mahkemesi' },
  { id: 'icra', label: 'İcra Takibi' },
  { id: 'istinaf', label: 'İstinaf' },
  { id: 'temyiz', label: 'Temyiz' },
] as const;

// ============= SERVICE INTERFACE =============
export interface LegalService {
  id: string;
  name: string;
  feeType: FeeType;
  baseFee: number;
  courtType: keyof typeof COURT_BASE_FEES;
  applicableModifiers: (keyof typeof PRICE_MODIFIERS)[];
  arabuluculukBonus?: number; // %25 for arabuluculuk
  description?: string;
}

// ============= CALCULATE NISPI FEE =============
export function calculateNispiFee(amount: number): number {
  let remaining = amount;
  let fee = 0;

  for (const bracket of NISPI_BRACKETS) {
    if (remaining <= 0) break;
    
    const taxableAmount = Math.min(remaining, bracket.limit);
    fee += taxableAmount * bracket.rate;
    remaining -= taxableAmount;
  }

  return Math.round(fee);
}

// ============= CALCULATE FINAL PRICE =============
export function calculateFinalPrice(
  baseFee: number,
  feeType: FeeType,
  isMonetary: boolean,
  monetaryAmount: number = 0,
  modifiers: string[] = [],
  extraPartyCount: number = 0,
  arabuluculukBonus: boolean = false
): number {
  let calculatedBase = baseFee;

  // If nispi and monetary, calculate from amount
  if ((feeType === 'NISPI' || (feeType === 'MAKTU_OR_NISPI' && isMonetary)) && monetaryAmount > 0) {
    calculatedBase = Math.max(baseFee, calculateNispiFee(monetaryAmount));
  }

  // Apply arabuluculuk bonus (+25%)
  if (arabuluculukBonus) {
    calculatedBase = calculatedBase * 1.25;
  }

  // Apply modifiers
  let totalModifierRate = 0;
  for (const modifierId of modifiers) {
    const modifier = Object.values(PRICE_MODIFIERS).find(m => m.id === modifierId);
    if (modifier) {
      if (modifier.id === 'davali_sayisi' && 'perPerson' in modifier) {
        totalModifierRate += modifier.rate * extraPartyCount;
      } else {
        totalModifierRate += modifier.rate;
      }
    }
  }

  const finalPrice = calculatedBase * (1 + totalModifierRate);
  return Math.round(finalPrice);
}

// ============= LEGAL DISCLAIMER =============
export const LEGAL_DISCLAIMER = `Bu platformda yer alan tüm ücretler, Türkiye Barolar Birliği tarafından yayımlanan 2026 Avukatlık Asgari Ücret Tarifesi'ne uygundur. Avukatlar bu tutarların altında hizmet sunamaz.`;

// ============= RANDOM ORDER DISCLAIMER =============
export const RANDOM_ORDER_DISCLAIMER = `Platformumuzdaki avukatlar hiçbir şekilde bir sıralamaya göre değil, tamamen rastgele bir şekilde listelenmektedir. Bu sistem, serbest piyasa modeline ve Avukatlık Kanunu'nun reklam yasağına uygun olarak tüm avukatların eşit şekilde görünürlük elde etmesini sağlamaktadır.`;

// ============= CASE STAGE DESCRIPTIONS =============
export const CASE_STAGE_DESCRIPTIONS: Record<string, string> = {
  'ilk_derece': 'Davanın ilk görüldüğü mahkeme aşamasıdır. Asliye, Sulh, İş Mahkemesi gibi mahkemelerde yürütülür.',
  'icra': 'Mahkeme kararının icra dairesi aracılığıyla uygulanması ve alacağın tahsil edilmesi aşamasıdır.',
  'istinaf': 'İlk derece mahkemesi kararının Bölge Adliye Mahkemesi tarafından yeniden incelenmesi aşamasıdır.',
  'temyiz': 'İstinaf kararının Yargıtay tarafından hukuki denetimden geçirilmesi aşamasıdır.',
};

// ============= PRICE EXPLANATION TEMPLATE =============
export function generatePriceExplanation(
  baseFee: number,
  modifiers: string[],
  extraPartyCount: number,
  monetaryAmount?: number
): string {
  const parts = ['Bu hizmet için ücret, 2026 Avukatlık Asgari Ücret Tarifesi\'ne göre hesaplanmıştır.'];
  
  if (monetaryAmount && monetaryAmount > 0) {
    parts.push(`Dava değeri (${monetaryAmount.toLocaleString('tr-TR')} TL) üzerinden kademeli nispi hesaplama yapılmıştır.`);
  }
  
  const modifierLabels: string[] = [];
  for (const modifierId of modifiers) {
    const modifier = Object.values(PRICE_MODIFIERS).find(m => m.id === modifierId);
    if (modifier) {
      modifierLabels.push(modifier.label.toLowerCase());
    }
  }
  
  if (extraPartyCount > 0) {
    modifierLabels.push(`${extraPartyCount} ek davalı`);
  }
  
  if (modifierLabels.length > 0) {
    parts.push(`Dosyanızda ${modifierLabels.join(', ')} bulunması nedeniyle yasal asgari tutarın üzerinde bir bedel oluşmuştur.`);
  }
  
  parts.push('Avukatlar yasal asgari ücretin altında teklif veremez.');
  
  return parts.join(' ');
}

// 2026 AAÜT (Avukatlık Asgari Ücret Tarifesi) Kuralları
// Kaynak: 4 Kasım 2025 tarihli Resmi Gazete

// ============= FEE TYPES =============
export type FeeType = 'MAKTU' | 'NISPI' | 'MAKTU_OR_NISPI';

// ============= COURT BASE FEES (MAKTU) - 2026 AAÜT İkinci Kısım İkinci Bölüm =============
export const COURT_BASE_FEES = {
  // Hukuk Mahkemeleri
  SULH_HUKUK: 18000,           // Sulh Hukuk Mahkemelerinde takip edilen davalar
  ASLIYE: 30000,               // Asliye Mahkemelerinde takip edilen davalar
  TUKETICI: 15000,             // Tüketici Mahkemelerinde takip edilen davalar
  FSH: 40000,                  // Fikri ve Sınai Haklar Mahkemeleri
  
  // Ceza Mahkemeleri
  ASLIYE_CEZA: 30000,          // Asliye Ceza / Çocuk Mahkemeleri
  AGIR_CEZA: 48000,            // Ağır Ceza / Çocuk Ağır Ceza Mahkemeleri
  SULH_CEZA: 13500,            // Sulh Ceza Hakimlikleri / İnfaz Hakimlikleri
  CEZA_SORUSTURMA: 8000,       // Ceza soruşturma evresinde takip edilen işler
  
  // İdare/Vergi Mahkemeleri
  IDARE_DURUSMASIZ: 18000,     // İdare ve Vergi Mahkemelerinde duruşmasız
  IDARE_DURUSMALI: 36000,      // İdare ve Vergi Mahkemelerinde duruşmalı
  VERGI_DURUSMASIZ: 18000,     // Vergi Mahkemelerinde duruşmasız
  VERGI_DURUSMALI: 36000,      // Vergi Mahkemelerinde duruşmalı
  
  // İcra İflas
  ICRA_TAKIBI: 9000,           // İcra Dairelerinde yapılan takipler
  TAHLIYE_ICRASI: 20000,       // Tahliyeye ilişkin icra takipleri
  ICRA_MAHKEMESI_DURUSMASIZ: 11000, // İcra Mahkemelerinde takip edilen işler
  ICRA_MAHKEMESI_DURUSMALI: 18000,  // İcra Mahkemelerinde takip edilen dava/duruşmalı
  
  // İstinaf ve Temyiz
  ISTINAF_ILK_DERECE: 25000,   // İlk derecede görülen davalar
  ISTINAF_TEK: 16000,          // İstinaf yolu ile görülen bir duruşması olan işler
  ISTINAF_COK: 32000,          // İstinaf yolu ile görülen birden fazla duruşması olan işler
  TEMYIZ_DURUSMALI: 28000,     // Yargıtay, Danıştay ve Sayıştay'da temyiz duruşması
  
  // Yüksek Yargı
  YARGITAY_ILK_DERECE: 46500,  // Yargıtay'da ilk derecede görülen davalar
  DANISTAY_DURUSMASIZ: 28000,  // Danıştay'da ilk derecede duruşmasız
  DANISTAY_DURUSMALI: 56000,   // Danıştay'da ilk derecede duruşmalı
  SAYISTAY_DURUSMASIZ: 24000,  // Sayıştay duruşmasız
  SAYISTAY_DURUSMALI: 46500,   // Sayıştay duruşmalı
  
  // Anayasa Mahkemesi
  AYM_BIREYSEL_DURUSMASIZ: 30000,  // Bireysel başvuru duruşmasız
  AYM_BIREYSEL_DURUSMALI: 60000,   // Bireysel başvuru duruşmalı
  AYM_DIGER: 65000,            // Diğer dava ve işler
  YUCE_DIVAN: 90000,           // Yüce Divan sıfatı ile bakılan davalar
  
  // Diğer
  UYUSMAZLIK_MAHKEMESI: 30000, // Uyuşmazlık Mahkemesindeki davalar
  ASKERLIK_DISIPLIN: 18000,    // Askerlik Kanunu uyarınca Disiplin Kurulları
  COCUK_TESLIMI: 16000,        // Çocuk teslimi ve kişisel ilişki
  ICRA_CEZA: 15000,            // İcra Mahkemelerinde takip edilen ceza işleri
} as const;

// ============= CONSULTATION FEES - 2026 AAÜT Birinci Kısım Birinci Bölüm =============
export const CONSULTATION_FEES = {
  // Danışmanlık - İlk Saat
  BURODA_SOZLU_ILK_SAAT: 4000,     // Büroda sözlü danışma (ilk bir saate kadar)
  GIDILEN_YERDE_ILK_SAAT: 7000,    // Çağrı üzerine gidilen yerde sözlü danışma (ilk bir saate kadar)
  YAZILI_GORUS_ILK_SAAT: 7000,     // Yazılı danışma için (ilk bir saate kadar)
  
  // Danışmanlık - Ek Saatler
  BURODA_SOZLU_EK_SAAT: 1800,      // Takip eden her saat için
  GIDILEN_YERDE_EK_SAAT: 3500,     // Takip eden her saat için
  YAZILI_GORUS_EK_SAAT: 3500,      // Takip eden her saat için
  
  // Dilekçe ve Sözleşmeler
  DILEKCE_IHBARNAME: 6500,         // Her türlü dilekçe yazılması, ihbarname, ihtarname, protesto
  KIRA_SOZLESMESI: 8000,           // Kira sözleşmesi ve benzeri
  TUZUK_VASIYETNAME: 32000,        // Tüzük, yönetmelik, miras sözleşmesi, vasiyetname, vakıf senedi
  SIRKET_SOZLESMESI: 21000,        // Şirket ana sözleşmesi, şirketlerin devir ve birleşmesi
  
  // Arabuluculuk
  ARABULUCULUK_ANLAŞMAZLIK: 8000,  // Arabuluculuk faaliyetinin anlaşmazlık ile sonuçlanması halinde
} as const;

// ============= ADDITIONAL HOURLY FEES (for consultation services) =============
export const ADDITIONAL_HOUR_FEES = {
  // 4.000 TL'lik hizmetler için ek saat
  LOW_TIER_ADDITIONAL: 1800,    // Her ek saat için (büroda danışma gibi)
  // 7.000 TL'lik hizmetler için ek saat
  HIGH_TIER_ADDITIONAL: 3500,   // Her ek saat için (yazılı görüş, yerinde danışma gibi)
} as const;

// ============= CONSULTATION DURATIONS =============
export const CONSULTATION_DURATIONS = [
  { value: 45, label: '45 dakika' },
  { value: 60, label: '60 dakika (1 saat)' },
  { value: 90, label: '90 dakika (1.5 saat)' },
  { value: 120, label: '120 dakika (2 saat)' },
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

// ============= NISPI (PROGRESSIVE) FEE BRACKETS - 2026 AAÜT Üçüncü Kısım =============
export const NISPI_BRACKETS = [
  { limit: 600000, rate: 0.16 },     // İlk 600.000 TL için %16
  { limit: 600000, rate: 0.15 },     // Sonra gelen 600.000 TL için %15
  { limit: 1200000, rate: 0.14 },    // Sonra gelen 1.200.000 TL için %14
  { limit: 1200000, rate: 0.13 },    // Sonra gelen 1.200.000 TL için %13 (Yeni Dilim)
  { limit: 1800000, rate: 0.11 },    // Sonra gelen 1.800.000 TL için %11
  { limit: 2400000, rate: 0.08 },    // Sonra gelen 2.400.000 TL için %8
  { limit: 3000000, rate: 0.05 },    // Sonra gelen 3.000.000 TL için %5
  { limit: 3600000, rate: 0.03 },    // Sonra gelen 3.600.000 TL için %3
  { limit: 4200000, rate: 0.02 },    // Sonra gelen 4.200.000 TL için %2
  { limit: Infinity, rate: 0.01 },   // 18.600.000 TL'den yukarısı için %1
] as const;

// ============= PRICE MODIFIERS (Avukat Panel) =============
export const PRICE_MODIFIERS = {
  DAVALI_SAYISI: { 
    id: 'davali_sayisi', 
    label: 'Ek Davalı/Davacı Sayısı', 
    rate: 0.15, 
    perPerson: true, 
    description: 'Davada taraf olarak yer alan ek davalı veya davacı sayısı. Birden fazla karşı taraf veya müvekkil olduğunda her ek kişi için belirlenen yüzde oranında artış uygulanır.' 
  },
  DOSYA_HACMI: { 
    id: 'dosya_hacmi', 
    label: 'Dosya Hacmi Yüksek', 
    rate: 0.10, 
    description: 'Dosyadaki belge, delil, evrak ve eklerin normalin üzerinde olması durumu. Kapsamlı dosyalar daha fazla inceleme ve hazırlık süresi gerektirir.' 
  },
  BILIRKISI: { 
    id: 'bilirkisi', 
    label: 'Bilirkişi İncelemesi', 
    rate: 0.15, 
    description: 'Davada teknik veya uzmanlık gerektiren konularda bilirkişi raporu alınması gerektiğinde uygulanır. Rapor takibi ve değerlendirmesi ek süreç gerektirir.' 
  },
  KESIF: { 
    id: 'kesif', 
    label: 'Keşif Yapılması', 
    rate: 0.15, 
    description: 'Mahkemenin dava konusu yer veya olay mahallinde keşif yapması gereken durumlarda uygulanır. Avukatın keşfe katılımı zorunludur.' 
  },
  TEKNIK_UZMANLIK: { 
    id: 'teknik_uzmanlik', 
    label: 'Teknik/Uzmanlık Gerektiren Dosya', 
    rate: 0.15, 
    description: 'Özel teknik bilgi, mühendislik, tıp, bilişim veya benzeri uzmanlık gerektiren karmaşık dosyalar için uygulanır.' 
  },
  ACIL_ISLEM: { 
    id: 'acil_islem', 
    label: 'Acil İşlem', 
    rate: 0.15, 
    description: 'İvedi işlem gerektiren, süre bakımından kritik dosyalar için uygulanır. İhtiyati tedbir, ihtiyati haciz gibi acil önlemler bu kapsamdadır.' 
  },
  SEHIR_DISI: { 
    id: 'sehir_disi', 
    label: 'Şehir Dışı Duruşma', 
    rate: 0.10, 
    description: 'Duruşma veya keşfin avukatın bulunduğu şehir dışında yapılması durumu. Yol, konaklama ve zaman giderleri buna dahildir.' 
  },
  ULUSLARARASI: { 
    id: 'uluslararasi', 
    label: 'Uluslararası Unsur', 
    rate: 0.25, 
    description: 'Yabancı taraf, uluslararası sözleşme, yabancı hukuk uygulaması veya çok uluslu şirket gibi unsurlar içeren dosyalar için uygulanır.' 
  },
} as const;

// ============= ADDITIONAL STAGE FEES =============
export const STAGE_FEES = {
  ICRA_TAKIBI: { id: 'icra_takibi', label: 'İcra Takibi', amount: 9000 },
  TAHLIYE_ICRASI: { id: 'tahliye_icrasi', label: 'Tahliye İcrası', amount: 20000 },
  ISTINAF_TEK: { id: 'istinaf_tek', label: 'İstinaf (Tek Duruşma)', amount: 16000 },
  ISTINAF_COK: { id: 'istinaf_cok', label: 'İstinaf (Çok Duruşma)', amount: 32000 },
  TEMYIZ: { id: 'temyiz', label: 'Temyiz Duruşması', amount: 28000 },
} as const;

// ============= CASE STAGES (Müvekkil Filter) =============
export const CASE_STAGES = [
  { id: 'ilk_derece', label: 'İlk Derece Mahkemesi' },
  { id: 'icra', label: 'İcra Takibi' },
  { id: 'istinaf', label: 'İstinaf' },
  { id: 'temyiz', label: 'Temyiz' },
] as const;

// ============= CASE STAGE DESCRIPTIONS =============
export const CASE_STAGE_DESCRIPTIONS: Record<string, string> = {
  'ilk_derece': 'Davanın ilk görüldüğü mahkeme aşamasıdır. Asliye Hukuk, Sulh Hukuk, Aile, İş, Ticaret, Tüketici, İdare ve Vergi Mahkemeleri bu kategoridedir. Dava ilk kez bu mahkemelerde karara bağlanır.',
  'icra': 'Mahkeme kararının veya ilamsız takiplerin icra dairesi aracılığıyla uygulanması ve alacağın tahsil edilmesi aşamasıdır. Haciz, satış ve tahliye işlemleri bu aşamada gerçekleşir.',
  'istinaf': 'İlk derece mahkemesi kararının Bölge Adliye veya Bölge İdare Mahkemesi tarafından yeniden incelenmesi aşamasıdır. Kararın hukuka uygunluğu ve maddi olaylar tekrar değerlendirilir.',
  'temyiz': 'İstinaf kararının Yargıtay, Danıştay veya Sayıştay tarafından sadece hukuki açıdan denetimden geçirilmesi aşamasıdır. Kararın kanuna aykırı olup olmadığı incelenir.',
};

// ============= SERVICE INTERFACE =============
export interface LegalService {
  id: string;
  name: string;
  feeType: FeeType;
  baseFee: number;
  courtType: keyof typeof COURT_BASE_FEES;
  applicableModifiers: (keyof typeof PRICE_MODIFIERS)[];
  arabuluculukBonus?: number;
  description?: string;
  additionalHourFee?: number; // For consultation services - AAÜT ek saat ücreti
}

// Helper to determine if a service has additional hour fee based on base fee tier
export function getDefaultAdditionalHourFee(baseFee: number): number | undefined {
  // 4.000 TL tier (büroda, online danışma)
  if (baseFee === CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT) {
    return ADDITIONAL_HOUR_FEES.LOW_TIER_ADDITIONAL; // 1.800 TL
  }
  // 7.000 TL tier (yerinde, yazılı danışma)
  if (baseFee === CONSULTATION_FEES.GIDILEN_YERDE_ILK_SAAT || baseFee === CONSULTATION_FEES.YAZILI_GORUS_ILK_SAAT) {
    return ADDITIONAL_HOUR_FEES.HIGH_TIER_ADDITIONAL; // 3.500 TL
  }
  return undefined;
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
  arabuluculukBonus: boolean = false,
  modifierPercentages: Record<string, number> = {}
): number {
  let calculatedBase = baseFee;

  // If nispi and monetary, calculate from amount
  if ((feeType === 'NISPI' || (feeType === 'MAKTU_OR_NISPI' && isMonetary)) && monetaryAmount > 0) {
    const nispiAmount = calculateNispiFee(monetaryAmount);
    calculatedBase = baseFee + nispiAmount; // AAÜT minimum + nispi hesaplama
  }

  // Apply arabuluculuk bonus (+25%)
  if (arabuluculukBonus) {
    calculatedBase = calculatedBase * 1.25;
  }

  // Apply modifiers based on percentages from lawyer settings
  let totalModifierRate = 0;
  
  for (const modifierId of modifiers) {
    const modifier = Object.values(PRICE_MODIFIERS).find(m => m.id === modifierId);
    if (modifier) {
      // Use custom percentage if provided, otherwise use default rate
      const rate = modifierPercentages[modifierId] !== undefined 
        ? modifierPercentages[modifierId] / 100 
        : modifier.rate;
        
      if (modifier.id === 'davali_sayisi' && 'perPerson' in modifier) {
        totalModifierRate += rate * extraPartyCount;
      } else {
        totalModifierRate += rate;
      }
    }
  }

  const finalPrice = calculatedBase * (1 + totalModifierRate);
  return Math.round(finalPrice);
}

// ============= LEGAL DISCLAIMER =============
export const LEGAL_DISCLAIMER = `Bu platformda yer alan tüm ücretler, Türkiye Barolar Birliği tarafından 4 Kasım 2025 tarihinde yayımlanan 2026 Avukatlık Asgari Ücret Tarifesi'ne uygundur. Avukatlar bu tutarların altında hizmet sunamaz.`;

// ============= RANDOM ORDER DISCLAIMER =============
export const RANDOM_ORDER_DISCLAIMER = `Platformumuzdaki avukatlar hiçbir şekilde bir sıralamaya göre değil, tamamen rastgele bir şekilde listelenmektedir. Bu sistem, serbest piyasa modeline ve Avukatlık Kanunu'nun reklam yasağına uygun olarak tüm avukatların eşit şekilde görünürlük elde etmesini sağlamaktadır.`;

// ============= ADVISORY TEXT =============
export const ADVISORY_TEXT = `Avukatlardan danışmanlık alarak size en uygun şekilde dava seçiminizi yapmanızı tavsiye ederiz. Bu bir tavsiyedir. Eğer davanızı tam bir şekilde biliyorsanız, doğrudan avukatlarımızdan hizmet alabilirsiniz.`;

// ============= PRICE EXPLANATION TEMPLATE =============
export function generatePriceExplanation(
  baseFee: number,
  modifiers: string[],
  extraPartyCount: number,
  monetaryAmount?: number,
  modifierPercentages: Record<string, number> = {}
): string {
  const parts = ['Bu hizmet için ücret, 2026 Avukatlık Asgari Ücret Tarifesi\'ne göre hesaplanmıştır.'];
  
  if (monetaryAmount && monetaryAmount > 0) {
    const nispiCalculated = calculateNispiFee(monetaryAmount);
    parts.push(`Dava değeri (${monetaryAmount.toLocaleString('tr-TR')} TL) üzerinden kademeli nispi hesaplama yapılmış ve ${nispiCalculated.toLocaleString('tr-TR')} TL nispi ücret eklenmiştir.`);
  }
  
  const modifierLabels: string[] = [];
  for (const modifierId of modifiers) {
    const modifier = Object.values(PRICE_MODIFIERS).find(m => m.id === modifierId);
    if (modifier) {
      const percent = modifierPercentages[modifierId] ?? Math.round(modifier.rate * 100);
      modifierLabels.push(`${modifier.label.toLowerCase()} (%${percent})`);
    }
  }
  
  if (extraPartyCount > 0) {
    const davaliFee = modifierPercentages['davali_sayisi'] ?? Math.round(PRICE_MODIFIERS.DAVALI_SAYISI.rate * 100);
    modifierLabels.push(`${extraPartyCount} ek taraf (%${davaliFee} x ${extraPartyCount})`);
  }
  
  if (modifierLabels.length > 0) {
    parts.push(`Dosyanızda ${modifierLabels.join(', ')} bulunması nedeniyle ek ücret uygulanmıştır.`);
  }
  
  parts.push('Avukatlar yasal asgari ücretin altında teklif veremez.');
  
  return parts.join(' ');
}

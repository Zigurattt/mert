// 2025-2026 AAÜT (Avukatlık Asgari Ücret Tarifesi) Kuralları
// Kaynak: 4 Kasım 2025 tarihli Resmi Gazete (Sayı: 33067)
// Resmi Gazete: https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf
// Madde 10/2 - 08.01.2026 tarih 33131 sayılı Resmi Gazete kararı ile yürürlükten kaldırılmıştır.

// ============= FEE TYPES =============
export type FeeType = 'MAKTU' | 'NISPI' | 'MAKTU_OR_NISPI';

// ============= COURT BASE FEES (MAKTU) - 2026 AAÜT İkinci Kısım =============
export const COURT_BASE_FEES = {
  // === İKİNCİ KISIM - BİRİNCİ BÖLÜM ===
  // Maktu Ücrete Bağlı Hukuki Yardımlar
  IHTIYATI_HACIZ_TEDBIR_DURUSMASIZ: 10000,  // İhtiyati haciz/tedbir duruşmasız
  IHTIYATI_HACIZ_TEDBIR_DURUSMALI: 12500,   // İhtiyati haciz/tedbir duruşmalı
  ORTAKLIK_SATIS_MEMURLUGU: 18000,          // Ortaklığın giderilmesi için satış memurluğu
  ORTAKLIK_TAKSIM_DAVASI: 40000,            // Ortaklığın giderilmesi ve taksim davaları
  VERGI_MAHKEMESI_DURUSMASIZ: 30000,        // Vergi Mahkemelerinde duruşmasız
  VERGI_MAHKEMESI_DURUSMALI: 40000,         // Vergi Mahkemelerinde duruşmalı
  TUKETICI_KREDI_UYARLAMA: 20000,           // Tüketici Mahkemelerinde kredi uyarlama davaları
  
  // === İKİNCİ KISIM - İKİNCİ BÖLÜM ===
  // Para Olmayan veya Para ile Değerlendirilemeyen Hukuki Yardımlar
  
  // İcra ve İflas
  ICRA_TAKIBI: 9000,                    // 1. İcra Dairelerinde yapılan takipler
  ICRA_MAHKEMESI_DURUSMASIZ: 11000,     // 2. İcra Mahkemelerinde takip edilen işler
  ICRA_MAHKEMESI_DURUSMALI: 18000,      // 3. İcra Mahkemelerinde dava ve duruşmalı işler
  TAHLIYE_ICRASI: 20000,                // 4. Tahliyeye ilişkin icra takipleri
  ICRA_CEZA: 15000,                     // 5. İcra Mahkemelerinde ceza işleri
  COCUK_TESLIMI: 16000,                 // 6. Çocuk teslimi ve kişisel ilişki
  
  // Ceza Mahkemeleri
  CEZA_SORUSTURMA: 11000,               // 7. Ceza soruşturma evresinde takip edilen işler
  SULH_HUKUK: 30000,                    // 8. Sulh Hukuk Mahkemelerinde takip edilen davalar
  SULH_CEZA: 18000,                     // 9. Sulh Ceza Hakimlikleri ve İnfaz Hakimlikleri
  ASLIYE: 45000,                        // 10. Asliye Mahkemelerinde takip edilen davalar
  TUKETICI: 22500,                      // 11. Tüketici Mahkemelerinde takip edilen davalar
  FIKRI_SINAI: 55000,                   // 12. Fikri ve Sınai Haklar Mahkemeleri
  AGIR_CEZA: 65000,                     // 13. Ağır Ceza Mahkemeleri
  COCUK_MAHKEMESI: 45000,               // 14. Çocuk Mahkemelerinde takip edilen davalar
  COCUK_AGIR_CEZA: 65000,               // 15. Çocuk Ağır Ceza Mahkemeleri
  ASKERLIK_DISIPLIN: 27000,             // 16. Askerlik Kanunları uyarınca Disiplin Kurulları
  
  // İdare ve Vergi Mahkemeleri
  IDARE_DURUSMASIZ: 30000,              // 17a. İdare ve Vergi Mahkemelerinde duruşmasız
  IDARE_DURUSMALI: 40000,               // 17b. İdare ve Vergi Mahkemelerinde duruşmalı
  VERGI_DURUSMASIZ: 30000,              // Vergi Mahkemeleri duruşmasız (İdare ile aynı)
  VERGI_DURUSMALI: 40000,               // Vergi Mahkemeleri duruşmalı (İdare ile aynı)
  
  // Bölge Mahkemeleri (İstinaf)
  ISTINAF_ILK_DERECE: 35000,            // 18a. İlk derecede görülen davalar
  ISTINAF_TEK: 22000,                   // 18b. İstinaf yolu ile bir duruşması olan işler
  ISTINAF_COK: 42000,                   // 18c. İstinaf yolu ile birden fazla duruşması olan işler
  
  // Sayıştay
  SAYISTAY_DURUSMASIZ: 34000,           // 19a. Sayıştay duruşmasız
  SAYISTAY_DURUSMALI: 65000,            // 19b. Sayıştay duruşmalı
  
  // Yüksek Yargı
  YARGITAY_ILK_DERECE: 65000,           // 20. Yargıtay'da ilk derecede görülen davalar
  DANISTAY_DURUSMASIZ: 40000,           // 21a. Danıştay'da ilk derecede duruşmasız
  DANISTAY_DURUSMALI: 65000,            // 21b. Danıştay'da ilk derecede duruşmalı
  TEMYIZ_DURUSMALI: 40000,              // 22. Yargıtay, Danıştay, Sayıştay temyiz duruşması
  UYUSMAZLIK_MAHKEMESI: 40000,          // 23. Uyuşmazlık Mahkemesindeki davalar
  
  // Anayasa Mahkemesi
  YUCE_DIVAN: 120000,                   // 24a. Yüce Divan sıfatı ile bakılan davalar
  AYM_BIREYSEL_DURUSMASIZ: 40000,       // 24b. Bireysel başvuru duruşmasız
  AYM_BIREYSEL_DURUSMALI: 80000,        // 24b. Bireysel başvuru duruşmalı
  AYM_DIGER: 90000,                     // 24c. Diğer dava ve işler
  
  // Eski referanslar için uyumluluk (deprecated - yeni tanımları kullanın)
  ASLIYE_CEZA: 45000,                   // Asliye Ceza = Asliye Mahkemeleri
  FSH: 55000,                           // Fikri Sınai Haklar
} as const;

// ============= BİRİNCİ KISIM - BİRİNCİ BÖLÜM =============
// Dava ve Takiplerin Dışındaki Hukuki Yardımlarda Ödenecek Ücret
export const CONSULTATION_FEES = {
  // 1. Danışmanlık - Büroda Sözlü
  BURODA_SOZLU_ILK_SAAT: 4000,          // Büroda sözlü danışma (ilk bir saate kadar)
  BURODA_SOZLU_EK_SAAT: 1800,           // Takip eden her saat için
  
  // 2. Danışmanlık - Gidilen Yerde Sözlü
  GIDILEN_YERDE_ILK_SAAT: 7000,         // Çağrı üzerine gidilen yerde sözlü danışma (ilk bir saate kadar)
  GIDILEN_YERDE_EK_SAAT: 3500,          // Takip eden her saat için
  
  // 3. Danışmanlık - Yazılı
  YAZILI_GORUS_ILK_SAAT: 7000,          // Yazılı danışma için (ilk bir saate kadar)
  YAZILI_GORUS_EK_SAAT: 3500,           // Takip eden her saat için
  
  // 4. Dilekçe ve İhtarnameler
  DILEKCE_IHBARNAME: 6000,              // Her türlü dilekçe yazılması, ihbarname, ihtarname, protesto (6.000 TL - güncellendi)
  
  // 5. Sözleşmeler ve Belgeler
  KIRA_SOZLESMESI: 8000,                // a) Kira sözleşmesi ve benzeri
  TUZUK_VASIYETNAME: 32000,             // b) Tüzük, yönetmelik, miras sözleşmesi, vasiyetname, vakıf senedi
  SIRKET_SOZLESMESI: 21000,             // c) Şirket ana sözleşmesi, şirketlerin devir ve birleşmesi
  
  // 6. Arabuluculuk
  ARABULUCULUK_ANLAŞMAZLIK: 8000,       // Arabuluculuk faaliyetinin anlaşmazlık ile sonuçlanması halinde
} as const;

// ============= BİRİNCİ KISIM - İKİNCİ BÖLÜM =============
// İş Takibi Konusundaki Hukuki Yardımlarda Ödenecek Ücret
export const IS_TAKIBI_FEES = {
  BELGELENDIRME_TAHSIL: 6000,           // 1. Belgelendirme, ödeme tahsili, belge örneği
  HAKKIN_DOGUMU_TESCIL: 12000,          // 2a. Hak doğumu, tespiti, tescili, nakli, değiştirilmesi
  BANKA_FINANS_HUKUKI_YARDIM: 3000,     // 2b. Bankalar, finans kuruluşları için her bir hukuki yardım
  TUZEL_KISI_TACIR_ISLER: 60000,        // 3. Tüzel kişi tacir ana sözleşmeleri, ruhsat, imtiyaz
  VERGI_UZLASMA_KOMISYONU: 24000,       // 4. Vergi uzlaşma komisyonlarında takip edilen işler
  ULUSLARARASI_DURUSMASIZ: 110000,      // 5a. Uluslararası yargı yerleri duruşmasız
  ULUSLARARASI_DURUSMALI: 200000,       // 5b. Uluslararası yargı yerleri duruşmalı
  TUKETICI_HAKEM_HEYETI_MAKTU: 7000,    // 6. Tüketici hakem heyetleri maktu ücret
} as const;

// ============= BİRİNCİ KISIM - ÜÇÜNCÜ BÖLÜM =============
// Zorunlu Sözleşmeli Avukatlara Aylık Ödenecek Ücret
export const SOZLESMELI_AVUKAT_FEES = {
  YAPI_KOOPERATIFI: 27000,              // 1. Yapı kooperatiflerinde (aylık)
  ANONIM_SIRKET: 45000,                 // 2. Anonim şirketlerde (aylık)
} as const;

// ============= BİRİNCİ KISIM - DÖRDÜNCÜ BÖLÜM =============
export const AYLIK_AVUKATLIK_FEES = {
  OZEL_TUZEL_KISI: 33000,               // 1. Özel ve Tüzel Kişilerin sözleşmeli avukatları (aylık)
  KAMU_KURUM: 33000,                    // 2. Kamu Kurum ve Kuruluşları sözleşmeli avukatları (aylık)
} as const;

// ============= ADDITIONAL HOURLY FEES (for consultation services) =============
export const ADDITIONAL_HOUR_FEES = {
  // 4.000 TL'lik hizmetler için ek saat (AAÜT Madde 1/1)
  LOW_TIER_ADDITIONAL: 1800,            // Büroda sözlü danışma takip eden her saat için
  // 7.000 TL'lik hizmetler için ek saat (AAÜT Madde 1/2-3)
  HIGH_TIER_ADDITIONAL: 3500,           // Yerinde/yazılı danışma takip eden her saat için
} as const;

// ============= CONSULTATION DURATIONS =============
export const CONSULTATION_DURATIONS = [
  { value: 45, label: '45 dakika' },
  { value: 60, label: '60 dakika (1 saat)' },
  { value: 90, label: '90 dakika (1.5 saat)' },
  { value: 120, label: '120 dakika (2 saat)' },
] as const;

// ============= MODIFIER PERCENTAGE OPTIONS =============
// AAÜT'de belirli modifier yüzdeleri yoktur, avukat serbestçe belirleyebilir
// Ancak makul sınırlar içinde kalınmalıdır (Madde 3: max 3 kat)
export const MODIFIER_PERCENTAGE_OPTIONS = [
  { value: 0, label: 'Uygulanmaz' },
  { value: 5, label: '%5' },
  { value: 10, label: '%10' },
  { value: 15, label: '%15' },
  { value: 20, label: '%20' },
  { value: 25, label: '%25' },
  { value: 30, label: '%30' },
  { value: 40, label: '%40' },
  { value: 50, label: '%50' },
] as const;

// ============= NISPI (PROGRESSIVE) FEE BRACKETS - 2026 AAÜT ÜÇÜNCÜ KISIM =============
// Konusu Para Olan veya Para ile Değerlendirilebilen Hukuki Yardımlara Ödenecek Ücret
export const NISPI_BRACKETS = [
  { limit: 600000, rate: 0.16 },        // 1. İlk 600.000,00 TL için %16
  { limit: 600000, rate: 0.15 },        // 2. Sonra gelen 600.000,00 TL için %15
  { limit: 1200000, rate: 0.14 },       // 3. Sonra gelen 1.200.000,00 TL için %14
  { limit: 1200000, rate: 0.13 },       // 4. Sonra gelen 1.200.000,00 TL için %13
  { limit: 1800000, rate: 0.11 },       // 5. Sonra gelen 1.800.000,00 TL için %11
  { limit: 2400000, rate: 0.08 },       // 6. Sonra gelen 2.400.000,00 TL için %8
  { limit: 3000000, rate: 0.05 },       // 7. Sonra gelen 3.000.000,00 TL için %5
  { limit: 3600000, rate: 0.03 },       // 8. Sonra gelen 3.600.000,00 TL için %3
  { limit: 4200000, rate: 0.02 },       // 9. Sonra gelen 4.200.000,00 TL için %2
  { limit: Infinity, rate: 0.01 },      // 10. 18.600.000,00 TL'den yukarısı için %1
] as const;

// ============= SPECIAL AAÜT RULES - Özel Kurallar =============
export const AAUT_RULES = {
  // MADDE 6 - Davanın konusuz kalması, feragat, kabul ve sulhte ücret
  ON_INCELEME_ONCESI_ORAN: 0.5,         // Ön inceleme tutanağı imzalanıncaya kadar %50
  ON_INCELEME_SONRASI_ORAN: 1.0,        // Ön inceleme tutanağı imzalandıktan sonra %100
  
  // MADDE 11 - İcra takiplerinde özel kurallar
  ICRA_MAKTU_LIMIT: 56250,              // 56.250 TL'ye kadar maktu ücret uygulanır
  BORCLU_ODEME_SURESI_ORAN: 0.75,       // Borçlu ödeme süresi içinde öderse %75
  
  // MADDE 16 - Arabuluculuk
  ARABULUCULUK_BONUS_ORAN: 1.25,        // Arabuluculukta anlaşma sağlanırsa +%25
  ARABULUCULUK_MAKTU_LIMIT: 50000,      // 50.000 TL'ye kadar maktu ücret uygulanır
  
  // MADDE 22 - Seri davalarda ücret
  SERI_DAVA_10_DOSYA: 1.0,              // İlk 10 dosya: %100
  SERI_DAVA_50_DOSYA: 0.5,              // 11-50 dosya: %50
  SERI_DAVA_100_DOSYA: 0.4,             // 51-100 dosya: %40
  SERI_DAVA_100_USTU: 0.25,             // 100+ dosya: %25
  
  // MADDE 3 - Ücret sınırları
  MIN_KAT: 1,                           // Tarifede yazılı miktardan az olamaz
  MAX_KAT: 3,                           // Üç katından çok olamaz (karşı tarafa yükletilen)
  
  // MADDE 9 - Nafaka ve kira davalarında
  NAFAKA_YILLIK_TUTAR: true,            // Nafakanın bir yıllık tutarı üzerinden hesaplanır
  KIRA_TESPITI_FARK: true,              // Kira bedeli farkının bir yıllık tutarı
  TAHLIYE_YILLIK_KIRA: true,            // Tahliyede bir yıllık kira bedeli
} as const;

// ============= PRICE MODIFIERS (Avukat Panel) =============
// Not: Bu modifiers AAÜT'de açıkça belirtilmemiştir ancak Madde 3'e göre
// avukatın emeği, çabası, işin önemi, niteliği ve davanın süresi dikkate alınır
export const PRICE_MODIFIERS = {
  DAVALI_SAYISI: { 
    id: 'davali_sayisi', 
    label: 'Ek Davalı/Davacı Sayısı', 
    rate: 0.15, 
    perPerson: true, 
    description: 'AAÜT Madde 3: Birden fazla davalı aleyhine açılan davalarda, ret sebebi ayrı olan her davalı için ayrı ayrı avukatlık ücretine hükmolunur. Birden fazla taraf olduğunda ek ücret uygulanabilir.',
    applicableToAll: true  // Tüm dava türlerine uygulanabilir
  },
  DOSYA_HACMI: { 
    id: 'dosya_hacmi', 
    label: 'Dosya Hacmi Yüksek', 
    rate: 0.10, 
    description: 'AAÜT Madde 3: Avukatın emeği, çabası ve işin niteliği göz önünde tutulur. Kapsamlı dosyalar daha fazla inceleme ve hazırlık süresi gerektirir.',
    applicableToAll: true
  },
  BILIRKISI: { 
    id: 'bilirkisi', 
    label: 'Bilirkişi İncelemesi', 
    rate: 0.15, 
    description: 'Davada teknik veya uzmanlık gerektiren konularda bilirkişi raporu alınması gerektiğinde uygulanır. Rapor takibi ve değerlendirmesi ek süreç gerektirir.',
    applicableToAll: true
  },
  KESIF: { 
    id: 'kesif', 
    label: 'Keşif Yapılması', 
    rate: 0.15, 
    description: 'AAÜT İkinci Kısım Birinci Bölüm ve İstinaf düzenlemesi: Keşif gibi avukatın da bulunması gereken sair işlemleri olan işlerde ek ücret uygulanır.',
    applicableToAll: true
  },
  TEKNIK_UZMANLIK: { 
    id: 'teknik_uzmanlik', 
    label: 'Teknik/Uzmanlık Gerektiren Dosya', 
    rate: 0.15, 
    description: 'AAÜT Madde 3: İşin önemi ve niteliği göz önünde tutulur. Özel teknik bilgi gerektiren karmaşık dosyalar için uygulanır.',
    applicableToAll: true
  },
  ACIL_ISLEM: { 
    id: 'acil_islem', 
    label: 'Acil İşlem (İhtiyati Tedbir/Haciz)', 
    rate: 0.15, 
    description: 'AAÜT İkinci Kısım Birinci Bölüm Madde 1: İhtiyati haciz, ihtiyati tedbir, delillerin tespiti gibi acil işlemler için ayrı ücret öngörülmüştür.',
    applicableToAll: true
  },
  SEHIR_DISI: { 
    id: 'sehir_disi', 
    label: 'Şehir Dışı Duruşma', 
    rate: 0.10, 
    description: 'AAÜT Birinci Kısım Birinci Bölüm Madde 2: Çağrı üzerine gidilen yerde hizmet için daha yüksek ücret öngörülmüştür. Yol ve konaklama giderleri ayrıca değerlendirilebilir.',
    applicableToAll: true
  },
  ULUSLARARASI: { 
    id: 'uluslararasi', 
    label: 'Uluslararası Unsur', 
    rate: 0.25, 
    description: 'AAÜT Birinci Kısım İkinci Bölüm Madde 5: Uluslararası yargı yerlerinde takip edilen işlerde duruşmasız 110.000 TL, duruşmalı 200.000 TL öngörülmüştür.',
    applicableToAll: true
  },
  ISTINAF_ASAMASI: { 
    id: 'istinaf_asamasi', 
    label: 'İstinaf Aşaması Dahil', 
    rate: 0.0, // Ayrı ücret olarak hesaplanır
    description: 'AAÜT Madde 2/2: İstinaf başvurusu üzerine görülen işlerin duruşmaları ayrı ücreti gerektirir. Bu ayrı bir kalem olarak eklenir.',
    applicableToAll: true,
    isStage: true
  },
  TEMYIZ_ASAMASI: { 
    id: 'temyiz_asamasi', 
    label: 'Temyiz Aşaması Dahil', 
    rate: 0.0, // Ayrı ücret olarak hesaplanır
    description: 'AAÜT Madde 2/2: Yargıtay, Danıştay ve Sayıştay\'da temyizen görülen işlerin duruşmaları ayrı ücreti gerektirir.',
    applicableToAll: true,
    isStage: true
  },
  KARSILIK_DAVA: { 
    id: 'karsilik_dava', 
    label: 'Karşılık Dava', 
    rate: 0.0, // Ayrı dava ücreti
    description: 'AAÜT Madde 8/1: Bir davanın takibi sırasında karşılık dava açılması durumunda, her dava için ayrı ücrete hükmolunur.',
    applicableToAll: true,
    isStage: true
  },
} as const;

// ============= ADDITIONAL STAGE FEES - Ek Aşama Ücretleri =============
// AAÜT Madde 2/2 gereği ayrı ücreti gerektiren aşamalar
export const STAGE_FEES = {
  ICRA_TAKIBI: { 
    id: 'icra_takibi', 
    label: 'İcra Takibi', 
    amount: 9000,
    description: 'AAÜT İkinci Kısım İkinci Bölüm Madde 1'
  },
  TAHLIYE_ICRASI: { 
    id: 'tahliye_icrasi', 
    label: 'Tahliye İcrası', 
    amount: 20000,
    description: 'AAÜT İkinci Kısım İkinci Bölüm Madde 4'
  },
  ISTINAF_TEK: { 
    id: 'istinaf_tek', 
    label: 'İstinaf (Tek Duruşma)', 
    amount: 22000,
    description: 'AAÜT İkinci Kısım İkinci Bölüm Madde 18/b'
  },
  ISTINAF_COK: { 
    id: 'istinaf_cok', 
    label: 'İstinaf (Çok Duruşma/Keşif)', 
    amount: 42000,
    description: 'AAÜT İkinci Kısım İkinci Bölüm Madde 18/c'
  },
  TEMYIZ: { 
    id: 'temyiz', 
    label: 'Temyiz Duruşması', 
    amount: 40000,
    description: 'AAÜT İkinci Kısım İkinci Bölüm Madde 22'
  },
  ICRA_MAHKEMESI_DURUSMA: {
    id: 'icra_mahkemesi_durusma',
    label: 'İcra Mahkemesi Duruşması',
    amount: 18000,
    description: 'AAÜT İkinci Kısım İkinci Bölüm Madde 3'
  },
} as const;

// ============= CASE STAGES (Müvekkil Filter) =============
export const CASE_STAGES = [
  { id: 'ilk_derece', label: 'İlk Derece Mahkemesi' },
  { id: 'icra', label: 'İcra Takibi' },
  { id: 'istinaf', label: 'İstinaf' },
  { id: 'temyiz', label: 'Temyiz' },
  { id: 'arabuluculuk', label: 'Arabuluculuk' },
] as const;

// ============= CASE STAGE DESCRIPTIONS =============
export const CASE_STAGE_DESCRIPTIONS: Record<string, string> = {
  'ilk_derece': 'AAÜT İkinci Kısım: Davanın ilk görüldüğü mahkeme aşamasıdır. Asliye Hukuk (45.000 TL), Sulh Hukuk (30.000 TL), Tüketici (22.500 TL), Ağır Ceza (65.000 TL) gibi mahkemelere göre farklı maktu ücretler uygulanır.',
  'icra': 'AAÜT İkinci Kısım İkinci Bölüm Madde 1-5: İcra takipleri 9.000 TL, tahliye icra takipleri 20.000 TL, icra mahkemesi duruşmalı işler 18.000 TL. 56.250 TL\'ye kadar takiplerde maktu ücret uygulanır.',
  'istinaf': 'AAÜT Madde 2/2 ve İkinci Kısım Madde 18: İstinaf başvurusu üzerine görülen işlerin duruşmaları ayrı ücreti gerektirir. Tek duruşma 22.000 TL, çok duruşma/keşif 42.000 TL.',
  'temyiz': 'AAÜT Madde 2/2 ve İkinci Kısım Madde 20-22: Yargıtay, Danıştay ve Sayıştay\'da temyiz duruşması için 40.000 TL ayrı ücret uygulanır.',
  'arabuluculuk': 'AAÜT Madde 16: Arabuluculukta anlaşma sağlanırsa maktu ücretin %25 fazlası, anlaşmazlık halinde 8.000 TL. Dava şartı arabuluculukta özel kurallar uygulanır.',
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
  additionalHourFee?: number;
  aautReference?: string; // AAÜT madde referansı
}

// ============= HELPER: Ek Saat Ücreti Belirleme =============
export function getDefaultAdditionalHourFee(baseFee: number): number | undefined {
  // 4.000 TL tier (büroda, online danışma) - AAÜT Madde 1/1
  if (baseFee === CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT) {
    return ADDITIONAL_HOUR_FEES.LOW_TIER_ADDITIONAL; // 1.800 TL
  }
  // 7.000 TL tier (yerinde, yazılı danışma) - AAÜT Madde 1/2-3
  if (baseFee === CONSULTATION_FEES.GIDILEN_YERDE_ILK_SAAT || baseFee === CONSULTATION_FEES.YAZILI_GORUS_ILK_SAAT) {
    return ADDITIONAL_HOUR_FEES.HIGH_TIER_ADDITIONAL; // 3.500 TL
  }
  return undefined;
}

// ============= CALCULATE NISPI FEE - AAÜT Üçüncü Kısım =============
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

  // AAÜT Üçüncü Kısım: Nispi hesaplama
  if ((feeType === 'NISPI' || (feeType === 'MAKTU_OR_NISPI' && isMonetary)) && monetaryAmount > 0) {
    const nispiAmount = calculateNispiFee(monetaryAmount);
    // AAÜT Madde 13: Maktu ücretin altında kalamaz
    calculatedBase = Math.max(baseFee, nispiAmount);
  }

  // AAÜT Madde 16: Arabuluculuk bonus (+25%)
  if (arabuluculukBonus) {
    calculatedBase = calculatedBase * AAUT_RULES.ARABULUCULUK_BONUS_ORAN;
  }

  // Modifier uygulaması - Madde 3'e göre emek, çaba, işin önemi dikkate alınır
  let totalModifierRate = 0;
  
  for (const modifierId of modifiers) {
    const modifier = Object.values(PRICE_MODIFIERS).find(m => m.id === modifierId);
    if (modifier && !('isStage' in modifier && modifier.isStage)) {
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
  
  // AAÜT Madde 3: Minimum asgari ücret kontrolü
  return Math.max(Math.round(finalPrice), baseFee);
}

// ============= LEGAL DISCLAIMERS =============
export const LEGAL_DISCLAIMER = `Bu platformda yer alan tüm ücretler, Türkiye Barolar Birliği tarafından 4 Kasım 2025 tarihinde yayımlanan 2025-2026 Avukatlık Asgari Ücret Tarifesi'ne (AAÜT) uygundur. AAÜT Madde 1/3 gereği avukatlar bu tutarların altında hizmet sunamaz.`;

export const RANDOM_ORDER_DISCLAIMER = `Platformumuzdaki avukatlar hiçbir şekilde bir sıralamaya göre değil, tamamen rastgele bir şekilde listelenmektedir. Bu sistem, serbest piyasa modeline ve Avukatlık Kanunu'nun reklam yasağına uygun olarak tüm avukatların eşit şekilde görünürlük elde etmesini sağlamaktadır.`;

export const ADVISORY_TEXT = `Avukatlardan danışmanlık alarak size en uygun şekilde dava seçiminizi yapmanızı tavsiye ederiz. Bu bir tavsiyedir. Eğer davanızı tam bir şekilde biliyorsanız, doğrudan avukatlarımızdan hizmet alabilirsiniz.`;

// AAÜT spesifik bilgilendirme metni
export const AAUT_INFO_TEXT = `AAÜT 2025-2026 Hakkında:
• Tarifedeki ücretler asgari tutarlardır, altında anlaşma yapılamaz (Madde 1/3)
• Karşı tarafa yükletilecek ücret, tarifeyi aşamaz ve 3 katından fazla olamaz (Madde 3)
• İstinaf ve temyiz duruşmaları ayrı ücret gerektirir (Madde 2/2)
• Arabuluculukta anlaşma sağlanırsa %25 artış uygulanır (Madde 16)
• Nafaka/tahliye davalarında yıllık tutar üzerinden hesaplanır (Madde 9)`;

// ============= PRICE EXPLANATION TEMPLATE =============
export function generatePriceExplanation(
  baseFee: number,
  modifiers: string[],
  extraPartyCount: number,
  monetaryAmount?: number,
  modifierPercentages: Record<string, number> = {}
): string {
  const parts = ['Bu hizmet için ücret, 2025-2026 Avukatlık Asgari Ücret Tarifesi (AAÜT) hükümlerine göre hesaplanmıştır.'];
  
  if (monetaryAmount && monetaryAmount > 0) {
    const nispiCalculated = calculateNispiFee(monetaryAmount);
    parts.push(`AAÜT Üçüncü Kısım: Dava değeri (${monetaryAmount.toLocaleString('tr-TR')} TL) üzerinden kademeli nispi hesaplama yapılmış ve ${nispiCalculated.toLocaleString('tr-TR')} TL nispi ücret hesaplanmıştır.`);
  }
  
  const modifierLabels: string[] = [];
  for (const modifierId of modifiers) {
    const modifier = Object.values(PRICE_MODIFIERS).find(m => m.id === modifierId);
    if (modifier && !('isStage' in modifier && modifier.isStage)) {
      const percent = modifierPercentages[modifierId] ?? Math.round(modifier.rate * 100);
      modifierLabels.push(`${modifier.label.toLowerCase()} (%${percent})`);
    }
  }
  
  if (extraPartyCount > 0) {
    const davaliFee = modifierPercentages['davali_sayisi'] ?? Math.round(PRICE_MODIFIERS.DAVALI_SAYISI.rate * 100);
    modifierLabels.push(`${extraPartyCount} ek taraf - AAÜT Madde 3/2 (%${davaliFee} x ${extraPartyCount})`);
  }
  
  if (modifierLabels.length > 0) {
    parts.push(`Dosyanızda ${modifierLabels.join(', ')} bulunması nedeniyle AAÜT Madde 3 kapsamında ek ücret uygulanmıştır.`);
  }
  
  parts.push('AAÜT Madde 1/3 gereği avukatlar yasal asgari ücretin altında teklif veremez.');
  
  return parts.join(' ');
}

// ============= AAÜT RESMI GAZETE LİNKİ =============
export const AAUT_RESMI_GAZETE_LINK = 'https://www.resmigazete.gov.tr/eskiler/2025/11/20251104-9-1.pdf';
export const AAUT_VERSION = '2025-2026';
export const AAUT_PUBLISH_DATE = '4 Kasım 2025';
export const AAUT_GAZETE_SAYI = '33067';

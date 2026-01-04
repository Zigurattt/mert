// 2026 AAÜT Uyumlu Uzmanlık Alanları ve Hizmetler
// Bu dosya geriye uyumluluk için korunmuştur - yeni sistemde legalServices.ts kullanılır

import { LEGAL_SERVICES, SPECIALIZATION_LIST } from './legalServices';
import { COURT_BASE_FEES } from './feeRules';

// Ana uzmanlık alanları listesi
export const SPECIALIZATIONS = SPECIALIZATION_LIST.filter(s => 
  s !== 'Hukuki Danışmanlık' && s !== 'Arabuluculuk' && s !== 'Uzlaştırma'
);

// Popüler uzmanlık alanları
export const POPULAR_SPECIALIZATIONS = [
  "Aile Hukuku",
  "Ceza Hukuku", 
  "İcra İflas Hukuku",
  "Bilişim Hukuku",
  "İş Hukuku",
  "Gayrimenkul Hukuku",
  "Miras Hukuku",
  "Ticaret Hukuku",
  "Tıbbi Malpraktis",
  "Vergi Hukuku",
  "Sigorta Hukuku",
  "İnşaat Hukuku"
];

// Türkiye şehirleri
export const CITIES = [
  "İstanbul", 
  "Ankara", 
  "İzmir", 
  "Bursa", 
  "Antalya", 
  "Adana", 
  "Konya", 
  "Gaziantep", 
  "Mersin", 
  "Diyarbakır", 
  "Kayseri", 
  "Eskişehir",
  "Samsun",
  "Denizli",
  "Şanlıurfa",
  "Trabzon",
  "Van",
  "Sakarya",
  "Balıkesir",
  "Aydın",
  "Tekirdağ",
  "Manisa",
  "Muğla",
  "Ordu",
  "Malatya"
];

// 2026 AAÜT uyumlu alt uzmanlık alanları (geriye uyumluluk için)
// Yeni sistemde LEGAL_SERVICES kullanılır
export const SUB_SPECIALIZATIONS: Record<string, { name: string; minFee: number }[]> = {};

// LEGAL_SERVICES'den SUB_SPECIALIZATIONS'ı dolduralım
for (const [specialization, services] of Object.entries(LEGAL_SERVICES)) {
  SUB_SPECIALIZATIONS[specialization] = services.map(service => ({
    name: service.name,
    minFee: service.baseFee
  }));
}

// Avukat maksimum uzmanlık alanı sayısı
export const MAX_LAWYER_SPECIALIZATIONS = 4;

// Yargı yeri bazlı minimum ücretler (2026 AAÜT)
export { COURT_BASE_FEES };

// Tüm uzmanlık alanları (danışmanlık, arabuluculuk ve uzlaştırma dahil)
export const ALL_SPECIALIZATIONS = [
  'Hukuki Danışmanlık',
  'Arabuluculuk', 
  'Uzlaştırma',
  ...SPECIALIZATIONS
];

// Shared specializations across the entire application
export const SPECIALIZATIONS = [
  "Ceza Hukuku",
  "Medeni Hukuk", 
  "Ticaret Hukuku",
  "İş Hukuku",
  "Aile Hukuku",
  "Miras Hukuku",
  "Gayrimenkul Hukuku",
  "İdare Hukuku",
  "Vergi Hukuku",
  "İcra İflas Hukuku",
  "Sigorta Hukuku",
  "Ulaştırma Hukuku",
  "Enerji Hukuku",
  "Çevre Hukuku",
  "Sağlık Hukuku",
  "Spor Hukuku",
  "Telif Hukuku",
  "Patent Hukuku",
  "Marka Hukuku",
  "Rekabet Hukuku",
  "Bilişim Hukuku",
  "Finans Hukuku",
  "Bankacılık Hukuku",
  "Gümrük Hukuku",
  "Denizcilik Hukuku",
  "Havacılık Hukuku",
  "İnsan Hakları",
  "Anayasa Hukuku",
  "Tıbbi Malpraktis",
  "İnşaat Hukuku"
];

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

// TBB Asgari Brüt Ücret Tarifesi ile alt uzmanlık alanları
export const SUB_SPECIALIZATIONS: Record<string, { name: string; minFee: number }[]> = {
  "Hukuki Danışmanlık": [
    { name: "Genel Hukuki Danışmanlık", minFee: 3500 },
    { name: "Sözlü Danışmanlık", minFee: 2500 },
    { name: "Yazılı Hukuki Görüş", minFee: 4000 },
    { name: "Online Danışmanlık", minFee: 2000 },
  ],
  "Ceza Hukuku": [
    { name: "Ağır Ceza Mahkemesi Davası", minFee: 15000 },
    { name: "Asliye Ceza Mahkemesi Davası", minFee: 8000 },
    { name: "Sulh Ceza Mahkemesi Davası", minFee: 5000 },
    { name: "Ceza Temyizi", minFee: 12000 },
    { name: "Kabahat Davası", minFee: 3000 },
    { name: "Savunma İddianamesi", minFee: 4000 },
    { name: "Beraat Davası", minFee: 10000 }
  ],
  "Medeni Hukuk": [
    { name: "Tazminat Davası", minFee: 8000 },
    { name: "Sözleşme İhlali", minFee: 6000 },
    { name: "Haksız Fiil", minFee: 7000 },
    { name: "Eşya Hukuku Davası", minFee: 5000 },
    { name: "Kişi Varlığı Hakları", minFee: 6000 },
    { name: "İyiniyetli Üçüncü Kişi", minFee: 4000 }
  ],
  "Aile Hukuku": [
    { name: "Boşanma Davası", minFee: 8000 },
    { name: "Velayet Davası", minFee: 6000 },
    { name: "Nafaka Davası", minFee: 5000 },
    { name: "Mal Rejimi Davası", minFee: 7000 },
    { name: "Evlilik İptali", minFee: 6000 },
    { name: "Nişan İptali", minFee: 3000 },
    { name: "Soybağı Tespiti", minFee: 5000 }
  ],
  "İş Hukuku": [
    { name: "İşçi Alacakları", minFee: 5000 },
    { name: "Kıdem Tazminatı", minFee: 4000 },
    { name: "İhbar Tazminatı", minFee: 3000 },
    { name: "Mobbing Davası", minFee: 8000 },
    { name: "İş Kazası Tazminatı", minFee: 10000 },
    { name: "Sendikal Haklar", minFee: 4000 },
    { name: "İşe İade Davası", minFee: 6000 }
  ],
  "Ticaret Hukuku": [
    { name: "Şirket Hukuku", minFee: 10000 },
    { name: "Konkordato", minFee: 15000 },
    { name: "Kira Hukuku", minFee: 5000 },
    { name: "Ticari Sözleşmeler", minFee: 6000 },
    { name: "Marka Hukuku", minFee: 8000 },
    { name: "Rekabetle İlgili", minFee: 12000 },
    { name: "Ticari Dava", minFee: 7000 }
  ],
  "Miras Hukuku": [
    { name: "Mirasın Reddi", minFee: 4000 },
    { name: "Mirastan Mal Kaçırma", minFee: 8000 },
    { name: "Vasiyet İptal Davası", minFee: 6000 },
    { name: "Tenkis Davası", minFee: 10000 },
    { name: "Miras Taksimi", minFee: 8000 },
    { name: "Saklı Pay Davası", minFee: 7000 }
  ],
  "Gayrimenkul Hukuku": [
    { name: "Tapu İptali", minFee: 8000 },
    { name: "Tescil Davası", minFee: 6000 },
    { name: "İzale-i Şuyu", minFee: 7000 },
    { name: "Kamulaştırma", minFee: 10000 },
    { name: "Kat Mülkiyeti", minFee: 5000 },
    { name: "Emlak Vergisi", minFee: 3000 }
  ],
  "İdare Hukuku": [
    { name: "İptal Davası", minFee: 8000 },
    { name: "Tam Yargı Davası", minFee: 10000 },
    { name: "İcra Edilemezlik", minFee: 5000 },
    { name: "Personel Davaları", minFee: 6000 },
    { name: "Vergi Davaları", minFee: 7000 },
    { name: "İmar Davaları", minFee: 8000 }
  ],
  "Vergi Hukuku": [
    { name: "Vergi Davası", minFee: 6000 },
    { name: "Ceza Kesme", minFee: 4000 },
    { name: "Tahakkuk İptali", minFee: 5000 },
    { name: "KDV Davası", minFee: 5000 },
    { name: "Gelir Vergisi", minFee: 4000 },
    { name: "Kurumlar Vergisi", minFee: 6000 }
  ],
  "İcra İflas Hukuku": [
    { name: "İcra Takibi", minFee: 3000 },
    { name: "İflas Davası", minFee: 8000 },
    { name: "Menfi Tespit", minFee: 4000 },
    { name: "İstirdat Davası", minFee: 5000 },
    { name: "Konkordato Davası", minFee: 10000 },
    { name: "Haciz İptali", minFee: 4000 }
  ],
  "Sigorta Hukuku": [
    { name: "Trafik Sigortası Davası", minFee: 5000 },
    { name: "Kasko Sigortası Davası", minFee: 6000 },
    { name: "Sağlık Sigortası Davası", minFee: 4000 },
    { name: "Hayat Sigortası Davası", minFee: 7000 },
    { name: "İş Kazası Sigortası", minFee: 8000 },
    { name: "Sigorta Tazminat Davası", minFee: 6000 }
  ],
  "Ulaştırma Hukuku": [
    { name: "Trafik Kazası Davası", minFee: 6000 },
    { name: "Kargo Hasarı Davası", minFee: 4000 },
    { name: "Denizcilik Hukuku", minFee: 8000 },
    { name: "Havacılık Hukuku", minFee: 10000 },
    { name: "Demiryolu Hukuku", minFee: 7000 },
    { name: "Lojistik Sözleşmeleri", minFee: 5000 }
  ],
  "Enerji Hukuku": [
    { name: "Elektrik Enerjisi Hukuku", minFee: 8000 },
    { name: "Doğalgaz Hukuku", minFee: 7000 },
    { name: "Yenilenebilir Enerji", minFee: 10000 },
    { name: "Maden Hukuku", minFee: 12000 },
    { name: "Petrol ve Gaz Hukuku", minFee: 15000 },
    { name: "Enerji Lisansları", minFee: 6000 }
  ],
  "Çevre Hukuku": [
    { name: "Çevre Kirliliği Davası", minFee: 8000 },
    { name: "ÇED Raporları", minFee: 6000 },
    { name: "Atık Yönetimi Hukuku", minFee: 5000 },
    { name: "Su Hukuku", minFee: 7000 },
    { name: "Orman Hukuku", minFee: 6000 },
    { name: "İklim Değişikliği Hukuku", minFee: 10000 }
  ],
  "Sağlık Hukuku": [
    { name: "Tıbbi Malpraktis", minFee: 10000 },
    { name: "Hasta Hakları", minFee: 6000 },
    { name: "İlaç Hukuku", minFee: 8000 },
    { name: "Sağlık Sigortası", minFee: 5000 },
    { name: "Biyomedikal Hukuk", minFee: 12000 },
    { name: "Sağlık Tesisleri Hukuku", minFee: 7000 }
  ],
  "Spor Hukuku": [
    { name: "Sporcu Sözleşmeleri", minFee: 8000 },
    { name: "Transfer Hukuku", minFee: 10000 },
    { name: "Doping Davaları", minFee: 12000 },
    { name: "Spor Kulübü Hukuku", minFee: 7000 },
    { name: "Spor Sponsorluk", minFee: 6000 },
    { name: "Hakem Kararları", minFee: 5000 }
  ],
  "Telif Hukuku": [
    { name: "Eser Sahibi Hakları", minFee: 6000 },
    { name: "Bağlantılı Haklar", minFee: 5000 },
    { name: "Telif İhlali Davası", minFee: 8000 },
    { name: "Yazılım Telif Hakkı", minFee: 10000 },
    { name: "Müzik Telif Hakkı", minFee: 7000 },
    { name: "Edebiyat Eserleri", minFee: 5000 }
  ],
  "Patent Hukuku": [
    { name: "Patent Başvurusu", minFee: 8000 },
    { name: "Patent İhlali Davası", minFee: 12000 },
    { name: "Faydalı Model", minFee: 6000 },
    { name: "Endüstriyel Tasarım", minFee: 7000 },
    { name: "Patent İptali", minFee: 10000 },
    { name: "Teknik Buluşlar", minFee: 9000 }
  ],
  "Marka Hukuku": [
    { name: "Marka Tescili", minFee: 5000 },
    { name: "Marka İhlali Davası", minFee: 8000 },
    { name: "Marka İptali", minFee: 7000 },
    { name: "Coğrafi İşaret", minFee: 6000 },
    { name: "Marka Lisansı", minFee: 5000 },
    { name: "Domain Uyuşmazlıkları", minFee: 4000 }
  ],
  "Rekabet Hukuku": [
    { name: "Haksız Rekabet", minFee: 10000 },
    { name: "Kartel İnceleme", minFee: 15000 },
    { name: "Birleşme ve Devralma", minFee: 20000 },
    { name: "Piyasada Hakimlik", minFee: 18000 },
    { name: "Rekabet Kurulu Davaları", minFee: 12000 },
    { name: "Tüketici Rekabeti", minFee: 8000 }
  ],
  "Bilişim Hukuku": [
    { name: "Veri Koruma ve KVKK", minFee: 8000 },
    { name: "Siber Güvenlik Hukuku", minFee: 10000 },
    { name: "E-Ticaret Hukuku", minFee: 6000 },
    { name: "Yazılım Lisans Sözleşmeleri", minFee: 7000 },
    { name: "Domain ve Hosting", minFee: 4000 },
    { name: "Sosyal Medya Hukuku", minFee: 5000 },
    { name: "Dijital İçerik Hukuku", minFee: 6000 },
    { name: "Blockchain ve Kripto", minFee: 12000 }
  ],
  "Finans Hukuku": [
    { name: "Sermaye Piyasası Hukuku", minFee: 12000 },
    { name: "Borsa İşlemleri", minFee: 10000 },
    { name: "Yatırım Danışmanlığı", minFee: 8000 },
    { name: "Fon Yönetimi", minFee: 9000 },
    { name: "Risk Yönetimi", minFee: 7000 },
    { name: "Finansal Türevler", minFee: 11000 },
    { name: "Leasing ve Faktoring", minFee: 6000 }
  ],
  "Bankacılık Hukuku": [
    { name: "Kredi Sözleşmeleri", minFee: 6000 },
    { name: "Mortgage ve Konut Kredisi", minFee: 7000 },
    { name: "Kredi Kartı Uyuşmazlıkları", minFee: 4000 },
    { name: "Banka Sorumluluk Davaları", minFee: 8000 },
    { name: "Mevduat Sigortası", minFee: 5000 },
    { name: "BDDK Düzenlemeleri", minFee: 9000 },
    { name: "Elektronik Bankacılık", minFee: 6000 }
  ],
  "Gümrük Hukuku": [
    { name: "Gümrük Vergileri", minFee: 6000 },
    { name: "İthalat-İhracat Hukuku", minFee: 7000 },
    { name: "Gümrük Birliği Hukuku", minFee: 8000 },
    { name: "Kaçakçılık Suçları", minFee: 10000 },
    { name: "Menşe Kuralları", minFee: 5000 },
    { name: "Tercihli Ticaret", minFee: 6000 },
    { name: "Serbest Bölgeler", minFee: 7000 }
  ],
  "Denizcilik Hukuku": [
    { name: "Deniz Ticareti Hukuku", minFee: 10000 },
    { name: "Gemi İpoteği", minFee: 8000 },
    { name: "Deniz Sigortaları", minFee: 9000 },
    { name: "Kargo ve Navlun", minFee: 7000 },
    { name: "Deniz Kazaları", minFee: 12000 },
    { name: "Liman Hukuku", minFee: 8000 },
    { name: "Balıkçılık Hukuku", minFee: 6000 }
  ],
  "Havacılık Hukuku": [
    { name: "Havayolu Yolcu Hakları", minFee: 6000 },
    { name: "Uçak Kazaları", minFee: 15000 },
    { name: "Havacılık Sigortaları", minFee: 10000 },
    { name: "Hava Kargo Taşımacılığı", minFee: 8000 },
    { name: "Havaalanı İşletmeciliği", minFee: 9000 },
    { name: "SHGM Düzenlemeleri", minFee: 7000 },
    { name: "Drone ve İHA Hukuku", minFee: 8000 }
  ],
  "İnsan Hakları": [
    { name: "Avrupa İnsan Hakları Mahkemesi", minFee: 12000 },
    { name: "Anayasal Haklar İhlali", minFee: 10000 },
    { name: "İfade Özgürlüğü", minFee: 8000 },
    { name: "Özel Yaşamın Gizliliği", minFee: 7000 },
    { name: "Ayrımcılık Yasağı", minFee: 6000 },
    { name: "Mülteci ve Sığınmacı Hukuku", minFee: 8000 },
    { name: "Çocuk Hakları", minFee: 7000 }
  ],
  "Anayasa Hukuku": [
    { name: "Anayasa Mahkemesi Başvurusu", minFee: 15000 },
    { name: "Bireysel Başvuru", minFee: 10000 },
    { name: "Norm Denetimi", minFee: 12000 },
    { name: "Temel Haklar ve Özgürlükler", minFee: 9000 },
    { name: "Devlet Örgütü Hukuku", minFee: 8000 },
    { name: "Seçim Hukuku", minFee: 7000 },
    { name: "Parti Kapatma Davaları", minFee: 20000 }
  ],
  "Tıbbi Malpraktis": [
    { name: "Ameliyat Hatası", minFee: 15000 },
    { name: "Tanı Hatası", minFee: 12000 },
    { name: "İlaç Hatası", minFee: 10000 },
    { name: "Doğum Komplikasyonları", minFee: 18000 },
    { name: "Anestezi Hatası", minFee: 16000 },
    { name: "Enfeksiyon Kaynaklı", minFee: 14000 },
    { name: "Ölümle Sonuçlanan", minFee: 25000 }
  ],
  "İnşaat Hukuku": [
    { name: "Yapı Denetim Hukuku", minFee: 8000 },
    { name: "İnşaat Sözleşmeleri", minFee: 10000 },
    { name: "Yapı Hasarları", minFee: 12000 },
    { name: "Müteahhitlik Hukuku", minFee: 9000 },
    { name: "İmar Planı Uyuşmazlıkları", minFee: 11000 },
    { name: "Yapı Kullanma İzni", minFee: 6000 },
    { name: "Yapı Kooperatifleri", minFee: 8000 },
    { name: "Kentsel Dönüşüm", minFee: 15000 }
  ],
  "Arabuluculuk": [
    { name: "Ticari Arabuluculuk", minFee: 6000 },
    { name: "İş Uyuşmazlıkları Arabuluculuğu", minFee: 5000 },
    { name: "Tüketici Arabuluculuğu", minFee: 3000 },
    { name: "Aile Arabuluculuğu", minFee: 4000 },
    { name: "Kira Uyuşmazlıkları Arabuluculuğu", minFee: 3500 },
    { name: "Ortaklık Uyuşmazlıkları", minFee: 7000 },
    { name: "Miras Arabuluculuğu", minFee: 5000 }
  ],
  "Uzlaştırma": [
    { name: "Ceza Uzlaştırması", minFee: 4000 },
    { name: "Trafik Kazası Uzlaştırması", minFee: 3500 },
    { name: "Hakaret/Tehdit Uzlaştırması", minFee: 3000 },
    { name: "Mala Zarar Verme Uzlaştırması", minFee: 3000 },
    { name: "Basit Yaralama Uzlaştırması", minFee: 3500 },
    { name: "Şikayete Bağlı Suçlar", minFee: 4000 }
  ]
};

// Avukat hizmet seçenekleri (max 5 ana uzmanlık alanı seçilebilir)
export const MAX_LAWYER_SPECIALIZATIONS = 5;

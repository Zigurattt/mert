// 2025-2026 AAÜT Uyumlu Müvekkil Soruları ve Faktörler Sistemi
// Türkiye Barolar Birliği Avukatlık Asgari Ücret Tarifesi'ne göre düzenlenmiştir

import { PRICE_MODIFIERS } from './feeRules';

// ============= SORU TİPLERİ =============
export type QuestionType = 'BOOLEAN' | 'NUMERIC' | 'SELECT' | 'MULTI_SELECT';

// ============= MÜVEKKİL SORUSU ARAYÜZÜ =============
export interface ClientQuestion {
  id: string;
  question: string; // Müvekkile sorulacak soru
  questionType: QuestionType;
  helpText?: string; // Açıklama metni
  options?: { value: string; label: string }[]; // SELECT/MULTI_SELECT için
  affectedModifier: string; // Etkileyeceği modifier ID
  impactDescription: string; // Ücret etkisinin açıklaması
  defaultImpactPercent: number; // Varsayılan etki yüzdesi
  applicableToFeeTypes?: ('MAKTU' | 'NISPI' | 'MAKTU_OR_NISPI')[]; // Hangi ücret tiplerinde geçerli
}

// ============= UZMANLIK ALANI BAZLI SORULAR =============
export const SPECIALIZATION_QUESTIONS: Record<string, ClientQuestion[]> = {
  // ============= İŞ HUKUKU =============
  'İş Hukuku': [
    {
      id: 'is_dava_degeri',
      question: 'Dava konusu toplam tutar (talep edilen tazminat) ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Kıdem, ihbar tazminatı, fazla mesai vb. toplam talep tutarını girin.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Talep edilen para tutarı üzerinden kademeli nispi hesaplama yapılır.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'is_davalı_tur',
      question: 'Karşı taraf (işveren) bir şirket/kurum mu, yoksa gerçek kişi mi?',
      questionType: 'SELECT',
      options: [
        { value: 'birey', label: 'Gerçek Kişi (Bireysel İşveren)' },
        { value: 'sirket', label: 'Şirket/Kurum (Tüzel Kişi)' }
      ],
      helpText: 'Kurumsal işveren olması uyuşmazlığın kapsamını ve prosedürünü etkileyebilir.',
      affectedModifier: 'KURUMSAL_TARAF',
      impactDescription: 'Kurumsal taraf söz konusu ise ek ücret uygulanabilir.',
      defaultImpactPercent: 20
    },
    {
      id: 'is_ek_talep',
      question: 'Bu uyuşmazlık kapsamında mobbing veya başka ek talepler için ayrı dava açılacak mı?',
      questionType: 'BOOLEAN',
      helpText: 'Örneğin işçilik alacak davasına ek olarak mobbing davası da açılacaksa iş yükü artar.',
      affectedModifier: 'EK_DAVA',
      impactDescription: 'AAÜT Madde 8: Her dava için ayrı ücrete hükmolunur.',
      defaultImpactPercent: 25
    },
    {
      id: 'is_isverenler',
      question: 'Birden fazla işveren (taşeron, asıl işveren vb.) var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Müteselsil sorumluluk durumunda birden fazla davalı olabilir.',
      affectedModifier: 'DAVALI_SAYISI',
      impactDescription: 'AAÜT Madde 3/2: Birden fazla davalı için ek ücret uygulanabilir.',
      defaultImpactPercent: 15
    },
    {
      id: 'is_arabuluculuk',
      question: 'Dava öncesi zorunlu arabuluculuk aşaması tamamlandı mı?',
      questionType: 'SELECT',
      options: [
        { value: 'tamamlandi_anlasma', label: 'Tamamlandı - Anlaşma Sağlandı' },
        { value: 'tamamlandi_anlasmazlik', label: 'Tamamlandı - Anlaşmazlıkla Sonuçlandı' },
        { value: 'devam_ediyor', label: 'Henüz Devam Ediyor' },
        { value: 'baslamadi', label: 'Henüz Başlamadı' }
      ],
      helpText: 'İş davalarında arabuluculuk zorunlu dava şartıdır.',
      affectedModifier: 'ARABULUCULUK_ASAMASI',
      impactDescription: 'AAÜT Madde 16: Arabuluculukta anlaşma sağlanırsa %25 artış uygulanır.',
      defaultImpactPercent: 0
    }
  ],

  // ============= TİCARET HUKUKU =============
  'Ticaret Hukuku': [
    {
      id: 'ticaret_uluslararasi',
      question: 'Uyuşmazlıkta yabancı bir taraf veya yabancı hukuk unsuru var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Yabancı dilde belge, farklı ülke mevzuatı veya yurtdışı tebligat gerektiren durumlar.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'AAÜT Birinci Kısım İkinci Bölüm Madde 5: Uluslararası unsur ek ücret gerektirir.',
      defaultImpactPercent: 25
    },
    {
      id: 'ticaret_tedbir',
      question: 'Dava öncesi veya sırasında ihtiyati tedbir veya haciz talebi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Mahkemeden ihtiyati tedbir, ihtiyati haciz gibi acil işlemler.',
      affectedModifier: 'ACIL_ISLEM',
      impactDescription: 'AAÜT İkinci Kısım Birinci Bölüm: İhtiyati tedbir/haciz için ayrı ücret öngörülmüştür.',
      defaultImpactPercent: 15
    },
    {
      id: 'ticaret_davali_sayisi',
      question: 'Dava birden fazla davalıyı kapsıyor mu? Kaç davalı var?',
      questionType: 'NUMERIC',
      helpText: 'Birden fazla davalı olması dilekçe ve duruşma sayısını artırır.',
      affectedModifier: 'DAVALI_SAYISI',
      impactDescription: 'AAÜT Madde 3/2: Her ek davalı için ek ücret belirlenebilir.',
      defaultImpactPercent: 10
    },
    {
      id: 'ticaret_dava_degeri',
      question: 'Dava konusu alacak veya tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Ticari alacak, sözleşmeden doğan tazminat vb. talep tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Dava değeri üzerinden kademeli nispi hesaplama yapılır.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'ticaret_bilirkisi',
      question: 'Teknik bilirkişi incelemesi (muhasebe, hesap denetimi vb.) gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Karmaşık ticari uyuşmazlıklarda bilirkişi raporu sıklıkla gerekir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi takibi ve rapor değerlendirmesi ek süreç gerektirir.',
      defaultImpactPercent: 15
    }
  ],

  // ============= DENİZCİLİK HUKUKU =============
  'Denizcilik Hukuku': [
    {
      id: 'deniz_gemi_haciz',
      question: 'Alacak için gemi üzerinde ihtiyati haciz uygulanması gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Gemi haczi, hızla ve ayrı bir başvuru ile yapılması gereken uzmanlık gerektiren bir işlemdir.',
      affectedModifier: 'ACIL_ISLEM',
      impactDescription: 'İhtiyati haciz işlemi AAÜT\'ye göre ayrı maktu ücrete tabidir.',
      defaultImpactPercent: 20
    },
    {
      id: 'deniz_uluslararasi',
      question: 'Uyuşmazlık yabancı bayraklı gemi veya yabancı taraf içeriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Yabancı bayrak veya taraf, yasal süreçleri karmaşıklaştırır.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Farklı hukuk uygulaması ve yabancı mahkeme kararlarının tanınması gerekebilir.',
      defaultImpactPercent: 25
    },
    {
      id: 'deniz_bilirkisi',
      question: 'Deniz kazası veya teknik bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Çatma veya makine arızası uyuşmazlıklarında denizcilik uzmanı bilirkişi raporları gerekir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik inceleme ve uzman bilirkişi süreci ek zaman gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'deniz_dava_degeri',
      question: 'Navlun, demuraj veya zarar talebi tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Taşıma ücreti (navlun), gecikme ücreti (demuraj) veya hasar tazminatı tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Talep tutarı üzerinden nispi hesaplama yapılır.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    }
  ],

  // ============= AİLE HUKUKU =============
  'Aile Hukuku': [
    {
      id: 'aile_bosanma_tur',
      question: 'Boşanma davası anlaşmalı mı yoksa çekişmeli mi olacak?',
      questionType: 'SELECT',
      options: [
        { value: 'anlasmali', label: 'Anlaşmalı Boşanma' },
        { value: 'cekismeli', label: 'Çekişmeli Boşanma' }
      ],
      helpText: 'Anlaşmalı boşanmalar genelde tek celsede sonuçlanırken, çekişmeli davalar uzun sürebilir.',
      affectedModifier: 'CEKISMELI_DAVA',
      impactDescription: 'Çekişmeli davalarda daha fazla hazırlık ve duruşma süreci gerekir.',
      defaultImpactPercent: 25
    },
    {
      id: 'aile_cocuk',
      question: 'Evlilikten ortak çocuk var mı, velayet/kişisel ilişki tartışmalı mı?',
      questionType: 'BOOLEAN',
      helpText: 'Çocuk varsa ve velayet konusunda anlaşmazlık bekleniyorsa dava daha karmaşık olacaktır.',
      affectedModifier: 'VELAYET_UYUSMAZLIGI',
      impactDescription: 'AAÜT İkinci Kısım Madde 6: Çocuk teslimi ve kişisel ilişki işlemleri ayrı ücrete tabidir.',
      defaultImpactPercent: 20
    },
    {
      id: 'aile_mal_paylasimi',
      question: 'Boşanmayla birlikte mal paylaşımı/tazminat talebi de var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Mal rejimi tasfiyesi veya maddi-manevi tazminat talepleri ek dava konusu olabilir.',
      affectedModifier: 'EK_DAVA',
      impactDescription: 'AAÜT Madde 8: Mal paylaşımı ayrı dava olarak nispi ücrete tabidir.',
      defaultImpactPercent: 20
    },
    {
      id: 'aile_mal_degeri',
      question: 'Mal paylaşımına konu toplam değer ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Evlilik içinde edinilmiş malların (ev, araç, banka hesapları vb.) toplam değeri.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Mal değeri üzerinden nispi ücret hesaplanır.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'aile_ziynet',
      question: 'Boşanmayla birlikte ziynet eşyası (düğün takıları) alacağı talebi var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Ziynet alacağı ayrı bir alacak davası olarak açılabilir.',
      affectedModifier: 'EK_DAVA',
      impactDescription: 'Ziynet alacağı davaları nispi ücrete tabidir.',
      defaultImpactPercent: 15
    }
  ],

  // ============= İCRA İFLAS HUKUKU =============
  'İcra İflas Hukuku': [
    {
      id: 'icra_takip_yolu',
      question: 'Alacak için nasıl bir yol izlenecek?',
      questionType: 'SELECT',
      options: [
        { value: 'ilamsiz', label: 'İlamsız İcra Takibi' },
        { value: 'ilamli', label: 'İlamlı İcra (Mahkeme Kararıyla)' },
        { value: 'kambiyo', label: 'Kambiyo Senedine Dayalı Takip' },
        { value: 'tahliye', label: 'Tahliye Talepli Takip' }
      ],
      helpText: 'Takip türüne göre AAÜT\'de farklı ücretler belirlenmiştir.',
      affectedModifier: 'TAKIP_TURU',
      impactDescription: 'AAÜT İkinci Kısım İkinci Bölüm: Takip türüne göre maktu ücret belirlenir.',
      defaultImpactPercent: 0
    },
    {
      id: 'icra_itiraz',
      question: 'Borca itiraz veya şikayet bekleniyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Borçlunun ödeme emrine itiraz edeceği öngörülüyorsa, itirazın kaldırılması davası açılacaktır.',
      affectedModifier: 'ITIRAZ_DAVA',
      impactDescription: 'AAÜT: İtirazın kaldırılması davası ayrı maktu ücrete tabidir.',
      defaultImpactPercent: 15
    },
    {
      id: 'icra_tahsilat',
      question: 'Borçlunun malvarlığı bilinmiyor veya tahsilat güç mü?',
      questionType: 'BOOLEAN',
      helpText: 'Hacze kabil mal bulunamaması durumunda ek araştırma ve işlem gerekebilir.',
      affectedModifier: 'TAHSILAT_GUCLUGU',
      impactDescription: 'Zorlu tahsilat süreçleri daha fazla emek ve takip gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'icra_alacak_tutari',
      question: 'Takip konusu alacak tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'AAÜT\'ye göre 56.250 TL\'ye kadar olan takiplerde maktu ücret uygulanır.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Madde 11: 56.250 TL üzerindeki takiplerde nispi hesaplama yapılır.',
      defaultImpactPercent: 0
    }
  ],

  // ============= TÜKETİCİ HUKUKU =============
  'Tüketici Hukuku': [
    {
      id: 'tuketici_deger',
      question: 'Uyuşmazlık konusu tutar ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Tutar, başvuru mercii (hakem heyeti veya mahkeme) belirlenmesinde önemlidir.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT\'ye göre tutar sınırına göre farklı asgari ücretler uygulanır.',
      defaultImpactPercent: 0
    },
    {
      id: 'tuketici_bilirkisi',
      question: 'Ayıplı mal/hizmet söz konusu mu? Teknik bilirkişi gerekir mi?',
      questionType: 'BOOLEAN',
      helpText: 'Ayıbın tespiti için bilirkişi incelemesi gereken karmaşık durumlar.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik inceleme ve bilirkişi raporu takibi ek süreç gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'tuketici_coklu',
      question: 'Dava, benzer şikayeti olan bir grup tüketici adına mı açılıyor?',
      questionType: 'BOOLEAN',
      helpText: 'Toplu davalar avukat için koordinasyon gerektirir.',
      affectedModifier: 'TOPLU_DAVA',
      impactDescription: 'Birden fazla müvekkil koordinasyonu ek iş yükü oluşturur.',
      defaultImpactPercent: 10
    },
    {
      id: 'tuketici_kredi_uyarlama',
      question: 'Kredi taksitlerinin veya faizinin uyarlanması davası mı?',
      questionType: 'BOOLEAN',
      helpText: 'Kredi uyarlama davaları AAÜT\'de özel maktu ücrete tabidir.',
      affectedModifier: 'KREDI_UYARLAMA',
      impactDescription: 'AAÜT İkinci Kısım Birinci Bölüm: Kredi uyarlama için 20.000 TL maktu ücret öngörülmüştür.',
      defaultImpactPercent: 0
    }
  ],

  // ============= CEZA HUKUKU =============
  'Ceza Hukuku': [
    {
      id: 'ceza_sorusturma',
      question: 'Soruşturma aşamasından itibaren (dava açılmadan önce) temsil gerekiyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'İddianame düzenlenmeden avukata ihtiyaç duyuluyorsa, hem soruşturma hem dava aşaması kapsamlı hizmet demektir.',
      affectedModifier: 'SORUSTURMA_DAHIL',
      impactDescription: 'AAÜT İkinci Kısım Madde 7: Soruşturma aşaması için ayrı maktu ücret belirlenmiştr.',
      defaultImpactPercent: 25
    },
    {
      id: 'ceza_tutuklu',
      question: 'Müvekkil tutuklu mu, tutukluluğa itiraz gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Tutuklu müvekkili temsil etmek, ek ziyaretler ve tutukluluk itirazı dilekçeleri gerektirir.',
      affectedModifier: 'TUTUKLULUK',
      impactDescription: 'Tutukluluk durumu ek çalışma ve cezaevi ziyaretleri gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'ceza_suc_sayisi',
      question: 'Birden fazla suç isnadı var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Birden çok suça ilişkin yargılama aynı dosyada yapılsa da her biri ayrı değerlendirme gerektirir.',
      affectedModifier: 'COK_SUC',
      impactDescription: 'Her ek suç için ayrı savunma hazırlanması gerekir.',
      defaultImpactPercent: 10
    },
    {
      id: 'ceza_magdur_sayisi',
      question: 'Birden fazla mağdur veya katılan var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Birden fazla katılanın bulunduğu karmaşık davalar daha fazla hazırlık gerektirir.',
      affectedModifier: 'COK_MAGDUR',
      impactDescription: 'Her katılan için ayrı iletişim ve duruşma süreci olabilir.',
      defaultImpactPercent: 10
    },
    {
      id: 'ceza_istinaf_temyiz',
      question: 'İstinaf veya temyiz aşaması da dahil mi?',
      questionType: 'SELECT',
      options: [
        { value: 'sadece_ilk', label: 'Sadece İlk Derece Mahkemesi' },
        { value: 'istinaf_dahil', label: 'İstinaf Dahil' },
        { value: 'temyiz_dahil', label: 'Temyiz Dahil' },
        { value: 'hepsi', label: 'Tüm Aşamalar' }
      ],
      helpText: 'AAÜT\'ye göre istinaf ve temyiz duruşmaları ayrı ücret gerektirir.',
      affectedModifier: 'UST_DERECE',
      impactDescription: 'AAÜT Madde 2/2: İstinaf 22.000-42.000 TL, Temyiz 40.000 TL ek ücret.',
      defaultImpactPercent: 0
    }
  ],

  // ============= İDARE HUKUKU =============
  'İdare Hukuku': [
    {
      id: 'idare_yurutme_durdurma',
      question: 'Dava açılırken yürütmeyi durdurma (yürürlüğün geçici olarak durması) talep edilecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'İdari işlemin dava süresince durmasını sağlamak için mahkemeden yürütmeyi durdurma kararı istenebilir.',
      affectedModifier: 'YURUTME_DURDURMA',
      impactDescription: 'Yürütmeyi durdurma talebi ek dilekçe ve bazen duruşma gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'idare_islem_sayisi',
      question: 'Kaç ayrı idari işlem/dosya iptali isteniyor?',
      questionType: 'NUMERIC',
      helpText: 'Bir dilekçede birden çok benzer idari işlem iptali talep edilebilir.',
      affectedModifier: 'COK_ISLEM',
      impactDescription: 'Her ilave işlem ayrı inceleme gerektirir.',
      defaultImpactPercent: 5
    },
    {
      id: 'idare_tazminat',
      question: 'İptal talepli davada, ayrıca maddi/manevi tazminat isteniyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Bu dava hem iptal hem tam yargı niteliği taşıyacaktır.',
      affectedModifier: 'TAM_YARGI',
      impactDescription: 'Tam yargı davalarında talep değeri üzerinden nispi hesaplama yapılabilir.',
      defaultImpactPercent: 0
    },
    {
      id: 'idare_tazminat_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'İdarenin işlemi nedeniyle uğranılan zarar tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'Tazminat kısmı için talep değerine göre nispi hesaplama yapılır.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'idare_durusma',
      question: 'Duruşma talep edilecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'İdari davalarda duruşma isteğe bağlıdır, duruşmalı davalar daha yüksek ücrete tabidir.',
      affectedModifier: 'DURUSMA_TALEBI',
      impactDescription: 'AAÜT: Duruşmalı idari davalar 40.000 TL, duruşmasız 30.000 TL.',
      defaultImpactPercent: 0
    }
  ],

  // ============= VERGİ HUKUKU =============
  'Vergi Hukuku': [
    {
      id: 'vergi_donem_sayisi',
      question: 'Kaç vergi dönemi için uyuşmazlık var?',
      questionType: 'NUMERIC',
      helpText: 'Birden fazla yıl/dönem için dava açılıyorsa her biri ayrı inceleme gerektirir.',
      affectedModifier: 'COK_DONEM',
      impactDescription: 'Her ek vergi dönemi için ek çalışma gerekir.',
      defaultImpactPercent: 5
    },
    {
      id: 'vergi_yurutme_durdurma',
      question: 'Yürütmeyi durdurma talep edilecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Vergi borcunun tahsilatının durdurulması için yürütmeyi durdurma istenebilir.',
      affectedModifier: 'YURUTME_DURDURMA',
      impactDescription: 'Yürütmeyi durdurma ek dilekçe ve takip gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'vergi_uzlasma',
      question: 'Vergi uzlaşma komisyonuna başvuru yapıldı mı?',
      questionType: 'BOOLEAN',
      helpText: 'Uzlaşma aşaması ayrı hukuki yardım gerektiren bir süreçtir.',
      affectedModifier: 'UZLASMA_ASAMASI',
      impactDescription: 'AAÜT Birinci Kısım İkinci Bölüm Madde 4: Uzlaşma komisyonu için 24.000 TL maktu ücret.',
      defaultImpactPercent: 0
    },
    {
      id: 'vergi_durusma',
      question: 'Duruşma talep edilecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Vergi davalarında duruşma isteğe bağlıdır.',
      affectedModifier: 'DURUSMA_TALEBI',
      impactDescription: 'AAÜT: Duruşmalı vergi davası 40.000 TL, duruşmasız 30.000 TL.',
      defaultImpactPercent: 0
    }
  ],

  // ============= FİKRİ MÜLKİYET HUKUKU =============
  'Fikri Mülkiyet Hukuku': [
    {
      id: 'fikri_tedbir',
      question: 'Davadan önce veya sırasında ihlalin durması için ihtiyati tedbir talep edilecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'İhlal devam ederken ürünlerin toplatılması veya kullanımın durdurulması için tedbir istenebilir.',
      affectedModifier: 'ACIL_ISLEM',
      impactDescription: 'AAÜT: Tedbir başvurusu duruşmalı ise ayrı ücrete tabidir.',
      defaultImpactPercent: 15
    },
    {
      id: 'fikri_tazminat',
      question: 'İhlal nedeniyle maddi veya manevi tazminat da talep edilecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Tazminat talebi nispi ücret hesaplaması gerektirir.',
      affectedModifier: 'TAZMINAT_TALEBI',
      impactDescription: 'Tazminat kısmı için talep değeri üzerinden nispi hesaplama yapılır.',
      defaultImpactPercent: 0
    },
    {
      id: 'fikri_tazminat_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'İhlal nedeniyle uğranılan zarar tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Tazminat tutarı üzerinden kademeli nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'fikri_bilirkisi',
      question: 'Teknik bilirkişi incelemesi (örn. patent karşılaştırması) gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Patent ve teknik konularda uzman bilirkişi raporları zorunludur.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik uzman bilirkişi süreçleri uzun yargılama gerektirir.',
      defaultImpactPercent: 15
    }
  ],

  // ============= GAYRİMENKUL HUKUKU =============
  'Gayrimenkul Hukuku': [
    {
      id: 'gayrimenkul_deger',
      question: 'Gayrimenkulün tahmini değeri ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Tapu iptali, tescil, izale-i şuyu gibi davalarda gayrimenkul değeri esas alınır.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Gayrimenkul değeri üzerinden nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'gayrimenkul_kesif',
      question: 'Mahallinde keşif yapılması gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Gayrimenkul davalarında çoğunlukla keşif zorunludur.',
      affectedModifier: 'KESIF',
      impactDescription: 'AAÜT: Keşif gibi avukatın bulunması gereken işlemler ek ücret gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'gayrimenkul_davali',
      question: 'Birden fazla malik veya hissedar var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Ortaklığın giderilmesi davalarında çok sayıda taraf olabilir.',
      affectedModifier: 'DAVALI_SAYISI',
      impactDescription: 'AAÜT Madde 3/2: Birden fazla taraf için ek ücret belirlenebilir.',
      defaultImpactPercent: 15
    },
    {
      id: 'gayrimenkul_bilirkisi',
      question: 'Gayrimenkul değerleme (ekspertiz) bilirkişisi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Değer tespiti için uzman bilirkişi raporu gerekir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi raporlarının takibi ve değerlendirmesi ek süreç gerektirir.',
      defaultImpactPercent: 15
    }
  ],

  // ============= MİRAS HUKUKU =============
  'Miras Hukuku': [
    {
      id: 'miras_tereke_degeri',
      question: 'Terekenin (miras mallarının) tahmini değeri ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Miras paylaşımı, tenkis gibi davalarda tereke değeri esas alınır.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Tereke değeri üzerinden nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'miras_mirasci_sayisi',
      question: 'Kaç mirasçı taraf var?',
      questionType: 'NUMERIC',
      helpText: 'Çok sayıda mirasçı olması süreci karmaşıklaştırır.',
      affectedModifier: 'DAVALI_SAYISI',
      impactDescription: 'Her mirasçı için ayrı iletişim ve koordinasyon gerekir.',
      defaultImpactPercent: 10
    },
    {
      id: 'miras_bilirkisi',
      question: 'Bilirkişi (değerleme, soy tespiti vb.) incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Tereke tespiti veya soybağı tespiti için bilirkişi gerekebilir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi süreçleri ek takip ve değerlendirme gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'miras_kesif',
      question: 'Gayrimenkul için keşif yapılması gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Miras malları arasında gayrimenkul varsa keşif gerekebilir.',
      affectedModifier: 'KESIF',
      impactDescription: 'Keşif avukatın katılımını gerektiren önemli bir aşamadır.',
      defaultImpactPercent: 15
    }
  ],

  // ============= SİGORTA HUKUKU =============
  'Sigorta Hukuku': [
    {
      id: 'sigorta_talep_tutari',
      question: 'Sigorta tazminat talebiniz ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Sigorta şirketinden talep edilen tazminat tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Talep tutarı üzerinden nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI']
    },
    {
      id: 'sigorta_tahkim',
      question: 'Sigorta Tahkim Komisyonuna mı başvurulacak?',
      questionType: 'BOOLEAN',
      helpText: 'Tahkim yolu mahkeme sürecinden farklı prosedür izler.',
      affectedModifier: 'TAHKIM',
      impactDescription: 'AAÜT Madde 17: Sigorta Tahkim Komisyonlarında özel kurallar uygulanır.',
      defaultImpactPercent: 0
    },
    {
      id: 'sigorta_bilirkisi',
      question: 'Hasar tespiti için teknik bilirkişi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Özellikle araç veya yapı hasarlarında bilirkişi incelemesi gerekir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi raporlarının takibi ve değerlendirmesi.',
      defaultImpactPercent: 15
    }
  ],

  // ============= MEDENİ HUKUK =============
  'Medeni Hukuk': [
    {
      id: 'medeni_dava_degeri',
      question: 'Dava konusu tazminat veya alacak tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Tazminat, sözleşme ihlali veya haksız fiil kaynaklı talep tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Talep tutarı üzerinden nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'medeni_davali_sayisi',
      question: 'Birden fazla davalı var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Müteselsil sorumluluk veya birden fazla sorumlu olması durumu.',
      affectedModifier: 'DAVALI_SAYISI',
      impactDescription: 'AAÜT Madde 3/2: Her davalı için ek ücret belirlenebilir.',
      defaultImpactPercent: 15
    },
    {
      id: 'medeni_bilirkisi',
      question: 'Bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Teknik veya uzmanlık gerektiren konularda bilirkişi raporu.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi süreçleri ek takip gerektirir.',
      defaultImpactPercent: 15
    }
  ]
};

// ============= GENEL EK FAKTÖRLER (TÜM UZMANLIKLARA UYGULANABİLİR) =============
export const GENERAL_QUESTIONS: ClientQuestion[] = [
  {
    id: 'genel_sehir_disi',
    question: 'Dava şehir dışında mı görülecek?',
    questionType: 'BOOLEAN',
    helpText: 'Avukatın şehir dışına seyahat etmesi gerektiğinde ek masraf oluşur.',
    affectedModifier: 'SEHIR_DISI',
    impactDescription: 'AAÜT Birinci Kısım Madde 2: Gidilen yerde hizmet için daha yüksek ücret.',
    defaultImpactPercent: 10
  },
  {
    id: 'genel_acil',
    question: 'Acil işlem (tedbir, haciz vb.) gerekiyor mu?',
    questionType: 'BOOLEAN',
    helpText: 'Süre kısıtlaması nedeniyle hızlı hareket edilmesi gereken durumlar.',
    affectedModifier: 'ACIL_ISLEM',
    impactDescription: 'Acil işlemler öncelikli çalışma ve hızlı müdahale gerektirir.',
    defaultImpactPercent: 15
  },
  {
    id: 'genel_dosya_hacmi',
    question: 'Dosya hacmi yüksek mi (çok sayıda belge, delil)?',
    questionType: 'BOOLEAN',
    helpText: 'Kapsamlı dosyalar daha fazla inceleme ve hazırlık süresi gerektirir.',
    affectedModifier: 'DOSYA_HACMI',
    impactDescription: 'AAÜT Madde 3: Avukatın emeği ve çabası göz önünde tutulur.',
    defaultImpactPercent: 10
  },
  {
    id: 'genel_teknik',
    question: 'Özel teknik bilgi veya uzmanlık gerektiren bir dosya mı?',
    questionType: 'BOOLEAN',
    helpText: 'Örneğin mühendislik, tıp, finans gibi alanlarda uzmanlık gerektiren durumlar.',
    affectedModifier: 'TEKNIK_UZMANLIK',
    impactDescription: 'AAÜT Madde 3: İşin önemi ve niteliği dikkate alınır.',
    defaultImpactPercent: 15
  }
];

// ============= HELPER: Uzmanlık alanına göre soruları getir =============
export function getQuestionsForSpecialization(specialization: string): ClientQuestion[] {
  const specializedQuestions = SPECIALIZATION_QUESTIONS[specialization] || [];
  return [...specializedQuestions, ...GENERAL_QUESTIONS];
}

// ============= HELPER: Sorudan modifier ID'yi al =============
export function getModifierFromQuestion(questionId: string): string | undefined {
  for (const questions of Object.values(SPECIALIZATION_QUESTIONS)) {
    const found = questions.find(q => q.id === questionId);
    if (found) return found.affectedModifier;
  }
  const generalFound = GENERAL_QUESTIONS.find(q => q.id === questionId);
  return generalFound?.affectedModifier;
}

// ============= AAUT ÖZEL BİLGİLER =============
export const AAUT_SPECIALIZATION_NOTES: Record<string, string> = {
  'İş Hukuku': 'AAÜT Madde 16: İş uyuşmazlıklarında arabuluculuk zorunlu dava şartıdır. Arabuluculuk aşaması için ayrı ücret uygulanır. Anlaşma sağlanırsa %25 artış.',
  'Ticaret Hukuku': 'Ticari davalar Asliye Ticaret Mahkemelerinde görülür. AAÜT\'de Asliye Mahkemesi tarifesi (45.000 TL) uygulanır.',
  'Aile Hukuku': 'AAÜT: Nafaka davalarında hükmolunan nafakanın bir yıllık tutarı üzerinden hesaplanır (Madde 9). Mal paylaşımı ayrı nispi ücrete tabidir.',
  'Ceza Hukuku': 'AAÜT İkinci Kısım: Ağır Ceza 65.000 TL, Asliye Ceza 45.000 TL, Sulh Ceza 18.000 TL, Soruşturma 11.000 TL maktu ücretler.',
  'İcra İflas Hukuku': 'AAÜT Madde 11: 56.250 TL\'ye kadar takiplerde maktu ücret (9.000 TL). Borçlu süresinde öderse %75\'i alınır.',
  'İdare Hukuku': 'AAÜT İkinci Kısım Madde 17: İdare Mahkemesi duruşmasız 30.000 TL, duruşmalı 40.000 TL. Tam yargı davalarında nispi hesaplama yapılabilir.',
  'Vergi Hukuku': 'AAÜT: Vergi Mahkemesi ücretleri İdare Mahkemesi ile aynıdır. Vergi uzlaşma komisyonu için ayrıca 24.000 TL maktu ücret.',
  'Tüketici Hukuku': 'AAÜT Madde 12: Tüketici hakem heyetlerinde nispi ücret, ancak en az 7.000 TL. Kredi uyarlama davaları 20.000 TL maktu.',
  'Gayrimenkul Hukuku': 'AAÜT: Tapu iptali, tescil, izale-i şuyu davaları gayrimenkul değeri üzerinden nispi hesaplama. Ortaklığın giderilmesi için 40.000 TL özel maktu ücret.',
  'Miras Hukuku': 'AAÜT: Tenkis ve miras paylaşımı davaları tereke değeri üzerinden nispi. Veraset ilamı, mirasın reddi gibi işlemler maktu ücrete tabi.',
  'Fikri Mülkiyet Hukuku': 'AAÜT İkinci Kısım Madde 12: Fikri ve Sınai Haklar Mahkemelerinde 55.000 TL maktu ücret. Tazminat talebi varsa ayrıca nispi hesaplama.',
  'Sigorta Hukuku': 'AAÜT Madde 17/2: Sigorta Tahkim Komisyonlarında talebi kısmen/tamamen reddedilenler aleyhine hesaplanan ücretin 1/5\'i.',
  'Denizcilik Hukuku': 'Deniz ticareti davaları Asliye Ticaret Mahkemelerinde görülür. Gemi haczi için ihtiyati tedbir ücreti ayrıca uygulanır.'
};

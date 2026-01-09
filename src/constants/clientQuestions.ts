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
  ],

  // ============= ULAŞTIRMA HUKUKU =============
  'Ulaştırma Hukuku': [
    {
      id: 'ulastirma_dava_degeri',
      question: 'Dava konusu tazminat veya hasar tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Trafik kazası, kargo hasarı vb. taleplerinin tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama yapılır.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'ulastirma_uluslararasi',
      question: 'Uluslararası taşımacılık unsuru var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Yurtdışı taşıma, CMR sözleşmesi gibi uluslararası unsurlar.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası mevzuat uygulaması ek uzmanlık gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'ulastirma_kesif',
      question: 'Kaza yerinde bilirkişi keşfi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Özellikle trafik kazalarında mahallinde keşif yapılabilir.',
      affectedModifier: 'KESIF',
      impactDescription: 'Keşif işlemi ek hazırlık ve katılım gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'ulastirma_sigorta',
      question: 'Yük sigorta sözleşmesi dahil mi?',
      questionType: 'BOOLEAN',
      helpText: 'Sigorta uyuşmazlığı da varsa dosya kapsamı genişler.',
      affectedModifier: 'SIGORTA_DAHIL',
      impactDescription: 'Sigorta hukuku boyutu ek çalışma gerektirir.',
      defaultImpactPercent: 5
    },
    {
      id: 'ulastirma_taraf',
      question: 'Taşıma şirketi mi yoksa bireysel kişi mi taraf?',
      questionType: 'SELECT',
      options: [
        { value: 'birey', label: 'Bireysel Kişi' },
        { value: 'sirket', label: 'Taşıma Şirketi' }
      ],
      helpText: 'Kurumsal taraf olması süreci etkileyebilir.',
      affectedModifier: 'KURUMSAL_TARAF',
      impactDescription: 'Kurumsal taraf söz konusu ise ek karmaşıklık.',
      defaultImpactPercent: 5
    },
    {
      id: 'ulastirma_bilirkisi',
      question: 'Bilirkişi (aktüer, hasar tespiti) incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Hasar hesaplaması veya kusur oranı tespiti için bilirkişi.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi raporu takibi ek süreç gerektirir.',
      defaultImpactPercent: 10
    }
  ],

  // ============= ENERJİ HUKUKU =============
  'Enerji Hukuku': [
    {
      id: 'enerji_dava_degeri',
      question: 'Dava konusu tutar (sözleşme değeri, tazminat) ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Enerji projeleri genellikle yüksek bedellidir.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Nispi hesaplama yapılır. Para içermeyen davalarda 40.000 TL maktu.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'enerji_epdk',
      question: 'Enerji Piyasası Denetleme Kurumu (EPDK) işlemi var mı?',
      questionType: 'BOOLEAN',
      helpText: 'EPDK kararlarına itiraz idari yargıda görülür.',
      affectedModifier: 'DUZENLEME_KURUMU',
      impactDescription: 'İdari yargı süreci ve düzenleyici kurum boyutu.',
      defaultImpactPercent: 10
    },
    {
      id: 'enerji_uluslararasi',
      question: 'Uluslararası enerji şirketi tarafı mı?',
      questionType: 'BOOLEAN',
      helpText: 'Yabancı yatırımcı veya şirket söz konusu mu?',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası unsur ek uzmanlık gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'enerji_kesif',
      question: 'Tesis yeri keşif gerekir mi?',
      questionType: 'BOOLEAN',
      helpText: 'Santral veya enerji tesisi için mahallinde inceleme.',
      affectedModifier: 'KESIF',
      impactDescription: 'Keşif işlemi ek hazırlık ve katılım gerektirir.',
      defaultImpactPercent: 8
    },
    {
      id: 'enerji_kamu_ozel',
      question: 'Kamu-özel ortaklığı var mı?',
      questionType: 'BOOLEAN',
      helpText: 'PPP modeli veya kamu ihalesi içeren projeler.',
      affectedModifier: 'KAMU_OZEL',
      impactDescription: 'Kamu hukuku boyutu ek karmaşıklık getirir.',
      defaultImpactPercent: 12
    },
    {
      id: 'enerji_bilirkisi',
      question: 'Teknik bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Enerji projeleri teknik uzmanlık gerektirir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi raporu takibi.',
      defaultImpactPercent: 10
    }
  ],

  // ============= ÇEVRE HUKUKU =============
  'Çevre Hukuku': [
    {
      id: 'cevre_dava_degeri',
      question: 'Çevresel tazminat talebi tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Kirlenme veya zarar nedeniyle talep edilen tazminat.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'cevre_idari_ceza',
      question: 'Çevre cezası iptali davası mı (idari para cezası)?',
      questionType: 'BOOLEAN',
      helpText: 'ÇED iptali veya idari para cezası itirazları.',
      affectedModifier: 'IDARI_YARGI',
      impactDescription: 'AAÜT: İdari yargı duruşmasız 30.000 TL maktu.',
      defaultImpactPercent: 0
    },
    {
      id: 'cevre_bilirkisi',
      question: 'Çevresel etki bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Kirlilik ölçümü, çevresel hasar tespiti vb.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi raporu takibi.',
      defaultImpactPercent: 15
    },
    {
      id: 'cevre_kesif',
      question: 'Mahallinde keşif yapılması gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Kirlenme alanında inceleme gerekebilir.',
      affectedModifier: 'KESIF',
      impactDescription: 'Keşif işlemi ek hazırlık gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'cevre_uluslararasi',
      question: 'Uluslararası çevre sözleşmeleri devrede mi?',
      questionType: 'BOOLEAN',
      helpText: 'Sınır ötesi kirlenme veya uluslararası anlaşmalar.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası hukuk boyutu ek uzmanlık gerektirir.',
      defaultImpactPercent: 10
    }
  ],

  // ============= SAĞLIK HUKUKU =============
  'Sağlık Hukuku': [
    {
      id: 'saglik_dava_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Maddi ve manevi tazminat toplam tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'saglik_bilirkisi',
      question: 'Uzman bilirkişi raporu gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Tıbbi hata tespiti için ATK veya uzman görüşü.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Tıbbi bilirkişi süreçleri uzun ve detaylıdır.',
      defaultImpactPercent: 20
    },
    {
      id: 'saglik_ciddi_sonuc',
      question: 'Dava ölüm veya ciddi sakatlık içeriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Ölüm veya kalıcı sakatlık durumları daha karmaşıktır.',
      affectedModifier: 'CIDDI_SONUC',
      impactDescription: 'Ciddi sonuçlar daha kapsamlı çalışma gerektirir.',
      defaultImpactPercent: 25
    },
    {
      id: 'saglik_kamu',
      question: 'Kamu kurumu (devlet hastanesi) mı taraf?',
      questionType: 'BOOLEAN',
      helpText: 'Devlet hastanesi ise idari yargı süreci geçerli.',
      affectedModifier: 'KAMU_KURUMU',
      impactDescription: 'İdari yargı farklı prosedür izler.',
      defaultImpactPercent: 10
    },
    {
      id: 'saglik_yabanci',
      question: 'Yabancı hekim veya hastane mi?',
      questionType: 'BOOLEAN',
      helpText: 'Sağlık turizmi kapsamında yabancı unsur.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası unsur ek karmaşıklık getirir.',
      defaultImpactPercent: 15
    }
  ],

  // ============= TIBBİ MALPRAKTİS =============
  'Tıbbi Malpraktis': [
    {
      id: 'malpraktis_dava_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Maddi ve manevi tazminat toplam tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'malpraktis_bilirkisi',
      question: 'Adli Tıp Kurumu veya uzman bilirkişi raporu gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Tıbbi hata tespiti için mutlaka bilirkişi gerekir.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'ATK süreçleri uzun zaman alabilir.',
      defaultImpactPercent: 15
    },
    {
      id: 'malpraktis_ciddi_sonuc',
      question: 'Dava ölüm veya ciddi sakatlık içeriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Ölüm veya kalıcı sakatlık durumları.',
      affectedModifier: 'CIDDI_SONUC',
      impactDescription: 'Ciddi sonuçlar daha kapsamlı çalışma gerektirir.',
      defaultImpactPercent: 20
    },
    {
      id: 'malpraktis_ceza',
      question: 'Ceza davası da açılacak mı (taksirle yaralama/öldürme)?',
      questionType: 'BOOLEAN',
      helpText: 'TCK md.85, 89 kapsamında ceza davası.',
      affectedModifier: 'CEZA_DAVASI',
      impactDescription: 'AAÜT: Asliye Ceza 45.000 TL maktu ücret.',
      defaultImpactPercent: 10
    },
    {
      id: 'malpraktis_kamu',
      question: 'Devlet hastanesi mi (idari yargı)?',
      questionType: 'BOOLEAN',
      helpText: 'Kamu hastanesi ise tam yargı davası açılır.',
      affectedModifier: 'KAMU_KURUMU',
      impactDescription: 'İdari yargı farklı prosedür izler.',
      defaultImpactPercent: 10
    }
  ],

  // ============= SPOR HUKUKU =============
  'Spor Hukuku': [
    {
      id: 'spor_dava_degeri',
      question: 'Sözleşme/tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Sporcu sözleşmesi veya tazminat talebi tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Sözleşme değeri üzerinden ~%15.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'spor_uluslararasi',
      question: 'Uluslararası federasyon mu taraf? (FIFA, UEFA, CAS)',
      questionType: 'BOOLEAN',
      helpText: 'FIFA, UEFA veya Spor Tahkim Mahkemesi (CAS) süreci.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası spor hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 20
    },
    {
      id: 'spor_yuksek_bedel',
      question: 'Sporcu sözleşmesinde yüksek meblağ var mı? (>5 milyon TL)',
      questionType: 'BOOLEAN',
      helpText: 'Profesyonel sporcularda yüksek sözleşme bedelleri.',
      affectedModifier: 'YUKSEK_BEDEL',
      impactDescription: 'Yüksek bedelli sözleşmeler daha dikkatli çalışma gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'spor_disiplin',
      question: 'Kulüp içi disiplin süreci dahil mi?',
      questionType: 'BOOLEAN',
      helpText: 'Federasyon cezasına itiraz veya disiplin süreci.',
      affectedModifier: 'DISIPLIN_SURECI',
      impactDescription: 'Disiplin süreçleri ayrı hazırlık gerektirir.',
      defaultImpactPercent: 8
    },
    {
      id: 'spor_tahkim',
      question: 'Tahkim süreci mi yürütülecek?',
      questionType: 'BOOLEAN',
      helpText: 'Spor Tahkim Kurulu veya CAS başvurusu.',
      affectedModifier: 'TAHKIM',
      impactDescription: 'AAÜT Madde 17/3: SGM Tahkim Kurulu için idare mahkemesi ücreti.',
      defaultImpactPercent: 12
    }
  ],

  // ============= TELİF HUKUKU =============
  'Telif Hukuku': [
    {
      id: 'telif_dava_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Telif ihlali nedeniyle uğranılan zarar.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Tazminat için nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'telif_uluslararasi',
      question: 'Uluslararası tescil veya koruma var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Birden fazla ülkede tescil veya ihlal durumu.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası telif hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'telif_coklu_eser',
      question: 'Toplu hak ihlali mi? (birden fazla eser)',
      questionType: 'BOOLEAN',
      helpText: 'Birden fazla eserin izinsiz kullanımı.',
      affectedModifier: 'COKLU_IHLAL',
      impactDescription: 'Her eser için ayrı değerlendirme gerekir.',
      defaultImpactPercent: 10
    },
    {
      id: 'telif_bilirkisi',
      question: 'Önceki bilirkişi incelemesi yapılmış mı?',
      questionType: 'BOOLEAN',
      helpText: 'Eser benzerliği tespiti için bilirkişi.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi süreçleri ek takip gerektirir.',
      defaultImpactPercent: 7
    },
    {
      id: 'telif_ticari_zarar',
      question: 'Ticari zarar iddiası var mı?',
      questionType: 'BOOLEAN',
      helpText: 'İhlalin ticari kayba yol açması durumu.',
      affectedModifier: 'TICARI_ZARAR',
      impactDescription: 'Ticari zarar hesaplaması ek çalışma gerektirir.',
      defaultImpactPercent: 12
    }
  ],

  // ============= PATENT HUKUKU =============
  'Patent Hukuku': [
    {
      id: 'patent_dava_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Patent ihlali nedeniyle uğranılan zarar.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT: Fikri ve Sınai Haklar Mah. 55.000 TL + tazminat için nispi.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'patent_uluslararasi',
      question: 'Uluslararası patent tescili var mı? (PCT, EPO)',
      questionType: 'BOOLEAN',
      helpText: 'Birden fazla ülkede patent koruması.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası patent hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'patent_bilirkisi',
      question: 'Teknik bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Patent karşılaştırması için teknik uzman.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi süreçleri uzun sürebilir.',
      defaultImpactPercent: 15
    },
    {
      id: 'patent_uzmanlik',
      question: 'Özel teknik uzmanlık gerektiriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'İlaç, kimya, elektronik gibi özel alanlar.',
      affectedModifier: 'TEKNIK_UZMANLIK',
      impactDescription: 'Teknik alanda derinlemesine bilgi gerektirir.',
      defaultImpactPercent: 20
    }
  ],

  // ============= MARKA HUKUKU =============
  'Marka Hukuku': [
    {
      id: 'marka_dava_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Marka ihlali nedeniyle uğranılan zarar.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT: Fikri ve Sınai Haklar Mah. 55.000 TL + tazminat için nispi.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'marka_uluslararasi',
      question: 'Uluslararası marka tescili var mı? (Madrid Protokolü)',
      questionType: 'BOOLEAN',
      helpText: 'Birden fazla ülkede marka koruması.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası marka hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'marka_bilirkisi',
      question: 'Marka karışıklığı için bilirkişi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Benzerlik ve iltibas tespiti.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Bilirkişi raporu takibi ek süreç gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'marka_coklu',
      question: 'Birden fazla markanın ihlali mi söz konusu?',
      questionType: 'BOOLEAN',
      helpText: 'Birden fazla markaya tecavüz.',
      affectedModifier: 'COKLU_IHLAL',
      impactDescription: 'Her marka için ayrı değerlendirme.',
      defaultImpactPercent: 10
    }
  ],

  // ============= REKABET HUKUKU =============
  'Rekabet Hukuku': [
    {
      id: 'rekabet_dava_degeri',
      question: 'Haksız rekabet kaynaklı zarar talebi ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Haksız rekabet nedeniyle uğranılan maddi zarar.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'rekabet_kurul',
      question: 'Rekabet Kurulu kararı var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Rekabet Kurumu soruşturması veya kararı.',
      affectedModifier: 'KURUL_KARARI',
      impactDescription: 'İdari yargı süreci gerektirebilir.',
      defaultImpactPercent: 10
    },
    {
      id: 'rekabet_yuksek_zarar',
      question: 'Yüksek maddi zarar iddiası var mı? (>1 milyon TL)',
      questionType: 'BOOLEAN',
      helpText: 'Büyük ölçekli zarar iddiaları.',
      affectedModifier: 'YUKSEK_BEDEL',
      impactDescription: 'Yüksek tutarlı davalar daha dikkatli çalışma gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'rekabet_reklam',
      question: 'Reklam veya marka alanında ihlal mi?',
      questionType: 'BOOLEAN',
      helpText: 'Yanıltıcı reklam veya marka ihlali boyutu.',
      affectedModifier: 'REKLAM_IHLALI',
      impactDescription: 'Reklam hukuku boyutu ek inceleme gerektirir.',
      defaultImpactPercent: 8
    },
    {
      id: 'rekabet_yerinde',
      question: 'Yerinde inceleme talebi olacak mı?',
      questionType: 'BOOLEAN',
      helpText: 'Şirket tesislerinde inceleme.',
      affectedModifier: 'YERINDE_INCELEME',
      impactDescription: 'Yerinde inceleme koordinasyon gerektirir.',
      defaultImpactPercent: 5
    }
  ],

  // ============= BİLİŞİM HUKUKU =============
  'Bilişim Hukuku': [
    {
      id: 'bilisim_dava_degeri',
      question: 'Kişisel veri ihlali kaynaklı tazminat talebi ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'KVKK kapsamında tazminat talebi.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'bilisim_ceza',
      question: 'Bilişim suçu savunması mı? (TCK 243-246)',
      questionType: 'BOOLEAN',
      helpText: 'Siber suçlar kapsamında ceza davası.',
      affectedModifier: 'CEZA_DAVASI',
      impactDescription: 'AAÜT: Asliye Ceza 45.000 TL maktu ücret.',
      defaultImpactPercent: 0
    },
    {
      id: 'bilisim_5651',
      question: 'İnternet içeriğine erişim engelleme başvurusu mu?',
      questionType: 'BOOLEAN',
      helpText: '5651 sayılı Kanun madde 9 başvurusu.',
      affectedModifier: 'ERISIM_ENGEL',
      impactDescription: 'AAÜT: Sulh Hukuk/Asliye tedbir 30.000 TL.',
      defaultImpactPercent: 0
    },
    {
      id: 'bilisim_bilirkisi',
      question: 'Dijital delil veya bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Siber güvenlik uzmanı veya dijital adli bilişim.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi süreçleri ek zaman alır.',
      defaultImpactPercent: 15
    },
    {
      id: 'bilisim_uluslararasi',
      question: 'Uluslararası veri transferi veya yabancı şirket mi?',
      questionType: 'BOOLEAN',
      helpText: 'GDPR veya yabancı veri koruma mevzuatı.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası veri hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 10
    }
  ],

  // ============= FİNANS HUKUKU =============
  'Finans Hukuku': [
    {
      id: 'finans_dava_degeri',
      question: 'Sözleşme uyuşmazlığı veya tazminat talebi ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Kredi, leasing veya yatırım uyuşmazlığı tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'finans_spk',
      question: 'SPK (Sermaye Piyasası Kurulu) işlemi var mı?',
      questionType: 'BOOLEAN',
      helpText: 'SPK yaptırımlarına itiraz veya soruşturma.',
      affectedModifier: 'DUZENLEME_KURUMU',
      impactDescription: 'İdari yargı süreci (40.000 TL maktu).',
      defaultImpactPercent: 0
    },
    {
      id: 'finans_bilirkisi',
      question: 'Mali bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Finansal hesaplama veya denetim.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Mali bilirkişi süreçleri ek takip gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'finans_uluslararasi',
      question: 'Uluslararası finans işlemi veya yabancı taraf var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Uluslararası kredi veya yatırım.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası finans hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 10
    }
  ],

  // ============= BANKACILIK HUKUKU =============
  'Bankacılık Hukuku': [
    {
      id: 'banka_dava_degeri',
      question: 'Kredi sözleşmesi veya tazminat talebi ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Kredi temerrüdü veya banka işlemi uyuşmazlığı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'banka_bddk',
      question: 'BDDK kararı iptali davası mı?',
      questionType: 'BOOLEAN',
      helpText: 'Bankacılık düzenleyici kurum işlemi.',
      affectedModifier: 'DUZENLEME_KURUMU',
      impactDescription: 'AAÜT: İdari yargı duruşmasız 30.000 TL.',
      defaultImpactPercent: 0
    },
    {
      id: 'banka_bilirkisi',
      question: 'Hesap incelemesi veya bilirkişi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Hesap hatası veya usulsüz işlem incelemesi.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Mali bilirkişi süreçleri ek takip gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'banka_uzmanlik',
      question: 'Özel bankacılık uzmanlığı gerektiriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Karmaşık finansal ürünler veya türev araçlar.',
      affectedModifier: 'TEKNIK_UZMANLIK',
      impactDescription: 'Bankacılık uzmanlığı ek çalışma gerektirir.',
      defaultImpactPercent: 15
    }
  ],

  // ============= GÜMRÜK HUKUKU =============
  'Gümrük Hukuku': [
    {
      id: 'gumruk_dava_degeri',
      question: 'Gümrük vergisi uyuşmazlık tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Tahakkuk edilen vergi veya ceza tutarı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'gumruk_ceza',
      question: 'Gümrük cezası iptali davası mı (idari para cezası)?',
      questionType: 'BOOLEAN',
      helpText: 'İdari para cezasına itiraz.',
      affectedModifier: 'IDARI_YARGI',
      impactDescription: 'AAÜT: İdari yargı duruşmasız 30.000 TL.',
      defaultImpactPercent: 0
    },
    {
      id: 'gumruk_kacakcilik',
      question: 'Kaçakçılık suçu davası mı? (5607 sayılı Kanun)',
      questionType: 'BOOLEAN',
      helpText: 'Gümrük kaçakçılığı ceza davası.',
      affectedModifier: 'CEZA_DAVASI',
      impactDescription: 'AAÜT: Ağır Ceza 65.000 TL maktu ücret.',
      defaultImpactPercent: 0
    },
    {
      id: 'gumruk_bilirkisi',
      question: 'Gümrük veya tarife bilirkişisi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'GTİP tespiti veya değer kontrolü.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi süreçleri ek takip gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'gumruk_uluslararasi',
      question: 'Uluslararası ticaret boyutu var mı?',
      questionType: 'BOOLEAN',
      helpText: 'İthalat/ihracat uyuşmazlığı.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Dış ticaret hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 5
    }
  ],

  // ============= DENİZCİLİK HUKUKU (GENİŞLETİLMİŞ) =============
  'Deniz Hukuku': [
    {
      id: 'deniz_dava_degeri',
      question: 'Navlun, tazminat veya alacak tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Gemi çatışması, navlun veya hasar tazminatı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'deniz_gemi_haciz',
      question: 'Gemi üzerinde ihtiyati haciz gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Gemi alacağı nedeniyle haciz işlemi.',
      affectedModifier: 'ACIL_ISLEM',
      impactDescription: 'Gemi haczi özel prosedür gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'deniz_uluslararasi',
      question: 'Yabancı bayraklı gemi veya yabancı taraf var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Uluslararası deniz hukuku uygulaması.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası unsur ek uzmanlık gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'deniz_bilirkisi',
      question: 'Denizcilik veya teknik bilirkişi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Gemi mühendisi veya denizcilik uzmanı.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi süreçleri ek zaman alır.',
      defaultImpactPercent: 15
    },
    {
      id: 'deniz_uzmanlik',
      question: 'Özel denizcilik uzmanlığı gerektiriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Gemi ipoteği, P&I kulübü vb. konular.',
      affectedModifier: 'TEKNIK_UZMANLIK',
      impactDescription: 'Denizcilik hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 20
    }
  ],

  // ============= HAVACILIK HUKUKU =============
  'Havacılık Hukuku': [
    {
      id: 'havacilik_dava_degeri',
      question: 'Tazminat veya sözleşme uyuşmazlık tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'Uçak kazası, yolcu hakları veya kiralama.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'havacilik_uluslararasi',
      question: 'Uluslararası havacılık sözleşmeleri devrede mi? (Montreal vb.)',
      questionType: 'BOOLEAN',
      helpText: 'Varşova/Montreal Sözleşmesi uygulaması.',
      affectedModifier: 'ULUSLARARASI',
      impactDescription: 'Uluslararası havacılık hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 20
    },
    {
      id: 'havacilik_bilirkisi',
      question: 'Havacılık veya teknik bilirkişi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Kaza incelemesi veya teknik değerlendirme.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi süreçleri ek zaman alır.',
      defaultImpactPercent: 15
    },
    {
      id: 'havacilik_uzmanlik',
      question: 'Özel havacılık uzmanlığı gerektiriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Uçak kiralama, slot hakları vb.',
      affectedModifier: 'TEKNIK_UZMANLIK',
      impactDescription: 'Havacılık hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 20
    }
  ],

  // ============= İNSAN HAKLARI HUKUKU =============
  'İnsan Hakları Hukuku': [
    {
      id: 'insan_haklari_dava_degeri',
      question: 'Talep edilen tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'İşkence, kötü muamele vb. nedeniyle tazminat.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: Manevi tazminat için nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'insan_haklari_aihm',
      question: 'AİHM (Avrupa İnsan Hakları Mahkemesi) başvurusu da olacak mı?',
      questionType: 'BOOLEAN',
      helpText: 'İç hukuk yolları tükendikten sonra AİHM başvurusu.',
      affectedModifier: 'AIHM_BASVURU',
      impactDescription: 'AİHM süreci ek uzmanlık ve uzun süre gerektirir.',
      defaultImpactPercent: 20
    },
    {
      id: 'insan_haklari_aym',
      question: 'AYM bireysel başvuru yapılacak mı?',
      questionType: 'BOOLEAN',
      helpText: 'Anayasa Mahkemesi bireysel başvuru.',
      affectedModifier: 'AYM_BASVURU',
      impactDescription: 'AAÜT: AYM bireysel başvuru duruşmasız 40.000 TL.',
      defaultImpactPercent: 0
    },
    {
      id: 'insan_haklari_iskence',
      question: 'Uzun tutukluluk süresi veya işkence iddiası var mı?',
      questionType: 'BOOLEAN',
      helpText: 'Ağır hak ihlali iddiaları.',
      affectedModifier: 'AGIR_IHLAL',
      impactDescription: 'Ciddi ihlaller kapsamlı çalışma gerektirir.',
      defaultImpactPercent: 25
    },
    {
      id: 'insan_haklari_kamu',
      question: 'Kamu görevlisi mi ihlal eden taraf?',
      questionType: 'BOOLEAN',
      helpText: 'Devlet memuru veya güvenlik gücü.',
      affectedModifier: 'KAMU_GOREVLISI',
      impactDescription: 'Kamu aleyhine dava farklı prosedür gerektirir.',
      defaultImpactPercent: 10
    }
  ],

  // ============= ANAYASA HUKUKU =============
  'Anayasa Hukuku': [
    {
      id: 'anayasa_aym',
      question: 'AYM bireysel başvuru mu yapılacak?',
      questionType: 'BOOLEAN',
      helpText: 'Anayasa Mahkemesi bireysel başvuru.',
      affectedModifier: 'AYM_BASVURU',
      impactDescription: 'AAÜT: AYM duruşmasız 40.000 TL, duruşmalı 80.000 TL.',
      defaultImpactPercent: 0
    },
    {
      id: 'anayasa_yuce_divan',
      question: 'Yüce Divan yargılaması mı?',
      questionType: 'BOOLEAN',
      helpText: 'Cumhurbaşkanı veya bakanlar hakkında yargılama.',
      affectedModifier: 'YUCE_DIVAN',
      impactDescription: 'AAÜT: Yüce Divan 120.000 TL maktu ücret.',
      defaultImpactPercent: 0
    },
    {
      id: 'anayasa_norm_denetimi',
      question: 'Norm denetimi (yasa iptali) davası mı?',
      questionType: 'BOOLEAN',
      helpText: 'Kanun veya KHK iptali talebi.',
      affectedModifier: 'NORM_DENETIMI',
      impactDescription: 'AAÜT: AYM diğer davalar 90.000 TL.',
      defaultImpactPercent: 0
    },
    {
      id: 'anayasa_uzmanlik',
      question: 'Özel anayasa hukuku uzmanlığı gerektiriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'Temel haklar veya anayasal yorum.',
      affectedModifier: 'TEKNIK_UZMANLIK',
      impactDescription: 'Anayasa hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 20
    }
  ],

  // ============= İNŞAAT HUKUKU =============
  'İnşaat Hukuku': [
    {
      id: 'insaat_dava_degeri',
      question: 'Sözleşme uyuşmazlığı veya tazminat tutarı ne kadar?',
      questionType: 'NUMERIC',
      helpText: 'İnşaat sözleşmesi, yapı ayıpları veya kat karşılığı.',
      affectedModifier: 'NISPI_HESAP',
      impactDescription: 'AAÜT Üçüncü Kısım: ~%15 oranında nispi hesaplama.',
      defaultImpactPercent: 0,
      applicableToFeeTypes: ['NISPI', 'MAKTU_OR_NISPI']
    },
    {
      id: 'insaat_bilirkisi',
      question: 'İnşaat veya teknik bilirkişi incelemesi gerekecek mi?',
      questionType: 'BOOLEAN',
      helpText: 'Yapı kusurları, metraj hesabı, iş artışı vb.',
      affectedModifier: 'BILIRKISI',
      impactDescription: 'Teknik bilirkişi süreçleri ek takip gerektirir.',
      defaultImpactPercent: 15
    },
    {
      id: 'insaat_kesif',
      question: 'Şantiyede veya binada keşif yapılacak mı?',
      questionType: 'BOOLEAN',
      helpText: 'Mahallinde inceleme ve keşif.',
      affectedModifier: 'KESIF',
      impactDescription: 'Keşif işlemi ek hazırlık ve katılım gerektirir.',
      defaultImpactPercent: 10
    },
    {
      id: 'insaat_davali',
      question: 'Birden fazla taraf var mı? (müteahhit, alt yüklenici vb.)',
      questionType: 'BOOLEAN',
      helpText: 'Çoklu taraf içeren uyuşmazlıklar.',
      affectedModifier: 'DAVALI_SAYISI',
      impactDescription: 'Her taraf için ayrı koordinasyon gerekir.',
      defaultImpactPercent: 5
    },
    {
      id: 'insaat_uzmanlik',
      question: 'Özel inşaat uzmanlığı gerektiriyor mu?',
      questionType: 'BOOLEAN',
      helpText: 'FIDIC, altyapı, özel yapı türleri.',
      affectedModifier: 'TEKNIK_UZMANLIK',
      impactDescription: 'İnşaat hukuku ek uzmanlık gerektirir.',
      defaultImpactPercent: 20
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
  'Denizcilik Hukuku': 'Deniz ticareti davaları Asliye Ticaret Mahkemelerinde görülür. Gemi haczi için ihtiyati tedbir ücreti ayrıca uygulanır.',
  'Ulaştırma Hukuku': 'Karayolu/demiryolu taşıma davaları Asliye Mahkemelerinde görülür. Uluslararası taşıma için CMR sözleşmesi uygulanabilir.',
  'Enerji Hukuku': 'EPDK kararlarına itiraz idari yargıda görülür (40.000 TL duruşmalı). Enerji projeleri nispi ücrete tabi olabilir.',
  'Çevre Hukuku': 'Çevre cezası iptali idari yargıda 30.000 TL maktu. Çevresel tazminat davaları nispi hesaplamaya tabidir.',
  'Sağlık Hukuku': 'Hasta hakları davaları 45.000 TL (Asliye). Devlet hastanesi için idari yargı, özel hastane için adli yargı geçerli.',
  'Tıbbi Malpraktis': 'Malpraktis tazminat davaları nispi, ceza davaları maktu (Asliye Ceza 45.000 TL). Bilirkişi zorunludur.',
  'Spor Hukuku': 'AAÜT Madde 17/3: SGM Tahkim Kurulu idare mahkemesi ücretine tabi. Uluslararası tahkim (CAS) ayrı değerlendirilir.',
  'Telif Hukuku': 'Fikri ve Sınai Haklar Mahkemesi 55.000 TL maktu. Tazminat talebi varsa nispi ücret de eklenir.',
  'Patent Hukuku': 'Fikri ve Sınai Haklar Mahkemesi 55.000 TL maktu. Teknik bilirkişi zorunludur.',
  'Marka Hukuku': 'Fikri ve Sınai Haklar Mahkemesi 55.000 TL maktu. İhlal ve hükümsüzlük davaları için aynı tarife.',
  'Rekabet Hukuku': 'Rekabet Kurulu kararı iptali idari yargıda 40.000 TL. Haksız rekabet davaları nispi hesaplamaya tabidir.',
  'Bilişim Hukuku': 'Bilişim suçları Asliye Ceza 45.000 TL. KVKK tazminat davaları nispi. Erişim engeli 30.000 TL maktu.',
  'Finans Hukuku': 'SPK kararı iptali idari yargıda 40.000 TL. Finans sözleşme uyuşmazlıkları nispi hesaplamaya tabidir.',
  'Bankacılık Hukuku': 'BDDK kararı iptali idari yargıda 30.000 TL. Kredi sözleşme davaları nispi hesaplamaya tabidir.',
  'Gümrük Hukuku': 'Gümrük cezası iptali idari yargıda 30.000 TL. Kaçakçılık davaları Ağır Ceza 65.000 TL maktu.',
  'Deniz Hukuku': 'Asliye Ticaret Mahkemesi 45.000 TL. Gemi ipoteği ve haczi için ihtiyati tedbir ücreti ayrıca uygulanır.',
  'Havacılık Hukuku': 'Asliye Ticaret/Hukuk Mahkemesi 45.000 TL. Montreal Sözleşmesi uluslararası davalarda geçerlidir.',
  'İnsan Hakları Hukuku': 'AAÜT: AYM bireysel başvuru duruşmasız 40.000 TL, duruşmalı 80.000 TL. AİHM ayrı değerlendirilir.',
  'Anayasa Hukuku': 'AAÜT: Yüce Divan 120.000 TL, AYM diğer davalar 90.000 TL, bireysel başvuru 40.000-80.000 TL.',
  'İnşaat Hukuku': 'Asliye Mahkemesi 45.000 TL. Kat karşılığı ve sözleşme davaları nispi hesaplamaya tabidir.'
};

// Dava/Dosya türleri ve iş akışları

export const LAWYER_ROLES = [
  { value: 'lawyer', label: 'Avukat (Vekil)' },
  { value: 'mediator', label: 'Arabulucu' },
  { value: 'reconciler', label: 'Uzlaştırmacı' },
] as const;

export const CASE_TYPES = [
  { value: 'civil_case', label: 'Hukuk Davası' },
  { value: 'execution', label: 'İcra Takibi' },
  { value: 'criminal', label: 'Ceza Dosyası' },
  { value: 'administrative', label: 'İdari Dava' },
  { value: 'mediation', label: 'Arabuluculuk' },
  { value: 'reconciliation', label: 'Uzlaştırma' },
] as const;

export const CASE_SUBTYPES: Record<string, { value: string; label: string }[]> = {
  civil_case: [
    { value: 'debt', label: 'Alacak Davası' },
    { value: 'divorce', label: 'Boşanma Davası' },
    { value: 'inheritance', label: 'Miras Davası' },
    { value: 'property', label: 'Tapu İptal ve Tescil' },
    { value: 'compensation', label: 'Tazminat Davası' },
    { value: 'contract', label: 'Sözleşme Davası' },
    { value: 'labor', label: 'İş Davası' },
    { value: 'consumer', label: 'Tüketici Davası' },
    { value: 'other', label: 'Diğer' },
  ],
  execution: [
    { value: 'general', label: 'Genel Haciz Yolu' },
    { value: 'mortgage', label: 'İpoteğin Paraya Çevrilmesi' },
    { value: 'pledge', label: 'Rehnin Paraya Çevrilmesi' },
    { value: 'bill', label: 'Kambiyo Senetleri' },
    { value: 'rental', label: 'Kira İcra Takibi' },
    { value: 'other', label: 'Diğer' },
  ],
  criminal: [
    { value: 'bodily_harm', label: 'Yaralama' },
    { value: 'threat', label: 'Tehdit' },
    { value: 'insult', label: 'Hakaret' },
    { value: 'theft', label: 'Hırsızlık' },
    { value: 'fraud', label: 'Dolandırıcılık' },
    { value: 'traffic', label: 'Trafik Suçları' },
    { value: 'other', label: 'Diğer' },
  ],
  administrative: [
    { value: 'cancellation', label: 'İptal Davası' },
    { value: 'full_remedy', label: 'Tam Yargı Davası' },
    { value: 'tax', label: 'Vergi Davası' },
    { value: 'disciplinary', label: 'Disiplin Davası' },
    { value: 'other', label: 'Diğer' },
  ],
  mediation: [
    { value: 'labor', label: 'İş Hukuku Arabuluculuk' },
    { value: 'commercial', label: 'Ticari Arabuluculuk' },
    { value: 'consumer', label: 'Tüketici Arabuluculuk' },
    { value: 'family', label: 'Aile Hukuku Arabuluculuk' },
    { value: 'other', label: 'Diğer' },
  ],
  reconciliation: [
    { value: 'theft', label: 'Hırsızlık' },
    { value: 'bodily_harm', label: 'Kasten Yaralama' },
    { value: 'threat', label: 'Tehdit' },
    { value: 'damage', label: 'Mala Zarar Verme' },
    { value: 'other', label: 'Diğer' },
  ],
};

// Dava türüne göre otomatik iş akışı adımları
export interface WorkflowStep {
  title: string;
  description: string;
  requiredDocuments: string[];
  isOptional: boolean;
}

export const DEFAULT_WORKFLOWS: Record<string, WorkflowStep[]> = {
  civil_case: [
    {
      title: 'Temsilin Kabulü',
      description: 'Vekaletname ve UYAP kaydı',
      requiredDocuments: ['Vekaletname', 'UYAP QR Kodlu Evrak'],
      isOptional: false,
    },
    {
      title: 'Dava / Cevap Dilekçesi',
      description: 'Ana dilekçenin hazırlanması ve sunulması',
      requiredDocuments: ['Dava Dilekçesi', 'Ekler'],
      isOptional: false,
    },
    {
      title: 'Delil Sunumu',
      description: 'Delillerin toplanması ve mahkemeye sunulması',
      requiredDocuments: ['Delil Listesi', 'Delil Belgeleri'],
      isOptional: false,
    },
    {
      title: 'Tanık Listesi',
      description: 'Tanık listesinin sunulması',
      requiredDocuments: ['Tanık Listesi'],
      isOptional: true,
    },
    {
      title: 'Bilirkişi / Keşif Süreci',
      description: 'Bilirkişi raporu ve keşif işlemleri',
      requiredDocuments: ['Bilirkişi Raporu', 'Keşif Tutanağı'],
      isOptional: true,
    },
    {
      title: 'Duruşma Notları',
      description: 'Duruşma takibi ve notlar',
      requiredDocuments: ['Duruşma Tutanağı'],
      isOptional: false,
    },
    {
      title: 'Son Beyanlar',
      description: 'Son beyan dilekçesi',
      requiredDocuments: ['Son Beyan Dilekçesi'],
      isOptional: false,
    },
    {
      title: 'Karar',
      description: 'Mahkeme kararı',
      requiredDocuments: ['Mahkeme Kararı'],
      isOptional: false,
    },
    {
      title: 'İstinaf / Temyiz',
      description: 'Kanun yolu başvurusu',
      requiredDocuments: ['İstinaf Dilekçesi', 'Temyiz Dilekçesi'],
      isOptional: true,
    },
  ],
  execution: [
    {
      title: 'Vekaletname',
      description: 'İcra vekaletnamesi alınması',
      requiredDocuments: ['İcra Vekaletnamesi'],
      isOptional: false,
    },
    {
      title: 'İcra Takip Talebi',
      description: 'İcra takibinin başlatılması',
      requiredDocuments: ['Takip Talebi', 'Dayanak Belge'],
      isOptional: false,
    },
    {
      title: 'Ödeme Emri Tebliği',
      description: 'Ödeme emrinin borçluya tebliği',
      requiredDocuments: ['Tebligat Parçası'],
      isOptional: false,
    },
    {
      title: 'Haciz İşlemleri',
      description: 'Mal varlığı araştırması ve haciz',
      requiredDocuments: ['Haciz Tutanağı', 'Mal Beyanı'],
      isOptional: true,
    },
    {
      title: 'Satış İşlemleri',
      description: 'Hacizli malların satışı',
      requiredDocuments: ['Satış Tutanağı'],
      isOptional: true,
    },
    {
      title: 'Tahsilat',
      description: 'Alacağın tahsili',
      requiredDocuments: ['Tahsilat Makbuzu'],
      isOptional: false,
    },
  ],
  criminal: [
    {
      title: 'Vekaletname',
      description: 'Ceza davası vekaletnamesi',
      requiredDocuments: ['Vekaletname'],
      isOptional: false,
    },
    {
      title: 'Soruşturma Aşaması',
      description: 'Savcılık soruşturması takibi',
      requiredDocuments: ['İfade Tutanağı', 'Savcılık Kararı'],
      isOptional: false,
    },
    {
      title: 'İddianame',
      description: 'İddianame tebliği ve inceleme',
      requiredDocuments: ['İddianame'],
      isOptional: false,
    },
    {
      title: 'Savunma Dilekçesi',
      description: 'Esas hakkında savunma',
      requiredDocuments: ['Savunma Dilekçesi'],
      isOptional: false,
    },
    {
      title: 'Delil Sunumu',
      description: 'Savunma delillerinin sunulması',
      requiredDocuments: ['Delil Listesi'],
      isOptional: true,
    },
    {
      title: 'Duruşma Notları',
      description: 'Duruşma takibi',
      requiredDocuments: ['Duruşma Tutanağı'],
      isOptional: false,
    },
    {
      title: 'Karar',
      description: 'Mahkeme kararı',
      requiredDocuments: ['Karar Sureti'],
      isOptional: false,
    },
    {
      title: 'İstinaf / Temyiz',
      description: 'Kanun yolu başvurusu',
      requiredDocuments: ['İstinaf/Temyiz Dilekçesi'],
      isOptional: true,
    },
  ],
  administrative: [
    {
      title: 'Vekaletname',
      description: 'İdari dava vekaletnamesi',
      requiredDocuments: ['Vekaletname'],
      isOptional: false,
    },
    {
      title: 'Dava Dilekçesi',
      description: 'İdari dava açılması',
      requiredDocuments: ['Dava Dilekçesi', 'İdari İşlem'],
      isOptional: false,
    },
    {
      title: 'Yürütmeyi Durdurma',
      description: 'Yürütmeyi durdurma talebi',
      requiredDocuments: ['YD Talep Dilekçesi'],
      isOptional: true,
    },
    {
      title: 'Savunma Dilekçesi',
      description: 'İdare savunmasına cevap',
      requiredDocuments: ['Cevap Dilekçesi'],
      isOptional: false,
    },
    {
      title: 'Duruşma',
      description: 'Duruşma takibi',
      requiredDocuments: ['Duruşma Tutanağı'],
      isOptional: true,
    },
    {
      title: 'Karar',
      description: 'Mahkeme kararı',
      requiredDocuments: ['Karar Sureti'],
      isOptional: false,
    },
    {
      title: 'İstinaf / Temyiz',
      description: 'Kanun yolu başvurusu',
      requiredDocuments: ['İstinaf/Temyiz Dilekçesi'],
      isOptional: true,
    },
  ],
  mediation: [
    {
      title: 'Başvuru',
      description: 'Arabuluculuk başvurusu',
      requiredDocuments: ['Başvuru Formu', 'Vekaletname'],
      isOptional: false,
    },
    {
      title: 'Taraf Bilgilendirme',
      description: 'Tarafların bilgilendirilmesi',
      requiredDocuments: ['Bilgilendirme Tutanağı'],
      isOptional: false,
    },
    {
      title: 'İlk Oturum',
      description: 'İlk arabuluculuk oturumu',
      requiredDocuments: ['Oturum Tutanağı'],
      isOptional: false,
    },
    {
      title: 'Müzakere Süreci',
      description: 'Müzakere oturumları',
      requiredDocuments: ['Oturum Tutanakları'],
      isOptional: false,
    },
    {
      title: 'Son Tutanak',
      description: 'Anlaşma veya anlaşamama tutanağı',
      requiredDocuments: ['Son Tutanak'],
      isOptional: false,
    },
  ],
  reconciliation: [
    {
      title: 'Görevlendirme',
      description: 'Uzlaştırmacı olarak görevlendirme',
      requiredDocuments: ['Görevlendirme Yazısı'],
      isOptional: false,
    },
    {
      title: 'Dosya İnceleme',
      description: 'Soruşturma dosyasının incelenmesi',
      requiredDocuments: ['Dosya Özeti'],
      isOptional: false,
    },
    {
      title: 'Taraf Davetleri',
      description: 'Tarafların davet edilmesi',
      requiredDocuments: ['Davet Yazıları', 'Tebligat'],
      isOptional: false,
    },
    {
      title: 'Uzlaşma Görüşmesi',
      description: 'Uzlaştırma görüşmesi',
      requiredDocuments: ['Görüşme Tutanağı'],
      isOptional: false,
    },
    {
      title: 'Uzlaşma Raporu',
      description: 'Uzlaşma raporu hazırlanması',
      requiredDocuments: ['Uzlaşma Raporu'],
      isOptional: false,
    },
    {
      title: 'Savcılığa Gönderim',
      description: 'Raporun savcılığa gönderilmesi',
      requiredDocuments: ['Teslim Tutanağı'],
      isOptional: false,
    },
  ],
};

// ============================================================================
// ALT TÜRE ÖZEL İŞ AKIŞLARI (Türk Usul Hukukuna Göre)
// Kaynak: HMK, İİK, CMK, İYUK, UYAP Avukat Portal akışları, TBB rehberleri
// ============================================================================

export const SUBTYPE_WORKFLOWS: Record<string, Record<string, WorkflowStep[]>> = {
  // ---------------------------------------------------------------------------
  // FAZ 1 — HUKUK DAVALARI (civil_case)
  // ---------------------------------------------------------------------------
  civil_case: {
    // 1) ALACAK DAVASI (HMK genel yargılama usulü)
    debt: [
      {
        title: 'Vekaletname & UYAP Kaydı',
        description: 'Genel dava vekaletnamesi alınması ve UYAP üzerinden vekalet kaydı',
        requiredDocuments: ['Vekaletname', 'Baro Pulu', 'Kimlik Fotokopisi'],
        isOptional: false,
      },
      {
        title: 'Alacak Belgelerinin Toplanması',
        description: 'Fatura, sözleşme, çek/senet, dekont, e-yazışma vb. delil derlemesi',
        requiredDocuments: ['Fatura', 'Sözleşme', 'Çek/Senet', 'Banka Dekontu', 'Yazışmalar'],
        isOptional: false,
      },
      {
        title: 'İhtarname Çekilmesi',
        description: 'Noter aracılığıyla temerrüt ihtarnamesinin keşidesi (zorunlu olmasa da temerrüt için kritik)',
        requiredDocuments: ['Noter İhtarnamesi', 'Tebligat Parçası'],
        isOptional: true,
      },
      {
        title: 'Dava Dilekçesi & Harç Yatırma',
        description: 'Asliye Hukuk / Asliye Ticaret Mahkemesine dava dilekçesi sunumu, başvurma + nispi karar harcı',
        requiredDocuments: ['Dava Dilekçesi', 'Harç Makbuzu', 'Delil Listesi', 'Vekalet Sureti'],
        isOptional: false,
      },
      {
        title: 'Tensip Zaptı',
        description: 'Mahkemenin tensip kararının UYAP üzerinden takibi',
        requiredDocuments: ['Tensip Zaptı'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi (Karşı Taraf)',
        description: 'Davalının 2 hafta içinde sunması gereken cevap dilekçesinin incelenmesi',
        requiredDocuments: ['Cevap Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Cevaba Cevap Dilekçesi',
        description: 'HMK m.136 — davacının ikinci dilekçesi (2 hafta içinde)',
        requiredDocuments: ['Cevaba Cevap Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İkinci Cevap Dilekçesi',
        description: 'Davalının ikinci cevap dilekçesi',
        requiredDocuments: ['İkinci Cevap Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Ön İnceleme Duruşması',
        description: 'HMK m.137-142 — uyuşmazlık konularının tespiti, sulh teşviki, delil tespiti',
        requiredDocuments: ['Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Tahkikat — Bilirkişi İncelemesi',
        description: 'Mali bilirkişi raporu (alacak hesabı, faiz hesabı)',
        requiredDocuments: ['Bilirkişi Raporu', 'Bilirkişi Ücreti Dekontu'],
        isOptional: true,
      },
      {
        title: 'Tahkikat — Tanık Dinleme',
        description: 'Tanıkların dinlenmesi (varsa)',
        requiredDocuments: ['Tanık Listesi', 'Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Sözlü Yargılama & Esas Hakkında Beyan',
        description: 'Tarafların son beyanlarını sunması',
        requiredDocuments: ['Esas Hakkında Beyan Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Karar (Kısa Karar)',
        description: 'Hâkimin hüküm fıkrasını açıklaması',
        requiredDocuments: ['Kısa Karar Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Gerekçeli Karar',
        description: 'Gerekçeli kararın UYAP\'a yüklenmesi ve tebliği',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf Başvurusu',
        description: 'BAM\'a istinaf başvurusu (tebliğden itibaren 2 hafta)',
        requiredDocuments: ['İstinaf Dilekçesi', 'İstinaf Harcı Makbuzu'],
        isOptional: true,
      },
      {
        title: 'Temyiz / Karar Düzeltme',
        description: 'Yargıtay temyiz başvurusu (parasal sınır üstünde)',
        requiredDocuments: ['Temyiz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İlamlı İcra Takibi',
        description: 'Kesinleşen kararla ilamlı icra başlatılması',
        requiredDocuments: ['İlam', 'İcra Takip Talebi'],
        isOptional: true,
      },
    ],

    // 2) BOŞANMA DAVASI (Aile Mahkemesi)
    divorce: [
      {
        title: 'Aile Mahkemesi Vekaletnamesi',
        description: 'Boşanma davaları için özel yetkili vekaletname (boşanma yetkisi açıkça yazılmalı)',
        requiredDocuments: ['Boşanma Vekaletnamesi', 'Nüfus Kayıt Örneği'],
        isOptional: false,
      },
      {
        title: 'Anlaşmalı / Çekişmeli Tespiti',
        description: 'Müvekkil ile görüşme: anlaşmalı boşanma protokolü hazırlığı veya çekişmeli dava stratejisi',
        requiredDocuments: ['Müvekkil Görüşme Notu', 'Anlaşma Protokolü Taslağı'],
        isOptional: false,
      },
      {
        title: 'Dava Dilekçesi (TMK m.166)',
        description: 'Aile Mahkemesine boşanma dilekçesi — anlaşmalı (m.166/3) veya çekişmeli (m.166/1, m.161-165)',
        requiredDocuments: ['Dava Dilekçesi', 'Nüfus Kayıt Örneği', 'Evlilik Cüzdanı Sureti', 'Harç Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Tedbir Talepleri',
        description: 'Tedbir nafakası, geçici velayet, kişisel ilişki, mal kaçırmayı önleme tedbirleri',
        requiredDocuments: ['Tedbir Talep Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Tensip & İlk Duruşma Günü',
        description: 'Mahkemenin tensip kararı, duruşma gününün UYAP üzerinden takibi',
        requiredDocuments: ['Tensip Zaptı'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi',
        description: 'Davalı eşin cevap dilekçesi (çekişmeli davada)',
        requiredDocuments: ['Cevap Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Tarafların Bizzat Dinlenmesi',
        description: 'Anlaşmalı boşanmada tarafların hâkim huzurunda bizzat beyanı zorunlu (TMK m.166/3)',
        requiredDocuments: ['Tarafların Beyan Tutanağı', 'İmzalı Anlaşma Protokolü'],
        isOptional: false,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Çekişmeli boşanmada kusur ispatı için tanık beyanları',
        requiredDocuments: ['Tanık Listesi', 'Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Sosyal İnceleme / Pedagog Raporu',
        description: 'Müşterek çocuk varsa velayet için uzman raporu (psikolog/pedagog/sosyal hizmet uzmanı)',
        requiredDocuments: ['Sosyal İnceleme Raporu'],
        isOptional: true,
      },
      {
        title: 'Karar (Boşanma Hükmü)',
        description: 'Mahkemenin boşanma, velayet, nafaka, mal rejimi kararı',
        requiredDocuments: ['Kısa Karar', 'Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'Kesinleşme Şerhi',
        description: 'Karar kesinleştikten sonra mahkemeden kesinleşme şerhi alınması',
        requiredDocuments: ['Kesinleşme Şerhli Karar'],
        isOptional: false,
      },
      {
        title: 'Nüfusa Tescil',
        description: 'Boşanma kararının nüfus müdürlüğüne bildirilmesi (mahkemece resen yapılır, takibi avukatın)',
        requiredDocuments: ['Nüfus Tescil Yazısı', 'Yeni Nüfus Kayıt Örneği'],
        isOptional: false,
      },
      {
        title: 'İstinaf (Çekişmeli ise)',
        description: 'BAM\'a istinaf başvurusu (2 hafta içinde)',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
    ],

    // 3) MİRAS DAVASI
    inheritance: [
      {
        title: 'Vekaletname (Veraset Yetkili)',
        description: 'Veraset işlemlerini içeren özel yetkili vekaletname',
        requiredDocuments: ['Vekaletname', 'Vekil Edenin Kimlik Sureti'],
        isOptional: false,
      },
      {
        title: 'Mirasçılık Belgesi (Veraset İlamı)',
        description: 'Sulh Hukuk Mahkemesi veya noterden mirasçılık belgesi alınması',
        requiredDocuments: ['Mirasçılık Belgesi', 'Nüfus Kayıt Örneği', 'Ölüm Belgesi'],
        isOptional: false,
      },
      {
        title: 'Tereke Tespit Davası',
        description: 'Murisin malvarlığının tespiti için Sulh Hukuk\'ta tereke tespit talebi',
        requiredDocuments: ['Tereke Tespit Dilekçesi', 'Tereke Defteri'],
        isOptional: true,
      },
      {
        title: 'Tapu / Banka / Araç Kayıt Araştırması',
        description: 'Murise ait tapu, banka hesabı, araç, şirket payı vb. mal varlığı araştırması',
        requiredDocuments: ['Tapu Kayıtları', 'Banka Bakiye Yazıları', 'Araç Tescil Belgesi'],
        isOptional: false,
      },
      {
        title: 'Veraset ve İntikal Vergisi Beyannamesi',
        description: 'Vergi dairesine veraset beyannamesi sunumu (zorunlu)',
        requiredDocuments: ['Veraset Beyannamesi', 'Vergi Tahakkuk Belgesi'],
        isOptional: false,
      },
      {
        title: 'Dava Dilekçesi',
        description: 'İzale-i şüyu (ortaklığın giderilmesi) / Tenkis / Mirasta İade / Muris Muvazaası davası',
        requiredDocuments: ['Dava Dilekçesi', 'Mirasçılık Belgesi', 'Tapu Kayıtları', 'Harç Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Cevap & Ön İnceleme',
        description: 'Davalı mirasçıların cevap dilekçesi ve ön inceleme duruşması',
        requiredDocuments: ['Cevap Dilekçesi', 'Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Keşif',
        description: 'Taşınmaz üzerinde mahkeme heyetiyle keşif yapılması',
        requiredDocuments: ['Keşif Tutanağı', 'Keşif Avansı Dekontu'],
        isOptional: true,
      },
      {
        title: 'Bilirkişi (Kıymet Takdiri)',
        description: 'Taşınmazların değerinin tespiti için bilirkişi raporu',
        requiredDocuments: ['Bilirkişi Raporu', 'Kıymet Takdir Raporu'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'Aynen taksim, satış suretiyle paylaşma veya tenkis kararı',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'Satış Memurluğu / İcra (İzale-i Şüyu için)',
        description: 'Aynen taksim mümkün değilse satış memurluğu üzerinden satış',
        requiredDocuments: ['Satış İlanı', 'Satış Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Tapu Tescili / Para Paylaşımı',
        description: 'Kararın tapuya tescili veya satış bedelinin mirasçılara paylaştırılması',
        requiredDocuments: ['Tescil Yazısı', 'Paylaşım Tutanağı'],
        isOptional: false,
      },
    ],

    // 4) TAPU İPTAL VE TESCİL DAVASI
    property: [
      {
        title: 'Vekaletname',
        description: 'Tapu işlemlerini içeren özel yetkili vekaletname',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Tapu Kayıt İncelemesi',
        description: 'Tapu sicil müdürlüğünden taşınmazın takyidat ve tedavül kayıtlarının çıkarılması',
        requiredDocuments: ['Tapu Kayıt Sureti', 'Tapu Tedavül Kaydı', 'Çap', 'İmar Durumu'],
        isOptional: false,
      },
      {
        title: 'Hukuki Sebep Tespiti',
        description: 'Muris muvazaası / hile / inanç sözleşmesi / kazandırıcı zamanaşımı / yolsuz tescil ayrımı',
        requiredDocuments: ['Hukuki Mütalaa Notu'],
        isOptional: false,
      },
      {
        title: 'İhtiyati Tedbir Talebi',
        description: 'Tapuya 3. kişiye devri önlemek için tedbir şerhi konulması',
        requiredDocuments: ['Tedbir Dilekçesi', 'Teminat Dekontu', 'Tapu Şerh Yazısı'],
        isOptional: true,
      },
      {
        title: 'Dava Dilekçesi',
        description: 'Asliye Hukuk Mahkemesine tapu iptal ve tescil dilekçesi (taşınmazın bulunduğu yer)',
        requiredDocuments: ['Dava Dilekçesi', 'Tapu Kayıtları', 'Harç Makbuzu (nispi)', 'Delil Listesi'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi',
        description: 'Davalının cevap dilekçesi',
        requiredDocuments: ['Cevap Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Ön İnceleme',
        description: 'Ön inceleme duruşması ve uyuşmazlık konularının tespiti',
        requiredDocuments: ['Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Keşif (Zorunlu)',
        description: 'Taşınmaz üzerinde mahkeme keşfi — fen, ziraat, harita bilirkişileriyle',
        requiredDocuments: ['Keşif Tutanağı', 'Keşif Avansı', 'Bilirkişi Krokisi'],
        isOptional: false,
      },
      {
        title: 'Bilirkişi Raporu',
        description: 'Fen + kıymet takdiri + (varsa) ziraat bilirkişisi raporu',
        requiredDocuments: ['Bilirkişi Raporu', 'Kroki', 'Kıymet Takdir Raporu'],
        isOptional: false,
      },
      {
        title: 'Tanık / Komşu Beyanları',
        description: 'Zilyetlik ve bilinmezlik konusunda tanık dinleme (özellikle muvazaa davalarında)',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'Tapu iptal ve davacı adına tescil veya red kararı',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'Tapuya Tescil',
        description: 'Kesinleşen kararın tapu müdürlüğüne yazılarak tescil ettirilmesi',
        requiredDocuments: ['Kesinleşme Şerhli Karar', 'Tapu Tescil Yazısı', 'Yeni Tapu Senedi'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM nezdinde istinaf başvurusu',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
    ],

    // 5) TAZMİNAT DAVASI (Maddi/Manevi)
    compensation: [
      {
        title: 'Vekaletname',
        description: 'Tazminat davası vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Zarar Belgelerinin Toplanması',
        description: 'Hastane raporu, fatura, ekspertiz raporu, kaza tespit tutanağı, fotoğraflar',
        requiredDocuments: ['Hastane/Adli Tıp Raporu', 'Faturalar', 'Ekspertiz Raporu', 'Fotoğraf/Video', 'Kaza Tespit Tutanağı'],
        isOptional: false,
      },
      {
        title: 'İhtarname (Temerrüt için)',
        description: 'Karşı tarafa noter ihtarnamesi — temerrüt faizi başlangıcı için',
        requiredDocuments: ['Noter İhtarnamesi'],
        isOptional: true,
      },
      {
        title: 'Sigorta Şirketine Başvuru',
        description: 'Trafik kazası vb. zorunlu sigorta kapsamındaki olaylarda sigortaya başvuru (zorunlu ön şart)',
        requiredDocuments: ['Sigorta Başvuru Dilekçesi', 'Sigorta Yanıtı'],
        isOptional: true,
      },
      {
        title: 'Dava Dilekçesi',
        description: 'Asliye Hukuk Mahkemesine maddi/manevi tazminat dilekçesi (belirsiz alacak veya kısmi dava)',
        requiredDocuments: ['Dava Dilekçesi', 'Harç Makbuzu', 'Delil Listesi', 'Zarar Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Cevap & Ön İnceleme',
        description: 'Karşı tarafın cevabı ve ön inceleme duruşması',
        requiredDocuments: ['Cevap Dilekçesi', 'Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Bilirkişi (Kusur & Zarar Hesabı)',
        description: 'Trafik / aktüer / hekim / makine bilirkişisi raporları',
        requiredDocuments: ['Kusur Raporu', 'Aktüerya Raporu', 'Bilirkişi Ücreti Dekontu'],
        isOptional: false,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Olay tanıklarının dinlenmesi',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Islah (Bedel Artırımı)',
        description: 'Belirsiz alacak veya kısmi davada bilirkişi raporuna göre talep artırımı',
        requiredDocuments: ['Islah Dilekçesi', 'Islah Harcı Makbuzu'],
        isOptional: true,
      },
      {
        title: 'Sözlü Yargılama & Karar',
        description: 'Esas hakkında beyan ve mahkeme kararı',
        requiredDocuments: ['Esas Hakkında Beyan', 'Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM\'a istinaf başvurusu',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İlamlı İcra Takibi',
        description: 'Kesinleşen kararla tahsilat için icra takibi',
        requiredDocuments: ['İlam', 'İcra Takip Talebi'],
        isOptional: true,
      },
    ],

    // 6) SÖZLEŞME DAVASI
    contract: [
      {
        title: 'Vekaletname',
        description: 'Genel dava vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Sözleşme & Eklerinin İncelenmesi',
        description: 'Asıl sözleşme, ek protokoller, ifa belgeleri ve yazışmaların hukuki analizi',
        requiredDocuments: ['Sözleşme Aslı', 'Ek Protokoller', 'İfa Belgeleri', 'E-yazışmalar'],
        isOptional: false,
      },
      {
        title: 'İhtarname / Fesih Bildirimi',
        description: 'Temerrüt veya fesih için noter ihtarnamesi',
        requiredDocuments: ['Noter İhtarnamesi', 'Tebligat Parçası'],
        isOptional: true,
      },
      {
        title: 'Dava Dilekçesi',
        description: 'Sözleşmenin niteliğine göre Asliye Hukuk / Asliye Ticaret / Tüketici Mahkemesi',
        requiredDocuments: ['Dava Dilekçesi', 'Sözleşme Sureti', 'Harç Makbuzu', 'Delil Listesi'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi',
        description: 'Karşı tarafın cevap dilekçesi',
        requiredDocuments: ['Cevap Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Cevaba Cevap & İkinci Cevap',
        description: 'İkinci dilekçeler aşaması',
        requiredDocuments: ['Cevaba Cevap', 'İkinci Cevap'],
        isOptional: true,
      },
      {
        title: 'Ön İnceleme',
        description: 'Uyuşmazlık konularının tespiti, sulh teşviki',
        requiredDocuments: ['Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Bilirkişi (Hesap & Yorum)',
        description: 'Mali bilirkişi (alacak hesabı) ve/veya teknik bilirkişi (sözleşme yorumu)',
        requiredDocuments: ['Bilirkişi Raporu'],
        isOptional: true,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Sözleşme görüşmeleri ve ifa süreciyle ilgili tanıklar',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Sözlü Yargılama & Karar',
        description: 'Esas hakkında beyan ve hüküm',
        requiredDocuments: ['Esas Hakkında Beyan', 'Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf / Temyiz',
        description: 'Kanun yolu başvurusu',
        requiredDocuments: ['İstinaf Dilekçesi', 'Temyiz Dilekçesi'],
        isOptional: true,
      },
    ],

    // 7) İŞ DAVASI (7036 sayılı İş Mahkemeleri Kanunu)
    labor: [
      {
        title: 'Vekaletname',
        description: 'İş davası vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'İş Belgelerinin Toplanması',
        description: 'İş sözleşmesi, bordrolar, fesih bildirimi, SGK hizmet cetveli, çalışma süresi belgeleri',
        requiredDocuments: ['İş Sözleşmesi', 'Bordrolar', 'Fesih Bildirimi', 'SGK Hizmet Dökümü', 'İhbarname'],
        isOptional: false,
      },
      {
        title: 'ZORUNLU ARABULUCULUK BAŞVURUSU',
        description: '7036 s.k. m.3 — işçi-işveren uyuşmazlıklarında dava şartı arabuluculuk (e-Arabulucu üzerinden)',
        requiredDocuments: ['Arabuluculuk Başvuru Formu', 'Görevlendirme Yazısı'],
        isOptional: false,
      },
      {
        title: 'Arabuluculuk Görüşmesi',
        description: 'İlk oturumda 3 hafta içinde sonuçlandırma — anlaşma veya anlaşamama',
        requiredDocuments: ['Arabuluculuk Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Anlaşamama Tutanağı (Asıl)',
        description: 'Dava açabilmek için ASIL anlaşamama tutanağı dava dilekçesine eklenmeli (HMK m.115/2)',
        requiredDocuments: ['Anlaşamama Son Tutanağı (Asıl Nüsha)'],
        isOptional: false,
      },
      {
        title: 'Dava Dilekçesi',
        description: 'İş Mahkemesine dava dilekçesi — işe iade veya işçilik alacakları (kıdem, ihbar, fazla mesai, yıllık izin vb.)',
        requiredDocuments: ['Dava Dilekçesi', 'Anlaşamama Tutanağı', 'Harç Makbuzu', 'Delil Listesi'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi',
        description: 'İşverenin cevap dilekçesi (2 hafta)',
        requiredDocuments: ['Cevap Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Ön İnceleme',
        description: 'Ön inceleme duruşması',
        requiredDocuments: ['Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'SGK & İş Yeri Kayıtları Celbi',
        description: 'SGK hizmet dökümü, iş yerinden işçi özlük dosyası, puantaj kayıtları celbi',
        requiredDocuments: ['SGK Hizmet Cetveli', 'Özlük Dosyası', 'Puantaj Kayıtları'],
        isOptional: false,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Mesai arkadaşlarının fazla mesai, çalışma koşulları, fesih hakkında dinlenmesi',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Bilirkişi (İşçilik Alacakları Hesabı)',
        description: 'İş hukuku bilirkişisi — kıdem, ihbar, fazla mesai, hafta tatili, ulusal bayram hesabı',
        requiredDocuments: ['Bilirkişi Raporu', 'Bilirkişi Ücreti Dekontu'],
        isOptional: false,
      },
      {
        title: 'Bilirkişi Raporuna İtiraz / Islah',
        description: 'Rapor lehte ise ıslah ile talep artırımı',
        requiredDocuments: ['İtiraz Dilekçesi', 'Islah Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'İş Mahkemesi kararı',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM\'a istinaf (kesinlik sınırı üstündeyse)',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İlamlı İcra Takibi',
        description: 'Kesinleşen ilamla tahsilat',
        requiredDocuments: ['İlam', 'İcra Takip Talebi'],
        isOptional: true,
      },
    ],

    // 8) TÜKETİCİ DAVASI (6502 sayılı Kanun)
    consumer: [
      {
        title: 'Vekaletname',
        description: 'Tüketici davası vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Tüketici İşlemi Belgelerinin Toplanması',
        description: 'Fatura, garanti belgesi, sözleşme, ürün/hizmet bilgileri, fotoğraflar',
        requiredDocuments: ['Fatura', 'Garanti Belgesi', 'Sözleşme', 'Ürün Fotoğrafı', 'Yazışmalar'],
        isOptional: false,
      },
      {
        title: 'Parasal Sınır Tespiti',
        description: '2025 sınırlarına göre Hakem Heyeti zorunluluğu kontrolü (İl/İlçe Hakem Heyeti veya doğrudan Tüketici Mahkemesi)',
        requiredDocuments: ['Parasal Sınır Notu'],
        isOptional: false,
      },
      {
        title: 'Tüketici Hakem Heyeti Başvurusu',
        description: 'Parasal sınır altıysa zorunlu — il/ilçe tüketici hakem heyetine başvuru (e-Devlet üzerinden)',
        requiredDocuments: ['Hakem Heyeti Başvuru Formu', 'Belge Ekleri'],
        isOptional: true,
      },
      {
        title: 'Hakem Heyeti Kararı',
        description: 'Hakem heyeti kararının tebliği (genelde 6 ay içinde)',
        requiredDocuments: ['Hakem Heyeti Kararı'],
        isOptional: true,
      },
      {
        title: 'Hakem Heyeti Kararına İtiraz',
        description: 'Karara karşı 15 gün içinde Tüketici Mahkemesine itiraz davası',
        requiredDocuments: ['İtiraz Dilekçesi', 'Harç Makbuzu (maktu)'],
        isOptional: true,
      },
      {
        title: 'Tüketici Mahkemesi Dava Dilekçesi',
        description: 'Parasal sınır üstündeyse doğrudan Tüketici Mahkemesine dava (harç muaf)',
        requiredDocuments: ['Dava Dilekçesi', 'Delil Listesi', 'Tüketici İşlem Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi',
        description: 'Davalı satıcı/sağlayıcının cevabı',
        requiredDocuments: ['Cevap Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Ön İnceleme',
        description: 'Tüketici Mahkemesi ön inceleme duruşması',
        requiredDocuments: ['Ön İnceleme Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Bilirkişi İncelemesi',
        description: 'Ürün/hizmet ayıbı için teknik bilirkişi raporu',
        requiredDocuments: ['Bilirkişi Raporu'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'Tüketici Mahkemesi kararı (ayıplı malın iadesi/değişimi/bedel iadesi/onarım)',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM\'a istinaf başvurusu (kesinlik sınırı üstünde)',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İlamlı İcra Takibi',
        description: 'Kararın icrası',
        requiredDocuments: ['İlam', 'İcra Takip Talebi'],
        isOptional: true,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FAZ 2 — İCRA TAKİPLERİ (execution) — İİK uyumlu
  // ---------------------------------------------------------------------------
  execution: {
    // 1) GENEL HACİZ YOLU İLE TAKİP (İİK m.42 vd.) — İlamsız takip
    general: [
      {
        title: 'İcra Vekaletnamesi',
        description: 'İcra ve iflas takipleri için özel yetkili vekaletname (haciz, satış, tahsilat yetkili)',
        requiredDocuments: ['İcra Vekaletnamesi', 'Baro Pulu'],
        isOptional: false,
      },
      {
        title: 'Alacak Belgelerinin Derlenmesi',
        description: 'Fatura, sözleşme, dekont, e-yazışma — alacağı ispatlayan tüm belgeler',
        requiredDocuments: ['Fatura', 'Sözleşme', 'Dekont', 'Yazışmalar'],
        isOptional: false,
      },
      {
        title: 'Borçlu Adres / Mal Varlığı Ön Araştırma',
        description: 'MERNİS, UYAP sorgu ekranı (tapu, araç, SGK, banka) ön araştırması',
        requiredDocuments: ['MERNİS Adres Sorgusu', 'UYAP Mal Varlığı Sorgu Çıktıları'],
        isOptional: true,
      },
      {
        title: 'Takip Talebi Hazırlama (Örnek 7)',
        description: 'İlamsız takip için Örnek No:7 takip talebi — alacak miktarı, faiz başlangıç tarihi, talep türü',
        requiredDocuments: ['Takip Talebi (Örnek 7)', 'Dayanak Belge Sureti'],
        isOptional: false,
      },
      {
        title: 'Harç & Masraf Yatırma',
        description: 'Başvurma harcı, peşin harç, vekalet harcı, gider avansı, tebligat masrafı',
        requiredDocuments: ['Harç Makbuzları', 'Gider Avansı Dekontu'],
        isOptional: false,
      },
      {
        title: 'Takibin Açılması & Dosya No Alımı',
        description: 'İcra dairesinde dosyanın açılması ve esas numarası alınması',
        requiredDocuments: ['Dosya Açılış Tutanağı', 'UYAP Dosya Bilgileri'],
        isOptional: false,
      },
      {
        title: 'Ödeme Emri Tebliği (Örnek 7)',
        description: 'Borçluya ödeme emri tebliğ ettirilmesi — itiraz süresi 7 gün',
        requiredDocuments: ['Ödeme Emri', 'Tebligat Parçası', 'Tebliğ Mazbatası'],
        isOptional: false,
      },
      {
        title: 'İtiraz Süresinin Beklenmesi (7 gün)',
        description: 'Borçlunun itiraz edip etmediğinin UYAP üzerinden takibi',
        requiredDocuments: ['İtiraz Dilekçesi (varsa)'],
        isOptional: false,
      },
      {
        title: 'İtirazın İptali / Kaldırılması Davası',
        description: 'Borçlu itiraz ettiyse: İtirazın İptali (genel mahkeme, 1 yıl) veya İtirazın Kaldırılması (İcra Hukuk, belge varsa)',
        requiredDocuments: ['İtirazın İptali Dava Dilekçesi', 'İcra Mahkemesi Karar Sureti'],
        isOptional: true,
      },
      {
        title: 'Kesinleşme & Mal Varlığı Sorgusu',
        description: 'İtiraz yoksa veya iptal edildiyse takibin kesinleşmesi → UYAP\'tan tüm sorguların yapılması (banka, tapu, SGK, araç, posta çeki, SGK)',
        requiredDocuments: ['UYAP Sorgu Çıktıları', 'Banka/Tapu/Araç/SGK Yanıtları'],
        isOptional: false,
      },
      {
        title: 'Haciz Talepleri',
        description: 'Maaş haczi, banka haczi, taşınmaz haczi, araç haczi, üçüncü kişi (89/1) haciz ihbarnameleri',
        requiredDocuments: ['Haciz Talep Dilekçeleri', '89/1 Haciz İhbarnameleri'],
        isOptional: false,
      },
      {
        title: 'Fiili Haciz / Tutanak',
        description: 'İcra memuru ile borçlu adresinde fiili haciz, taşınır mal haczi tutanağı',
        requiredDocuments: ['Haciz Tutanağı', 'Yedieminlik Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Kıymet Takdiri',
        description: 'Hacizli mallar için bilirkişi kıymet takdir raporu',
        requiredDocuments: ['Kıymet Takdir Raporu'],
        isOptional: true,
      },
      {
        title: 'Satış Talebi & İlanı',
        description: 'Hacizden itibaren 1 yıl içinde satış talebi (taşınmaz: 1 yıl, taşınır: 6 ay) — e-satış portalı üzerinden ilan',
        requiredDocuments: ['Satış Talep Dilekçesi', 'Satış İlanı', 'e-Satış Bildirimi'],
        isOptional: true,
      },
      {
        title: 'Açık Artırma & Satış',
        description: 'Birinci ve ikinci açık artırma, satış tutanağı, ihale kararı',
        requiredDocuments: ['İhale Tutanağı', 'Satış Bedeli Dekontu'],
        isOptional: true,
      },
      {
        title: 'Sıra Cetveli & Tahsilat',
        description: 'Birden fazla alacaklı varsa sıra cetveli, paranın alacaklıya ödenmesi',
        requiredDocuments: ['Sıra Cetveli', 'Tahsilat Makbuzu', 'Reddiyat Belgesi'],
        isOptional: false,
      },
      {
        title: 'Dosyanın Kapatılması / İnfazı',
        description: 'Tahsilat tamamlandıktan sonra dosyanın işlemden kaldırılması',
        requiredDocuments: ['Kapama Talep Dilekçesi', 'Kapama Tutanağı'],
        isOptional: false,
      },
    ],

    // 2) İPOTEĞİN PARAYA ÇEVRİLMESİ YOLU (İİK m.148 vd.)
    mortgage: [
      {
        title: 'İcra Vekaletnamesi',
        description: 'Özel yetkili icra vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'İpotek Belgelerinin İncelenmesi',
        description: 'İpotek akit tablosu, tapu kaydı, ipotek senedi, kredi sözleşmesi (varsa) incelemesi',
        requiredDocuments: ['İpotek Akit Tablosu', 'Tapu Kayıt Sureti', 'Kredi Sözleşmesi'],
        isOptional: false,
      },
      {
        title: 'İhtarname (Süreli İpotekte)',
        description: 'Kesin borç ipoteği değilse veya gerekiyorsa muacceliyet ihtarı',
        requiredDocuments: ['Noter İhtarnamesi'],
        isOptional: true,
      },
      {
        title: 'Takip Talebi (Örnek 6 — İlamlı İpotek)',
        description: 'İpoteğin paraya çevrilmesi yoluyla takip talebi — ilamlı (kayıtsız şartsız para borcu ikrarı içerir) veya ilamsız',
        requiredDocuments: ['Takip Talebi (Örnek 6)', 'İpotek Akit Tablosu'],
        isOptional: false,
      },
      {
        title: 'Harç & Masraf',
        description: 'Başvurma + nispi peşin harç, gider avansı',
        requiredDocuments: ['Harç Makbuzu'],
        isOptional: false,
      },
      {
        title: 'İcra Emri Tebliği',
        description: 'Borçluya ve varsa ipotekli taşınmaz malikine icra emri tebliği — 30 gün ödeme süresi',
        requiredDocuments: ['İcra Emri', 'Tebligat Parçası'],
        isOptional: false,
      },
      {
        title: 'İtiraz / Şikayet (İcra Mahkemesi)',
        description: 'Borçlunun yalnızca İcra Mahkemesinde yapabileceği itirazlar (imza, borcun yokluğu vb.)',
        requiredDocuments: ['Şikayet/İtiraz Dilekçesi', 'İcra Mahkemesi Kararı'],
        isOptional: true,
      },
      {
        title: 'Kıymet Takdiri',
        description: 'İpotekli taşınmazın kıymet takdiri — bilirkişi raporu (itiraz süresi 7 gün)',
        requiredDocuments: ['Kıymet Takdir Raporu', 'İtiraz Dilekçesi (varsa)'],
        isOptional: false,
      },
      {
        title: 'Satış Talebi',
        description: 'İcra emrinin tebliğinden itibaren süresi içinde satış talebi',
        requiredDocuments: ['Satış Talep Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Satış İlanı & Açık Artırma',
        description: 'e-Satış portalı üzerinden ilan, birinci-ikinci artırma',
        requiredDocuments: ['Satış İlanı', 'İhale Tutanağı'],
        isOptional: false,
      },
      {
        title: 'İhalenin Feshi (varsa)',
        description: 'İhalenin feshi davası — İcra Mahkemesi (7 gün)',
        requiredDocuments: ['İhalenin Feshi Dilekçesi', 'İcra Mahkemesi Kararı'],
        isOptional: true,
      },
      {
        title: 'Tescil & Tahsilat',
        description: 'Alıcı adına tapuya tescil, satış bedelinin alacaklıya ödenmesi',
        requiredDocuments: ['Tescil Yazısı', 'Reddiyat Belgesi', 'Tahsilat Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Dosya Kapatma',
        description: 'Tahsilatın tamamlanması ve dosyanın infazı',
        requiredDocuments: ['Kapama Tutanağı'],
        isOptional: false,
      },
    ],

    // 3) REHNİN PARAYA ÇEVRİLMESİ YOLU (İİK m.145 vd.) — Taşınır rehni
    pledge: [
      {
        title: 'İcra Vekaletnamesi',
        description: 'Özel yetkili icra vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Rehin Belgelerinin İncelenmesi',
        description: 'Rehin sözleşmesi, ticari işletme rehni, taşıt rehni, alacak rehni belgeleri',
        requiredDocuments: ['Rehin Sözleşmesi', 'Sicil Kayıtları (TİR/Trafik)', 'Rehin Senedi'],
        isOptional: false,
      },
      {
        title: 'Takip Talebi (Örnek 8 — Rehinli Takip)',
        description: 'Taşınır rehninin paraya çevrilmesi takibi başlatma',
        requiredDocuments: ['Takip Talebi (Örnek 8)', 'Rehin Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Harç & Masraf',
        description: 'Başvurma + nispi peşin harç, gider avansı',
        requiredDocuments: ['Harç Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Ödeme / İcra Emri Tebliği',
        description: 'Borçluya ve rehin maliki üçüncü kişiye tebliğ',
        requiredDocuments: ['Ödeme/İcra Emri', 'Tebligat Parçası'],
        isOptional: false,
      },
      {
        title: 'İtiraz Süreci',
        description: 'Borçlunun itirazı (rehin hakkına itiraz dahil) — İcra Mahkemesi',
        requiredDocuments: ['İtiraz Dilekçesi', 'İcra Mahkemesi Kararı'],
        isOptional: true,
      },
      {
        title: 'Rehnin Muhafaza Altına Alınması',
        description: 'Taşınır rehinli malın yedieminlikte muhafazası (özellikle araç rehni)',
        requiredDocuments: ['Muhafaza Tutanağı', 'Yedieminlik Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Kıymet Takdiri',
        description: 'Rehinli taşınır malın bilirkişi kıymet takdir raporu',
        requiredDocuments: ['Kıymet Takdir Raporu'],
        isOptional: false,
      },
      {
        title: 'Satış Talebi & İlanı',
        description: 'e-Satış portalı üzerinden açık artırma ilanı',
        requiredDocuments: ['Satış Talep Dilekçesi', 'Satış İlanı'],
        isOptional: false,
      },
      {
        title: 'Açık Artırma & İhale',
        description: 'Birinci ve ikinci açık artırma, ihale tutanağı',
        requiredDocuments: ['İhale Tutanağı', 'Satış Bedeli Dekontu'],
        isOptional: false,
      },
      {
        title: 'Rehin Açığı Belgesi (varsa)',
        description: 'Satış bedeli alacağı karşılamazsa rehin açığı belgesi alınması — bakiye için genel haciz takibi',
        requiredDocuments: ['Rehin Açığı Belgesi'],
        isOptional: true,
      },
      {
        title: 'Tahsilat & Dosya Kapatma',
        description: 'Reddiyat ve dosyanın infazı',
        requiredDocuments: ['Reddiyat Belgesi', 'Kapama Tutanağı'],
        isOptional: false,
      },
    ],

    // 4) KAMBİYO SENETLERİNE ÖZGÜ TAKİP (İİK m.167 vd.) — Çek, Bono, Poliçe
    bill: [
      {
        title: 'İcra Vekaletnamesi',
        description: 'Özel yetkili icra vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Kambiyo Senedinin İncelenmesi',
        description: 'Çek/bono/poliçenin kambiyo senedi vasfını taşıdığının kontrolü (TTK m.776, 778) — vade, ciro silsilesi, ihtar',
        requiredDocuments: ['Çek/Bono/Poliçe Aslı', 'Karşılıksızdır Şerhi (Çek)', 'Protesto Evrakı (Bono/Poliçe)'],
        isOptional: false,
      },
      {
        title: 'Takip Talebi (Örnek 10 — Kambiyo)',
        description: 'Kambiyo senetlerine özgü haciz yoluyla takip — Örnek No:10',
        requiredDocuments: ['Takip Talebi (Örnek 10)', 'Senet Aslı (Dosyaya Eklenecek)'],
        isOptional: false,
      },
      {
        title: 'Harç & Masraf',
        description: 'Başvurma + nispi peşin harç, gider avansı',
        requiredDocuments: ['Harç Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Ödeme Emri Tebliği (Örnek 10)',
        description: 'Borçluya ödeme emri — 5 gün ödeme, 5 gün senedin kambiyo vasfına itiraz, 5 gün borca itiraz',
        requiredDocuments: ['Ödeme Emri', 'Tebligat Parçası'],
        isOptional: false,
      },
      {
        title: 'İtiraz / Şikayet (İcra Mahkemesi)',
        description: 'Tüm itirazlar İcra Mahkemesinde — imza inkarı, borcun yokluğu, kambiyo vasfına itiraz',
        requiredDocuments: ['İtiraz Dilekçesi', 'İcra Mahkemesi Kararı', 'İmza İnceleme Bilirkişi Raporu'],
        isOptional: true,
      },
      {
        title: 'Mal Varlığı Sorguları',
        description: 'UYAP üzerinden banka, tapu, araç, SGK, posta çeki sorguları',
        requiredDocuments: ['UYAP Sorgu Çıktıları'],
        isOptional: false,
      },
      {
        title: 'Haciz İşlemleri',
        description: 'Banka, maaş, tapu, araç haczi, 89/1 haciz ihbarnameleri',
        requiredDocuments: ['Haciz Talep Dilekçeleri', '89/1 İhbarnameleri', 'Haciz Tutanakları'],
        isOptional: false,
      },
      {
        title: 'Kıymet Takdiri & Satış',
        description: 'Hacizli malların kıymet takdiri ve e-satış üzerinden satışı',
        requiredDocuments: ['Kıymet Takdir Raporu', 'Satış İlanı', 'İhale Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Tahsilat',
        description: 'Reddiyat ve alacaklıya ödeme',
        requiredDocuments: ['Reddiyat Belgesi', 'Tahsilat Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Dosya Kapatma',
        description: 'Dosyanın işlemden kaldırılması',
        requiredDocuments: ['Kapama Tutanağı'],
        isOptional: false,
      },
    ],

    // 5) KİRA İCRA TAKİBİ — Tahliye Talepli (İİK m.269 vd.)
    rental: [
      {
        title: 'İcra Vekaletnamesi',
        description: 'Tahliye yetkili özel icra vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Kira Belgelerinin Toplanması',
        description: 'Kira sözleşmesi, ödenmemiş ay listesi, banka dekontları, yazışmalar',
        requiredDocuments: ['Kira Sözleşmesi', 'Tapu/Mülkiyet Belgesi', 'Ödenmemiş Kira Listesi', 'Banka Dekontları'],
        isOptional: false,
      },
      {
        title: 'Takip Talebi (Örnek 13 — Tahliye Talepli)',
        description: 'Kira alacağı + temerrüt nedeniyle tahliye talepli takip — Örnek No:13',
        requiredDocuments: ['Takip Talebi (Örnek 13)', 'Kira Sözleşmesi Sureti'],
        isOptional: false,
      },
      {
        title: 'Harç & Masraf',
        description: 'Başvurma + nispi peşin harç, gider avansı',
        requiredDocuments: ['Harç Makbuzu'],
        isOptional: false,
      },
      {
        title: 'Ödeme Emri Tebliği',
        description: 'Kiracıya ödeme emri — konut: 30 gün, çatılı işyeri: 30 gün, ürün ve hizmet: 6 gün ödeme süresi (TBK m.315)',
        requiredDocuments: ['Ödeme Emri', 'Tebligat Parçası'],
        isOptional: false,
      },
      {
        title: 'İtiraz Süreci (7 gün)',
        description: 'Kiracının itirazı (kira ilişkisinin yokluğu, kira miktarı vb.) — yazılı kira sözleşmesi varsa imzaya itiraz',
        requiredDocuments: ['İtiraz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İtirazın Kaldırılması (İcra Mahkemesi)',
        description: 'Yazılı kira sözleşmesi varsa İcra Mahkemesinden itirazın kaldırılması talebi',
        requiredDocuments: ['İtirazın Kaldırılması Dilekçesi', 'İcra Mahkemesi Kararı'],
        isOptional: true,
      },
      {
        title: 'Tahliye Talebi & Kararı',
        description: 'Ödeme süresi geçtikten sonra Sulh Hukuk veya İcra Mahkemesinden tahliye kararı',
        requiredDocuments: ['Tahliye Talep Dilekçesi', 'Tahliye Kararı'],
        isOptional: false,
      },
      {
        title: 'Tahliye İcrası (Fiili Tahliye)',
        description: 'İcra memuru ile birlikte taşınmazın fiilen boşaltılması, tutanak düzenlenmesi',
        requiredDocuments: ['Tahliye Tutanağı', 'Anahtar Teslim Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Birikmiş Kira & Hasar Tahsilatı',
        description: 'Mal varlığı haczi ile birikmiş kira ve depozito-mahsuplu hasar bedellerinin tahsili',
        requiredDocuments: ['Haciz Tutanakları', 'Tahsilat Makbuzu'],
        isOptional: true,
      },
      {
        title: 'Dosya Kapatma',
        description: 'Tahliye + tahsilat tamamlandıktan sonra dosyanın infazı',
        requiredDocuments: ['Kapama Tutanağı'],
        isOptional: false,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FAZ 3 — CEZA DOSYALARI (criminal) — CMK + TCK uyumlu
  // ---------------------------------------------------------------------------
  criminal: {
    // 1) KASTEN YARALAMA (TCK m.86-88) — Uzlaştırma Kapsamında
    bodily_harm: [
      {
        title: 'Müdafilik / Vekaletname',
        description: 'Şüpheli/sanık müdafiliği veya katılan/mağdur vekaletnamesi (CMK m.149)',
        requiredDocuments: ['Vekaletname/Müdafi Görevlendirme', 'Kimlik Fotokopisi'],
        isOptional: false,
      },
      {
        title: 'Şikayet / İhbar Dilekçesi',
        description: 'Mağdur vekiliyseniz Cumhuriyet Başsavcılığına şikayet dilekçesi (basit yaralama 6 ay şikayet süresi)',
        requiredDocuments: ['Şikayet Dilekçesi', 'Adli Rapor', 'Olay Yeri Fotoğrafları'],
        isOptional: true,
      },
      {
        title: 'Soruşturma Dosyasının İncelenmesi (CMK m.153)',
        description: 'Savcılıktan dosya inceleme talebi, UYAP üzerinden soruşturma evrakının okunması',
        requiredDocuments: ['Dosya İnceleme Talebi', 'Soruşturma Evrakı Sureti'],
        isOptional: false,
      },
      {
        title: 'Adli Tıp / Doktor Raporu Takibi',
        description: 'Basit-nitelikli yaralama ayrımı için adli tıp raporu (TCK m.86/1, 87, 88)',
        requiredDocuments: ['Adli Rapor', 'Hastane Epikrizi', 'Adli Tıp Raporu'],
        isOptional: false,
      },
      {
        title: 'İfade İşlemleri (CMK m.147)',
        description: 'Şüphelinin müdafi huzurunda ifade vermesi / mağdurun beyanı',
        requiredDocuments: ['İfade Tutanağı', 'Müdafi Hazır Bulunma Şerhi'],
        isOptional: false,
      },
      {
        title: 'UZLAŞTIRMA AŞAMASI (CMK m.253)',
        description: 'Basit yaralama uzlaştırmaya tabi — Uzlaştırma Bürosuna sevk, uzlaştırmacı görüşmesi',
        requiredDocuments: ['Uzlaştırma Sevk Yazısı', 'Uzlaştırma Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Kovuşturmaya Yer Olmadığına Dair Karar / İddianame',
        description: 'Uzlaşma sağlanırsa KYOK; sağlanmazsa iddianame düzenlenir (CMK m.170)',
        requiredDocuments: ['KYOK / İddianame'],
        isOptional: false,
      },
      {
        title: 'İddianamenin Kabulü & Tensip',
        description: 'Asliye Ceza Mahkemesi tarafından iddianamenin kabulü, tensip kararı, duruşma günü',
        requiredDocuments: ['İddianame Kabul Kararı', 'Tensip Zaptı'],
        isOptional: false,
      },
      {
        title: 'Esas Hakkında Savunma',
        description: 'Sanık müdafii esas hakkında savunma dilekçesi; mağdur vekili katılma talebi',
        requiredDocuments: ['Savunma Dilekçesi', 'Katılma Talep Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Tanık & Bilirkişi Dinleme',
        description: 'Olay tanıkları, doktor bilirkişisi (yaralama derecesi)',
        requiredDocuments: ['Tanık Beyan Tutanağı', 'Bilirkişi Raporu'],
        isOptional: true,
      },
      {
        title: 'Esas Hakkında Mütalaa & Son Savunma',
        description: 'Cumhuriyet savcısının mütalaası, son savunma',
        requiredDocuments: ['Mütalaa', 'Son Savunma Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Hüküm (Karar)',
        description: 'Mahkumiyet / beraat / HAGB / erteleme kararı',
        requiredDocuments: ['Kısa Karar', 'Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM Ceza Dairesine istinaf başvurusu (tebliğden itibaren 7 gün)',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Temyiz (varsa)',
        description: 'Yargıtay temyizi (kanun yolu açıksa)',
        requiredDocuments: ['Temyiz Dilekçesi'],
        isOptional: true,
      },
    ],

    // 2) TEHDİT (TCK m.106) — Şikayete Bağlı / Uzlaştırma Kapsamında
    threat: [
      {
        title: 'Müdafilik / Vekaletname',
        description: 'Müdafi/vekil görevlendirmesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Şikayet Dilekçesi',
        description: 'Basit tehdit (TCK m.106/1 son cümle) şikayete bağlı — 6 ay süresi',
        requiredDocuments: ['Şikayet Dilekçesi', 'Tehdit İçeren Mesaj/Ses Kaydı', 'Tanık Listesi'],
        isOptional: true,
      },
      {
        title: 'Delil Toplama',
        description: 'WhatsApp, SMS, e-posta, ses kaydı, sosyal medya yazışmaları — noter onaylı çıktılar',
        requiredDocuments: ['Noter Onaylı Yazışma Çıktıları', 'Ses/Görüntü Kayıtları', 'HTS Kayıt Talebi'],
        isOptional: false,
      },
      {
        title: 'Soruşturma Dosyası İncelemesi',
        description: 'CMK m.153 — savcılıktan dosya inceleme',
        requiredDocuments: ['Soruşturma Evrakı'],
        isOptional: false,
      },
      {
        title: 'İfade İşlemleri',
        description: 'Şüpheli/mağdur ifadelerinin alınması',
        requiredDocuments: ['İfade Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırma (CMK m.253)',
        description: 'Tehdit suçu uzlaştırmaya tabi — Uzlaştırma Bürosuna sevk',
        requiredDocuments: ['Uzlaştırma Tutanağı'],
        isOptional: false,
      },
      {
        title: 'KYOK / İddianame',
        description: 'Uzlaşma yoksa iddianame, varsa kovuşturmaya yer olmadığına karar',
        requiredDocuments: ['KYOK / İddianame'],
        isOptional: false,
      },
      {
        title: 'Kovuşturma — Asliye Ceza',
        description: 'Tensip, esas hakkında savunma, katılma talebi',
        requiredDocuments: ['Tensip Zaptı', 'Savunma Dilekçesi', 'Katılma Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Tanık & Delil İnceleme',
        description: 'Tanıkların dinlenmesi, dijital delil incelemesi',
        requiredDocuments: ['Tanık Beyan Tutanağı', 'Bilirkişi Raporu (Dijital)'],
        isOptional: true,
      },
      {
        title: 'Esas Hakkında Mütalaa & Hüküm',
        description: 'Savcı mütalaası, son savunma, karar',
        requiredDocuments: ['Mütalaa', 'Son Savunma', 'Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM Ceza Dairesine başvuru',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
    ],

    // 3) HAKARET (TCK m.125) — Şikayete Bağlı + Uzlaştırma
    insult: [
      {
        title: 'Müdafilik / Vekaletname',
        description: 'Müdafi/vekil görevlendirmesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Şikayet Dilekçesi (6 Ay)',
        description: 'TCK m.131 — şikayete bağlı, fail ve fiili öğrenmeden itibaren 6 ay',
        requiredDocuments: ['Şikayet Dilekçesi', 'Hakaret İçerikli Belge/Mesaj'],
        isOptional: false,
      },
      {
        title: 'Delil Toplama (Sosyal Medya/Yazışma)',
        description: 'Noter tespiti — sosyal medya hakaretleri için ekran görüntüsü tespiti, e-tespit',
        requiredDocuments: ['Noter Tespit Tutanağı', 'Ekran Görüntüleri', 'Tanık Listesi'],
        isOptional: false,
      },
      {
        title: 'IP / Hesap Sahibi Tespiti',
        description: 'Sosyal medya hakareti için BTK / Erişim Sağlayıcılar Birliği üzerinden hesap sahibi tespiti',
        requiredDocuments: ['BTK Talep Yazısı', 'IP Tespit Cevabı'],
        isOptional: true,
      },
      {
        title: 'Soruşturma & İfade',
        description: 'Şüphelinin ifadesi, mağdur beyanı',
        requiredDocuments: ['Soruşturma Evrakı', 'İfade Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırma (CMK m.253)',
        description: 'Hakaret suçu uzlaştırmaya tabi (kamu görevlisine karşı işlenenler hariç)',
        requiredDocuments: ['Uzlaştırma Tutanağı'],
        isOptional: false,
      },
      {
        title: 'KYOK / İddianame',
        description: 'Uzlaşma sağlanmazsa iddianame',
        requiredDocuments: ['KYOK / İddianame'],
        isOptional: false,
      },
      {
        title: 'Kovuşturma — Asliye Ceza',
        description: 'Tensip, savunma, katılma talebi',
        requiredDocuments: ['Tensip Zaptı', 'Savunma Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Hakareti duyan/şahit olan tanıklar',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Mütalaa & Hüküm',
        description: 'Savcı mütalaası, son savunma, karar (HAGB veya adli para cezası sıkça)',
        requiredDocuments: ['Mütalaa', 'Son Savunma', 'Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM Ceza Dairesi başvurusu',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Manevi Tazminat Davası (Opsiyonel)',
        description: 'Ceza davasından bağımsız Asliye Hukuk\'ta manevi tazminat',
        requiredDocuments: ['Manevi Tazminat Dilekçesi'],
        isOptional: true,
      },
    ],

    // 4) HIRSIZLIK (TCK m.141 vd.) — Uzlaştırma Kapsamında (Basit Hırsızlık)
    theft: [
      {
        title: 'Müdafilik / Vekaletname',
        description: 'Şüpheli müdafiliği — kolluk ifadesinde müdafi zorunluluğu (CMK m.150)',
        requiredDocuments: ['Vekaletname/Müdafi Görevlendirme'],
        isOptional: false,
      },
      {
        title: 'Suç Vasfı Tespiti',
        description: 'Basit hırsızlık (m.141) / Nitelikli (m.142) / Yağma (m.148) ayrımı — uzlaştırma kapsamı buna göre değişir',
        requiredDocuments: ['Hukuki Nitelendirme Notu'],
        isOptional: false,
      },
      {
        title: 'Soruşturma Dosyası İnceleme',
        description: 'Tutanak, kamera kayıtları, olay yeri inceleme raporu',
        requiredDocuments: ['Soruşturma Evrakı', 'Olay Yeri İnceleme Raporu', 'Kamera Kayıt CD/USB'],
        isOptional: false,
      },
      {
        title: 'Tutuklama / Adli Kontrol Süreci',
        description: 'Sulh Ceza Hakimliğinde tutuklamaya itiraz, adli kontrol talepleri (CMK m.100, 101, 109)',
        requiredDocuments: ['Tutukluluğa İtiraz Dilekçesi', 'Adli Kontrol Kararı', 'Sulh Ceza Tutanağı'],
        isOptional: true,
      },
      {
        title: 'İfade İşlemleri',
        description: 'Şüphelinin müdafi huzurunda ifadesi, mağdur beyanı',
        requiredDocuments: ['İfade Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırma (Basit Hırsızlık için)',
        description: 'TCK m.141 basit hırsızlık uzlaştırmaya tabi — Uzlaştırma Bürosu',
        requiredDocuments: ['Uzlaştırma Tutanağı'],
        isOptional: true,
      },
      {
        title: 'İddianame & Kabul',
        description: 'Asliye Ceza (basit) / Ağır Ceza (yağma, nitelikli) iddianame',
        requiredDocuments: ['İddianame', 'Kabul Kararı'],
        isOptional: false,
      },
      {
        title: 'Tensip & İlk Duruşma',
        description: 'Tensip kararı, sanık sorgusu, mağdur beyanı',
        requiredDocuments: ['Tensip Zaptı', 'Sorgu Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Delil İnceleme',
        description: 'Kamera kayıtları, parmak izi, DNA, çalınan eşyaların tespiti',
        requiredDocuments: ['Bilirkişi Raporları', 'Kriminal Rapor', 'Eşya Teşhis Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Mağdur, görgü tanıkları, kolluk',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Esas Hakkında Mütalaa & Savunma',
        description: 'Savcı mütalaası, son savunma',
        requiredDocuments: ['Mütalaa', 'Son Savunma Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Hüküm',
        description: 'Mahkumiyet / beraat / HAGB',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf / Temyiz',
        description: 'BAM ve Yargıtay başvurusu',
        requiredDocuments: ['İstinaf/Temyiz Dilekçesi'],
        isOptional: true,
      },
    ],

    // 5) DOLANDIRICILIK (TCK m.157-158) — Çoğunlukla Nitelikli (Bilişim/Banka)
    fraud: [
      {
        title: 'Müdafilik / Vekaletname',
        description: 'Müdafi/vekil görevlendirmesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Suç Vasfı Tespiti',
        description: 'Basit (m.157) / Nitelikli (m.158 — bilişim, banka, kamu kurumu, dini hisleri istismar vb.) ayrımı',
        requiredDocuments: ['Hukuki Nitelendirme Notu'],
        isOptional: false,
      },
      {
        title: 'Şikayet & Delil Dosyası',
        description: 'Mağdur vekili: dekontlar, IBAN, sahte web sitesi ekran görüntüleri, telefon kayıtları, mesajlar',
        requiredDocuments: ['Şikayet Dilekçesi', 'Banka Dekontları', 'Ekran Görüntüleri', 'IBAN/Hesap Bilgileri', 'HTS Kayıt Talebi'],
        isOptional: true,
      },
      {
        title: 'İhtiyati Tedbir / Banka Bloke',
        description: 'Sulh Ceza Hakimliğinden banka hesabına bloke kararı (CMK m.128 — el koyma)',
        requiredDocuments: ['Bloke Talep Dilekçesi', 'Sulh Ceza El Koyma Kararı'],
        isOptional: true,
      },
      {
        title: 'Soruşturma Dosyası İnceleme',
        description: 'Banka kayıtları, IP logları, MASAK raporu, kriminal raporlar',
        requiredDocuments: ['Soruşturma Evrakı', 'MASAK Raporu', 'Banka Hareket Dökümü'],
        isOptional: false,
      },
      {
        title: 'İfade İşlemleri',
        description: 'Şüpheli ve mağdur ifadeleri',
        requiredDocuments: ['İfade Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Tutuklama / Adli Kontrol',
        description: 'Sulh Ceza Hakimliği kararları, itirazlar',
        requiredDocuments: ['Tutuklama Kararı', 'İtiraz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İddianame',
        description: 'Nitelikli dolandırıcılıkta Ağır Ceza Mahkemesi (10 yıl üstü)',
        requiredDocuments: ['İddianame'],
        isOptional: false,
      },
      {
        title: 'Kovuşturma & Sorgu',
        description: 'Tensip, sanık sorgusu, katılma talepleri',
        requiredDocuments: ['Tensip Zaptı', 'Sorgu Tutanağı', 'Katılma Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Bilirkişi (Bilişim/Mali)',
        description: 'Bilişim sistemi/banka işlemleri için uzman bilirkişi raporu',
        requiredDocuments: ['Bilirkişi Raporu'],
        isOptional: false,
      },
      {
        title: 'Tanık Dinleme & Delil İnceleme',
        description: 'Mağdurlar, banka çalışanları, kolluk',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Esas Hakkında Mütalaa & Savunma',
        description: 'Savcı mütalaası, esas hakkında son savunma',
        requiredDocuments: ['Mütalaa', 'Son Savunma'],
        isOptional: false,
      },
      {
        title: 'Hüküm',
        description: 'Mahkumiyet / beraat — nitelikli dolandırıcılıkta HAGB sınırlı',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'Maddi Zarar İadesi Takibi',
        description: 'Mağdur vekiliyseniz: hükümle birlikte tazminat, el konulan paranın iadesi takibi',
        requiredDocuments: ['İade Talep Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İstinaf / Temyiz',
        description: 'BAM ve Yargıtay başvurusu',
        requiredDocuments: ['İstinaf/Temyiz Dilekçesi'],
        isOptional: true,
      },
    ],

    // 6) TRAFİK SUÇLARI — Taksirle Yaralama/Öldürme (TCK m.85, 89) + Alkollü/Ehliyetsiz Araç Kullanma (KTK)
    traffic: [
      {
        title: 'Müdafilik / Vekaletname',
        description: 'Şüpheli müdafiliği veya mağdur/yakını vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Kaza Dosyasının Toplanması',
        description: 'Kaza tespit tutanağı, alkol raporu, ehliyet bilgileri, araç ruhsatı, sigorta poliçesi, kamera kayıtları',
        requiredDocuments: ['Kaza Tespit Tutanağı', 'Alkolmetre/Kan Raporu', 'Ehliyet/Ruhsat Sureti', 'Sigorta Poliçesi', 'Kamera Kayıtları'],
        isOptional: false,
      },
      {
        title: 'Adli Tıp / Hastane Raporları',
        description: 'Yaralı varsa adli rapor, kesin rapor, iş gücü kaybı tespiti',
        requiredDocuments: ['Adli Rapor', 'Hastane Epikrizi', 'Adli Tıp Kesin Raporu'],
        isOptional: false,
      },
      {
        title: 'Kusur Tespiti — Trafik Bilirkişisi',
        description: 'Soruşturmada kusur oranı tespit raporu (Karayolları, ATK Trafik İhtisas)',
        requiredDocuments: ['Kusur Bilirkişi Raporu', 'Karayolları Yazısı'],
        isOptional: false,
      },
      {
        title: 'İfade İşlemleri',
        description: 'Sürücü, mağdur, tanık ifadeleri',
        requiredDocuments: ['İfade Tutanakları'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırma (Taksirle Yaralama)',
        description: 'TCK m.89 taksirle yaralama uzlaştırmaya tabi (bilinçli taksir hariç)',
        requiredDocuments: ['Uzlaştırma Tutanağı'],
        isOptional: true,
      },
      {
        title: 'İdari Yaptırım Takibi (Paralel Süreç)',
        description: 'Alkollü kullanma → ehliyet geri alma; trafik para cezası → Sulh Ceza Hakimliğine itiraz',
        requiredDocuments: ['İdari Para Cezası Tutanağı', 'Sulh Ceza İtiraz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'KYOK / İddianame',
        description: 'Uzlaşma yoksa iddianame — Asliye Ceza (taksirle yaralama) veya Ağır Ceza (taksirle öldürme bilinçli)',
        requiredDocuments: ['KYOK / İddianame'],
        isOptional: false,
      },
      {
        title: 'Kovuşturma & Sorgu',
        description: 'Tensip, sanık sorgusu, katılma talebi',
        requiredDocuments: ['Tensip Zaptı', 'Sorgu Tutanağı', 'Katılma Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'Mahkemede Yeni Bilirkişi',
        description: 'Mahkemenin ATK Trafik İhtisas Dairesinden yeni kusur raporu istemesi sıkça görülür',
        requiredDocuments: ['ATK Bilirkişi Raporu', 'Bilirkişi Ücreti Dekontu'],
        isOptional: true,
      },
      {
        title: 'Tanık Dinleme',
        description: 'Olay yeri tanıkları, yolcular, kolluk',
        requiredDocuments: ['Tanık Beyan Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Mütalaa & Son Savunma',
        description: 'Savcı mütalaası, esas hakkında savunma',
        requiredDocuments: ['Mütalaa', 'Son Savunma'],
        isOptional: false,
      },
      {
        title: 'Hüküm',
        description: 'Mahkumiyet (HAGB/erteleme/ehliyet geri alma yan ceza) / beraat',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf',
        description: 'BAM Ceza Dairesi başvurusu (7 gün)',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Maddi/Manevi Tazminat Davası (Paralel)',
        description: 'Asliye Hukuk\'ta sigorta + sürücü + araç sahibine karşı tazminat davası',
        requiredDocuments: ['Tazminat Dilekçesi'],
        isOptional: true,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FAZ 4 — İDARİ DAVALAR (administrative) — 2577 sayılı İYUK uyumlu
  // ---------------------------------------------------------------------------
  administrative: {
    // 1) İPTAL DAVASI (İYUK m.2/1-a) — İdari işlemin iptali
    cancellation: [
      {
        title: 'Vekaletname',
        description: 'İdari dava vekaletnamesi (idari yargıda da genel vekalet yeterli)',
        requiredDocuments: ['Vekaletname', 'Müvekkilin Kimlik Sureti'],
        isOptional: false,
      },
      {
        title: 'İdari İşlemin Tespiti & Tebliğ Tarihi',
        description: 'Dava konusu işlemin yazılı sureti, tebliğ tarihi (dava açma süresinin başlangıcı için kritik — İYUK m.7: 60 gün)',
        requiredDocuments: ['İdari İşlem Sureti', 'Tebliğ Mazbatası', 'Tebellüğ Belgesi'],
        isOptional: false,
      },
      {
        title: 'İYUK m.11 Üst Makama Başvuru (Opsiyonel)',
        description: 'Dava açma süresi içinde üst makama itiraz — süre durur, idarenin 60 günde cevabı (susarsa zımni ret)',
        requiredDocuments: ['Üst Makam Başvuru Dilekçesi', 'PTT Tebliğ Alındısı', 'İdare Cevabı (varsa)'],
        isOptional: true,
      },
      {
        title: 'Bilgi Edinme Başvurusu (Opsiyonel)',
        description: '4982 sayılı Kanun kapsamında işlem dosyasının istenmesi',
        requiredDocuments: ['Bilgi Edinme Dilekçesi', 'İdare Cevabı'],
        isOptional: true,
      },
      {
        title: 'Görevli Mahkeme Tespiti',
        description: 'İdare Mahkemesi (genel) / Vergi Mahkemesi / Danıştay (ilk derece — örn. düzenleyici işlem) ayrımı',
        requiredDocuments: ['Görev Tespit Notu'],
        isOptional: false,
      },
      {
        title: 'Dava Dilekçesi (İYUK m.3)',
        description: 'İYUK m.3 unsurlarını içeren dilekçe — taraflar, konu, sebep, hukuki dayanak, sonuç + UYAP üzerinden e-imzalı sunum',
        requiredDocuments: ['Dava Dilekçesi', 'Harç Makbuzu (maktu)', 'İdari İşlem Sureti', 'Tebligat Belgesi', 'Vekalet Sureti'],
        isOptional: false,
      },
      {
        title: 'Yürütmeyi Durdurma Talebi (İYUK m.27)',
        description: 'Telafisi güç/imkânsız zarar + açık hukuka aykırılık şartlarıyla YD talebi (dilekçeyle birlikte veya ayrı)',
        requiredDocuments: ['YD Talep Dilekçesi', 'Zarar Belgeleri'],
        isOptional: true,
      },
      {
        title: 'İlk İnceleme & Tebliğ',
        description: 'Mahkemenin görev/yetki/süre/ehliyet/sebep/konu/şekil yönünden ilk incelemesi, dilekçenin idareye tebliği',
        requiredDocuments: ['Tebliğ Mazbatası'],
        isOptional: false,
      },
      {
        title: 'YD Kararı & İtiraz',
        description: 'YD kabul/red kararı; idare YD\'ye 7 gün içinde BİM/Danıştay itiraz hakkı',
        requiredDocuments: ['YD Kararı', 'YD İtiraz Dilekçesi', 'BİM/Danıştay Kararı'],
        isOptional: true,
      },
      {
        title: 'İdare Savunması (30 Gün)',
        description: 'İdarenin 30 günlük savunması, davacı vekilinin cevabı (süre uzatımı talepli)',
        requiredDocuments: ['İdare Savunması', 'Savunma Eki Belgeler'],
        isOptional: false,
      },
      {
        title: 'Cevap Dilekçesi (Replik)',
        description: 'Davacının savunmaya cevabı (30 gün)',
        requiredDocuments: ['Replik Dilekçesi'],
        isOptional: false,
      },
      {
        title: 'İkinci Savunma (Düplik)',
        description: 'İdarenin replik\'e ikinci savunması (30 gün)',
        requiredDocuments: ['Düplik Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Bilirkişi / Keşif (Gerekirse)',
        description: 'Teknik konu varsa keşif ve bilirkişi incelemesi',
        requiredDocuments: ['Bilirkişi Raporu', 'Keşif Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Duruşma Talebi (Opsiyonel)',
        description: 'Duruşma yazılı yargılamada istisnai — talep edilmezse dosya üzerinden karar',
        requiredDocuments: ['Duruşma Talep Dilekçesi', 'Duruşma Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'İptal / red / kısmen kabul-kısmen red kararı',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf — Bölge İdare Mahkemesi (30 Gün)',
        description: 'BİM\'e istinaf başvurusu — kararın tebliğinden itibaren 30 gün',
        requiredDocuments: ['İstinaf Dilekçesi', 'İstinaf Harcı Makbuzu'],
        isOptional: true,
      },
      {
        title: 'Temyiz — Danıştay (30 Gün)',
        description: 'BİM kararının kesin olmaması halinde Danıştay temyizi',
        requiredDocuments: ['Temyiz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Kararın Uygulanması (İYUK m.28)',
        description: 'İdarenin 30 gün içinde kararı uygulaması zorunlu — tazminat sorumluluğu doğar',
        requiredDocuments: ['Uygulama Talep Yazısı', 'İdarenin Cevabı'],
        isOptional: false,
      },
    ],

    // 2) TAM YARGI DAVASI (İYUK m.2/1-b) — Tazminat
    full_remedy: [
      {
        title: 'Vekaletname',
        description: 'Tam yargı davası vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Zarar & İdari İşlem/Eylem Belgeleri',
        description: 'Zararın doğduğu idari işlem/eylem, zarar belgeleri (hastane raporu, fatura, ekspertiz, fotoğraf)',
        requiredDocuments: ['İdari İşlem/Eylem Belgesi', 'Hastane Raporu', 'Faturalar', 'Ekspertiz Raporu', 'Fotoğraflar'],
        isOptional: false,
      },
      {
        title: 'İYUK m.13 Ön Başvuru (İdari Eylemlerde Zorunlu)',
        description: 'İdari eylemden doğan zararlar için bir yıl içinde idareye ön başvuru zorunlu — idare 60 günde cevap (susarsa zımni ret)',
        requiredDocuments: ['Ön Başvuru Dilekçesi', 'PTT Tebliğ Alındısı', 'İdare Cevabı (varsa)'],
        isOptional: false,
      },
      {
        title: 'Görevli Mahkeme & Süre Tespiti',
        description: 'İdare Mahkemesi — ön başvuruya cevap/zımni ret tarihinden 60 gün içinde dava',
        requiredDocuments: ['Süre/Görev Notu'],
        isOptional: false,
      },
      {
        title: 'Dava Dilekçesi',
        description: 'Maddi + manevi tazminat talepli dilekçe — belirsiz alacak veya kısmi dava',
        requiredDocuments: ['Dava Dilekçesi', 'Harç Makbuzu (nispi peşin)', 'Zarar Belgeleri', 'Ön Başvuru Dosyası'],
        isOptional: false,
      },
      {
        title: 'İlk İnceleme & Tebliğ',
        description: 'Mahkemenin ilk incelemesi, dilekçenin idareye tebliği',
        requiredDocuments: ['Tebliğ Mazbatası'],
        isOptional: false,
      },
      {
        title: 'İdare Savunması (30 Gün)',
        description: 'Davalı idarenin savunması',
        requiredDocuments: ['İdare Savunması'],
        isOptional: false,
      },
      {
        title: 'Replik & Düplik',
        description: 'İkinci dilekçeler aşaması (30+30 gün)',
        requiredDocuments: ['Replik Dilekçesi', 'Düplik Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Bilirkişi (Kusur & Zarar Hesabı)',
        description: 'Hekim, aktüer, makine, inşaat bilirkişileri — kusur oranı + zarar miktarı',
        requiredDocuments: ['Bilirkişi Raporu', 'Aktüerya Raporu', 'Bilirkişi Ücreti Dekontu'],
        isOptional: false,
      },
      {
        title: 'Keşif (Gerekirse)',
        description: 'Olay yerinde keşif',
        requiredDocuments: ['Keşif Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Islah (Bedel Artırımı)',
        description: 'Bilirkişi raporuna göre talep miktarının artırılması (HMK uygulaması)',
        requiredDocuments: ['Islah Dilekçesi', 'Islah Harcı'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'Maddi/manevi tazminat kararı — faiz başlangıç tarihi (idare temerrüdü)',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf — BİM (30 Gün)',
        description: 'Bölge İdare Mahkemesine istinaf',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Temyiz — Danıştay',
        description: 'Parasal sınır üstünde Danıştay temyizi',
        requiredDocuments: ['Temyiz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İcra Takibi / Tahsilat',
        description: 'İYUK m.28/2 — kesinleşen tazminatın idareden tahsili (icra takibi yapılabilir)',
        requiredDocuments: ['İlam', 'İcra Takip Talebi', 'Tahsilat Makbuzu'],
        isOptional: false,
      },
    ],

    // 3) VERGİ DAVASI (213 sayılı VUK + İYUK)
    tax: [
      {
        title: 'Vekaletname',
        description: 'Vergi davası vekaletnamesi (mali müşavir + avukat ortak çalışması yaygın)',
        requiredDocuments: ['Vekaletname', 'Mükellef Bilgileri'],
        isOptional: false,
      },
      {
        title: 'Vergi/Ceza İhbarnamesinin İncelenmesi',
        description: 'Vergi/ceza ihbarnamesi, vergi inceleme raporu, takdir komisyonu kararı, ödeme emri vb.',
        requiredDocuments: ['Vergi/Ceza İhbarnamesi', 'Vergi İnceleme Raporu', 'Tebliğ Mazbatası'],
        isOptional: false,
      },
      {
        title: 'Süre Tespiti (30 Gün — İYUK m.7 Özel)',
        description: 'Vergi davalarında dava açma süresi 30 GÜN (İYUK genel 60 gün değil) — tebliğden itibaren',
        requiredDocuments: ['Süre Hesap Notu'],
        isOptional: false,
      },
      {
        title: 'Uzlaşma Başvurusu (Opsiyonel — VUK Ek m.1)',
        description: 'Tarhiyat öncesi/sonrası uzlaşma — başvurursanız dava süresi durur, uzlaşma sağlanamazsa kalan süre işler',
        requiredDocuments: ['Uzlaşma Talep Dilekçesi', 'Uzlaşma Tutanağı'],
        isOptional: true,
      },
      {
        title: 'Cezalarda İndirim Talebi (VUK m.376)',
        description: 'Dava açmadan vergi ziyaı cezasında 1/2, diğer cezalarda 1/3 indirim talebi (alternatif)',
        requiredDocuments: ['İndirim Talep Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Dava Dilekçesi — Vergi Mahkemesi',
        description: 'Tarhiyatın iptali / cezanın kaldırılması / ödeme emrine itiraz — Vergi Mahkemesi',
        requiredDocuments: ['Dava Dilekçesi', 'İhbarname Sureti', 'Vergi Ödendi Belgesi (İcra Aşamasında)', 'Harç Makbuzu (nispi)'],
        isOptional: false,
      },
      {
        title: 'Yürütmeyi Durdurma Talebi',
        description: 'Vergi davalarında dava açılması yürütmeyi durdurur (VUK m.27 istisna — ödeme emri için ayrı YD talebi)',
        requiredDocuments: ['YD Talep Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İdare Savunması (30 Gün)',
        description: 'Vergi dairesinin savunması',
        requiredDocuments: ['İdare Savunması'],
        isOptional: false,
      },
      {
        title: 'Replik & Düplik',
        description: 'İkinci dilekçeler',
        requiredDocuments: ['Replik', 'Düplik'],
        isOptional: true,
      },
      {
        title: 'Bilirkişi (Mali Müşavir / SMMM)',
        description: 'Hesaplama, defter-belge incelemesi gerekiyorsa bilirkişi',
        requiredDocuments: ['Bilirkişi Raporu', 'Defter-Belge Sureti'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'Tarhiyatın iptali / kısmen iptal / red',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf — BİM (30 Gün)',
        description: 'Bölge İdare Mahkemesine istinaf',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Temyiz — Danıştay',
        description: 'Parasal sınır üstünde Danıştay Vergi Dava Daireleri',
        requiredDocuments: ['Temyiz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Kararın Uygulanması & İade',
        description: 'İptal kararı sonrası fazla ödenen verginin faiziyle iadesi (VUK m.112)',
        requiredDocuments: ['İade Talep Dilekçesi', 'İade Tutanağı'],
        isOptional: false,
      },
    ],

    // 4) DİSİPLİN DAVASI (Memur disiplin cezasının iptali — 657 sk., özel kanunlar)
    disciplinary: [
      {
        title: 'Vekaletname',
        description: 'İdari dava vekaletnamesi',
        requiredDocuments: ['Vekaletname'],
        isOptional: false,
      },
      {
        title: 'Disiplin Soruşturma Dosyasının İncelenmesi',
        description: 'Soruşturma raporu, savunma istem yazıları, disiplin kurulu kararı, ceza tebliğ belgesi',
        requiredDocuments: ['Disiplin Soruşturma Raporu', 'Savunma İstem Yazıları', 'Disiplin Kurulu Kararı', 'Tebliğ Belgesi'],
        isOptional: false,
      },
      {
        title: 'Usul İhlali Kontrolü',
        description: 'Savunma hakkı, lehte-aleyhte delil toplama, zamanaşımı (657 m.127), yetkili amir kontrolü',
        requiredDocuments: ['Usul Analizi Notu'],
        isOptional: false,
      },
      {
        title: 'İYUK m.11 Üst Makama İtiraz (Opsiyonel)',
        description: 'Disiplin amirinin verdiği cezalara karşı üst disiplin amirine itiraz — süre durur',
        requiredDocuments: ['Üst Makam İtiraz Dilekçesi', 'İdare Cevabı'],
        isOptional: true,
      },
      {
        title: 'Görevli Mahkeme Tespiti',
        description: 'İdare Mahkemesi (genel memur) / askeri personelde idari yargı / hakimler-savcılar HSK',
        requiredDocuments: ['Görev Tespit Notu'],
        isOptional: false,
      },
      {
        title: 'Dava Dilekçesi (60 Gün)',
        description: 'Disiplin cezasının iptali davası — tebliğden 60 gün içinde',
        requiredDocuments: ['Dava Dilekçesi', 'Harç Makbuzu', 'Disiplin Kurulu Kararı', 'Soruşturma Dosyası'],
        isOptional: false,
      },
      {
        title: 'Yürütmeyi Durdurma Talebi',
        description: 'Görevden uzaklaştırma, meslekten ihraç gibi ağır cezalarda YD kritik',
        requiredDocuments: ['YD Talep Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'İdare Savunması (30 Gün)',
        description: 'Davalı idarenin savunması, soruşturma dosyasının tam olarak sunulması',
        requiredDocuments: ['İdare Savunması', 'Tam Soruşturma Dosyası'],
        isOptional: false,
      },
      {
        title: 'Replik & Düplik',
        description: 'İkinci dilekçeler aşaması',
        requiredDocuments: ['Replik', 'Düplik'],
        isOptional: true,
      },
      {
        title: 'Tanık & Belge Delili',
        description: 'İdari yargıda tanık dinleme istisnai — belge delili öncelikli (UYAP üzerinden celp talebi)',
        requiredDocuments: ['Belge Celp Talebi', 'Tanık Beyanları (varsa)'],
        isOptional: true,
      },
      {
        title: 'Karar',
        description: 'Disiplin cezasının iptali / red / kısmen iptal',
        requiredDocuments: ['Gerekçeli Karar'],
        isOptional: false,
      },
      {
        title: 'İstinaf — BİM (30 Gün)',
        description: 'Bölge İdare Mahkemesine istinaf',
        requiredDocuments: ['İstinaf Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Temyiz — Danıştay',
        description: 'Meslekten ihraç vb. ağır cezalarda Danıştay temyizi açık',
        requiredDocuments: ['Temyiz Dilekçesi'],
        isOptional: true,
      },
      {
        title: 'Göreve İade & Özlük Hakları',
        description: 'İptal kararı kesinleştiğinde göreve iade, mahrum kalınan maaş + özlük haklarının ödenmesi',
        requiredDocuments: ['Göreve İade Talep Yazısı', 'Maaş Ödeme Tablosu', 'İdarenin Yanıtı'],
        isOptional: false,
      },
      {
        title: 'Tam Yargı Davası (Tazminat — Paralel)',
        description: 'Mahrum kalınan haklar için ayrı tam yargı davası açılabilir',
        requiredDocuments: ['Tam Yargı Dava Dilekçesi'],
        isOptional: true,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FAZ 5 — ARABULUCULUK (mediation) — 6325 sayılı HUAK + 7036 sayılı İş Mah. Kanunu uyumlu
  // Kaynak: Adalet Bakanlığı Arabuluculuk Daire Başkanlığı + UYAP Arabulucu Portalı
  // ---------------------------------------------------------------------------
  mediation: {
    // 1) İŞ HUKUKU ARABULUCULUĞU (7036 s.k. m.3) — Dava şartı zorunlu arabuluculuk
    labor: [
      {
        title: 'Başvuru ve Dosya Açılışı',
        description: 'Adliye Arabuluculuk Bürosuna (UYAP) başvuru — işçi/işveren alacakları, kıdem, ihbar, fazla mesai, yıllık izin vb. talepler için zorunlu (7036 m.3)',
        requiredDocuments: ['Başvuru Dilekçesi', 'Kimlik', 'SGK Hizmet Cetveli', 'Ücret Bordroları', 'İş Sözleşmesi', 'Fesih Bildirimi'],
        isOptional: false,
      },
      {
        title: 'Arabulucu Atanması',
        description: 'Komisyon listesinden otomatik atama (UYAP) — taraflar 2 gün içinde anlaşarak farklı arabulucu da seçebilir',
        requiredDocuments: ['Arabulucu Atama Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Tarafların Davet Edilmesi',
        description: 'Arabulucu, tarafları en geç 1 hafta içinde ilk toplantıya davet eder (telefon/SMS/e-posta/tebligat)',
        requiredDocuments: ['Davet Yazısı', 'Tebligat/Çağrı Kayıtları', 'Toplantı Yer ve Saati Bildirimi'],
        isOptional: false,
      },
      {
        title: 'Vekaletname İncelemesi (Avukat Katılımı)',
        description: 'Avukat ile katılım hâlinde özel arabuluculuk yetkisi içeren vekaletname zorunlu — sulh, ibra, feragat yetkilerini içermeli',
        requiredDocuments: ['Arabuluculuk Özel Yetkili Vekaletname'],
        isOptional: true,
      },
      {
        title: 'Alacak Hesabı ve Talep Listesi',
        description: 'Kıdem/ihbar tazminatı, fazla mesai, UBGT, yıllık izin, AGİ vb. kalem kalem hesaplama (brüt/net) — bilirkişi raporu örneği üzerinden',
        requiredDocuments: ['Alacak Hesap Tablosu', 'Bordro Analizi', 'Çalışma Çizelgesi', 'Asgari Ücret/Brüt Ücret Belgesi'],
        isOptional: false,
      },
      {
        title: 'İlk Toplantı (Müzakere)',
        description: 'Arabulucu süreci açıklar, tarafların talep ve savunmaları dinlenir — gerekirse özel oturum (kokus) yapılır',
        requiredDocuments: ['İlk Toplantı Tutanağı', 'Hazır Bulunanlar Listesi'],
        isOptional: false,
      },
      {
        title: 'Müzakere ve Pazarlık Süreci',
        description: 'İhtiyaç hâlinde 2-3 toplantı yapılabilir — toplam süre en geç 3 hafta (zorunlu hâller için 1 hafta uzatılabilir = max 4 hafta)',
        requiredDocuments: ['Ara Toplantı Tutanakları', 'Karşı Teklif Belgeleri'],
        isOptional: true,
      },
      {
        title: 'Anlaşma / Anlaşmama Belgesi',
        description: 'Anlaşma sağlanırsa Anlaşma Belgesi (ilam niteliğinde — icraya konabilir), sağlanamazsa Son Tutanak (dava şartı için zorunlu)',
        requiredDocuments: ['Anlaşma Belgesi VEYA Anlaşmama Son Tutanağı', 'Tarafların İmzaları', 'Avukat İmzaları'],
        isOptional: false,
      },
      {
        title: 'Arabuluculuk Ücreti Ödemesi',
        description: 'Tarife uyarınca anlaşılan tutar üzerinden — anlaşma yoksa Adalet Bakanlığı bütçesinden ilk 2 saat karşılanır',
        requiredDocuments: ['Ücret Tarifesi Hesabı', 'Makbuz/Dekont'],
        isOptional: false,
      },
      {
        title: 'İcra Takibi (Anlaşma Hâlinde Ödenmezse)',
        description: 'Anlaşma belgesi ilam niteliğinde — ödenmezse ilamlı icra takibi başlatılır (İİK m.38)',
        requiredDocuments: ['Anlaşma Belgesi', 'İlamlı İcra Takip Talebi', 'Örnek 4-5 Ödeme Emri'],
        isOptional: true,
      },
      {
        title: 'İş Mahkemesinde Dava Açılması (Anlaşmama Hâlinde)',
        description: 'Son tutanak aslı dilekçeye eklenmeli — yoksa dava usulden reddedilir (7036 m.3/2)',
        requiredDocuments: ['Dava Dilekçesi', 'Anlaşmama Son Tutanağı (ASIL)', 'Delil Listesi'],
        isOptional: true,
      },
    ],

    // 2) TİCARİ ARABULUCULUK (TTK m.5/A) — Konusu para olan ticari uyuşmazlıklar
    commercial: [
      {
        title: 'Uyuşmazlık Analizi ve Başvuru',
        description: 'TTK m.4 kapsamındaki ticari davalar (alacak, tazminat) için dava şartı zorunlu arabuluculuk (TTK m.5/A) — Asliye Ticaret yetki alanındaki adliyeye başvuru',
        requiredDocuments: ['Başvuru Dilekçesi', 'Ticaret Sicil Gazetesi', 'İmza Sirküleri', 'Fatura/Sözleşme', 'Cari Hesap Ekstresi'],
        isOptional: false,
      },
      {
        title: 'Arabulucu Atanması (Uzmanlık Listesi)',
        description: 'Ticari uyuşmazlıklar için uzmanlık listesinden atama yapılır — taraflar anlaşarak farklı arabulucu seçebilir',
        requiredDocuments: ['Atama Yazısı'],
        isOptional: false,
      },
      {
        title: 'Tarafların Davet Edilmesi',
        description: 'Şirket yetkilileri/temsilcilere tebligat — yabancı taraf varsa apostilli vekalet/temsil belgesi gerekli',
        requiredDocuments: ['Davet Yazısı', 'Tebligat Belgeleri', 'Yetki Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Mali Belgelerin Hazırlanması',
        description: 'Cari hesap ekstreleri, faturalar, irsaliyeler, banka dekontları, sözleşmeler, e-fatura/e-arşiv kayıtları derlenir',
        requiredDocuments: ['Cari Mutabakat', 'Fatura Seti', 'Banka Dekontları', 'Sözleşme', 'Defter Kayıtları (YMM/SMMM)'],
        isOptional: false,
      },
      {
        title: 'İlk Müzakere Toplantısı',
        description: 'Süreç en geç 6 hafta içinde tamamlanmalı (zorunlu hâlde 2 hafta uzatma = max 8 hafta) — TTK m.5/A',
        requiredDocuments: ['Toplantı Tutanağı', 'Sunum/Pazarlık Notları'],
        isOptional: false,
      },
      {
        title: 'Karşılıklı Teklif ve Müzakere',
        description: 'Taksitlendirme, vade, faiz oranı, KDV durumu, masraf paylaşımı tartışılır — kokus (özel oturum) yapılabilir',
        requiredDocuments: ['Teklif/Karşı Teklif Belgeleri', 'Hesap Mutabakat Tablosu'],
        isOptional: true,
      },
      {
        title: 'Anlaşma Belgesi / Son Tutanak',
        description: 'Anlaşma belgesi avukatlı tarafların imzasıyla ilam niteliğinde — anlaşmama hâlinde son tutanak dava şartı için zorunlu',
        requiredDocuments: ['Anlaşma Belgesi VEYA Anlaşmama Son Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Arabuluculuk Ücreti ve Masraflar',
        description: 'Anlaşılan tutar üzerinden tarife — anlaşma yoksa ilk 2 saat Bakanlık bütçesinden, sonrası taraflara eşit',
        requiredDocuments: ['Ücret Hesap Cetveli', 'Makbuz'],
        isOptional: false,
      },
      {
        title: 'İlamlı İcra Takibi (Ödememe Hâlinde)',
        description: 'Anlaşma ödenmezse Asliye Ticaret yetki alanında icra takibi — itiraz sınırlı (İİK m.33)',
        requiredDocuments: ['Anlaşma Belgesi', 'İcra Takip Talebi', 'Örnek 4-5'],
        isOptional: true,
      },
      {
        title: 'Asliye Ticaret Mahkemesinde Dava (Anlaşmama)',
        description: 'Son tutanak ASIL nüshası dilekçe ekinde — yoksa dava 1 hafta içinde tamamlanmazsa usulden ret',
        requiredDocuments: ['Dava Dilekçesi', 'Anlaşmama Son Tutanağı (ASIL)', 'Tüm Mali Belgeler'],
        isOptional: true,
      },
    ],

    // 3) TÜKETİCİ ARABULUCULUĞU (6502 s.k. + 7251 s.k. ile getirilen dava şartı)
    consumer: [
      {
        title: 'Tüketici Hakem Heyeti Eşiği Kontrolü',
        description: '2025 parasal sınır altıysa (yaklaşık 149.000 TL altı) önce Tüketici Hakem Heyetine başvuru zorunlu — üzerindeyse doğrudan arabuluculuk',
        requiredDocuments: ['Fatura/Fiş', 'Garanti Belgesi', 'Ürün/Hizmet Bilgisi', 'Şikayet Yazışmaları'],
        isOptional: false,
      },
      {
        title: 'Arabuluculuk Başvurusu',
        description: 'Tüketici Mahkemesinde dava açmadan önce zorunlu arabuluculuk (6502 m.73/A) — tüketicinin ikametgâhı veya tüketici işleminin yapıldığı yer adliyesi',
        requiredDocuments: ['Başvuru Dilekçesi', 'Kimlik', 'Tüketici İşlemi Belgesi (Fatura/Sözleşme)'],
        isOptional: false,
      },
      {
        title: 'Arabulucu Atanması',
        description: 'Tüketici uyuşmazlıkları uzmanlık listesinden atama — tüketici lehine yorumlama ilkesi geçerli',
        requiredDocuments: ['Atama Yazısı'],
        isOptional: false,
      },
      {
        title: 'Tarafların Davet ve Bilgilendirilmesi',
        description: 'Satıcı/sağlayıcı tüzel kişilere tebligat — tüketici tek başına veya avukatla katılabilir',
        requiredDocuments: ['Davet Yazısı', 'Tebligatlar'],
        isOptional: false,
      },
      {
        title: 'Delil ve Talep Hazırlığı',
        description: 'Ayıplı mal/hizmet, ifa etmeme, geç teslim, garanti ihlali vb. — fotoğraf, servis raporu, bilirkişi raporu, mesajlaşma kayıtları',
        requiredDocuments: ['Ürün Fotoğrafları', 'Servis Raporları', 'Yazışmalar', 'Banka Dekontu', 'Hakem Heyeti Kararı (varsa)'],
        isOptional: false,
      },
      {
        title: 'Müzakere Toplantısı',
        description: 'Süreç en geç 3 hafta (zorunlu hâlde +1 hafta = max 4 hafta) — bedel iadesi, ücretsiz değişim, onarım, tazminat seçenekleri',
        requiredDocuments: ['Toplantı Tutanakları'],
        isOptional: false,
      },
      {
        title: 'Anlaşma / Anlaşmama Tutanağı',
        description: 'Anlaşma ilam niteliğinde — anlaşmama hâlinde son tutanak Tüketici Mahkemesi davası için zorunlu',
        requiredDocuments: ['Anlaşma Belgesi VEYA Son Tutanak'],
        isOptional: false,
      },
      {
        title: 'Arabuluculuk Ücreti',
        description: 'Tüketici aleyhine sonuçlanırsa ücret Bakanlık bütçesinden — tüketici lehine ise satıcıdan tahsil',
        requiredDocuments: ['Ücret Cetveli', 'Makbuz'],
        isOptional: false,
      },
      {
        title: 'Tüketici Mahkemesinde Dava',
        description: 'Anlaşmama hâlinde son tutanak asıl nüshası dilekçeye eklenir — harç muafiyeti (6502 m.73/2) tüketici lehine',
        requiredDocuments: ['Dava Dilekçesi', 'Son Tutanak (ASIL)', 'Tüm Deliller'],
        isOptional: true,
      },
      {
        title: 'İcra Takibi (Anlaşma Ödenmezse)',
        description: 'Tüketici anlaşma belgesini ilam gibi icraya koyar — satıcının itirazı sınırlı',
        requiredDocuments: ['Anlaşma Belgesi', 'Takip Talebi'],
        isOptional: true,
      },
    ],

    // 4) AİLE ARABULUCULUĞU (İhtiyari) — Boşanma davalarında DEĞİL, mal rejimi/nafaka uyuşmazlıklarında
    family: [
      {
        title: 'Uyuşmazlık Türü Tespiti',
        description: 'DİKKAT: Boşanma, velayet, soybağı davaları arabuluculuğa elverişli DEĞİLDİR (HUAK m.1/2) — sadece mal rejimi tasfiyesi, katkı/değer artış payı, yoksulluk/iştirak nafakası artırımı arabuluculuğa konu olur',
        requiredDocuments: ['Boşanma Kararı (kesinleşmiş)', 'Mal Rejimi Sözleşmesi (varsa)', 'Tapu/Banka Kayıtları'],
        isOptional: false,
      },
      {
        title: 'İhtiyari Arabuluculuk Başvurusu',
        description: 'Tarafların ortak iradesiyle başvuru (dava şartı DEĞİL — ihtiyari) — tarafların seçtiği bir arabulucuya doğrudan başvurulabilir',
        requiredDocuments: ['Ortak Başvuru Dilekçesi', 'Kimlikler', 'Boşanma Kesinleşme Şerhi'],
        isOptional: false,
      },
      {
        title: 'Arabulucu Belirlenmesi',
        description: 'Aile uyuşmazlıkları uzmanlık eğitimi almış arabulucu tercih edilir — taraflar serbestçe seçebilir',
        requiredDocuments: ['Arabulucu Sicil Belgesi', 'Atama Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Mal Varlığı Tespit ve Değerleme',
        description: 'Edinilmiş mallar, kişisel mallar, taşınmaz/taşınır kıymet tespiti — ekspertiz raporu, banka ekstreleri, SGK/BES kayıtları',
        requiredDocuments: ['Tapu Kayıtları', 'Banka Hesap Dökümleri', 'Araç Tescil Belgeleri', 'Ekspertiz Raporu', 'BES/Hisse Senedi Kayıtları'],
        isOptional: false,
      },
      {
        title: 'Nafaka/Tazminat Hesabı',
        description: 'Yoksulluk nafakası, iştirak nafakası (çocuk için), katkı payı, değer artış payı, maddi/manevi tazminat hesapları',
        requiredDocuments: ['Gelir Belgesi (her iki taraf)', 'Çocuk Giderleri Cetveli', 'Yaşam Standardı Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Müzakere Toplantıları',
        description: 'Süre kısıtı yok (ihtiyari) — taraflar istedikleri kadar toplantı yapabilir, çocuğun üstün yararı esas alınır',
        requiredDocuments: ['Toplantı Tutanakları', 'Müzakere Notları'],
        isOptional: false,
      },
      {
        title: 'Çocuğun Dinlenmesi (Varsa)',
        description: 'İdrak çağındaki çocuk (8 yaş ve üzeri) iştirak nafakası/velayet uygulamasına ilişkin görüşü alınabilir — uzman psikolog eşliğinde',
        requiredDocuments: ['Çocuk Görüşme Raporu', 'Pedagog/Psikolog Raporu'],
        isOptional: true,
      },
      {
        title: 'Anlaşma Protokolü',
        description: 'Mal paylaşımı, nafaka miktarı, ödeme planı detaylı yazılır — avukatlı tarafların imzasıyla ilam niteliğinde',
        requiredDocuments: ['Aile Arabuluculuk Anlaşma Protokolü', 'Ödeme Planı', 'Tapu Devir Taahhütleri'],
        isOptional: false,
      },
      {
        title: 'Tapu/Banka İşlemleri (İcra)',
        description: 'Anlaşma uyarınca taşınmaz devirleri tapuda, hesap devirleri bankada gerçekleştirilir — ilam niteliğinde belge yeterli',
        requiredDocuments: ['Tapu Devir Belgeleri', 'Banka Transfer Dekontları', 'Vekaletname (gerekirse)'],
        isOptional: true,
      },
      {
        title: 'Mahkeme Tescili (Nafaka Değişikliği İçin)',
        description: 'Nafaka miktarındaki değişiklik anlaşması Aile Mahkemesi onayı/tescili ile kesinleşir — icra takibi için ilam niteliği güçlenir',
        requiredDocuments: ['Anlaşma Protokolü', 'Aile Mahkemesi Tescil Talebi'],
        isOptional: true,
      },
      {
        title: 'İcra Takibi (Ödememe Hâlinde)',
        description: 'Nafaka borçlusu ödemezse ilamlı icra + nafaka borcundan kaynaklı tazyik hapsi (İİK m.344) talebi',
        requiredDocuments: ['Anlaşma Belgesi', 'İcra Takip Talebi', 'Tazyik Hapsi Talep Dilekçesi'],
        isOptional: true,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // FAZ 6 — UZLAŞTIRMA (reconciliation) — CMK m.253-255 + Uzlaştırma Yönetmeliği
  // Kaynak: Adalet Bakanlığı Uzlaştırma Daire Başkanlığı + UYAP Uzlaştırmacı Portalı
  // ---------------------------------------------------------------------------
  reconciliation: {
    // 1) HIRSIZLIK (TCK m.141) — Uzlaştırmaya tabi (CMK m.253/1-a)
    theft: [
      {
        title: 'Görevlendirme ve Dosya Tesliminin Alınması',
        description: 'Cumhuriyet Savcılığı Uzlaştırma Bürosundan UYAP üzerinden atama — uzlaştırmacı 3 gün içinde dosyayı teslim almalı (CMK m.253/4)',
        requiredDocuments: ['Görevlendirme Yazısı', 'Soruşturma Dosyası Örneği', 'Şüpheli/Mağdur Bilgileri'],
        isOptional: false,
      },
      {
        title: 'Suç Vasfı ve Uzlaştırma Kapsamı Kontrolü',
        description: 'Basit hırsızlık (m.141) uzlaştırmaya tabi — nitelikli hırsızlık (m.142) KAPSAM DIŞI; örgüt bağı, yağma dönüşmüş mü kontrol edilir',
        requiredDocuments: ['İddianame/Soruşturma Özeti', 'Suç Nitelendirme Notu'],
        isOptional: false,
      },
      {
        title: 'Tarafların Tespiti ve Davet',
        description: 'Şüpheli/sanık ve mağdur(lar)a yazılı davet (UYAP/tebligat/telefon) — yasal temsilci/veli gerekiyorsa onlara da bildirim',
        requiredDocuments: ['Davet Yazıları', 'Tebligat Belgeleri', 'İletişim Tutanakları'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırma Teklifi (Yazılı)',
        description: 'Taraflara yazılı teklif yapılır — kabul/ret için 3 gün süre, sessizlik RET sayılır (CMK m.253/4)',
        requiredDocuments: ['Yazılı Uzlaştırma Teklif Formu', 'Tebliğ Belgesi', 'Cevap Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Çalınan Malın Değer Tespiti ve İade Durumu',
        description: 'Çalınan eşyanın rayiç değeri belirlenir — iade edilmiş mi, kısmi iade mi, hiç iade yok mu? Etkin pişmanlık (TCK m.168) değerlendirilir',
        requiredDocuments: ['Mağdur Beyanı', 'Eşya Değer Listesi', 'İade Tutanakları (varsa)', 'Fatura/Fiş'],
        isOptional: false,
      },
      {
        title: 'Müzakere Toplantısı',
        description: 'Yüz yüze veya sesli/görüntülü konferans (UYAP) — tazminat miktarı, ödeme şekli, özür beyanı görüşülür; süreç max 30 gün (+20 gün uzatma)',
        requiredDocuments: ['Müzakere Tutanağı', 'Hazır Bulunanlar Listesi'],
        isOptional: false,
      },
      {
        title: 'Edim İçeriğinin Belirlenmesi',
        description: 'Para ödemesi, çalınan malın aynen iadesi, kamuya yararlı işte çalışma, özür mektubu vb. edimler kararlaştırılır (CMK m.253/15)',
        requiredDocuments: ['Edim Önerisi', 'Ödeme Planı Taslağı'],
        isOptional: false,
      },
      {
        title: 'Uzlaşma Raporu Düzenlenmesi',
        description: 'Anlaşma sağlanırsa Uzlaşma Raporu (taraflar + uzlaştırmacı imzalı) — anlaşma yoksa Uzlaşmama Raporu',
        requiredDocuments: ['Uzlaşma Raporu VEYA Uzlaşmama Raporu'],
        isOptional: false,
      },
      {
        title: 'Cumhuriyet Savcılığına Tevdi',
        description: 'Rapor 3 gün içinde Uzlaştırma Bürosuna teslim — savcı uygun bulursa kovuşturmaya yer olmadığı kararı (KYOK)',
        requiredDocuments: ['Teslim Tutanağı', 'KYOK Kararı (varsa)'],
        isOptional: false,
      },
      {
        title: 'Edimin İfası ve Takibi',
        description: 'Edim derhal yerine getirilirse KYOK; vadeye bağlandıysa kamu davası açılması ertelenir — ifa edilmezse kovuşturma başlar (CMK m.253/19)',
        requiredDocuments: ['Ödeme Dekontları', 'İfa Belgeleri', 'Edim Tamamlama Tutanağı'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırmacı Ücreti',
        description: 'Adalet Bakanlığı tarifesi üzerinden ücret — Bakanlık bütçesinden ödenir, taraflara yük getirmez',
        requiredDocuments: ['Ücret Talep Formu', 'UYAP Ödeme Kaydı'],
        isOptional: false,
      },
    ],

    // 2) KASTEN YARALAMA (TCK m.86/2 — basit) — Uzlaştırmaya tabi (CMK m.253/1-a)
    bodily_harm: [
      {
        title: 'Görevlendirme ve Dosya Teslimi',
        description: 'Uzlaştırma Bürosu UYAP üzerinden atar — 3 gün içinde dosya teslim alınır',
        requiredDocuments: ['Görevlendirme Yazısı', 'Soruşturma Dosyası', 'Adli Rapor'],
        isOptional: false,
      },
      {
        title: 'Yaralama Derecesi ve Kapsam Kontrolü',
        description: 'Basit tıbbi müdahale ile giderilebilir yaralama (TCK m.86/2) uzlaştırmaya tabi — kemik kırığı, organ kaybı, yaşamsal tehlike varsa KAPSAM DIŞI',
        requiredDocuments: ['Adli Tıp Raporu', 'Hastane Epikrizi', 'Tıbbi Görüntüler'],
        isOptional: false,
      },
      {
        title: 'Tarafların Davet Edilmesi',
        description: 'Şüpheli ve mağdura yazılı tebligat — yaş küçükse yasal temsilciye, mağdur darp delili istiyorsa rapor talep edilir',
        requiredDocuments: ['Davet Yazıları', 'Tebligat Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Yazılı Uzlaştırma Teklifi',
        description: 'Taraflara yazılı teklif — 3 gün içinde kabul/ret, sessizlik RET (CMK m.253/4)',
        requiredDocuments: ['Teklif Formu', 'Tebliğ Belgesi'],
        isOptional: false,
      },
      {
        title: 'Maddi/Manevi Zarar Hesabı',
        description: 'Tedavi giderleri, iş gücü kaybı, manevi tazminat değerlendirilir — fatura, reçete, istirahat raporu derlenir',
        requiredDocuments: ['Tedavi Faturaları', 'Reçeteler', 'İstirahat Raporu', 'Gelir Belgesi'],
        isOptional: false,
      },
      {
        title: 'Müzakere ve Yüzleştirme',
        description: 'Tarafların huzurunda görüşme (gerekirse ayrı oturumlar) — özür, tazminat, gelecekte yaklaşmama taahhüdü konuşulur; max 30+20 gün',
        requiredDocuments: ['Müzakere Tutanakları', 'Özel Oturum Notları'],
        isOptional: false,
      },
      {
        title: 'Edim Belirleme',
        description: 'Para ödemesi (peşin/taksit), tedavi gideri karşılama, özür mektubu, kamuya yararlı iş — edim makul ve ifa edilebilir olmalı',
        requiredDocuments: ['Edim Sözleşmesi Taslağı', 'Ödeme Planı'],
        isOptional: false,
      },
      {
        title: 'Uzlaşma / Uzlaşmama Raporu',
        description: 'Anlaşma hâlinde Uzlaşma Raporu, aksi hâlde Uzlaşmama Raporu — savcılığa 3 gün içinde tevdi',
        requiredDocuments: ['Uzlaşma/Uzlaşmama Raporu', 'İmza Sirküleri'],
        isOptional: false,
      },
      {
        title: 'Savcılık Onayı ve KYOK',
        description: 'Savcı raporu inceler; mevzuata uygun ve ifa edilmişse kovuşturmaya yer olmadığı kararı',
        requiredDocuments: ['KYOK Kararı', 'Tebligat Belgeleri'],
        isOptional: false,
      },
      {
        title: 'Edimin İfası ve İzleme',
        description: 'Tazminat ödemesi/diğer edimlerin yerine getirilmesi — taksitli ödemede her dekont saklanır; ifa edilmezse kamu davası canlanır',
        requiredDocuments: ['Banka Dekontları', 'Tedavi Gideri Faturaları', 'İfa Tamamlama Belgesi'],
        isOptional: false,
      },
    ],

    // 3) TEHDİT (TCK m.106/1 c.1 — basit tehdit) — Uzlaştırmaya tabi (CMK m.253/1-a)
    threat: [
      {
        title: 'Görevlendirme ve Dosya İncelemesi',
        description: 'Uzlaştırma Bürosu görevlendirir — 3 gün içinde dosya teslim alınır, dijital deliller (WhatsApp/SMS/ses kaydı) incelenir',
        requiredDocuments: ['Görevlendirme Yazısı', 'Soruşturma Dosyası', 'Dijital Delil Çıktıları'],
        isOptional: false,
      },
      {
        title: 'Tehdit Niteliğinin Tespiti',
        description: 'Basit tehdit (m.106/1 c.1) uzlaştırmaya tabi — silahla, birden fazla kişiyle, örgüt adına yapılan ağır tehdit (m.106/2) KAPSAM DIŞI',
        requiredDocuments: ['Tehdit İçeriği Tutanağı', 'Suç Nitelendirme'],
        isOptional: false,
      },
      {
        title: 'Tarafların Davet Edilmesi',
        description: 'Şüpheli ve mağdura yazılı davet — mağdurun güvenliği için yüz yüze görüşmek istemediği hâlde ayrı oturumlar veya video konferans',
        requiredDocuments: ['Davet Yazıları', 'Tebligat'],
        isOptional: false,
      },
      {
        title: 'Yazılı Uzlaştırma Teklifi',
        description: '3 günlük cevap süresi — sessizlik RET (CMK m.253/4); mağdur korkusu hâlinde özel görüşme imkânı sağlanır',
        requiredDocuments: ['Teklif Formu', 'Tebliğ Belgesi', 'Mağdur Güvenlik Notu'],
        isOptional: false,
      },
      {
        title: 'Müzakere ve Güvenlik Tedbirleri',
        description: 'Mağdurun rızası olmadan yüz yüze görüşme yapılmaz — uzaklaştırma talebi (6284 s.k.) varsa korunur; süre max 30+20 gün',
        requiredDocuments: ['Müzakere Tutanakları', '6284 Tedbir Kararı (varsa)'],
        isOptional: false,
      },
      {
        title: 'Edim Belirleme (Yaklaşmama Taahhüdü)',
        description: 'Özür, manevi tazminat, mağdura/aileye belirli mesafede yaklaşmama, iletişime geçmeme taahhüdü — yazılı ve ihlali yaptırımlı',
        requiredDocuments: ['Edim Protokolü', 'Yaklaşmama Taahhüdü Belgesi'],
        isOptional: false,
      },
      {
        title: 'Uzlaşma / Uzlaşmama Raporu',
        description: 'Anlaşma sağlanırsa Uzlaşma Raporu — savcılığa 3 gün içinde tevdi',
        requiredDocuments: ['Uzlaşma/Uzlaşmama Raporu'],
        isOptional: false,
      },
      {
        title: 'Savcılık Onayı ve KYOK',
        description: 'Savcı uygun bulursa kovuşturmaya yer olmadığı kararı verir',
        requiredDocuments: ['KYOK Kararı'],
        isOptional: false,
      },
      {
        title: 'Edimin İfası ve İhlal Takibi',
        description: 'Para ödemesi yapılır, yaklaşmama taahhüdü ihlal edilirse kamu davası canlanır + yeni suç (TCK m.123 — kişilerin huzurunu bozma)',
        requiredDocuments: ['Ödeme Dekontları', 'İhlal Tutanağı (varsa)'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırmacı Ücret Talebi',
        description: 'Adalet Bakanlığı tarifesi — Bakanlık bütçesinden ödenir',
        requiredDocuments: ['Ücret Talep Formu'],
        isOptional: false,
      },
    ],

    // 4) MALA ZARAR VERME (TCK m.151) — Uzlaştırmaya tabi (CMK m.253/1-a)
    damage: [
      {
        title: 'Görevlendirme ve Dosya Teslimi',
        description: 'Uzlaştırma Bürosu UYAP üzerinden görevlendirir — 3 gün içinde dosya teslim alınır',
        requiredDocuments: ['Görevlendirme Yazısı', 'Soruşturma Dosyası', 'Olay Yeri Fotoğrafları'],
        isOptional: false,
      },
      {
        title: 'Suç Vasfı ve Kapsam Kontrolü',
        description: 'Mala zarar verme (TCK m.151) uzlaştırmaya tabi — ibadet yerine, mezarlığa, kamu malına zarar (m.152) bazı hâllerde KAPSAM DIŞI olabilir',
        requiredDocuments: ['Suç Nitelendirme', 'Zarar Verilen Malın Niteliği Belgesi'],
        isOptional: false,
      },
      {
        title: 'Tarafların Davet Edilmesi',
        description: 'Şüpheli ve mağdura (mal sahibi) yazılı davet — tüzel kişi mağdur ise yetkili temsilciye tebligat',
        requiredDocuments: ['Davet Yazıları', 'Yetki Belgesi', 'Tebligatlar'],
        isOptional: false,
      },
      {
        title: 'Yazılı Uzlaştırma Teklifi',
        description: '3 gün cevap süresi — kabul/ret, sessizlik RET (CMK m.253/4)',
        requiredDocuments: ['Teklif Formu', 'Tebliğ Belgesi'],
        isOptional: false,
      },
      {
        title: 'Zarar Tespiti ve Eksper Raporu',
        description: 'Zarar miktarı: tamir bedeli, değer kaybı, kullanılamama süresi — gerekirse bilirkişi/eksper, fatura, fotoğraf',
        requiredDocuments: ['Eksper/Bilirkişi Raporu', 'Tamir Faturaları', 'Hasar Fotoğrafları', 'Sigorta Ekspertizi (varsa)'],
        isOptional: false,
      },
      {
        title: 'Müzakere Toplantısı',
        description: 'Yüz yüze veya UYAP video konferans — tazminat, aynen tamir, yenisiyle değişim seçenekleri; max 30+20 gün',
        requiredDocuments: ['Müzakere Tutanakları'],
        isOptional: false,
      },
      {
        title: 'Edim Belirleme',
        description: 'Para ödemesi (peşin/taksit), aynen tamir, malın yenisini temin, kamuya yararlı iş — etkin pişmanlık (TCK m.168) ek indirim sağlar',
        requiredDocuments: ['Edim Sözleşmesi', 'Ödeme/Tamir Planı'],
        isOptional: false,
      },
      {
        title: 'Uzlaşma / Uzlaşmama Raporu',
        description: 'Anlaşma hâlinde Uzlaşma Raporu — savcılığa 3 gün içinde tevdi',
        requiredDocuments: ['Uzlaşma/Uzlaşmama Raporu'],
        isOptional: false,
      },
      {
        title: 'Savcılık Onayı ve KYOK',
        description: 'Savcı raporu uygun bulursa kovuşturmaya yer olmadığı kararı',
        requiredDocuments: ['KYOK Kararı'],
        isOptional: false,
      },
      {
        title: 'Edimin İfası ve Takip',
        description: 'Tamir/ödeme yapılır, mağdurdan ifa belgesi alınır — ifa edilmezse kamu davası canlanır (CMK m.253/19)',
        requiredDocuments: ['Tamir Faturaları', 'Ödeme Dekontları', 'Mağdur Tatmin Belgesi'],
        isOptional: false,
      },
      {
        title: 'Uzlaştırmacı Ücret Talebi',
        description: 'Adalet Bakanlığı tarifesi — Bakanlık bütçesinden ödenir',
        requiredDocuments: ['Ücret Talep Formu', 'UYAP Kayıt'],
        isOptional: false,
      },
    ],
  },
};

/**
 * Dava türü ve alt türüne göre uygun iş akışını döndürür.
 * Önce alt türe özel workflow aranır, yoksa ana türün varsayılanına düşülür.
 */
export const getWorkflowForCase = (caseType: string, subtype?: string | null): WorkflowStep[] => {
  if (subtype && SUBTYPE_WORKFLOWS[caseType]?.[subtype]) {
    return SUBTYPE_WORKFLOWS[caseType][subtype];
  }
  return DEFAULT_WORKFLOWS[caseType] || [];
};

export const getCaseTypeLabel = (value: string): string => {
  return CASE_TYPES.find((t) => t.value === value)?.label || value;
};

export const getLawyerRoleLabel = (value: string): string => {
  return LAWYER_ROLES.find((r) => r.value === value)?.label || value;
};

export const getCaseSubtypeLabel = (caseType: string, subtype: string): string => {
  return CASE_SUBTYPES[caseType]?.find((s) => s.value === subtype)?.label || subtype;
};

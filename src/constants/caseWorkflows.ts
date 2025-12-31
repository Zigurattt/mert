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

export const getCaseTypeLabel = (value: string): string => {
  return CASE_TYPES.find((t) => t.value === value)?.label || value;
};

export const getLawyerRoleLabel = (value: string): string => {
  return LAWYER_ROLES.find((r) => r.value === value)?.label || value;
};

export const getCaseSubtypeLabel = (caseType: string, subtype: string): string => {
  return CASE_SUBTYPES[caseType]?.find((s) => s.value === subtype)?.label || subtype;
};

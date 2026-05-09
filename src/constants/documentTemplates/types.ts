// Otomatik Dava Belgesi Üretim Sistemi — Tip Tanımları
// Faz 1: Her şablon yapısal olarak burada tanımlanır.

export type FieldSource = 'lawyer' | 'client' | 'uyap' | 'edevlet' | 'system';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'currency'
  | 'date'
  | 'tc_kimlik'
  | 'phone'
  | 'select'
  | 'multiline_list';

export interface TemplateField {
  key: string;
  label: string;
  type: FieldType;
  source: FieldSource;          // Bilginin nereden geleceği (avukat / müvekkil / UYAP / e-Devlet)
  required: boolean;
  example?: string;
  helpText?: string;
  options?: string[];           // type=select için
  validation?: 'tc' | 'iban' | 'email' | 'phone';
}

export interface TemplateSection {
  heading: string;              // Bölüm başlığı (örn. "OLAYLAR", "HUKUKİ NEDENLER")
  body: string;                 // {{placeholder}} sözdizimi
  aiExpand?: boolean;           // AI'nın bu bölümü genişletmesi/gerekçelendirmesi istenir mi?
}

export interface ExternalDocument {
  name: string;
  source: 'uyap' | 'edevlet' | 'client' | 'mahkeme' | 'tapu' | 'sgk' | 'noter';
  description: string;
  required: boolean;
}

export type DocumentCategory =
  | 'dilekce'        // Dilekçe (dava, cevap, ihtarname, talep)
  | 'sozlesme'       // Sözleşme
  | 'ihtarname'      // Noter ihtarnamesi
  | 'sikayet'        // Cumhuriyet Başsavcılığına şikayet
  | 'beyan'          // Beyan / Savunma
  | 'itiraz'         // İtiraz dilekçesi
  | 'takip_talebi'   // İcra takip talebi
  | 'tutanak'        // Arabuluculuk / uzlaştırma tutanağı
  | 'vekaletname';

export type ProductionMode = 'ai' | 'upload';

export interface UploadHints {
  source: 'uyap' | 'edevlet' | 'noter' | 'tapu' | 'sgk' | 'mahkeme' | 'client' | 'banka' | 'kurum' | 'other';
  fileTypes: string[];     // ['pdf','jpg','png']
  description: string;     // Avukatın ne yapması gerektiği (kısa)
  whereToGet?: string;     // 'e-Devlet > Nüfus Müd.' gibi yönerge
}

export interface DocumentTemplate {
  id: string;
  title: string;
  category: DocumentCategory;
  specialization: string;            // Ana hukuk alanı (örn. "Aile Hukuku")
  subSpecialization?: string;        // Alt alan (örn. "Boşanma", "Velayet")
  caseSubType?: string;
  description: string;
  courtType?: string;
  legalBasis: string[];
  requiredFields: TemplateField[];
  sections: TemplateSection[];
  attachments: string[];
  externalDocuments: ExternalDocument[];
  aiPromptHint: string;
  estimatedTokens?: number;
  // Faz 5
  productionMode?: ProductionMode;   // Varsayılan: 'ai'
  uploadHints?: UploadHints;         // productionMode==='upload' iken zorunlu mantıken
  order?: number;                    // Sıralama (düşük = önce)
  tags?: string[];                   // 'fatura', 'tutanak', 'beyan'
}

// Şablon kayıt sistemi (lazy register)
const REGISTRY: Record<string, DocumentTemplate> = {};

export function registerTemplates(...templates: DocumentTemplate[]) {
  for (const t of templates) {
    if (REGISTRY[t.id]) {
      // Çakışma — sessizce üzerine yaz, ama prod'da uyar
      if (typeof console !== 'undefined') console.warn(`[documentTemplates] duplicate id: ${t.id}`);
    }
    REGISTRY[t.id] = t;
  }
}

export function getTemplate(id: string): DocumentTemplate | undefined {
  return REGISTRY[id];
}

export function getTemplatesBySpecialization(spec: string): DocumentTemplate[] {
  return Object.values(REGISTRY).filter((t) => t.specialization === spec);
}

export function getTemplatesByCaseSubType(subType: string): DocumentTemplate[] {
  return Object.values(REGISTRY).filter((t) => t.caseSubType === subType);
}

export function getAllTemplates(): DocumentTemplate[] {
  return Object.values(REGISTRY);
}

export function getTemplatesBySubSpecialization(spec: string, sub: string): DocumentTemplate[] {
  return Object.values(REGISTRY).filter((t) => t.specialization === spec && t.subSpecialization === sub);
}

export function getTemplatesByMode(mode: ProductionMode): DocumentTemplate[] {
  return Object.values(REGISTRY).filter((t) => (t.productionMode || 'ai') === mode);
}

export function compareTemplates(a: DocumentTemplate, b: DocumentTemplate): number {
  const ao = a.order ?? 999;
  const bo = b.order ?? 999;
  if (ao !== bo) return ao - bo;
  return a.title.localeCompare(b.title, 'tr-TR');
}

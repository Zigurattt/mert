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

export interface DocumentTemplate {
  id: string;                       // global benzersiz, snake_case
  title: string;                    // İnsan-okunur başlık
  category: DocumentCategory;
  specialization: string;           // 'Aile Hukuku' vb. — `legalServices.ts` ile uyumlu
  caseSubType?: string;             // `caseWorkflows.ts` CASE_SUBTYPES value'su (opsiyonel eşleme)
  description: string;
  courtType?: string;               // 'Aile Mahkemesi', 'İş Mahkemesi' vs.
  legalBasis: string[];             // ['HMK 119', 'TMK 166/3', 'AAÜT 2026']
  requiredFields: TemplateField[];
  sections: TemplateSection[];
  attachments: string[];            // Dilekçeye eklenecekler
  externalDocuments: ExternalDocument[]; // UYAP/e-Devlet/müvekkilden alınacaklar
  aiPromptHint: string;             // AI'ya özel talimat
  estimatedTokens?: number;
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

// Şablon üretiminde tekrar eden alanlar/yardımcılar
import type { TemplateField, DocumentTemplate, TemplateSection, ExternalDocument } from './types';

export const partyFields = (): TemplateField[] => ([
  { key: 'plaintiff_name', label: 'Davacı / Talep Eden Adı', type: 'text', source: 'client', required: true },
  { key: 'plaintiff_tc', label: 'Davacı T.C. Kimlik No', type: 'tc_kimlik', source: 'client', required: true, validation: 'tc' },
  { key: 'plaintiff_address', label: 'Davacı Adresi', type: 'textarea', source: 'client', required: true },
  { key: 'defendant_name', label: 'Davalı / Karşı Taraf Adı', type: 'text', source: 'client', required: true },
  { key: 'defendant_tc', label: 'Davalı T.C. / Vergi No', type: 'text', source: 'client', required: false },
  { key: 'defendant_address', label: 'Davalı Adresi', type: 'textarea', source: 'client', required: true },
  { key: 'lawyer_name', label: 'Vekil Avukat Adı', type: 'text', source: 'lawyer', required: true },
  { key: 'lawyer_bar_no', label: 'Baro Sicil No', type: 'text', source: 'lawyer', required: true },
  { key: 'lawyer_address', label: 'Vekil Adresi', type: 'textarea', source: 'lawyer', required: true },
  { key: 'court_city', label: 'Görevli Mahkeme Şehri', type: 'text', source: 'lawyer', required: true },
]);

export const standardSections = (
  courtTitle: string,
  konu: string,
  facts: string,
  hukuki: string,
  talep: string,
): TemplateSection[] => ([
  { heading: 'MAHKEMEYE HİTAP', body: `{{court_city}} NÖBETÇİ ${courtTitle} HÂKİMLİĞİ'NE` },
  { heading: 'DAVACI', body: '{{plaintiff_name}} (T.C. {{plaintiff_tc}})\nAdres: {{plaintiff_address}}' },
  { heading: 'VEKİLİ', body: 'Av. {{lawyer_name}} (Sicil: {{lawyer_bar_no}})\n{{lawyer_address}}' },
  { heading: 'DAVALI', body: '{{defendant_name}}\nAdres: {{defendant_address}}' },
  { heading: 'KONU', body: konu },
  { heading: 'AÇIKLAMALAR', body: facts, aiExpand: true },
  { heading: 'HUKUKİ NEDENLER', body: hukuki },
  { heading: 'HUKUKİ DELİLLER', body: 'Sözleşme, ticari defterler, banka kayıtları, tanık beyanları, bilirkişi incelemesi ve sair her türlü yasal delil.' },
  { heading: 'TALEP VE SONUÇ', body: talep },
]);

export const stdAttachments = (): string[] => ['Vekâletname', 'İlgili belge ve sözleşme örnekleri'];

export const stdExternal = (): ExternalDocument[] => ([
  { name: 'Adres Kayıt Sistemi (MERNİS) sorgu', source: 'edevlet', description: 'Davalı tebligat adresi tespiti', required: false },
]);

interface QuickTpl {
  id: string;
  title: string;
  category: DocumentTemplate['category'];
  specialization: string;
  description: string;
  courtType: string;
  courtTitle: string; // örn. ASLİYE HUKUK MAHKEMESİ
  legalBasis: string[];
  konu: string;
  facts: string;
  hukuki: string;
  talep: string;
  extraFields?: TemplateField[];
  aiHint: string;
  attachments?: string[];
  external?: ExternalDocument[];
  caseSubType?: string;
  subSpecialization?: string;
}

export function buildTemplate(q: QuickTpl): DocumentTemplate {
  return {
    id: q.id,
    title: q.title,
    category: q.category,
    specialization: q.specialization,
    subSpecialization: q.subSpecialization || q.caseSubType,
    caseSubType: q.caseSubType,
    description: q.description,
    courtType: q.courtType,
    legalBasis: q.legalBasis,
    requiredFields: [...partyFields(), ...(q.extraFields || [])],
    sections: standardSections(q.courtTitle, q.konu, q.facts, q.hukuki, q.talep),
    attachments: q.attachments || stdAttachments(),
    externalDocuments: q.external || stdExternal(),
    aiPromptHint: q.aiHint,
  };
}

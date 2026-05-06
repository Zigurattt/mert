// Genel/yatay kullanılabilen belge şablonları (ihtarname, vekaletname taslakları, sözleşmeler)
import { DocumentTemplate, registerTemplates } from './types';

const TEMPLATES: DocumentTemplate[] = [
  {
    id: 'genel_noter_ihtarnamesi',
    title: 'Noter İhtarnamesi (Genel)',
    category: 'ihtarname',
    specialization: 'Genel',
    description: 'TBK 117 temerrüde düşürme veya sözleşmesel hakların kullanımı için noter ihtarnamesi taslağı.',
    legalBasis: ['TBK 117', 'TBK 125', 'Noterlik Kanunu m.60'],
    requiredFields: [
      { key: 'keside_eden', label: 'Keşideci (İhtar Çeken)', type: 'text', source: 'client', required: true },
      { key: 'keside_eden_adres', label: 'Keşideci Adres', type: 'textarea', source: 'client', required: true },
      { key: 'lawyer_name', label: 'Vekil Av. (varsa)', type: 'text', source: 'lawyer', required: false },
      { key: 'muhatap', label: 'Muhatap', type: 'text', source: 'client', required: true },
      { key: 'muhatap_adres', label: 'Muhatap Adres', type: 'textarea', source: 'client', required: true },
      { key: 'konu', label: 'Konu Özeti', type: 'text', source: 'lawyer', required: true },
      { key: 'olay_aciklama', label: 'Olay/Hukuki Sebep', type: 'textarea', source: 'lawyer', required: true },
      { key: 'talep', label: 'Talep', type: 'textarea', source: 'lawyer', required: true },
      { key: 'sure', label: 'Verilen Süre (gün)', type: 'number', source: 'lawyer', required: true, example: '7' },
    ],
    sections: [
      { heading: 'KEŞİDECİ', body: '{{keside_eden}}\nAdres: {{keside_eden_adres}}\n{{#lawyer_name}}Vekili: Av. {{lawyer_name}}{{/lawyer_name}}' },
      { heading: 'MUHATAP', body: '{{muhatap}}\nAdres: {{muhatap_adres}}' },
      { heading: 'KONU', body: '{{konu}}' },
      { heading: 'AÇIKLAMA', body: '{{olay_aciklama}}', aiExpand: true },
      { heading: 'İHTAR VE TALEP', body: 'İşbu ihtarnamenin tarafınıza tebliğinden itibaren {{sure}} GÜN içinde {{talep}} aksi takdirde aleyhinize her türlü yasal yola başvurulacağı, doğacak tüm yargılama gideri ve vekâlet ücretinin tarafınıza ait olacağı ihtar olunur.' },
      { heading: 'SAYIN NOTER', body: 'İşbu ihtarnamenin bir nüshasının muhataba tebliğine, tebliğ şerhli bir nüshasının tarafıma iadesine, bir nüshasının dairenizde saklanmasına karar verilmesini saygıyla talep ederim.' },
    ],
    attachments: ['Kimlik fotokopisi', 'Vekâletname (vekil aracılığıyla çekiliyorsa)'],
    externalDocuments: [
      { name: 'Muhatap MERNİS adresi', source: 'edevlet', description: 'NVİ adres tespiti', required: true },
    ],
    aiPromptHint: 'İhtarname dilini kesin, ölçülü ve hukuki tut. Tehdit içermesin; sadece yasal sonuçları hatırlatsın. Süreyi makul seç (7-30 gün).',
  },
];

registerTemplates(...TEMPLATES);
export default TEMPLATES;

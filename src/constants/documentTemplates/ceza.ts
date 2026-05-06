// Ceza Hukuku belge şablonları
import { DocumentTemplate, registerTemplates } from './types';

const TEMPLATES: DocumentTemplate[] = [
  {
    id: 'ceza_sucu_sikayet_dilekcesi',
    title: 'Cumhuriyet Başsavcılığına Suç Duyurusu / Şikayet Dilekçesi',
    category: 'sikayet',
    specialization: 'Ceza Hukuku',
    description: 'CMK 158 uyarınca C. Başsavcılığına şikayet/suç duyurusu dilekçesi.',
    legalBasis: ['CMK 158', 'CMK 160', 'TCK ilgili maddeleri'],
    requiredFields: [
      { key: 'bassavcilik', label: 'Başsavcılık Şehri', type: 'text', source: 'lawyer', required: true, example: 'İstanbul Anadolu' },
      { key: 'sikayetci_name', label: 'Şikayetçi/Müşteki', type: 'text', source: 'client', required: true },
      { key: 'sikayetci_tc', label: 'Müşteki T.C.', type: 'tc_kimlik', source: 'client', required: true },
      { key: 'sikayetci_adres', label: 'Müşteki Adres', type: 'textarea', source: 'client', required: true },
      { key: 'lawyer_name', label: 'Vekil Av.', type: 'text', source: 'lawyer', required: true },
      { key: 'lawyer_bar_no', label: 'Baro Sicil', type: 'text', source: 'lawyer', required: true },
      { key: 'supheli_name', label: 'Şüpheli', type: 'text', source: 'client', required: false, helpText: 'Bilinmiyorsa "Faili meçhul"' },
      { key: 'supheli_adres', label: 'Şüpheli Adres', type: 'textarea', source: 'client', required: false },
      { key: 'suc_tarihi', label: 'Suç Tarihi/Tarih Aralığı', type: 'text', source: 'client', required: true },
      { key: 'suc_yeri', label: 'Suç Yeri', type: 'text', source: 'client', required: true },
      { key: 'suc_turu', label: 'Şüphelenilen Suç', type: 'text', source: 'lawyer', required: true, example: 'Hakaret (TCK 125)' },
      { key: 'olay_anlatimi', label: 'Olay Anlatımı', type: 'textarea', source: 'client', required: true },
      { key: 'tanik_listesi', label: 'Tanıklar', type: 'multiline_list', source: 'client', required: false },
    ],
    sections: [
      { heading: 'BAŞSAVCILIĞA', body: '{{bassavcilik}} CUMHURİYET BAŞSAVCILIĞI\'NA' },
      { heading: 'MÜŞTEKİ / VEKİLİ', body: '{{sikayetci_name}} (T.C. {{sikayetci_tc}}) — {{sikayetci_adres}}\nVekili: Av. {{lawyer_name}} (Sicil: {{lawyer_bar_no}})' },
      { heading: 'ŞÜPHELİ', body: '{{supheli_name}} — {{supheli_adres}}' },
      { heading: 'SUÇ', body: '{{suc_turu}}' },
      { heading: 'SUÇ TARİHİ VE YERİ', body: '{{suc_tarihi}} — {{suc_yeri}}' },
      { heading: 'OLAY VE ŞİKAYET KONUSU', body: '{{olay_anlatimi}}', aiExpand: true },
      { heading: 'DELİLLER', body: 'Tanık beyanları ({{tanik_listesi}}), kamera kayıtları, ses/görüntü kayıtları, iletişim kayıtları, sair tüm yasal deliller.' },
      { heading: 'HUKUKİ NEDENLER', body: 'CMK 158, 160 ve TCK ilgili maddeleri.' },
      { heading: 'TALEP', body: 'Yukarıda açıklanan eylem nedeniyle şüpheli/şüpheliler hakkında SORUŞTURMA BAŞLATILMASINA, kamu davası açılmasına; tarafımıza KOVUŞTURMAYA YER OLMADIĞI kararı verilirse tebliğine karar verilmesini saygıyla arz ederim.' },
    ],
    attachments: ['Vekâletname', 'Delil belgeleri', 'Kimlik fotokopisi'],
    externalDocuments: [
      { name: 'Olayla ilgili tüm belge/foto/video', source: 'client', description: 'Müvekkilden talep edilir', required: true },
      { name: 'Sağlık raporu (yaralanma varsa)', source: 'client', description: 'Hastane/ATM\'den', required: false },
    ],
    aiPromptHint: 'Olayı TCK\'daki ilgili madde unsurlarıyla (manevi unsur, maddi unsur, netice) örtüştür. Gereksiz duygusal ifade kullanma; teknik ceza dili. Suçun nitelikli halleri varsa (alenen, kamu görevlisine karşı vb.) ayrıca belirt.',
  },
  {
    id: 'ceza_mudafi_savunma_dilekcesi',
    title: 'Müdafi Esas Hakkında Savunma Dilekçesi',
    category: 'beyan',
    specialization: 'Ceza Hukuku',
    description: 'CMK 216 uyarınca son söz öncesi sanık müdafiinin yazılı savunması.',
    courtType: 'Asliye/Ağır Ceza Mahkemesi',
    legalBasis: ['CMK 216', 'CMK 217', 'TCK 21 (kast)', 'TCK 25 (meşru savunma)'],
    requiredFields: [
      { key: 'mahkeme', label: 'Mahkeme', type: 'text', source: 'lawyer', required: true, example: 'İstanbul 5. Asliye Ceza Mahkemesi' },
      { key: 'esas_no', label: 'Esas No', type: 'text', source: 'lawyer', required: true },
      { key: 'sanik_name', label: 'Sanık', type: 'text', source: 'client', required: true },
      { key: 'sanik_tc', label: 'Sanık T.C.', type: 'tc_kimlik', source: 'client', required: true },
      { key: 'lawyer_name', label: 'Müdafi Av.', type: 'text', source: 'lawyer', required: true },
      { key: 'lawyer_bar_no', label: 'Baro Sicil', type: 'text', source: 'lawyer', required: true },
      { key: 'isnat_edilen_suc', label: 'İsnat Edilen Suç', type: 'text', source: 'lawyer', required: true },
      { key: 'savunma_tezi', label: 'Savunma Tezleri (özet)', type: 'textarea', source: 'lawyer', required: true, helpText: 'Beraat / hukuka uygunluk / haksız tahrik / kast yokluğu vb.' },
      { key: 'delil_degerlendirme', label: 'Dosya Delillerinin Değerlendirilmesi', type: 'textarea', source: 'lawyer', required: true },
    ],
    sections: [
      { heading: 'MAHKEMEYE', body: '{{mahkeme}} HÂKİMLİĞİ\'NE\nESAS NO: {{esas_no}}' },
      { heading: 'SANIK / MÜDAFİİ', body: '{{sanik_name}} (T.C. {{sanik_tc}}) müdafii Av. {{lawyer_name}} (Sicil: {{lawyer_bar_no}})' },
      { heading: 'KONU', body: 'Esas hakkında savunmamızın sunulmasıdır.' },
      { heading: 'İSNAT', body: 'Müvekkile {{isnat_edilen_suc}} suçundan kamu davası açılmıştır.' },
      { heading: 'SAVUNMA', body: '{{savunma_tezi}}', aiExpand: true },
      { heading: 'DELİLLERİN DEĞERLENDİRİLMESİ', body: '{{delil_degerlendirme}}', aiExpand: true },
      { heading: 'HUKUKİ NEDENLER', body: 'CMK 216-217, TCK genel hükümler ve isnat edilen suçun düzenlendiği maddeler.' },
      { heading: 'TALEP', body: 'Yukarıda açıklanan ve resen gözetilecek nedenlerle müvekkilin BERAATİNE; aksi kanaate varılması halinde lehe hükümlerin (TCK 62 takdiri indirim, TCK 50 seçenek yaptırımlar, CMK 231 HAGB) uygulanmasına karar verilmesini saygıyla talep ederim.' },
    ],
    attachments: ['Vekâletname/müdafilik', 'Lehe deliller'],
    externalDocuments: [
      { name: 'Dava dosyası', source: 'uyap', description: 'UYAP üzerinden inceleme', required: true },
      { name: 'Adli sicil kaydı', source: 'edevlet', description: 'e-Devlet > Adli Sicil', required: true },
    ],
    aiPromptHint: 'Masumiyet karinesi, şüpheden sanık yararlanır (in dubio pro reo) ve delil yetersizliği prensiplerini AÇIKLAMALAR\'a güçlü şekilde yedir. İsnat edilen suçun maddi/manevi unsurlarını tek tek çürüt. CMK 217: hukuka aykırı delillerle hüküm kurulamaz vurgusu yap.',
  },
];

registerTemplates(...TEMPLATES);
export default TEMPLATES;

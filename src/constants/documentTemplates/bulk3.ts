// Toplu şablon kataloğu — Faz 2 genişletme.
// Tüm ana hukuk alanları için alt-alan kapsamasını yoğunlaştırır.
// Her kayıt buildTemplate üzerinden _shared'ı kullanır; AI üretimi standarttır.
import { registerTemplates, type DocumentTemplate, type DocumentCategory } from './types';
import { buildTemplate } from './_shared';

type Q = {
  id: string;
  title: string;
  spec: string;
  sub?: string;
  cat?: DocumentCategory;
  court?: string;
  courtTitle?: string;
  basis?: string[];
  konu?: string;
  facts?: string;
  hukuki?: string;
  talep?: string;
  hint?: string;
  order?: number;
  tags?: string[];
};

function t(o: Q): DocumentTemplate {
  return buildTemplate({
    id: o.id,
    title: o.title,
    category: o.cat || 'dilekce',
    specialization: o.spec,
    subSpecialization: o.sub,
    caseSubType: o.sub,
    description: `${o.title} — ${o.spec}${o.sub ? ' / ' + o.sub : ''} alanında AI destekli taslak şablon. Avukat tarafından gözden geçirilmelidir.`,
    courtType: o.court || 'Mahkeme',
    courtTitle: o.courtTitle || (o.court ? o.court.toLocaleUpperCase('tr-TR') : 'MAHKEMESİ'),
    legalBasis: o.basis || ['HMK 119'],
    konu: o.konu || `${o.title} talebidir.`,
    facts: o.facts || 'Müvekkilin durumu ve uyuşmazlığa konu olaylar burada özetlenecektir.',
    hukuki: o.hukuki || (o.basis ? o.basis.join(', ') : 'HMK ve ilgili mevzuat.'),
    talep: o.talep || 'Talebimizin KABULÜ ile yargılama gideri ve vekâlet ücretinin karşı tarafa yükletilmesini saygıyla arz ve talep ederiz.',
    aiHint: o.hint || `${o.title} için resmi, kanun maddelerine atıflı, üçüncü tekil şahıs hukuki Türkçe ile ayrıntılı yaz; emsal kararlara [K1]… atıf bırak.`,
  });
}

// =============== AİLE HUKUKU — ek kapsama ===============
const AILE: Q[] = [
  { id: 'b3_aile_anlasmali_bos', title: 'Anlaşmalı Boşanma Dilekçesi', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 166/3', 'HMK 119'] },
  { id: 'b3_aile_cekismeli_bos', title: 'Çekişmeli Boşanma Dilekçesi', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 166/1', 'HMK 119'] },
  { id: 'b3_aile_bos_cevap', title: 'Boşanma Davasına Cevap Dilekçesi', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['HMK 129'], cat: 'beyan' },
  { id: 'b3_aile_bos_replik', title: 'Boşanma Davası — Cevaba Cevap (Replik)', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['HMK 136'], cat: 'beyan' },
  { id: 'b3_aile_bos_duplik', title: 'Boşanma Davası — İkinci Cevap (Düplik)', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['HMK 136'], cat: 'beyan' },
  { id: 'b3_aile_tedbir_nafaka', title: 'Tedbir Nafakası Talebi', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 169', 'HMK 389'] },
  { id: 'b3_aile_yoksulluk_artirim', title: 'Yoksulluk Nafakasının Artırılması', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 175', 'TMK 176/4'] },
  { id: 'b3_aile_istirak_artirim', title: 'İştirak Nafakasının Artırılması', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 182', 'TMK 331'] },
  { id: 'b3_aile_velayet_dava', title: 'Velayet Davası (Boşanma Sonrası)', spec: 'Aile Hukuku', sub: 'Velayet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 183', 'TMK 336'] },
  { id: 'b3_aile_kisisel_iliski_uyar', title: 'Kişisel İlişki Düzenlemesinin Uyarlanması', spec: 'Aile Hukuku', sub: 'Velayet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 182', 'TMK 324'] },
  { id: 'b3_aile_korunma_itiraz', title: '6284 SK Tedbir Kararına İtiraz', spec: 'Aile Hukuku', sub: 'Şiddet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['6284 SK m.9'], cat: 'itiraz' },
  { id: 'b3_aile_mal_rejimi_cevap', title: 'Mal Rejimi Tasfiyesine Cevap', spec: 'Aile Hukuku', sub: 'Mal Rejimi', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 218-241'], cat: 'beyan' },
  { id: 'b3_aile_deger_artisi', title: 'Değer Artış Payı Davası', spec: 'Aile Hukuku', sub: 'Mal Rejimi', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 227'] },
  { id: 'b3_aile_aile_konutu_iptal', title: 'Aile Konutu Şerhinin Kaldırılması', spec: 'Aile Hukuku', sub: 'Mal Rejimi', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 194'] },
  { id: 'b3_aile_evlat_edinme_iptal', title: 'Evlat Edinmenin İptali', spec: 'Aile Hukuku', sub: 'Evlat Edinme', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 317-319'] },
  { id: 'b3_aile_nesep_duzeltme', title: 'Nesep (Soybağı) Düzeltme', spec: 'Aile Hukuku', sub: 'Soybağı', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 282', 'NHK 36'] },
  { id: 'b3_aile_nisan_bozma', title: 'Nişanın Bozulması — Tazminat ve Hediye İadesi', spec: 'Aile Hukuku', sub: 'Nişan', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 120-123'] },
  { id: 'b3_aile_ihtarname_aile', title: 'Aile Hukuku — Genel İhtarname', spec: 'Aile Hukuku', sub: 'Boşanma', cat: 'ihtarname', basis: ['TBK 117', 'TMK 2'] },
];

// =============== İŞ HUKUKU — ek kapsama ===============
const IS: Q[] = [
  { id: 'b3_is_kidem_cevap', title: 'Kıdem-İhbar Davasına Cevap', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['HMK 129'], cat: 'beyan' },
  { id: 'b3_is_ise_iade_cevap', title: 'İşe İade Davasına Cevap', spec: 'İş Hukuku', sub: 'İşe İade', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.20'], cat: 'beyan' },
  { id: 'b3_is_ise_iade_istinaf', title: 'İşe İade Davası — İstinaf Dilekçesi', spec: 'İş Hukuku', sub: 'İşe İade', court: 'Bölge Adliye Mahkemesi', courtTitle: 'BÖLGE ADLİYE MAHKEMESİ', basis: ['HMK 341-360'], cat: 'itiraz' },
  { id: 'b3_is_ise_iade_temyiz', title: 'İşe İade Davası — Temyiz Dilekçesi', spec: 'İş Hukuku', sub: 'İşe İade', court: 'Yargıtay 9. HD', courtTitle: 'YARGITAY 9. HUKUK DAİRESİ BAŞKANLIĞI', basis: ['HMK 361-373'], cat: 'itiraz' },
  { id: 'b3_is_arabulucu_basvuru', title: 'İş Uyuşmazlığı — Arabulucuya Başvuru', spec: 'İş Hukuku', sub: 'İşçi Alacakları', basis: ['7036 SK m.3'], cat: 'beyan' },
  { id: 'b3_is_arabulucu_son_tutanak', title: 'İş Arabuluculuk — Son Tutanak Beyanı', spec: 'İş Hukuku', sub: 'İşçi Alacakları', basis: ['7036 SK m.3'], cat: 'tutanak' },
  { id: 'b3_is_islem_iptali', title: 'Sendikal Sebeple Fesih — İşe İade', spec: 'İş Hukuku', sub: 'Sendika', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['6356 SK m.25'] },
  { id: 'b3_is_kotek_haciz', title: 'İşçi Alacağı — Maaş/Haciz Müzekkeresi Talebi', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 89'] },
  { id: 'b3_is_yillik_izin_cevap', title: 'Yıllık İzin Davasına Cevap', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.59'], cat: 'beyan' },
  { id: 'b3_is_kotu_niyet_taz', title: 'Kötü Niyet Tazminatı', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.17/6'] },
  { id: 'b3_is_esit_islem', title: 'Eşit Davranma Borcuna Aykırılık Tazminatı', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.5'] },
  { id: 'b3_is_kazasi_destekten_yok', title: 'İş Kazası — Destekten Yoksun Kalma Tazminatı', spec: 'İş Hukuku', sub: 'İş Kazası', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['TBK 53', '6098 SK 56'] },
  { id: 'b3_is_meslek_hastaligi', title: 'Meslek Hastalığı Tazminatı', spec: 'İş Hukuku', sub: 'İş Kazası', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['5510 SK m.14', 'TBK 49'] },
  { id: 'b3_is_sgk_rucu', title: 'SGK Rücu Davasına Karşı Beyan', spec: 'İş Hukuku', sub: 'İş Kazası', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['5510 SK m.21'], cat: 'beyan' },
  { id: 'b3_is_ihtarname_haklı_fesih', title: 'Haklı Nedenle Fesih İhtarnamesi (İşçi)', spec: 'İş Hukuku', sub: 'İşçi Alacakları', cat: 'ihtarname', basis: ['4857 SK m.24'] },
  { id: 'b3_is_ihtarname_isveren', title: 'Disiplin/Savunma İsteme Yazısı (İşveren)', spec: 'İş Hukuku', sub: 'Disiplin', cat: 'ihtarname', basis: ['4857 SK m.19'] },
];

// =============== İCRA-İFLAS HUKUKU ===============
const ICRA: Q[] = [
  { id: 'b3_icra_ilamsiz_takip', title: 'İlamsız İcra Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İlamsız Takip', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 58'], cat: 'takip_talebi' },
  { id: 'b3_icra_ilamlı_takip', title: 'İlamlı İcra Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İlamlı Takip', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 32'], cat: 'takip_talebi' },
  { id: 'b3_icra_kambiyo', title: 'Kambiyo Senetlerine Özgü Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'Kambiyo Takibi', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 167'], cat: 'takip_talebi' },
  { id: 'b3_icra_borca_itiraz', title: 'Ödeme Emrine Borca İtiraz', spec: 'İcra ve İflas Hukuku', sub: 'İlamsız Takip', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 62'], cat: 'itiraz' },
  { id: 'b3_icra_imza_itiraz', title: 'Kambiyo — İmzaya İtiraz', spec: 'İcra ve İflas Hukuku', sub: 'Kambiyo Takibi', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 170'], cat: 'itiraz' },
  { id: 'b3_icra_borc_yok_itiraz', title: 'Kambiyo — Borca İtiraz', spec: 'İcra ve İflas Hukuku', sub: 'Kambiyo Takibi', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 169/a'], cat: 'itiraz' },
  { id: 'b3_icra_itirazin_iptali', title: 'İtirazın İptali Davası', spec: 'İcra ve İflas Hukuku', sub: 'İlamsız Takip', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 67'] },
  { id: 'b3_icra_itirazin_kaldirilmasi', title: 'İtirazın Kaldırılması Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İlamsız Takip', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 68'] },
  { id: 'b3_icra_menfi_tespit', title: 'Menfi Tespit Davası (Borçlu Olunmadığı)', spec: 'İcra ve İflas Hukuku', sub: 'Menfi Tespit', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 72'] },
  { id: 'b3_icra_istirdat', title: 'İstirdat Davası', spec: 'İcra ve İflas Hukuku', sub: 'Menfi Tespit', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 72/7'] },
  { id: 'b3_icra_haciz_sikayet', title: 'Hacze İlişkin Şikâyet', spec: 'İcra ve İflas Hukuku', sub: 'Haciz', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 16'], cat: 'sikayet' },
  { id: 'b3_icra_meskeniyet', title: 'Meskeniyet (Haline Münasip Ev) İddiası', spec: 'İcra ve İflas Hukuku', sub: 'Haciz', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 82/12'], cat: 'sikayet' },
  { id: 'b3_icra_istihkak', title: 'İstihkak Davası', spec: 'İcra ve İflas Hukuku', sub: 'Haciz', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 96-99'] },
  { id: 'b3_icra_satisin_iptali', title: 'İhalenin Feshi Talebi', spec: 'İcra ve İflas Hukuku', sub: 'Satış', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 134'] },
  { id: 'b3_icra_iflas_takibi', title: 'İflas Yoluyla Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İflas', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 155'], cat: 'takip_talebi' },
  { id: 'b3_icra_konkordato', title: 'Konkordato Talebi (Komiser Ataması)', spec: 'İcra ve İflas Hukuku', sub: 'Konkordato', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['İİK 285'] },
  { id: 'b3_icra_tasarruf_iptal', title: 'Tasarrufun İptali Davası', spec: 'İcra ve İflas Hukuku', sub: 'Tasarrufun İptali', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 277-284'] },
  { id: 'b3_icra_aciz_belgesi', title: 'Borç Ödemeden Aciz Belgesi Talebi', spec: 'İcra ve İflas Hukuku', sub: 'Haciz', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 143'] },
  { id: 'b3_icra_taahhut_ihlali', title: 'Taahhüdü İhlal Şikâyeti', spec: 'İcra ve İflas Hukuku', sub: 'Cezai', court: 'İcra Ceza Mahkemesi', courtTitle: 'İCRA CEZA MAHKEMESİ', basis: ['İİK 340'], cat: 'sikayet' },
  { id: 'b3_icra_karsiliksiz_cek', title: 'Karşılıksız Çek Şikâyeti', spec: 'İcra ve İflas Hukuku', sub: 'Cezai', court: 'İcra Ceza Mahkemesi', courtTitle: 'İCRA CEZA MAHKEMESİ', basis: ['5941 SK m.5'], cat: 'sikayet' },
  { id: 'b3_icra_ihtarname', title: 'İcra Öncesi İhtarname', spec: 'İcra ve İflas Hukuku', sub: 'İlamsız Takip', cat: 'ihtarname', basis: ['TBK 117'] },
];

// =============== CEZA HUKUKU ===============
const CEZA: Q[] = [
  { id: 'b3_ceza_sikayet_genel', title: 'Cumhuriyet Başsavcılığına Şikâyet Dilekçesi', spec: 'Ceza Hukuku', sub: 'Genel', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['CMK 158'], cat: 'sikayet' },
  { id: 'b3_ceza_yaralama_sikayet', title: 'Kasten Yaralama — Şikâyet', spec: 'Ceza Hukuku', sub: 'Yaralama', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 86', 'CMK 158'], cat: 'sikayet' },
  { id: 'b3_ceza_hakaret_sikayet', title: 'Hakaret — Şikâyet', spec: 'Ceza Hukuku', sub: 'Hakaret', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 125'], cat: 'sikayet' },
  { id: 'b3_ceza_tehdit_sikayet', title: 'Tehdit — Şikâyet', spec: 'Ceza Hukuku', sub: 'Tehdit', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 106'], cat: 'sikayet' },
  { id: 'b3_ceza_dolandirma_sikayet', title: 'Dolandırıcılık — Şikâyet', spec: 'Ceza Hukuku', sub: 'Dolandırıcılık', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 157-158'], cat: 'sikayet' },
  { id: 'b3_ceza_hirsizlik_sikayet', title: 'Hırsızlık — Şikâyet', spec: 'Ceza Hukuku', sub: 'Hırsızlık', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 141-142'], cat: 'sikayet' },
  { id: 'b3_ceza_guveni_kotuye', title: 'Güveni Kötüye Kullanma — Şikâyet', spec: 'Ceza Hukuku', sub: 'Güveni Kötüye Kullanma', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 155'], cat: 'sikayet' },
  { id: 'b3_ceza_cinsel_taciz', title: 'Cinsel Taciz — Şikâyet', spec: 'Ceza Hukuku', sub: 'Cinsel Suçlar', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 105'], cat: 'sikayet' },
  { id: 'b3_ceza_takipsizlik_itiraz', title: 'Kovuşturmaya Yer Olmadığına İtiraz', spec: 'Ceza Hukuku', sub: 'Soruşturma', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['CMK 173'], cat: 'itiraz' },
  { id: 'b3_ceza_tutuklama_itiraz', title: 'Tutuklamaya İtiraz', spec: 'Ceza Hukuku', sub: 'Koruma Tedbiri', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['CMK 101', 'CMK 267'], cat: 'itiraz' },
  { id: 'b3_ceza_adli_kontrol_itiraz', title: 'Adli Kontrol Kararına İtiraz', spec: 'Ceza Hukuku', sub: 'Koruma Tedbiri', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['CMK 109', 'CMK 267'], cat: 'itiraz' },
  { id: 'b3_ceza_savunma', title: 'Sanık Savunma Dilekçesi', spec: 'Ceza Hukuku', sub: 'Yargılama', court: 'Asliye Ceza Mahkemesi', courtTitle: 'ASLİYE CEZA MAHKEMESİ', basis: ['CMK 191'], cat: 'beyan' },
  { id: 'b3_ceza_müdahil_talebi', title: 'Katılma (Müdahil) Talebi', spec: 'Ceza Hukuku', sub: 'Yargılama', court: 'Asliye Ceza Mahkemesi', courtTitle: 'ASLİYE CEZA MAHKEMESİ', basis: ['CMK 237'] },
  { id: 'b3_ceza_istinaf', title: 'Ceza — İstinaf Dilekçesi', spec: 'Ceza Hukuku', sub: 'Kanun Yolları', court: 'Bölge Adliye Mahkemesi', courtTitle: 'BÖLGE ADLİYE MAHKEMESİ', basis: ['CMK 272-277'], cat: 'itiraz' },
  { id: 'b3_ceza_temyiz', title: 'Ceza — Temyiz Dilekçesi', spec: 'Ceza Hukuku', sub: 'Kanun Yolları', court: 'Yargıtay', courtTitle: 'YARGITAY İLGİLİ CEZA DAİRESİ', basis: ['CMK 286-307'], cat: 'itiraz' },
  { id: 'b3_ceza_aym_basvuru', title: 'Anayasa Mahkemesi Bireysel Başvuru', spec: 'Ceza Hukuku', sub: 'Kanun Yolları', court: 'Anayasa Mahkemesi', courtTitle: 'ANAYASA MAHKEMESİ BAŞKANLIĞI', basis: ['Anayasa 148', '6216 SK m.45'] },
  { id: 'b3_ceza_aihm', title: 'AİHM Başvuru Dilekçesi', spec: 'Ceza Hukuku', sub: 'Kanun Yolları', court: 'AİHM', courtTitle: 'AVRUPA İNSAN HAKLARI MAHKEMESİ', basis: ['AİHS 34'] },
  { id: 'b3_ceza_uzlasma_kabul', title: 'Uzlaşma Kabul Beyanı', spec: 'Ceza Hukuku', sub: 'Uzlaştırma', court: 'Uzlaştırma Bürosu', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI UZLAŞTIRMA BÜROSU', basis: ['CMK 253'], cat: 'tutanak' },
  { id: 'b3_ceza_haaz_basvuru', title: 'Hükmün Açıklanmasının Geri Bırakılması Talebi', spec: 'Ceza Hukuku', sub: 'Yargılama', court: 'Asliye Ceza Mahkemesi', courtTitle: 'ASLİYE CEZA MAHKEMESİ', basis: ['CMK 231'] },
  { id: 'b3_ceza_seri_muhakeme_itiraz', title: 'Seri Muhakeme Kararına İtiraz', spec: 'Ceza Hukuku', sub: 'Yargılama', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['CMK 250'], cat: 'itiraz' },
];

// =============== TİCARET HUKUKU ===============
const TICARET: Q[] = [
  { id: 'b3_tic_genel_kurul_iptal', title: 'Genel Kurul Kararının İptali', spec: 'Ticaret Hukuku', sub: 'Şirketler', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 445-451'] },
  { id: 'b3_tic_ortak_cikma', title: 'Limited Şirketten Çıkma Davası', spec: 'Ticaret Hukuku', sub: 'Şirketler', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 638'] },
  { id: 'b3_tic_haksiz_rekabet', title: 'Haksız Rekabetin Tespit ve Men’i', spec: 'Ticaret Hukuku', sub: 'Haksız Rekabet', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 54-58'] },
  { id: 'b3_tic_carı_hesap', title: 'Cari Hesap Alacağı Davası', spec: 'Ticaret Hukuku', sub: 'Ticari Alacak', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 89-101'] },
  { id: 'b3_tic_acente_alacak', title: 'Acente Tazminatı Davası (Denkleştirme)', spec: 'Ticaret Hukuku', sub: 'Acente', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 122'] },
  { id: 'b3_tic_taşıma_zarar', title: 'Taşıma Sözleşmesinden Doğan Zarar Tazminatı', spec: 'Ticaret Hukuku', sub: 'Taşıma', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 875-882'] },
  { id: 'b3_tic_marka_tecavuz', title: 'Marka Hakkına Tecavüzün Durdurulması', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', courtTitle: 'FİKRİ VE SINAİ HAKLAR HUKUK MAHKEMESİ', basis: ['SMK 29', 'SMK 149'] },
  { id: 'b3_tic_marka_hukumsuzluk', title: 'Marka Hükümsüzlüğü Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', courtTitle: 'FİKRİ VE SINAİ HAKLAR HUKUK MAHKEMESİ', basis: ['SMK 25'] },
  { id: 'b3_tic_patent_tecavuz', title: 'Patent Hakkına Tecavüz Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', courtTitle: 'FİKRİ VE SINAİ HAKLAR HUKUK MAHKEMESİ', basis: ['SMK 141-150'] },
  { id: 'b3_tic_telif_taz', title: 'Telif Hakkı Tazminat Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', courtTitle: 'FİKRİ VE SINAİ HAKLAR HUKUK MAHKEMESİ', basis: ['FSEK 68'] },
  { id: 'b3_tic_sozlesme_satis', title: 'Ticari Satış Sözleşmesi', spec: 'Ticaret Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK 207'] },
  { id: 'b3_tic_distrib_sozlesme', title: 'Distribütörlük Sözleşmesi', spec: 'Ticaret Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TTK', 'TBK'] },
  { id: 'b3_tic_franchise', title: 'Franchise (Bayilik) Sözleşmesi', spec: 'Ticaret Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK', 'TTK'] },
  { id: 'b3_tic_hisse_devri', title: 'Hisse Devri Sözleşmesi', spec: 'Ticaret Hukuku', sub: 'Şirketler', cat: 'sozlesme', basis: ['TTK 595'] },
  { id: 'b3_tic_ihtar_alacak', title: 'Ticari Alacak İhtarnamesi', spec: 'Ticaret Hukuku', sub: 'Ticari Alacak', cat: 'ihtarname', basis: ['TBK 117', 'TTK 18/3'] },
];

// =============== GAYRİMENKUL HUKUKU ===============
const GAYRI: Q[] = [
  { id: 'b3_gay_tapu_iptal_tescil', title: 'Tapu İptal ve Tescil Davası', spec: 'Gayrimenkul Hukuku', sub: 'Tapu', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 1023', 'TMK 716'] },
  { id: 'b3_gay_muris_muvazaa', title: 'Muris Muvazaası — Tapu İptali', spec: 'Gayrimenkul Hukuku', sub: 'Tapu', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 706', 'TBK 19', 'İBK 1.4.1974/1-2'] },
  { id: 'b3_gay_kazandirici_zaman', title: 'Kazandırıcı Zamanaşımıyla Tescil', spec: 'Gayrimenkul Hukuku', sub: 'Tescil', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 713'] },
  { id: 'b3_gay_men_müdahale', title: 'El Atmanın Önlenmesi (Müdahalenin Men’i)', spec: 'Gayrimenkul Hukuku', sub: 'Mülkiyet', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 683'] },
  { id: 'b3_gay_ecrimisil', title: 'Ecrimisil (Haksız İşgal Tazminatı)', spec: 'Gayrimenkul Hukuku', sub: 'Mülkiyet', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 995'] },
  { id: 'b3_gay_kamulastirma_bedel', title: 'Kamulaştırma Bedel Tespiti ve Tescil', spec: 'Gayrimenkul Hukuku', sub: 'Kamulaştırma', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['2942 SK m.10'] },
  { id: 'b3_gay_kamulastirmasiz', title: 'Kamulaştırmasız El Atma', spec: 'Gayrimenkul Hukuku', sub: 'Kamulaştırma', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['2942 SK Ek m.1'] },
  { id: 'b3_gay_ortakligin_giderilmesi', title: 'Ortaklığın Giderilmesi (İzale-i Şuyu)', spec: 'Gayrimenkul Hukuku', sub: 'Paylaşma', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 698-700'] },
  { id: 'b3_gay_kat_irtifakı', title: 'Kat İrtifakı / Kat Mülkiyeti Tesisi', spec: 'Gayrimenkul Hukuku', sub: 'Kat Mülkiyeti', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['634 SK'] },
  { id: 'b3_gay_kat_malik_iptal', title: 'Kat Malikleri Kurulu Kararının İptali', spec: 'Gayrimenkul Hukuku', sub: 'Kat Mülkiyeti', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['634 SK m.33'] },
  { id: 'b3_gay_aidat_takip', title: 'Aidat Alacağı — İlamsız Takip Talebi', spec: 'Gayrimenkul Hukuku', sub: 'Kat Mülkiyeti', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['634 SK m.20', 'İİK 58'], cat: 'takip_talebi' },
  { id: 'b3_gay_satis_vaadi', title: 'Taşınmaz Satış Vaadi Sözleşmesi (Noter)', spec: 'Gayrimenkul Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK 237', 'TMK 706'] },
  { id: 'b3_gay_tapu_devri_sozlesme', title: 'Taşınmaz Satış Sözleşmesi', spec: 'Gayrimenkul Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK 237'] },
  { id: 'b3_gay_zilyetlik_devri', title: 'Zilyetliğin İadesi Davası', spec: 'Gayrimenkul Hukuku', sub: 'Zilyetlik', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 982-984'] },
];

// =============== KİRA HUKUKU ===============
const KIRA: Q[] = [
  { id: 'b3_kira_tahliye_iht_sona', title: 'Bildirim Yoluyla Tahliye Davası', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 347'] },
  { id: 'b3_kira_tahliye_ihtiyac', title: 'İhtiyaç Nedeniyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 350'] },
  { id: 'b3_kira_tahliye_tem', title: 'Yeniden İnşa-Onarım Nedeniyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 350/2'] },
  { id: 'b3_kira_tahliye_iki_haklı', title: 'İki Haklı İhtar Nedeniyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 352/2'] },
  { id: 'b3_kira_tahliye_yeni_malik', title: 'Yeni Malik Tarafından Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 351'] },
  { id: 'b3_kira_taahhutname_tahliye', title: 'Tahliye Taahhüdüne Dayalı Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 352/1'] },
  { id: 'b3_kira_tespit_artis', title: 'Kira Bedelinin Tespiti Davası', spec: 'Kira Hukuku', sub: 'Kira Tespiti', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 344', 'TBK 345'] },
  { id: 'b3_kira_uyarlama', title: 'Kira Sözleşmesi Uyarlama Davası', spec: 'Kira Hukuku', sub: 'Uyarlama', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 138'] },
  { id: 'b3_kira_temerrüt_ihtar', title: 'Kira Bedeli Temerrüt İhtarnamesi', spec: 'Kira Hukuku', sub: 'Temerrüt', cat: 'ihtarname', basis: ['TBK 315'] },
  { id: 'b3_kira_temerrüt_dava', title: 'Temerrüt Nedeniyle Tahliye Davası', spec: 'Kira Hukuku', sub: 'Temerrüt', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 315'] },
  { id: 'b3_kira_takip_kira', title: 'Kira Alacağı — İcra Takibi', spec: 'Kira Hukuku', sub: 'Temerrüt', court: 'İcra Müdürlüğü', courtTitle: 'İCRA MÜDÜRLÜĞÜ', basis: ['İİK 269'], cat: 'takip_talebi' },
  { id: 'b3_kira_depozito_iade', title: 'Depozito İadesi Davası', spec: 'Kira Hukuku', sub: 'Depozito', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 342'] },
  { id: 'b3_kira_konut_kira_sozl', title: 'Konut Kira Sözleşmesi', spec: 'Kira Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK 299-378'] },
  { id: 'b3_kira_isyeri_sozl', title: 'İşyeri Kira Sözleşmesi', spec: 'Kira Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK 299', 'TBK 339-356'] },
  { id: 'b3_kira_alt_kira_yasak', title: 'Alt Kira/Devir Yasağına Aykırılık — Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 322'] },
];

// =============== TÜKETİCİ HUKUKU ===============
const TUKETICI: Q[] = [
  { id: 'b3_tuk_hakem_basvuru', title: 'Tüketici Hakem Heyeti Başvurusu', spec: 'Tüketici Hukuku', sub: 'Hakem Heyeti', court: 'İl/İlçe Tüketici Hakem Heyeti', courtTitle: 'TÜKETİCİ HAKEM HEYETİ BAŞKANLIĞI', basis: ['6502 SK m.68'] },
  { id: 'b3_tuk_hakem_itiraz', title: 'Tüketici Hakem Heyeti Kararına İtiraz', spec: 'Tüketici Hukuku', sub: 'Hakem Heyeti', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.70'], cat: 'itiraz' },
  { id: 'b3_tuk_ayipli_mal_dava', title: 'Ayıplı Mal — Bedel İadesi Davası', spec: 'Tüketici Hukuku', sub: 'Ayıplı Mal', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.8-12', 'TBK 219'] },
  { id: 'b3_tuk_ayipli_hizmet', title: 'Ayıplı Hizmet — Tazminat Davası', spec: 'Tüketici Hukuku', sub: 'Ayıplı Hizmet', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.13-16'] },
  { id: 'b3_tuk_devre_tatil_cayma', title: 'Devre Tatil — Cayma Hakkı Davası', spec: 'Tüketici Hukuku', sub: 'Devre Tatil', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.50'] },
  { id: 'b3_tuk_paket_tur', title: 'Paket Tur — Bedel İadesi', spec: 'Tüketici Hukuku', sub: 'Paket Tur', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.51'] },
  { id: 'b3_tuk_kk_haksiz_sart', title: 'Kredi Kartı — Haksız Şart İadesi', spec: 'Tüketici Hukuku', sub: 'Bankacılık', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.5'] },
  { id: 'b3_tuk_dosya_masrafi', title: 'Konut Kredisi Dosya Masrafı İadesi', spec: 'Tüketici Hukuku', sub: 'Bankacılık', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.4', 'TKHK 10/B'] },
  { id: 'b3_tuk_mesafeli_satis', title: 'Mesafeli Satış — Cayma ve İade', spec: 'Tüketici Hukuku', sub: 'Mesafeli Satış', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.48'] },
  { id: 'b3_tuk_garanti_uzatma', title: 'Garanti Yükümlülüğünün İhlali', spec: 'Tüketici Hukuku', sub: 'Garanti', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.56'] },
  { id: 'b3_tuk_hizmet_ihtar', title: 'Tüketici İhtarnamesi (Ayıplı Mal/Hizmet)', spec: 'Tüketici Hukuku', sub: 'Ayıplı Mal', cat: 'ihtarname', basis: ['6502 SK m.11', 'TBK 117'] },
];

// =============== İDARE HUKUKU ===============
const IDARE: Q[] = [
  { id: 'b3_idr_iptal_dava', title: 'İdari İşlemin İptali Davası', spec: 'İdare Hukuku', sub: 'İptal Davası', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['2577 SK m.2/1-a'] },
  { id: 'b3_idr_tam_yargi', title: 'Tam Yargı (Tazminat) Davası', spec: 'İdare Hukuku', sub: 'Tam Yargı', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['2577 SK m.2/1-b', 'Anayasa 125'] },
  { id: 'b3_idr_yurutme_durdurma', title: 'Yürütmenin Durdurulması Talebi', spec: 'İdare Hukuku', sub: 'İptal Davası', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['2577 SK m.27'] },
  { id: 'b3_idr_disiplin_iptal', title: 'Memur Disiplin Cezasının İptali', spec: 'İdare Hukuku', sub: 'Memur', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['657 SK m.125', '2577 SK m.2'] },
  { id: 'b3_idr_atama_iptal', title: 'Atama/Yer Değiştirme İşleminin İptali', spec: 'İdare Hukuku', sub: 'Memur', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['657 SK m.76', '2577 SK m.2'] },
  { id: 'b3_idr_sgk_iptal', title: 'SGK İşleminin İptali', spec: 'İdare Hukuku', sub: 'SGK', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['5510 SK m.101'] },
  { id: 'b3_idr_imar_iptal', title: 'İmar Planı İptali Davası', spec: 'İdare Hukuku', sub: 'İmar', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['3194 SK m.8', '2577 SK m.7'] },
  { id: 'b3_idr_yapi_kayit', title: 'Yapı Kayıt Belgesi/Yıkım İşleminin İptali', spec: 'İdare Hukuku', sub: 'İmar', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['3194 SK m.32', '2577 SK m.2'] },
  { id: 'b3_idr_kik_basvuru', title: 'Kamu İhale Kurumuna İtirazen Şikâyet', spec: 'İdare Hukuku', sub: 'İhale', court: 'Kamu İhale Kurumu', courtTitle: 'KAMU İHALE KURUMU', basis: ['4734 SK m.55-56'], cat: 'sikayet' },
  { id: 'b3_idr_ihale_iptal', title: 'İhale Kararının İptali Davası', spec: 'İdare Hukuku', sub: 'İhale', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['4734 SK', '2577 SK m.2'] },
  { id: 'b3_idr_isgalye_para', title: 'İdari Para Cezasına İtiraz', spec: 'İdare Hukuku', sub: 'İdari Yaptırım', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['5326 SK m.27'], cat: 'itiraz' },
  { id: 'b3_idr_kvkk_basvuru', title: 'KVKK Şikâyet ve İhlal Bildirimi', spec: 'İdare Hukuku', sub: 'KVKK', court: 'Kişisel Verileri Koruma Kurumu', courtTitle: 'KİŞİSEL VERİLERİ KORUMA KURUMU', basis: ['6698 SK m.13-15'], cat: 'sikayet' },
  { id: 'b3_idr_bilgi_edinme', title: 'Bilgi Edinme Başvurusu', spec: 'İdare Hukuku', sub: 'Bilgi Edinme', basis: ['4982 SK'] },
  { id: 'b3_idr_cevre_iptal', title: 'Çevre İzni / ÇED Kararının İptali', spec: 'İdare Hukuku', sub: 'Çevre', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['2872 SK m.10', '2577 SK m.2'] },
  { id: 'b3_idr_dansitay_temyiz', title: 'Danıştay Temyiz Dilekçesi', spec: 'İdare Hukuku', sub: 'Kanun Yolları', court: 'Danıştay', courtTitle: 'DANIŞTAY İLGİLİ DAİRESİ', basis: ['2577 SK m.46'], cat: 'itiraz' },
];

// =============== VERGİ HUKUKU ===============
const VERGI: Q[] = [
  { id: 'b3_vrg_tarhiyat_iptal', title: 'Vergi Tarhiyatının İptali', spec: 'Vergi Hukuku', sub: 'Tarhiyat', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['2577 SK m.7', 'VUK'] },
  { id: 'b3_vrg_ceza_iptal', title: 'Vergi Ziyaı Cezasının İptali', spec: 'Vergi Hukuku', sub: 'Ceza', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['VUK 344'] },
  { id: 'b3_vrg_uzlasma', title: 'Tarhiyat Sonrası Uzlaşma Talebi', spec: 'Vergi Hukuku', sub: 'Uzlaşma', basis: ['VUK Ek m.1'] },
  { id: 'b3_vrg_pisman', title: 'Pişmanlık ve Islah Beyanı', spec: 'Vergi Hukuku', sub: 'Beyan', basis: ['VUK 371'], cat: 'beyan' },
  { id: 'b3_vrg_iade', title: 'KDV/Gelir Vergisi İade Talebi', spec: 'Vergi Hukuku', sub: 'İade', basis: ['KDVK 32', 'VUK 120'] },
  { id: 'b3_vrg_haciz_iptal', title: 'Ödeme Emrine İtiraz (6183 SK)', spec: 'Vergi Hukuku', sub: 'Tahsilat', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['6183 SK m.58'], cat: 'itiraz' },
  { id: 'b3_vrg_hac_kaldirma', title: 'Haczin Kaldırılması Talebi', spec: 'Vergi Hukuku', sub: 'Tahsilat', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['6183 SK'] },
  { id: 'b3_vrg_emlak_itiraz', title: 'Emlak Vergisi Tahakkukuna İtiraz', spec: 'Vergi Hukuku', sub: 'Yerel Vergi', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['1319 SK', 'VUK'], cat: 'itiraz' },
  { id: 'b3_vrg_motorlu_itiraz', title: 'MTV Tahakkukuna İtiraz', spec: 'Vergi Hukuku', sub: 'Yerel Vergi', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['197 SK'], cat: 'itiraz' },
  { id: 'b3_vrg_teminat_iade', title: 'Teminatın İadesi Talebi', spec: 'Vergi Hukuku', sub: 'Tahsilat', basis: ['6183 SK m.10'] },
];

// =============== SAĞLIK HUKUKU ===============
const SAGLIK: Q[] = [
  { id: 'b3_sag_malpraktis_dava', title: 'Tıbbi Malpraktis — Maddi/Manevi Tazminat', spec: 'Sağlık Hukuku', sub: 'Malpraktis', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TBK 49', 'TBK 56', '6098 SK 502'] },
  { id: 'b3_sag_kamu_hastane', title: 'Kamu Hastanesi — Tam Yargı Davası', spec: 'Sağlık Hukuku', sub: 'Malpraktis', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['2577 SK m.2/1-b'] },
  { id: 'b3_sag_aydinlatilmis_onam', title: 'Aydınlatılmış Onam Eksikliği', spec: 'Sağlık Hukuku', sub: 'Aydınlatılmış Onam', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TBK 49', 'Hasta Hakları Yön. m.15'] },
  { id: 'b3_sag_atk_itiraz', title: 'Adli Tıp Kurumu Raporuna İtiraz', spec: 'Sağlık Hukuku', sub: 'Malpraktis', cat: 'itiraz', basis: ['CMK 67', 'HMK 281'] },
  { id: 'b3_sag_estetik_taz', title: 'Estetik Cerrahi — Eser Sözleşmesi Tazminatı', spec: 'Sağlık Hukuku', sub: 'Malpraktis', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['TBK 470-486'] },
  { id: 'b3_sag_ozel_hastane', title: 'Özel Hastane Hizmet Sözleşmesi İhlali', spec: 'Sağlık Hukuku', sub: 'Malpraktis', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['TBK 502', '6502 SK'] },
  { id: 'b3_sag_sgk_anlasma', title: 'SGK ile Anlaşmalı Sağlık Bedeli Davası', spec: 'Sağlık Hukuku', sub: 'SGK', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['5510 SK'] },
  { id: 'b3_sag_ihtar_klinik', title: 'Klinik/Hekim İhtarnamesi', spec: 'Sağlık Hukuku', sub: 'Malpraktis', cat: 'ihtarname', basis: ['TBK 117'] },
];

// =============== SİGORTA HUKUKU ===============
const SIGORTA: Q[] = [
  { id: 'b3_sig_tahkim_basvuru', title: 'Sigorta Tahkim Komisyonuna Başvuru', spec: 'Sigorta Hukuku', sub: 'Tahkim', court: 'Sigorta Tahkim Komisyonu', courtTitle: 'SİGORTA TAHKİM KOMİSYONU', basis: ['5684 SK m.30'] },
  { id: 'b3_sig_kasko_red_dava', title: 'Kasko Hasar Reddi — Tazminat Davası', spec: 'Sigorta Hukuku', sub: 'Kasko', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 1409'] },
  { id: 'b3_sig_traf_zmm_dava', title: 'Trafik Sigortası ZMSS — Maddi Tazminat', spec: 'Sigorta Hukuku', sub: 'Trafik', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['KTK 91-99', 'TTK 1409'] },
  { id: 'b3_sig_destekten_yok', title: 'Destekten Yoksun Kalma — Trafik', spec: 'Sigorta Hukuku', sub: 'Trafik', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TBK 53', 'KTK 90'] },
  { id: 'b3_sig_deger_kaybi', title: 'Araç Değer Kaybı Tazminatı', spec: 'Sigorta Hukuku', sub: 'Trafik', court: 'Sigorta Tahkim Komisyonu', courtTitle: 'SİGORTA TAHKİM KOMİSYONU', basis: ['TBK 49', 'KTK'] },
  { id: 'b3_sig_dask', title: 'DASK Tazminat Talebi', spec: 'Sigorta Hukuku', sub: 'DASK', basis: ['6305 SK'] },
  { id: 'b3_sig_yangin', title: 'Yangın Sigortası Tazminat Davası', spec: 'Sigorta Hukuku', sub: 'Mal Sigortası', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 1421'] },
  { id: 'b3_sig_hayat', title: 'Hayat Sigortası — Tazminat Talebi', spec: 'Sigorta Hukuku', sub: 'Hayat', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 1487-1500'] },
  { id: 'b3_sig_rucu_red', title: 'Sigortacının Rücu Davasına Cevap', spec: 'Sigorta Hukuku', sub: 'Rücu', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 1472'], cat: 'beyan' },
  { id: 'b3_sig_ihtar', title: 'Sigorta Şirketine İhtarname', spec: 'Sigorta Hukuku', sub: 'Tahkim', cat: 'ihtarname', basis: ['TBK 117'] },
];

// =============== MİRAS HUKUKU ===============
const MIRAS: Q[] = [
  { id: 'b3_mir_mirascilik_belgesi', title: 'Mirasçılık Belgesi (Veraset İlamı) Talebi', spec: 'Miras Hukuku', sub: 'Mirasçılık', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 598'] },
  { id: 'b3_mir_reddi_miras', title: 'Mirasın Reddi (Hakiki) Beyanı', spec: 'Miras Hukuku', sub: 'Red', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 605-618'], cat: 'beyan' },
  { id: 'b3_mir_hukmen_red', title: 'Mirasın Hükmen Reddinin Tespiti', spec: 'Miras Hukuku', sub: 'Red', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 605/2'] },
  { id: 'b3_mir_tenkis', title: 'Tenkis Davası', spec: 'Miras Hukuku', sub: 'Saklı Pay', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 560-571'] },
  { id: 'b3_mir_vasiyet_iptal', title: 'Vasiyetnamenin İptali', spec: 'Miras Hukuku', sub: 'Vasiyetname', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 557-559'] },
  { id: 'b3_mir_vasiyet_acilma', title: 'Vasiyetnamenin Açılması Talebi', spec: 'Miras Hukuku', sub: 'Vasiyetname', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 595-597'] },
  { id: 'b3_mir_terekenin_tespiti', title: 'Terekenin Tespiti Davası', spec: 'Miras Hukuku', sub: 'Tereke', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 589-591'] },
  { id: 'b3_mir_taksim', title: 'Mirasın Paylaşılması Davası', spec: 'Miras Hukuku', sub: 'Paylaşma', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 642'] },
  { id: 'b3_mir_olum_tespit', title: 'Gaiplik Kararı Talebi', spec: 'Miras Hukuku', sub: 'Gaiplik', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 32-35'] },
  { id: 'b3_mir_mirastan_yoksun', title: 'Mirastan Yoksunluğun Tespiti', spec: 'Miras Hukuku', sub: 'Mirasçılık', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 578'] },
  { id: 'b3_mir_olumden_once_pay', title: 'Ölüme Bağlı Tasarrufun İptali', spec: 'Miras Hukuku', sub: 'Vasiyetname', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 557'] },
];

// =============== İNŞAAT HUKUKU ===============
const INSAAT: Q[] = [
  { id: 'b3_ins_eser_dava', title: 'Eser Sözleşmesinden Doğan Alacak Davası', spec: 'İnşaat Hukuku', sub: 'Eser Sözleşmesi', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TBK 470'] },
  { id: 'b3_ins_kat_karsiligi', title: 'Kat Karşılığı İnşaat Sözleşmesi', spec: 'İnşaat Hukuku', sub: 'Kat Karşılığı', cat: 'sozlesme', basis: ['TBK 470', 'TMK 706'] },
  { id: 'b3_ins_arsa_pay', title: 'Arsa Payı Karşılığı Sözleşmenin Feshi', spec: 'İnşaat Hukuku', sub: 'Kat Karşılığı', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TBK 125', 'TBK 473'] },
  { id: 'b3_ins_gec_teslim_taz', title: 'Geç Teslim Tazminatı (Cezai Şart)', spec: 'İnşaat Hukuku', sub: 'Geç Teslim', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TBK 179', 'TBK 478'] },
  { id: 'b3_ins_ayipli_yapi', title: 'Ayıplı İmalat — Bedel Tenzili', spec: 'İnşaat Hukuku', sub: 'Ayıp', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TBK 475'] },
  { id: 'b3_ins_yikim_iptal', title: 'Yıkım Kararının İptali', spec: 'İnşaat Hukuku', sub: 'İmar', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['3194 SK m.32'] },
  { id: 'b3_ins_isgal_taz', title: 'İşgalden Doğan Tazminat (Müteahhit)', spec: 'İnşaat Hukuku', sub: 'Eser Sözleşmesi', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 995'] },
  { id: 'b3_ins_taseron_alacak', title: 'Taşeron Alacağı Davası', spec: 'İnşaat Hukuku', sub: 'Taşeron', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TBK 470'] },
  { id: 'b3_ins_ihtar_geç_teslim', title: 'Geç Teslim İhtarnamesi', spec: 'İnşaat Hukuku', sub: 'Geç Teslim', cat: 'ihtarname', basis: ['TBK 117'] },
];

// =============== BİLİŞİM HUKUKU ===============
const BILISIM: Q[] = [
  { id: 'b3_bil_kvkk_basvuru', title: 'KVKK — Veri Sorumlusuna Başvuru', spec: 'Bilişim Hukuku', sub: 'KVKK', basis: ['6698 SK m.13'] },
  { id: 'b3_bil_kvkk_sikayet', title: 'KVKK Kuruluna Şikâyet', spec: 'Bilişim Hukuku', sub: 'KVKK', court: 'Kişisel Verileri Koruma Kurumu', courtTitle: 'KVKK KURUMU', basis: ['6698 SK m.14'], cat: 'sikayet' },
  { id: 'b3_bil_unutulma', title: 'Unutulma Hakkı / İçerik Çıkarma Talebi', spec: 'Bilişim Hukuku', sub: 'Erişim', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['5651 SK m.9'] },
  { id: 'b3_bil_5651_kararı', title: '5651 SK Erişim Engelleme Talebi', spec: 'Bilişim Hukuku', sub: 'Erişim', court: 'Sulh Ceza Hâkimliği', courtTitle: 'SULH CEZA HÂKİMLİĞİ', basis: ['5651 SK m.8/A', '5651 SK m.9'] },
  { id: 'b3_bil_dolandirma_internet', title: 'İnternet Dolandırıcılığı — Şikâyet', spec: 'Bilişim Hukuku', sub: 'Suç', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 158/1-f'], cat: 'sikayet' },
  { id: 'b3_bil_hesap_ele_gecirme', title: 'Bilişim Sistemine Girme — Şikâyet', spec: 'Bilişim Hukuku', sub: 'Suç', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 243'], cat: 'sikayet' },
  { id: 'b3_bil_kisisel_veri_suç', title: 'Kişisel Verileri Hukuka Aykırı Kayıt — Şikâyet', spec: 'Bilişim Hukuku', sub: 'Suç', court: 'Cumhuriyet Başsavcılığı', courtTitle: 'CUMHURİYET BAŞSAVCILIĞI', basis: ['TCK 135-138'], cat: 'sikayet' },
  { id: 'b3_bil_yazilim_lisans', title: 'Yazılım Lisans Sözleşmesi', spec: 'Bilişim Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['FSEK', 'TBK'] },
  { id: 'b3_bil_saas_sozleşme', title: 'SaaS Hizmet Sözleşmesi', spec: 'Bilişim Hukuku', sub: 'Sözleşme', cat: 'sozlesme', basis: ['TBK', '6698 SK'] },
  { id: 'b3_bil_data_processing', title: 'Veri İşleme Sözleşmesi (DPA)', spec: 'Bilişim Hukuku', sub: 'KVKK', cat: 'sozlesme', basis: ['6698 SK m.12'] },
  { id: 'b3_bil_e_ticaret_kvkk_aydinlatma', title: 'KVKK Aydınlatma Metni', spec: 'Bilişim Hukuku', sub: 'KVKK', cat: 'beyan', basis: ['6698 SK m.10'] },
];

// =============== GENEL / ORTAK ===============
const GENEL: Q[] = [
  { id: 'b3_gen_tedbir_talebi', title: 'İhtiyati Tedbir Talebi', spec: 'Genel Usul', sub: 'Geçici Korumalar', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['HMK 389-399'] },
  { id: 'b3_gen_ihtiyati_haciz', title: 'İhtiyati Haciz Talebi', spec: 'Genel Usul', sub: 'Geçici Korumalar', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['İİK 257-268'] },
  { id: 'b3_gen_delil_tespiti', title: 'Delil Tespiti Talebi', spec: 'Genel Usul', sub: 'Delil', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['HMK 400-405'] },
  { id: 'b3_gen_bilirkisi_itiraz', title: 'Bilirkişi Raporuna İtiraz', spec: 'Genel Usul', sub: 'Bilirkişi', basis: ['HMK 281'], cat: 'itiraz' },
  { id: 'b3_gen_yargilama_yenileme', title: 'Yargılamanın Yenilenmesi Talebi', spec: 'Genel Usul', sub: 'Olağanüstü', basis: ['HMK 374-381'] },
  { id: 'b3_gen_adli_yardim', title: 'Adli Yardım Talebi', spec: 'Genel Usul', sub: 'Usul', basis: ['HMK 334-340'] },
  { id: 'b3_gen_dava_devir', title: 'Davadan Feragat Beyanı', spec: 'Genel Usul', sub: 'Usul', basis: ['HMK 307-312'], cat: 'beyan' },
  { id: 'b3_gen_dava_kabul', title: 'Davayı Kabul Beyanı', spec: 'Genel Usul', sub: 'Usul', basis: ['HMK 308'], cat: 'beyan' },
  { id: 'b3_gen_islah', title: 'Islah Dilekçesi', spec: 'Genel Usul', sub: 'Usul', basis: ['HMK 176-182'] },
  { id: 'b3_gen_süre_uzatma', title: 'Süre Uzatma / Eski Hâle Getirme', spec: 'Genel Usul', sub: 'Usul', basis: ['HMK 95-101'] },
  { id: 'b3_gen_vekaletname_genel', title: 'Genel Vekâletname', spec: 'Genel Usul', sub: 'Vekâlet', cat: 'vekaletname', basis: ['TBK 502'] },
  { id: 'b3_gen_vekaletname_bos', title: 'Boşanma Davası Vekâletnamesi', spec: 'Genel Usul', sub: 'Vekâlet', cat: 'vekaletname', basis: ['TBK 502'] },
];

const ALL: Q[] = [
  ...AILE, ...IS, ...ICRA, ...CEZA, ...TICARET, ...GAYRI, ...KIRA, ...TUKETICI,
  ...IDARE, ...VERGI, ...SAGLIK, ...SIGORTA, ...MIRAS, ...INSAAT, ...BILISIM, ...GENEL,
];

registerTemplates(...ALL.map(t));

export const BULK3_COUNT = ALL.length;

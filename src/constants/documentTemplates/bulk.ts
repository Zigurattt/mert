// Toplu şablon kataloğu — yüzlerce hızlı dilekçe/sözleşme/tutanak/ihtarname üretimi.
// Hukuk alanı bazında veri tablolarıyla beslenir; gerçek metinler avukat tarafından AI ile detaylandırılır.
import { registerTemplates, type DocumentTemplate, type DocumentCategory } from './types';
import { buildTemplate } from './_shared';
import { buildUploadTemplate } from './_upload';

type Quick = {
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
};

function q(o: Quick): DocumentTemplate {
  return buildTemplate({
    id: o.id,
    title: o.title,
    category: o.cat || 'dilekce',
    specialization: o.spec,
    description: `${o.title} — taslak şablon. Avukat AI üretiminden sonra gözden geçirmelidir.`,
    courtType: o.court || 'Mahkeme',
    courtTitle: o.courtTitle || (o.court ? o.court.toLocaleUpperCase('tr-TR') : 'MAHKEMESİ'),
    legalBasis: o.basis || ['HMK 119'],
    konu: o.konu || `${o.title} talebidir.`,
    facts: o.facts || 'Müvekkilin durumu ile dava/talep konusu olaylar burada özetlenecektir.',
    hukuki: o.hukuki || (o.basis ? o.basis.join(', ') : 'HMK ve ilgili mevzuat.'),
    talep: o.talep || 'Talebimizin KABULÜ ile yargılama gideri ve vekâlet ücretinin karşı tarafa yükletilmesini saygıyla arz ve talep ederiz.',
    aiHint: o.hint || `${o.title} için resmi, kanun maddelerine atıflı, üçüncü tekil şahıs hukuki Türkçe ile yaz.`,
    caseSubType: o.sub,
  });
}

// ============ AİLE HUKUKU ============
const AILE: Quick[] = [
  { id: 'b_aile_terk_bosanma', title: 'Terk Sebebiyle Boşanma Dilekçesi', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 164', 'HMK 119'] },
  { id: 'b_aile_haysiyetsiz_yasam', title: 'Haysiyetsiz Yaşam Sürme Sebebiyle Boşanma', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 163'] },
  { id: 'b_aile_zina_bosanma', title: 'Zina Sebebiyle Boşanma Dilekçesi', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 161'] },
  { id: 'b_aile_pesinen_hayata_kast', title: 'Hayata Kast - Pek Kötü Muamele Sebebiyle Boşanma', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 162'] },
  { id: 'b_aile_akil_hastaligi_bosanma', title: 'Akıl Hastalığı Sebebiyle Boşanma', spec: 'Aile Hukuku', sub: 'Boşanma', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 165'] },
  { id: 'b_aile_velayet_degisikligi', title: 'Velayetin Değiştirilmesi Davası', spec: 'Aile Hukuku', sub: 'Velayet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 183'] },
  { id: 'b_aile_kisisel_iliski_kurma', title: 'Kişisel İlişki Kurulması Talebi', spec: 'Aile Hukuku', sub: 'Velayet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 182', 'TMK 324'] },
  { id: 'b_aile_iddet_kaldirma', title: 'İddet Müddetinin Kaldırılması', spec: 'Aile Hukuku', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 132'] },
  { id: 'b_aile_evlat_edinme', title: 'Evlat Edinme Talebi', spec: 'Aile Hukuku', sub: 'Evlat Edinme', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 305-320'] },
  { id: 'b_aile_soybagi_red', title: 'Soybağının Reddi Davası', spec: 'Aile Hukuku', sub: 'Soybağı', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 286'] },
  { id: 'b_aile_babalik_davasi', title: 'Babalık Davası', spec: 'Aile Hukuku', sub: 'Soybağı', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 301'] },
  { id: 'b_aile_taninma_iptali', title: 'Tanımanın İptali Davası', spec: 'Aile Hukuku', sub: 'Soybağı', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 297'] },
  { id: 'b_aile_korunma_kararı', title: '6284 Sayılı Kanun Tedbir Talebi', spec: 'Aile Hukuku', sub: 'Şiddet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['6284 SK m.5'] },
  { id: 'b_aile_uzaklastirma_uzatma', title: 'Uzaklaştırma Tedbirinin Uzatılması', spec: 'Aile Hukuku', sub: 'Şiddet', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['6284 SK'] },
  { id: 'b_aile_mal_rejimi_tasfiye', title: 'Edinilmiş Mallara Katılma Tasfiyesi', spec: 'Aile Hukuku', sub: 'Mal Rejimi', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 218-241'] },
  { id: 'b_aile_katki_payi_alacagi', title: 'Katkı Payı Alacağı Davası', spec: 'Aile Hukuku', sub: 'Mal Rejimi', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 227'] },
  { id: 'b_aile_aile_konutu_serhi', title: 'Aile Konutu Şerhi Talebi', spec: 'Aile Hukuku', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 194'] },
  { id: 'b_aile_yardim_nafakasi', title: 'Yardım Nafakası Davası', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 364'] },
  { id: 'b_aile_iştirak_nafaka_indirim', title: 'İştirak Nafakasının İndirilmesi', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 331'] },
  { id: 'b_aile_yoksulluk_nafakasi_kald', title: 'Yoksulluk Nafakasının Kaldırılması', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 176/3'] },
  { id: 'b_aile_evlenmenin_iptali', title: 'Evlenmenin İptali Davası', spec: 'Aile Hukuku', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 145'] },
  { id: 'b_aile_yasi_buyutme', title: 'Yaş Düzeltme Davası', spec: 'Aile Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['NHK 38'] },
  { id: 'b_aile_isim_degistirme', title: 'İsim/Soyisim Değiştirme', spec: 'Aile Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 27', 'NHK 36'] },
  { id: 'b_aile_evlat_iliski_kald', title: 'Evlatlık İlişkisinin Kaldırılması', spec: 'Aile Hukuku', court: 'Aile Mahkemesi', courtTitle: 'AİLE MAHKEMESİ', basis: ['TMK 317-319'] },
  { id: 'b_aile_kayyum_atanma', title: 'Çocuğa Kayyım Atanması', spec: 'Aile Hukuku', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 426'] },
];

// ============ İŞ HUKUKU ============
const IS: Quick[] = [
  { id: 'b_is_ise_iade', title: 'İşe İade Davası', spec: 'İş Hukuku', sub: 'İşe İade', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.18-21'] },
  { id: 'b_is_kidem_ihbar', title: 'Kıdem ve İhbar Tazminatı', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['1475 SK m.14', '4857 SK m.17'] },
  { id: 'b_is_fazla_mesai', title: 'Fazla Mesai Ücreti Davası', spec: 'İş Hukuku', sub: 'Fazla Mesai', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.41'] },
  { id: 'b_is_ucret_alacagi', title: 'Ödenmemiş Ücret Alacağı', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.32'] },
  { id: 'b_is_yillik_izin', title: 'Yıllık İzin Ücreti Davası', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.59'] },
  { id: 'b_is_ubgt_ucret', title: 'UBGT (Hafta Tatili) Ücreti', spec: 'İş Hukuku', sub: 'İşçi Alacakları', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['4857 SK m.46'] },
  { id: 'b_is_mobbing_tazminat', title: 'Mobbing Tazminatı Davası', spec: 'İş Hukuku', sub: 'Mobbing', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['TBK 417', '4857 SK'] },
  { id: 'b_is_kazasi_tazminat', title: 'İş Kazası Maddi-Manevi Tazminat', spec: 'İş Hukuku', sub: 'İş Kazası', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['TBK 49', '6331 SK'] },
  { id: 'b_is_meslek_hastaligi', title: 'Meslek Hastalığı Tazminat Davası', spec: 'İş Hukuku', sub: 'İş Kazası', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['SGK Kanunu', 'TBK 49'] },
  { id: 'b_is_hizmet_tespiti', title: 'Hizmet Tespiti Davası', spec: 'İş Hukuku', sub: 'SGK', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['5510 SK m.86/9'] },
  { id: 'b_is_sendikal_tazminat', title: 'Sendikal Tazminat Davası', spec: 'İş Hukuku', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['6356 SK m.25'] },
  { id: 'b_is_haksiz_fesih_itiraz', title: 'Haklı Fesih Bildirimi (İşçi)', spec: 'İş Hukuku', cat: 'beyan', basis: ['4857 SK m.24'] },
  { id: 'b_is_isveren_haklı_fesih', title: 'Haklı Fesih Bildirimi (İşveren)', spec: 'İş Hukuku', cat: 'beyan', basis: ['4857 SK m.25'] },
  { id: 'b_is_ibraname', title: 'İbraname (İşçi-İşveren)', spec: 'İş Hukuku', cat: 'sozlesme', basis: ['TBK 420'] },
  { id: 'b_is_arabuluculuk_basvuru', title: 'Arabuluculuk Başvuru Dilekçesi', spec: 'İş Hukuku', cat: 'dilekce', basis: ['7036 SK', 'HUAK'] },
  { id: 'b_is_bilirkişi_itiraz', title: 'Bilirkişi Raporuna İtiraz', spec: 'İş Hukuku', cat: 'itiraz', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['HMK 281'] },
  { id: 'b_is_islah_dilekcesi', title: 'Islah Dilekçesi', spec: 'İş Hukuku', cat: 'dilekce', court: 'İş Mahkemesi', courtTitle: 'İŞ MAHKEMESİ', basis: ['HMK 176'] },
  { id: 'b_is_istinaf_dilekcesi', title: 'İstinaf Başvuru Dilekçesi (İş)', spec: 'İş Hukuku', cat: 'dilekce', court: 'Bölge Adliye Mahkemesi', courtTitle: 'BÖLGE ADLİYE MAHKEMESİ', basis: ['HMK 341'] },
  { id: 'b_is_temyiz_dilekcesi', title: 'Temyiz Dilekçesi (İş)', spec: 'İş Hukuku', cat: 'dilekce', court: 'Yargıtay', courtTitle: 'YARGITAY HUKUK GENEL KURULU', basis: ['HMK 361'] },
];

// ============ İCRA İFLAS ============
const ICRA: Quick[] = [
  { id: 'b_icra_ilamsiz_takip', title: 'İlamsız İcra Takibi Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İlamsız Takip', cat: 'takip_talebi', basis: ['İİK 42-43'] },
  { id: 'b_icra_ilamli_takip', title: 'İlamlı İcra Takibi Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İlamlı Takip', cat: 'takip_talebi', basis: ['İİK 32'] },
  { id: 'b_icra_kambiyo_takip', title: 'Kambiyo Senetlerine Mahsus Takip', spec: 'İcra ve İflas Hukuku', sub: 'Kambiyo Takibi', cat: 'takip_talebi', basis: ['İİK 167'] },
  { id: 'b_icra_kira_tahliye_takip', title: 'Kira Alacağı ve Tahliye Takibi', spec: 'İcra ve İflas Hukuku', sub: 'Kira Takibi', cat: 'takip_talebi', basis: ['İİK 269'] },
  { id: 'b_icra_rehnin_paraya_cev', title: 'Rehnin Paraya Çevrilmesi Yoluyla Takip', spec: 'İcra ve İflas Hukuku', cat: 'takip_talebi', basis: ['İİK 145'] },
  { id: 'b_icra_itiraz', title: 'İcra Takibine İtiraz', spec: 'İcra ve İflas Hukuku', cat: 'itiraz', basis: ['İİK 62'] },
  { id: 'b_icra_itirazin_iptali', title: 'İtirazın İptali Davası', spec: 'İcra ve İflas Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 67'] },
  { id: 'b_icra_itirazin_kaldirilmasi', title: 'İtirazın Kaldırılması Talebi', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 68'] },
  { id: 'b_icra_menfi_tespit', title: 'Menfi Tespit Davası', spec: 'İcra ve İflas Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 72'] },
  { id: 'b_icra_istirdat', title: 'İstirdat Davası', spec: 'İcra ve İflas Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['İİK 72/7'] },
  { id: 'b_icra_istihkak', title: 'İstihkak İddiası ve Davası', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 96'] },
  { id: 'b_icra_haciz_kaldirma', title: 'Haczin Kaldırılması Talebi', spec: 'İcra ve İflas Hukuku', cat: 'dilekce', basis: ['İİK 82'] },
  { id: 'b_icra_satis_talebi', title: 'Satış Talebi', spec: 'İcra ve İflas Hukuku', cat: 'dilekce', basis: ['İİK 106'] },
  { id: 'b_icra_kiymet_takdir_itiraz', title: 'Kıymet Takdirine İtiraz', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 128/a'] },
  { id: 'b_icra_ihale_feshi', title: 'İhalenin Feshi Talebi', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 134'] },
  { id: 'b_icra_sira_cetveli_itiraz', title: 'Sıra Cetveline İtiraz', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 142'] },
  { id: 'b_icra_taahhutu_ihlal_sikayet', title: 'Taahhüdü İhlal Şikayeti', spec: 'İcra ve İflas Hukuku', cat: 'sikayet', court: 'İcra Ceza Mahkemesi', courtTitle: 'İCRA CEZA MAHKEMESİ', basis: ['İİK 340'] },
  { id: 'b_icra_iflas_takibi', title: 'İflas Yoluyla Takip Talebi', spec: 'İcra ve İflas Hukuku', cat: 'takip_talebi', basis: ['İİK 155'] },
  { id: 'b_icra_konkordato', title: 'Konkordato Başvuru Dilekçesi', spec: 'İcra ve İflas Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['İİK 285'] },
  { id: 'b_icra_iikm121_paraya_cev', title: 'İİK 121 Yetki Belgesi Talebi', spec: 'İcra ve İflas Hukuku', cat: 'dilekce', court: 'İcra Hukuk Mahkemesi', courtTitle: 'İCRA HUKUK MAHKEMESİ', basis: ['İİK 121'] },
  { id: 'b_icra_borca_itiraz_sebebi', title: 'Borca ve Faize İtiraz', spec: 'İcra ve İflas Hukuku', cat: 'itiraz', basis: ['İİK 62'] },
  { id: 'b_icra_yetkı_itirazi', title: 'Yetki İtirazı', spec: 'İcra ve İflas Hukuku', cat: 'itiraz', basis: ['İİK 50'] },
  { id: 'b_icra_imzaya_itiraz', title: 'İmzaya İtiraz', spec: 'İcra ve İflas Hukuku', cat: 'itiraz', basis: ['İİK 170'] },
];

// ============ CEZA ============
const CEZA: Quick[] = [
  { id: 'b_ceza_sikayet', title: 'Cumhuriyet Başsavcılığına Şikayet', spec: 'Ceza Hukuku', cat: 'sikayet', basis: ['CMK 158', 'TCK ilgili'] },
  { id: 'b_ceza_musteki_beyan', title: 'Müşteki Beyan Dilekçesi', spec: 'Ceza Hukuku', cat: 'beyan', basis: ['CMK 90, 234'] },
  { id: 'b_ceza_takipsizlik_itiraz', title: 'Kovuşturmaya Yer Olmadığı Kararına İtiraz', spec: 'Ceza Hukuku', cat: 'itiraz', court: 'Sulh Ceza Hakimliği', courtTitle: 'SULH CEZA HAKİMLİĞİ', basis: ['CMK 173'] },
  { id: 'b_ceza_savunma', title: 'Sanık Savunma Dilekçesi', spec: 'Ceza Hukuku', cat: 'beyan', court: 'Asliye Ceza Mahkemesi', courtTitle: 'ASLİYE CEZA MAHKEMESİ', basis: ['CMK 147, 191'] },
  { id: 'b_ceza_tahliye_talebi', title: 'Tahliye Talebi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 104'] },
  { id: 'b_ceza_tutuklama_itiraz', title: 'Tutuklama Kararına İtiraz', spec: 'Ceza Hukuku', cat: 'itiraz', basis: ['CMK 101, 267'] },
  { id: 'b_ceza_adli_kontrol_itiraz', title: 'Adli Kontrol Tedbirine İtiraz', spec: 'Ceza Hukuku', cat: 'itiraz', basis: ['CMK 109'] },
  { id: 'b_ceza_uzlastirma_basvuru', title: 'Uzlaştırma Başvuru Dilekçesi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 253-255'] },
  { id: 'b_ceza_hagb', title: 'Hükmün Açıklanmasının Geri Bırakılması Talebi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 231/5'] },
  { id: 'b_ceza_istinaf', title: 'İstinaf Başvuru Dilekçesi (Ceza)', spec: 'Ceza Hukuku', cat: 'dilekce', court: 'Bölge Adliye Mahkemesi', courtTitle: 'BÖLGE ADLİYE MAHKEMESİ', basis: ['CMK 273'] },
  { id: 'b_ceza_temyiz', title: 'Temyiz Dilekçesi (Ceza)', spec: 'Ceza Hukuku', cat: 'dilekce', court: 'Yargıtay', courtTitle: 'YARGITAY CEZA DAİRESİ', basis: ['CMK 286'] },
  { id: 'b_ceza_anayasa_basvuru', title: 'Bireysel Anayasa Başvurusu', spec: 'Ceza Hukuku', cat: 'dilekce', court: 'Anayasa Mahkemesi', courtTitle: 'ANAYASA MAHKEMESİ BAŞKANLIĞI', basis: ['6216 SK m.45'] },
  { id: 'b_ceza_aihm_basvuru', title: 'AİHM Başvuru Formu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['AİHS m.34'] },
  { id: 'b_ceza_yargilama_yenileme', title: 'Yargılamanın Yenilenmesi Talebi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 311'] },
  { id: 'b_ceza_dosya_inceleme', title: 'Dosya İnceleme/Suret Talebi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 153'] },
  { id: 'b_ceza_mağdur_vekil_dilekce', title: 'Katılma Talepli Müdahil Dilekçesi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 237'] },
  { id: 'b_ceza_dolandiricilik_sikayet', title: 'Dolandırıcılık Şikayet Dilekçesi', spec: 'Ceza Hukuku', sub: 'Mal Varlığı', cat: 'sikayet', basis: ['TCK 157-158'] },
  { id: 'b_ceza_hakaret_sikayet', title: 'Hakaret Şikayet Dilekçesi', spec: 'Ceza Hukuku', sub: 'Şeref', cat: 'sikayet', basis: ['TCK 125'] },
  { id: 'b_ceza_tehdit_sikayet', title: 'Tehdit Şikayet Dilekçesi', spec: 'Ceza Hukuku', cat: 'sikayet', basis: ['TCK 106'] },
  { id: 'b_ceza_kasten_yaralama_sikayet', title: 'Kasten Yaralama Şikayeti', spec: 'Ceza Hukuku', sub: 'Yaralama', cat: 'sikayet', basis: ['TCK 86'] },
  { id: 'b_ceza_cinsel_taciz_sikayet', title: 'Cinsel Taciz Şikayet Dilekçesi', spec: 'Ceza Hukuku', cat: 'sikayet', basis: ['TCK 105'] },
  { id: 'b_ceza_isyerinde_taciz_sikayet', title: 'İşyerinde Cinsel Taciz Şikayeti', spec: 'Ceza Hukuku', cat: 'sikayet', basis: ['TCK 105/2'] },
  { id: 'b_ceza_konut_dokunulmazligi', title: 'Konut Dokunulmazlığını İhlal Şikayeti', spec: 'Ceza Hukuku', cat: 'sikayet', basis: ['TCK 116'] },
  { id: 'b_ceza_kvkk_ihlal_sikayet', title: 'Kişisel Verileri Hukuka Aykırı Verme Şikayeti', spec: 'Ceza Hukuku', cat: 'sikayet', basis: ['TCK 136'] },
];

// ============ TÜKETİCİ ============
const TUKETICI: Quick[] = [
  { id: 'b_tuk_hakem_basvuru', title: 'Tüketici Hakem Heyeti Başvurusu', spec: 'Tüketici Hukuku', cat: 'dilekce', basis: ['6502 SK m.68'] },
  { id: 'b_tuk_mahkeme_dava', title: 'Tüketici Mahkemesi Davası', spec: 'Tüketici Hukuku', court: 'Tüketici Mahkemesi', courtTitle: 'TÜKETİCİ MAHKEMESİ', basis: ['6502 SK m.73'] },
  { id: 'b_tuk_ayipli_mal_iade', title: 'Ayıplı Mal Bedel İadesi', spec: 'Tüketici Hukuku', sub: 'Ayıplı Mal', basis: ['6502 SK m.11'] },
  { id: 'b_tuk_ayipli_hizmet', title: 'Ayıplı Hizmet Tazminatı', spec: 'Tüketici Hukuku', sub: 'Ayıplı Hizmet', basis: ['6502 SK m.13-15'] },
  { id: 'b_tuk_mesafeli_cayma', title: 'Mesafeli Sözleşme Cayma Bildirimi', spec: 'Tüketici Hukuku', cat: 'beyan', basis: ['6502 SK m.48'] },
  { id: 'b_tuk_taksitli_cayma', title: 'Taksitli Satıştan Cayma', spec: 'Tüketici Hukuku', cat: 'beyan', basis: ['6502 SK m.18'] },
  { id: 'b_tuk_kapidan_cayma', title: 'Kapıdan Satıştan Cayma', spec: 'Tüketici Hukuku', cat: 'beyan', basis: ['6502 SK m.47'] },
  { id: 'b_tuk_dosya_masrafi_iade', title: 'Banka Dosya Masrafı İadesi', spec: 'Tüketici Hukuku', basis: ['6502 SK', 'TBK 27'] },
  { id: 'b_tuk_kredi_karti_aidat', title: 'Kredi Kartı Aidatı İadesi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.4/3'] },
  { id: 'b_tuk_dask_eksik_odeme', title: 'DASK Eksik Ödeme İtirazı', spec: 'Tüketici Hukuku', basis: ['6305 SK'] },
  { id: 'b_tuk_konut_kredi_iade', title: 'Konut Kredisi Erken Ödeme Cezası İadesi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.37'] },
  { id: 'b_tuk_paket_tatil', title: 'Paket Tur Bedel İadesi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.51'] },
  { id: 'b_tuk_servis_aksak', title: 'Yetkili Servis Aksaklığı Şikayeti', spec: 'Tüketici Hukuku', cat: 'sikayet', basis: ['6502 SK m.58'] },
  { id: 'b_tuk_garanti_belge', title: 'Garanti Belgesi Yükümlülüğü Talebi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.56'] },
  { id: 'b_tuk_aboneliği_iptal', title: 'Aboneliği İptal/Cayma Talebi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.52'] },
];

// ============ TİCARET ============
const TICARET: Quick[] = [
  { id: 'b_tic_cari_hesap', title: 'Cari Hesap Alacağı Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 89'] },
  { id: 'b_tic_faturaya_itiraz', title: 'Faturaya İtiraz İhtarnamesi', spec: 'Ticaret Hukuku', cat: 'ihtarname', basis: ['TTK 21/2'] },
  { id: 'b_tic_haksiz_rekabet', title: 'Haksız Rekabet Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 54-63'] },
  { id: 'b_tic_marka_tecavuz', title: 'Marka Hakkına Tecavüz Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', courtTitle: 'FSHHM', basis: ['SMK 29-30'] },
  { id: 'b_tic_marka_iptal', title: 'Marka İptali Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'FSHHM', courtTitle: 'FSHHM', basis: ['SMK 26'] },
  { id: 'b_tic_patent_tecavuz', title: 'Patent Hakkına Tecavüz Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'FSHHM', courtTitle: 'FSHHM', basis: ['SMK 141'] },
  { id: 'b_tic_telif_tecavuz', title: 'FSEK Tecavüz Davası', spec: 'Ticaret Hukuku', sub: 'Fikri Mülkiyet', court: 'FSHHM', courtTitle: 'FSHHM', basis: ['FSEK 66-71'] },
  { id: 'b_tic_ortaklikta_cikarilma', title: 'Şirketten Çıkma/Çıkarılma Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 638-640'] },
  { id: 'b_tic_genel_kurul_iptal', title: 'Genel Kurul Kararı İptali', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 445-451'] },
  { id: 'b_tic_acente_tazminat', title: 'Acente Denkleştirme Talebi', spec: 'Ticaret Hukuku', basis: ['TTK 122'] },
  { id: 'b_tic_cek_iptal', title: 'Çek İptal Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 818, 757'] },
  { id: 'b_tic_bono_iptal', title: 'Bono İptal Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 778'] },
  { id: 'b_tic_yonetim_kurulu_sorumluluk', title: 'Yönetim Kurulu Üyesi Sorumluluk Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['TTK 553'] },
  { id: 'b_tic_tasarrufun_iptali', title: 'Tasarrufun İptali Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', courtTitle: 'ASLİYE TİCARET MAHKEMESİ', basis: ['İİK 277-284'] },
  { id: 'b_tic_satis_sozlesme', title: 'Ticari Satım Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TTK 23', 'TBK 207'] },
  { id: 'b_tic_distributorluk', title: 'Distribütörlük Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TTK 102'] },
  { id: 'b_tic_franchising', title: 'Franchising Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TTK', 'TBK genel'] },
  { id: 'b_tic_gizlilik_nda', title: 'Gizlilik (NDA) Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TBK 27'] },
  { id: 'b_tic_hisse_devir', title: 'Hisse Devir Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TTK 595'] },
  { id: 'b_tic_ortaklik_sozlesme', title: 'Adi Ortaklık Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TBK 620'] },
];

// ============ GAYRİMENKUL & KİRA ============
const GAYRIMENKUL: Quick[] = [
  { id: 'b_gm_tahliye_temerrut', title: 'Temerrüt Sebebiyle Tahliye Davası', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 315'] },
  { id: 'b_gm_tahliye_ihtiyac', title: 'İhtiyaç Nedeniyle Tahliye Davası', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 350/1'] },
  { id: 'b_gm_tahliye_yeni_malik', title: 'Yeni Malik İhtiyacı Tahliye Davası', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 351'] },
  { id: 'b_gm_tahliye_iki_haklı_ihtar', title: 'İki Haklı İhtar Sebebiyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 352/2'] },
  { id: 'b_gm_kira_tespit', title: 'Kira Tespit Davası', spec: 'Kira Hukuku', sub: 'Kira Tespit', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TBK 343-345'] },
  { id: 'b_gm_kira_uyarlama', title: 'Kira Bedeli Uyarlama Davası', spec: 'Kira Hukuku', basis: ['TBK 138'] },
  { id: 'b_gm_kira_artis_ihtar', title: 'Kira Artış Bildirim İhtarnamesi', spec: 'Kira Hukuku', cat: 'ihtarname', basis: ['TBK 344'] },
  { id: 'b_gm_tahliye_ihtarname', title: 'Tahliye İhtarnamesi (Noter)', spec: 'Kira Hukuku', cat: 'ihtarname', basis: ['TBK 315'] },
  { id: 'b_gm_kira_sozlesmesi', title: 'Konut Kira Sözleşmesi', spec: 'Kira Hukuku', cat: 'sozlesme', basis: ['TBK 299'] },
  { id: 'b_gm_isyeri_kira_sozlesmesi', title: 'İşyeri Kira Sözleşmesi', spec: 'Kira Hukuku', cat: 'sozlesme', basis: ['TBK 339'] },
  { id: 'b_gm_ecrimisil', title: 'Ecrimisil (Haksız İşgal Tazminatı) Davası', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 995'] },
  { id: 'b_gm_mudahalenin_meni', title: 'Müdahalenin Meni Davası', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 683'] },
  { id: 'b_gm_tapu_iptali_tescil', title: 'Tapu İptali ve Tescil Davası', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 716'] },
  { id: 'b_gm_izaleyi_suyu', title: 'İzale-i Şüyu (Ortaklığın Giderilmesi)', spec: 'Gayrimenkul Hukuku', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 698-699'] },
  { id: 'b_gm_kat_mulkiyet_iptal', title: 'Kat Mülkiyeti Yöneticisi Kararı İptali', spec: 'Gayrimenkul Hukuku', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['634 SK m.33'] },
  { id: 'b_gm_aidat_takibi', title: 'Aidat Borcu İcra Takibi', spec: 'Gayrimenkul Hukuku', cat: 'takip_talebi', basis: ['634 SK', 'İİK'] },
  { id: 'b_gm_satis_vaadi', title: 'Taşınmaz Satış Vaadi Sözleşmesi', spec: 'Gayrimenkul Hukuku', cat: 'sozlesme', basis: ['TBK 237'] },
  { id: 'b_gm_geçit_irtifaki', title: 'Zorunlu Geçit Hakkı Davası', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['TMK 747'] },
  { id: 'b_gm_kamulastirma_bedel', title: 'Kamulaştırma Bedel Tespit Davası', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', courtTitle: 'ASLİYE HUKUK MAHKEMESİ', basis: ['2942 SK m.10'] },
];

// ============ İDARE & VERGİ ============
const IDARE: Quick[] = [
  { id: 'b_idare_iptal_davasi', title: 'İdari İşlemin İptali Davası', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['İYUK 2/1-a'] },
  { id: 'b_idare_tam_yargi', title: 'Tam Yargı Davası', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', courtTitle: 'İDARE MAHKEMESİ', basis: ['İYUK 2/1-b'] },
  { id: 'b_idare_yd_talebi', title: 'Yürütmenin Durdurulması Talebi', spec: 'İdare Hukuku', cat: 'dilekce', basis: ['İYUK 27'] },
  { id: 'b_idare_disipline_iptal', title: 'Disiplin Cezası İptali Davası', spec: 'İdare Hukuku', sub: 'Memur', basis: ['657 SK m.125'] },
  { id: 'b_idare_atama_iptal', title: 'Atama İşleminin İptali', spec: 'İdare Hukuku', sub: 'Memur', basis: ['657 SK m.76'] },
  { id: 'b_idare_imar_iptal', title: 'İmar Planı İptali Davası', spec: 'İdare Hukuku', sub: 'İmar', basis: ['3194 SK'] },
  { id: 'b_idare_ihale_iptal', title: 'İhale İşlemi İptali', spec: 'İdare Hukuku', sub: 'İhale', basis: ['4734 SK'] },
  { id: 'b_idare_iyuk10_basvuru', title: 'İYUK 10 Başvurusu', spec: 'İdare Hukuku', cat: 'dilekce', basis: ['İYUK 10'] },
  { id: 'b_idare_iyuk11_itiraz', title: 'İYUK 11 İtiraz Dilekçesi', spec: 'İdare Hukuku', cat: 'itiraz', basis: ['İYUK 11'] },
  { id: 'b_vergi_ihbarname_itiraz', title: 'Vergi/Ceza İhbarnamesine Dava', spec: 'Vergi Hukuku', court: 'Vergi Mahkemesi', courtTitle: 'VERGİ MAHKEMESİ', basis: ['VUK', 'İYUK'] },
  { id: 'b_vergi_uzlasma_talebi', title: 'Tarhiyat Öncesi Uzlaşma Talebi', spec: 'Vergi Hukuku', cat: 'dilekce', basis: ['VUK Ek 11'] },
  { id: 'b_vergi_pisman_basvuru', title: 'Pişmanlık ve Islah Beyannamesi', spec: 'Vergi Hukuku', cat: 'dilekce', basis: ['VUK 371'] },
  { id: 'b_vergi_duzeltme_talebi', title: 'Düzeltme - Şikayet Başvurusu', spec: 'Vergi Hukuku', cat: 'dilekce', basis: ['VUK 116-126'] },
  { id: 'b_vergi_ozelge_talebi', title: 'Mukteza (Özelge) Talebi', spec: 'Vergi Hukuku', cat: 'dilekce', basis: ['VUK 413'] },
];

// ============ MİRAS ============
const MIRAS: Quick[] = [
  { id: 'b_miras_mirascilik_belgesi', title: 'Mirasçılık Belgesi (Veraset İlamı) Talebi', spec: 'Miras Hukuku', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 598'] },
  { id: 'b_miras_red', title: 'Mirasın Reddi Beyanı', spec: 'Miras Hukuku', cat: 'beyan', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 605-617'] },
  { id: 'b_miras_hukmen_red', title: 'Mirasın Hükmen Reddi Tespit Davası', spec: 'Miras Hukuku', basis: ['TMK 605/2'] },
  { id: 'b_miras_tenkis', title: 'Tenkis Davası', spec: 'Miras Hukuku', basis: ['TMK 560'] },
  { id: 'b_miras_muris_muvazaa', title: 'Muris Muvazaası Davası', spec: 'Miras Hukuku', basis: ['TBK 19', 'TMK 706'] },
  { id: 'b_miras_tereke_tespiti', title: 'Terekenin Tespiti Davası', spec: 'Miras Hukuku', court: 'Sulh Hukuk Mahkemesi', courtTitle: 'SULH HUKUK MAHKEMESİ', basis: ['TMK 589'] },
  { id: 'b_miras_paylasma', title: 'Mirasın Paylaşılması Davası', spec: 'Miras Hukuku', basis: ['TMK 642'] },
  { id: 'b_miras_vasiyetname_iptal', title: 'Vasiyetnamenin İptali Davası', spec: 'Miras Hukuku', basis: ['TMK 557'] },
  { id: 'b_miras_resmi_vasiyetname', title: 'Resmi Vasiyetname Tasarısı', spec: 'Miras Hukuku', cat: 'sozlesme', basis: ['TMK 532'] },
  { id: 'b_miras_el_yazili_vasiyet', title: 'El Yazılı Vasiyetname Örneği', spec: 'Miras Hukuku', cat: 'sozlesme', basis: ['TMK 538'] },
  { id: 'b_miras_mirastan_yoksunluk', title: 'Mirastan Yoksunluk Davası', spec: 'Miras Hukuku', basis: ['TMK 578'] },
  { id: 'b_miras_iade_davasi', title: 'Mirasta İade Davası', spec: 'Miras Hukuku', basis: ['TMK 669'] },
];

// ============ SAĞLIK / SİGORTA ============
const SAGLIK_SIG: Quick[] = [
  { id: 'b_sag_malpraktis', title: 'Tıbbi Malpraktis Tazminat Davası', spec: 'Sağlık Hukuku', sub: 'Malpraktis', basis: ['TBK 49', '1219 SK'] },
  { id: 'b_sag_aydinlatilmis_onam_eksik', title: 'Aydınlatılmış Onam Eksikliği', spec: 'Sağlık Hukuku', basis: ['Hasta Hakları Yön. m.15'] },
  { id: 'b_sag_yhk_basvuru', title: 'Yüksek Sağlık Şurası Başvurusu', spec: 'Sağlık Hukuku', cat: 'dilekce', basis: ['1219 SK'] },
  { id: 'b_sig_trafik_tazminat', title: 'Trafik Kazası Tazminat Davası', spec: 'Sigorta Hukuku', sub: 'Trafik', basis: ['KTK 85, 91-100'] },
  { id: 'b_sig_destekten_yoksun', title: 'Destekten Yoksun Kalma Tazminatı', spec: 'Sigorta Hukuku', sub: 'Trafik', basis: ['TBK 53'] },
  { id: 'b_sig_kasko_red_itiraz', title: 'Kasko Tazminat Reddine Dava', spec: 'Sigorta Hukuku', sub: 'Kasko', basis: ['TTK 1429'] },
  { id: 'b_sig_dask_eksik', title: 'DASK Eksik Ödeme Davası', spec: 'Sigorta Hukuku', sub: 'DASK', basis: ['6305 SK'] },
  { id: 'b_sig_tahkim_basvuru', title: 'Sigorta Tahkim Komisyonu Başvurusu', spec: 'Sigorta Hukuku', cat: 'dilekce', basis: ['5684 SK m.30'] },
  { id: 'b_sig_rucu', title: 'Sigorta Rücu Davası', spec: 'Sigorta Hukuku', basis: ['TTK 1472'] },
];

// ============ İNŞAAT / BİLİŞİM ============
const INSAAT_BILISIM: Quick[] = [
  { id: 'b_ins_eser_sozlesmesi', title: 'Eser Sözleşmesi Uyuşmazlığı Davası', spec: 'İnşaat Hukuku', basis: ['TBK 470-486'] },
  { id: 'b_ins_arsa_payi_devir', title: 'Arsa Payı Karşılığı İnşaat Sözleşmesi', spec: 'İnşaat Hukuku', cat: 'sozlesme', basis: ['TBK 470'] },
  { id: 'b_ins_kentsel_donusum', title: 'Kentsel Dönüşüm Uyuşmazlığı', spec: 'İnşaat Hukuku', basis: ['6306 SK'] },
  { id: 'b_ins_kabul_eksik', title: 'Eksik/Ayıplı İmalat Davası', spec: 'İnşaat Hukuku', basis: ['TBK 474-476'] },
  { id: 'b_ins_hakedis_alacagi', title: 'Hakediş Alacağı Davası', spec: 'İnşaat Hukuku', basis: ['TBK 479'] },
  { id: 'b_bil_kvkk_basvuru', title: 'KVKK Veri Sorumlusu Başvurusu', spec: 'Bilişim Hukuku', cat: 'dilekce', basis: ['6698 SK m.13'] },
  { id: 'b_bil_kvkk_kurul_sikayet', title: 'KVKK Kuruluna Şikayet', spec: 'Bilişim Hukuku', cat: 'sikayet', basis: ['6698 SK m.14'] },
  { id: 'b_bil_5651_icerik_kaldirma', title: '5651 İçerik Kaldırma Talebi', spec: 'Bilişim Hukuku', basis: ['5651 SK m.9'] },
  { id: 'b_bil_5651_unutulma', title: 'Unutulma Hakkı Talebi', spec: 'Bilişim Hukuku', basis: ['5651 SK m.9/A'] },
  { id: 'b_bil_eticaret_uyusmazlik', title: 'E-Ticaret Uyuşmazlığı Davası', spec: 'Bilişim Hukuku', basis: ['6563 SK'] },
];

// ============ İHTARNAMELER (genel) ============
const IHTAR: Quick[] = [
  { id: 'i_ihtar_borc_odeme', title: 'Borç Ödemeye Davet İhtarnamesi', spec: 'Borçlar Hukuku', cat: 'ihtarname', basis: ['TBK 117'] },
  { id: 'i_ihtar_temerrut', title: 'Temerrüt İhtarnamesi', spec: 'Borçlar Hukuku', cat: 'ihtarname', basis: ['TBK 117-118'] },
  { id: 'i_ihtar_sozlesme_fesih', title: 'Sözleşmenin Feshi İhtarnamesi', spec: 'Borçlar Hukuku', cat: 'ihtarname', basis: ['TBK 125'] },
  { id: 'i_ihtar_caymarjop', title: 'Cayma Hakkı Kullanım İhtarnamesi', spec: 'Tüketici Hukuku', cat: 'ihtarname', basis: ['6502 SK'] },
  { id: 'i_ihtar_iade_talebi', title: 'İade Talepli İhtarname', spec: 'Borçlar Hukuku', cat: 'ihtarname' },
  { id: 'i_ihtar_haksiz_kullanim', title: 'Haksız Kullanımın Durdurulması İhtarı', spec: 'Borçlar Hukuku', cat: 'ihtarname' },
  { id: 'i_ihtar_işten_ayrılma', title: 'İşçinin Haklı Fesih İhtarı', spec: 'İş Hukuku', cat: 'ihtarname', basis: ['4857 SK m.24'] },
  { id: 'i_ihtar_isveren_devamsizlik', title: 'Devamsızlık Bildirim İhtarı (İşveren)', spec: 'İş Hukuku', cat: 'ihtarname', basis: ['4857 SK m.25/II-g'] },
];

// ============ SÖZLEŞMELER (genel) ============
const SOZ: Quick[] = [
  { id: 's_genel_kira', title: 'Genel Kira Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 299'] },
  { id: 's_genel_satis', title: 'Genel Satış Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 207'] },
  { id: 's_genel_hizmet', title: 'Hizmet Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 393'] },
  { id: 's_genel_eser', title: 'Eser Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 470'] },
  { id: 's_genel_komisyon', title: 'Komisyon Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 532'] },
  { id: 's_genel_vekalet', title: 'Vekâlet Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 502'] },
  { id: 's_genel_simsarlık', title: 'Simsarlık Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 520'] },
  { id: 's_genel_bagis', title: 'Bağışlama Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 285'] },
  { id: 's_genel_taksitle_satis', title: 'Taksitle Satış Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 253'] },
  { id: 's_genel_kefalet', title: 'Kefalet Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 581'] },
  { id: 's_genel_borc_ikrari', title: 'Borç İkrarı Senedi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 18'] },
  { id: 's_genel_alacak_temliki', title: 'Alacağın Temliki Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 183'] },
  { id: 's_genel_borç_üstlenme', title: 'Borcun Üstlenilmesi Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 195'] },
  { id: 's_genel_protokol', title: 'Sulh Protokolü', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['HMK 313', 'TBK 19'] },
];

const ALL: Quick[] = [
  ...AILE, ...IS, ...ICRA, ...CEZA, ...TUKETICI, ...TICARET,
  ...GAYRIMENKUL, ...IDARE, ...MIRAS, ...SAGLIK_SIG, ...INSAAT_BILISIM,
  ...IHTAR, ...SOZ,
];

registerTemplates(...ALL.map(q));

// ===== Ek upload şablonları (toplu) =====
type U = Parameters<typeof buildUploadTemplate>[0];
const UPLOADS: U[] = [
  // Vekaletname türleri
  { id: 'ulk_vekalet_genel', title: 'Genel Vekaletname (Noter)', specialization: 'Genel', source: 'noter', description: 'Tüm dava ve işler için genel vekaletname', whereToGet: 'Noter', tags: ['vekalet'], order: 1 },
  { id: 'ulk_vekalet_bosanma', title: 'Boşanmaya Özel Vekaletname', specialization: 'Aile Hukuku', source: 'noter', description: 'Boşanma davası için özel yetkili vekaletname', whereToGet: 'Noter', tags: ['vekalet'] },
  { id: 'ulk_vekalet_ceza', title: 'Ceza Davasına Özel Vekaletname', specialization: 'Ceza Hukuku', source: 'noter', description: 'Müdafi/vekil için özel yetkiler', whereToGet: 'Noter', tags: ['vekalet'] },
  { id: 'ulk_vekalet_icra', title: 'İcra Vekaletnamesi', specialization: 'İcra ve İflas Hukuku', source: 'noter', description: 'İcra dosyası açma ve takip için', whereToGet: 'Noter', tags: ['vekalet'] },
  { id: 'ulk_vekalet_gayrimenkul', title: 'Gayrimenkul Satış Vekaletnamesi', specialization: 'Gayrimenkul Hukuku', source: 'noter', description: 'Tapu işlemleri için özel yetkili', whereToGet: 'Noter', tags: ['vekalet'] },

  // Banka/finans
  { id: 'ulk_banka_ekstre', title: 'Banka Hesap Ekstresi', specialization: 'Genel', source: 'banka', description: 'Hesap hareketleri', tags: ['dekont', 'banka'] },
  { id: 'ulk_banka_ipotek', title: 'Banka İpotek Belgesi', specialization: 'Gayrimenkul Hukuku', source: 'banka', description: 'Konut/ticari kredi ipotek belgesi' },
  { id: 'ulk_banka_kart_ekstre', title: 'Kredi Kartı Ekstresi', specialization: 'Tüketici Hukuku', source: 'banka', description: 'Kart hesap dökümü' },

  // E-Devlet
  { id: 'ulk_edevlet_mernis_adres', title: 'MERNİS Adres Sorgusu', specialization: 'Genel', source: 'edevlet', description: 'Adres tespit raporu', whereToGet: 'e-Devlet > Nüfus' },
  { id: 'ulk_edevlet_adli_sicil', title: 'Adli Sicil Belgesi', specialization: 'Genel', source: 'edevlet', description: 'Sabıka kaydı', whereToGet: 'e-Devlet > Adalet Bakanlığı' },
  { id: 'ulk_edevlet_sgk_aktivite', title: 'SGK Aktivite Belgesi', specialization: 'İş Hukuku', source: 'edevlet', description: '4A/4B/4C aktivite belgesi', whereToGet: 'e-Devlet > SGK' },
  { id: 'ulk_edevlet_isyeri_dokum', title: 'İşyeri Dökümü', specialization: 'İş Hukuku', source: 'edevlet', description: 'İşyeri tescil ve sicil bilgileri', whereToGet: 'e-Devlet > SGK' },
  { id: 'ulk_edevlet_egm_arac', title: 'Araç Tescil Belgesi', specialization: 'Sigorta Hukuku', source: 'edevlet', description: 'EGM araç bilgisi', whereToGet: 'e-Devlet > EGM' },
  { id: 'ulk_edevlet_tuik_enflasyon', title: 'TÜFE/Yİ-ÜFE Verisi', specialization: 'Genel', source: 'edevlet', description: 'TÜİK enflasyon endeksi çıktısı', whereToGet: 'tuik.gov.tr' },

  // UYAP
  { id: 'ulk_uyap_dosya_ozeti', title: 'UYAP Dosya Özeti', specialization: 'Genel', source: 'uyap', description: 'Dosya safahat özet çıktısı' },
  { id: 'ulk_uyap_taraf_listesi', title: 'UYAP Taraf Listesi', specialization: 'Genel', source: 'uyap', description: 'Davadaki tüm taraflar' },
  { id: 'ulk_uyap_durusma_zaptlari', title: 'Duruşma Zaptları', specialization: 'Genel', source: 'uyap', description: 'Duruşma tutanakları', tags: ['tutanak'] },
  { id: 'ulk_uyap_bilirkişi_raporu', title: 'Bilirkişi Raporu', specialization: 'Genel', source: 'uyap', description: 'Mahkemece atanan bilirkişi raporu', tags: ['rapor'] },
  { id: 'ulk_uyap_tebligat_belgesi', title: 'Tebligat Mazbatası', specialization: 'Genel', source: 'uyap', description: 'PTT tebliğ mazbatası', tags: ['tebligat'] },

  // Tapu
  { id: 'ulk_tapu_takbis', title: 'TAKBİS Sorgu Çıktısı', specialization: 'Gayrimenkul Hukuku', source: 'tapu', description: 'Taşınmaz takbis kaydı' },
  { id: 'ulk_tapu_vasif_degisikligi', title: 'Vasıf Değişikliği Belgesi', specialization: 'Gayrimenkul Hukuku', source: 'tapu', description: 'Tapu vasıf değişiklik kaydı' },

  // Mahkeme & adli
  { id: 'ulk_mahkeme_kesinlesme_serh', title: 'Kesinleşme Şerhi', specialization: 'Genel', source: 'mahkeme', description: 'Karar kesinleşme şerhli sureti' },
  { id: 'ulk_mahkeme_ilam_sureti', title: 'İlam Sureti', specialization: 'Genel', source: 'mahkeme', description: 'Onaylı karar örneği' },
  { id: 'ulk_savcilik_iddianame', title: 'İddianame Sureti', specialization: 'Ceza Hukuku', source: 'mahkeme', description: 'İddianame onaylı örneği', tags: ['iddianame'] },
];

registerTemplates(...UPLOADS.map(buildUploadTemplate));

export default ALL;

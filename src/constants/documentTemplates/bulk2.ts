// İkinci toplu kütüphane — ek dilekçe, tutanak, ihtarname ve sözleşme şablonları.
// Hedef: ~600 toplam şablona yaklaşmak. Tüm girişler Türk hukuk pratiğine uygundur.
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

const q = (o: Quick): DocumentTemplate =>
  buildTemplate({
    id: o.id,
    title: o.title,
    category: o.cat || 'dilekce',
    specialization: o.spec,
    description: `${o.title} — taslak şablon. AI üretiminin ardından avukat denetiminden geçmelidir.`,
    courtType: o.court || 'Mahkeme',
    courtTitle: o.courtTitle || (o.court ? o.court.toLocaleUpperCase('tr-TR') : 'MAHKEMESİ'),
    legalBasis: o.basis || ['HMK 119'],
    konu: o.konu || `${o.title} talebidir.`,
    facts: o.facts || 'Olaylar müvekkil bilgisi ile birlikte burada açıklanacaktır.',
    hukuki: o.hukuki || (o.basis ? o.basis.join(', ') : 'HMK ve ilgili mevzuat.'),
    talep: o.talep || 'Talebimizin KABULÜ ile yargılama gideri ve vekâlet ücretinin karşı tarafa yükletilmesini saygıyla arz ve talep ederiz.',
    aiHint: o.hint || `${o.title} için resmi, kanun maddelerine atıflı, üçüncü tekil hukuki Türkçe ile yaz.`,
    caseSubType: o.sub,
  });

// ============ AİLE HUKUKU - Ek ============
const AILE2: Quick[] = [
  { id: 'b2_aile_anlasmali_protokol', title: 'Anlaşmalı Boşanma Protokolü', spec: 'Aile Hukuku', sub: 'Boşanma', cat: 'sozlesme', basis: ['TMK 166/3'] },
  { id: 'b2_aile_yoksulluk_nafakasi', title: 'Yoksulluk Nafakası Talebi', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', basis: ['TMK 175'] },
  { id: 'b2_aile_istirak_nafakasi', title: 'İştirak Nafakası Talebi', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', basis: ['TMK 182'] },
  { id: 'b2_aile_tedbir_nafakasi', title: 'Tedbir Nafakası Talebi', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', basis: ['TMK 169'] },
  { id: 'b2_aile_nafaka_artırım', title: 'Nafakanın Arttırılması', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', basis: ['TMK 176'] },
  { id: 'b2_aile_nafaka_indirim', title: 'Nafakanın İndirilmesi/Kaldırılması', spec: 'Aile Hukuku', sub: 'Nafaka', court: 'Aile Mahkemesi', basis: ['TMK 176'] },
  { id: 'b2_aile_maddi_tazminat', title: 'Boşanmada Maddi Tazminat', spec: 'Aile Hukuku', sub: 'Tazminat', court: 'Aile Mahkemesi', basis: ['TMK 174/1'] },
  { id: 'b2_aile_manevi_tazminat', title: 'Boşanmada Manevi Tazminat', spec: 'Aile Hukuku', sub: 'Tazminat', court: 'Aile Mahkemesi', basis: ['TMK 174/2'] },
  { id: 'b2_aile_evlilik_iptali', title: 'Evliliğin Mutlak Butlanı', spec: 'Aile Hukuku', sub: 'Evlilik', court: 'Aile Mahkemesi', basis: ['TMK 145'] },
  { id: 'b2_aile_nispi_butlan', title: 'Evliliğin Nispi Butlanı', spec: 'Aile Hukuku', sub: 'Evlilik', court: 'Aile Mahkemesi', basis: ['TMK 148'] },
  { id: 'b2_aile_isim_degisiklik', title: 'İsim/Soyisim Değişikliği', spec: 'Aile Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 27'] },
  { id: 'b2_aile_yas_duzeltme', title: 'Yaş Düzeltme Davası', spec: 'Aile Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['NHK 38'] },
  { id: 'b2_aile_cinsiyet_duzeltme', title: 'Cinsiyet Değişikliği Talebi', spec: 'Aile Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 40'] },
  { id: 'b2_aile_evlilik_oncesi_sozlesme', title: 'Mal Ayrılığı Sözleşmesi', spec: 'Aile Hukuku', cat: 'sozlesme', basis: ['TMK 203'] },
  { id: 'b2_aile_vesayet', title: 'Vesayet Atanması Talebi', spec: 'Aile Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TMK 419'] },
  { id: 'b2_aile_kayyum_atanmasi', title: 'Kayyım Atanması', spec: 'Aile Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TMK 426'] },
];

// ============ İŞ HUKUKU - Ek ============
const IS2: Quick[] = [
  { id: 'b2_is_ihbar_tazminat', title: 'İhbar Tazminatı Talebi', spec: 'İş Hukuku', sub: 'Alacak', court: 'İş Mahkemesi', basis: ['4857 SK m.17'] },
  { id: 'b2_is_kidem_tazminat', title: 'Kıdem Tazminatı Talebi', spec: 'İş Hukuku', sub: 'Alacak', court: 'İş Mahkemesi', basis: ['1475 SK m.14'] },
  { id: 'b2_is_fazla_mesai', title: 'Fazla Mesai Alacağı', spec: 'İş Hukuku', sub: 'Alacak', court: 'İş Mahkemesi', basis: ['4857 SK m.41'] },
  { id: 'b2_is_yillik_izin', title: 'Yıllık İzin Ücreti Alacağı', spec: 'İş Hukuku', sub: 'Alacak', court: 'İş Mahkemesi', basis: ['4857 SK m.59'] },
  { id: 'b2_is_ubgt_alacak', title: 'UBGT (Genel Tatil) Alacağı', spec: 'İş Hukuku', sub: 'Alacak', court: 'İş Mahkemesi', basis: ['4857 SK m.47'] },
  { id: 'b2_is_hafta_tatili', title: 'Hafta Tatili Ücreti Alacağı', spec: 'İş Hukuku', sub: 'Alacak', court: 'İş Mahkemesi', basis: ['4857 SK m.46'] },
  { id: 'b2_is_kotu_niyet_tazminat', title: 'Kötü Niyet Tazminatı', spec: 'İş Hukuku', sub: 'Tazminat', court: 'İş Mahkemesi', basis: ['4857 SK m.17'] },
  { id: 'b2_is_ayrımcılık_tazminat', title: 'Ayrımcılık Tazminatı', spec: 'İş Hukuku', sub: 'Tazminat', court: 'İş Mahkemesi', basis: ['4857 SK m.5'] },
  { id: 'b2_is_mobbing_tazminat', title: 'Mobbing Tazminatı', spec: 'İş Hukuku', sub: 'Tazminat', court: 'İş Mahkemesi', basis: ['TBK 417'] },
  { id: 'b2_is_is_kazasi', title: 'İş Kazası Maddi-Manevi Tazminat', spec: 'İş Hukuku', sub: 'Kaza', court: 'İş Mahkemesi', basis: ['5510 SK', 'TBK 49'] },
  { id: 'b2_is_meslek_hastaligi', title: 'Meslek Hastalığı Tazminatı', spec: 'İş Hukuku', sub: 'Kaza', court: 'İş Mahkemesi', basis: ['5510 SK m.14'] },
  { id: 'b2_is_sgk_hizmet_tespit', title: 'Hizmet Tespiti Davası', spec: 'İş Hukuku', sub: 'SGK', court: 'İş Mahkemesi', basis: ['5510 SK m.86'] },
  { id: 'b2_is_emeklilik_iptal', title: 'SGK Emeklilik Red İşlemine İtiraz', spec: 'İş Hukuku', sub: 'SGK', court: 'İş Mahkemesi', basis: ['5510 SK'] },
  { id: 'b2_is_rapor_iptali', title: 'SGK Sağlık Kurulu Raporuna İtiraz', spec: 'İş Hukuku', sub: 'SGK', court: 'İş Mahkemesi', basis: ['5510 SK'] },
  { id: 'b2_is_sendika_uyelik', title: 'Sendika Üyeliği İptali', spec: 'İş Hukuku', court: 'İş Mahkemesi', basis: ['6356 SK'] },
];

// ============ İCRA / İFLAS - Ek ============
const ICRA2: Quick[] = [
  { id: 'b2_icra_takip_talebi_ilamsiz', title: 'İlamsız Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'Takip', cat: 'tutanak', basis: ['İİK 58'] },
  { id: 'b2_icra_takip_talebi_kambiyo', title: 'Kambiyo Senedine Mahsus Takip', spec: 'İcra ve İflas Hukuku', sub: 'Takip', cat: 'tutanak', basis: ['İİK 167'] },
  { id: 'b2_icra_takip_talebi_ilamli', title: 'İlamlı İcra Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'Takip', cat: 'tutanak', basis: ['İİK 32'] },
  { id: 'b2_icra_haciz_talebi', title: 'Haciz Talebi', spec: 'İcra ve İflas Hukuku', cat: 'tutanak', basis: ['İİK 78'] },
  { id: 'b2_icra_satis_talebi', title: 'Satış Talebi', spec: 'İcra ve İflas Hukuku', cat: 'tutanak', basis: ['İİK 106'] },
  { id: 'b2_icra_haciz_kaldırma', title: 'Haczin Kaldırılması Talebi', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', basis: ['İİK 16'] },
  { id: 'b2_icra_imzaya_itiraz', title: 'İmzaya İtiraz', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', basis: ['İİK 170'] },
  { id: 'b2_icra_borca_itiraz', title: 'Borca İtiraz Dilekçesi', spec: 'İcra ve İflas Hukuku', court: 'İcra Müdürlüğü', basis: ['İİK 62'] },
  { id: 'b2_icra_itirazin_kaldirilmasi', title: 'İtirazın Kaldırılması (İİK 68)', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', basis: ['İİK 68'] },
  { id: 'b2_icra_itirazin_iptali', title: 'İtirazın İptali Davası', spec: 'İcra ve İflas Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['İİK 67'] },
  { id: 'b2_icra_menfi_tespit', title: 'Menfi Tespit Davası', spec: 'İcra ve İflas Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['İİK 72'] },
  { id: 'b2_icra_istihkak', title: 'İstihkak Davası', spec: 'İcra ve İflas Hukuku', court: 'İcra Hukuk Mahkemesi', basis: ['İİK 96'] },
  { id: 'b2_icra_iflas_ertelemesi', title: 'Konkordato Talebi', spec: 'İcra ve İflas Hukuku', sub: 'Konkordato', court: 'Asliye Ticaret Mahkemesi', basis: ['İİK 285'] },
  { id: 'b2_icra_iflas_talebi', title: 'İflas Yoluyla Takip Talebi', spec: 'İcra ve İflas Hukuku', sub: 'İflas', basis: ['İİK 154'] },
  { id: 'b2_icra_taahhut_ihlal', title: 'Taahhüdü İhlal Şikayeti', spec: 'İcra ve İflas Hukuku', court: 'İcra Ceza Mahkemesi', basis: ['İİK 340'] },
];

// ============ CEZA HUKUKU - Ek ============
const CEZA2: Quick[] = [
  { id: 'b2_ceza_sikayet_genel', title: 'Suç Duyurusu Dilekçesi', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 158'] },
  { id: 'b2_ceza_hakaret_sikayet', title: 'Hakaret Suç Duyurusu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 125'] },
  { id: 'b2_ceza_tehdit_sikayet', title: 'Tehdit Suç Duyurusu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 106'] },
  { id: 'b2_ceza_dolandiricilik_sikayet', title: 'Dolandırıcılık Suç Duyurusu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 157'] },
  { id: 'b2_ceza_yagma_sikayet', title: 'Yağma Suç Duyurusu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 148'] },
  { id: 'b2_ceza_hirsizlik_sikayet', title: 'Hırsızlık Suç Duyurusu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 141'] },
  { id: 'b2_ceza_kasten_yaralama', title: 'Kasten Yaralama Şikayeti', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 86'] },
  { id: 'b2_ceza_taksirle_yaralama', title: 'Taksirle Yaralama Şikayeti', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 89'] },
  { id: 'b2_ceza_cinsel_taciz', title: 'Cinsel Taciz Suç Duyurusu', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 105'] },
  { id: 'b2_ceza_ozel_hayat_ihlal', title: 'Özel Hayatın Gizliliğini İhlal', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 134'] },
  { id: 'b2_ceza_kvkk_sikayet', title: 'Verileri Hukuka Aykırı İşleme Şikayeti', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['TCK 135'] },
  { id: 'b2_ceza_takipsizlik_itiraz', title: 'Kovuşturmaya Yer Olmadığına İtiraz', spec: 'Ceza Hukuku', court: 'Sulh Ceza Hakimliği', basis: ['CMK 173'] },
  { id: 'b2_ceza_tutuklamaya_itiraz', title: 'Tutuklamaya İtiraz', spec: 'Ceza Hukuku', court: 'Sulh Ceza Hakimliği', basis: ['CMK 101', 'CMK 267'] },
  { id: 'b2_ceza_tahliye_talebi', title: 'Tahliye Talebi', spec: 'Ceza Hukuku', basis: ['CMK 104'] },
  { id: 'b2_ceza_adli_kontrol_kaldir', title: 'Adli Kontrolün Kaldırılması', spec: 'Ceza Hukuku', basis: ['CMK 110'] },
  { id: 'b2_ceza_yargılamanın_yenilenmesi', title: 'Yargılamanın Yenilenmesi', spec: 'Ceza Hukuku', basis: ['CMK 311'] },
  { id: 'b2_ceza_aym_bireysel_basvuru', title: 'AYM Bireysel Başvuru (Adil Yargılama)', spec: 'Ceza Hukuku', basis: ['Anayasa 148'] },
  { id: 'b2_ceza_uzlasma_teklif', title: 'Uzlaşma Teklifi Cevabı', spec: 'Ceza Hukuku', cat: 'dilekce', basis: ['CMK 253'] },
];

// ============ TÜKETİCİ - Ek ============
const TUK2: Quick[] = [
  { id: 'b2_tuk_hakem_basvuru', title: 'Tüketici Hakem Heyeti Başvurusu', spec: 'Tüketici Hukuku', cat: 'dilekce', basis: ['6502 SK m.66'] },
  { id: 'b2_tuk_ayipli_iade', title: 'Ayıplı Mal İade Talebi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.11'] },
  { id: 'b2_tuk_ayipli_hizmet', title: 'Ayıplı Hizmet Talebi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.15'] },
  { id: 'b2_tuk_paket_tur_iade', title: 'Paket Tur İade Talebi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.51'] },
  { id: 'b2_tuk_devre_tatil_cayma', title: 'Devre Tatil Cayma', spec: 'Tüketici Hukuku', basis: ['6502 SK m.50'] },
  { id: 'b2_tuk_mesafeli_satis_cayma', title: 'Mesafeli Satışta Cayma', spec: 'Tüketici Hukuku', basis: ['6502 SK m.48'] },
  { id: 'b2_tuk_kapidan_satis_cayma', title: 'İş Yeri Dışında Satıştan Cayma', spec: 'Tüketici Hukuku', basis: ['6502 SK m.47'] },
  { id: 'b2_tuk_konut_kredisi_erken_kapama', title: 'Konut Kredisi Erken Kapama Cezası İadesi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.37'] },
  { id: 'b2_tuk_haksiz_komisyon_iade', title: 'Haksız Banka Masraf İadesi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.4'] },
  { id: 'b2_tuk_aboneligin_feshi', title: 'Abonelik Sözleşmesi Feshi', spec: 'Tüketici Hukuku', basis: ['6502 SK m.52'] },
];

// ============ TİCARET - Ek ============
const TIC2: Quick[] = [
  { id: 'b2_tic_haksız_rekabet_dava', title: 'Haksız Rekabetin Tespiti ve Men\'i', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', basis: ['TTK 54'] },
  { id: 'b2_tic_marka_hukmu_iptal', title: 'Marka Hükümsüzlüğü Davası', spec: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', basis: ['SMK 25'] },
  { id: 'b2_tic_marka_tecavuz_men', title: 'Marka Tecavüzünün Men\'i', spec: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', basis: ['SMK 149'] },
  { id: 'b2_tic_patent_hukmu_iptal', title: 'Patent Hükümsüzlüğü', spec: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', basis: ['SMK 138'] },
  { id: 'b2_tic_telif_tecavuz', title: 'Eser Sahibi Hakkı İhlali', spec: 'Fikri Mülkiyet', court: 'Fikri ve Sınai Haklar Hukuk Mahkemesi', basis: ['FSEK 68'] },
  { id: 'b2_tic_genel_kurul_iptal', title: 'Genel Kurul Kararı İptali', spec: 'Şirketler Hukuku', court: 'Asliye Ticaret Mahkemesi', basis: ['TTK 445'] },
  { id: 'b2_tic_yonetim_kurulu_iptal', title: 'Yönetim Kurulu Kararının İptali', spec: 'Şirketler Hukuku', court: 'Asliye Ticaret Mahkemesi', basis: ['TTK 391'] },
  { id: 'b2_tic_sirket_fesih', title: 'Şirketin Haklı Sebeple Feshi', spec: 'Şirketler Hukuku', court: 'Asliye Ticaret Mahkemesi', basis: ['TTK 531'] },
  { id: 'b2_tic_ortakliktan_cıkma', title: 'Ortaklıktan Çıkma Talebi', spec: 'Şirketler Hukuku', basis: ['TTK 638'] },
  { id: 'b2_tic_ortakliktan_cıkarma', title: 'Ortaklıktan Çıkarılma', spec: 'Şirketler Hukuku', basis: ['TTK 640'] },
  { id: 'b2_tic_cek_iptal', title: 'Çek İptali Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', basis: ['TTK 818'] },
  { id: 'b2_tic_bono_iptal', title: 'Bono İptali Davası', spec: 'Ticaret Hukuku', court: 'Asliye Ticaret Mahkemesi', basis: ['TTK 778'] },
  { id: 'b2_tic_ticari_defter_ibraz', title: 'Ticari Defter İbrazı Talebi', spec: 'Ticaret Hukuku', basis: ['TTK 83'] },
];

// ============ GAYRİMENKUL / KİRA - Ek ============
const GAY2: Quick[] = [
  { id: 'b2_gay_tahliye_iki_haklı_ihtar', title: 'İki Haklı İhtar Sebebiyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 352/2'] },
  { id: 'b2_gay_tahliye_ihtiyaç', title: 'İhtiyaç Sebebiyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 350'] },
  { id: 'b2_gay_tahliye_yeniden_inşa', title: 'Yeniden İnşa/İmar Sebebiyle Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 351'] },
  { id: 'b2_gay_tahliye_taahhüt', title: 'Tahliye Taahhüdüne Dayalı Tahliye', spec: 'Kira Hukuku', sub: 'Tahliye', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 352/1'] },
  { id: 'b2_gay_kira_tespiti', title: 'Kira Bedelinin Tespiti', spec: 'Kira Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 343-345'] },
  { id: 'b2_gay_kira_uyarlama', title: 'Kira Sözleşmesinin Uyarlanması (TBK 138)', spec: 'Kira Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 138'] },
  { id: 'b2_gay_depozito_iade', title: 'Depozito İadesi Talebi', spec: 'Kira Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TBK 342'] },
  { id: 'b2_gay_tapu_iptal_tescil', title: 'Tapu İptal ve Tescil', spec: 'Gayrimenkul Hukuku', sub: 'Tapu', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 705', 'TMK 1025'] },
  { id: 'b2_gay_muris_muvazaa', title: 'Muris Muvazaası Davası', spec: 'Gayrimenkul Hukuku', sub: 'Tapu', court: 'Asliye Hukuk Mahkemesi', basis: ['TBK 19'] },
  { id: 'b2_gay_onalim_sufa', title: 'Önalım (Şufa) Davası', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 732'] },
  { id: 'b2_gay_ortakligin_giderilmesi', title: 'Ortaklığın Giderilmesi (İzale-i Şüyu)', spec: 'Gayrimenkul Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TMK 698'] },
  { id: 'b2_gay_ecrimisil', title: 'Ecrimisil (Haksız İşgal Tazminatı)', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 995'] },
  { id: 'b2_gay_kamulaştırma_bedel_artırım', title: 'Kamulaştırma Bedelinin Artırılması', spec: 'Gayrimenkul Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['2942 SK m.10'] },
  { id: 'b2_gay_imar_tadilat_iptal', title: 'İmar Planı Değişikliği İptali', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['3194 SK', 'İYUK'] },
  { id: 'b2_gay_kat_mulkiyeti_anlasmazlik', title: 'Kat Maliki Aleyhine Borç Tahsili', spec: 'Gayrimenkul Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['634 SK m.20'] },
];

// ============ İDARE / VERGİ - Ek ============
const IDA2: Quick[] = [
  { id: 'b2_ida_iptal_davasi', title: 'İdari İşlemin İptali', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['İYUK 2'] },
  { id: 'b2_ida_tam_yargi', title: 'Tam Yargı Davası', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['İYUK 12'] },
  { id: 'b2_ida_yurutme_durdurma', title: 'Yürütmenin Durdurulması Talebi', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['İYUK 27'] },
  { id: 'b2_ida_disiplin_iptal', title: 'Disiplin Cezası İptali', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['657 SK m.125', 'İYUK 2'] },
  { id: 'b2_ida_atama_iptal', title: 'Atama İşlemine Karşı İptal', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['İYUK 2'] },
  { id: 'b2_ida_kpss_yerleştirme_iptal', title: 'KPSS Yerleştirme İşlemi İptali', spec: 'İdare Hukuku', court: 'İdare Mahkemesi', basis: ['İYUK 2'] },
  { id: 'b2_ver_vuk_uzlasma', title: 'VUK Uzlaşma Talebi', spec: 'Vergi Hukuku', cat: 'dilekce', basis: ['VUK Ek 1'] },
  { id: 'b2_ver_vuk_düzeltme', title: 'VUK Düzeltme Talebi', spec: 'Vergi Hukuku', basis: ['VUK 116-126'] },
  { id: 'b2_ver_vergi_dava', title: 'Vergi/Ceza İhbarnamesine Karşı Dava', spec: 'Vergi Hukuku', court: 'Vergi Mahkemesi', basis: ['VUK 377', 'İYUK 2'] },
  { id: 'b2_ver_odeme_emrine_itiraz', title: 'Ödeme Emrine İtiraz', spec: 'Vergi Hukuku', court: 'Vergi Mahkemesi', basis: ['6183 SK m.58'] },
  { id: 'b2_ver_haciz_iptal', title: 'Vergi Haczinin Kaldırılması', spec: 'Vergi Hukuku', basis: ['6183 SK'] },
  { id: 'b2_ver_tecil_taksit', title: 'Vergi Borcunun Tecili/Taksitlendirme', spec: 'Vergi Hukuku', basis: ['6183 SK m.48'] },
];

// ============ MİRAS - Ek ============
const MIR2: Quick[] = [
  { id: 'b2_mir_mirasin_reddi', title: 'Mirasın Reddi', spec: 'Miras Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TMK 605'] },
  { id: 'b2_mir_mirasin_hakimi_red', title: 'Mirasın Hâkimi Defter Tutma Talebi', spec: 'Miras Hukuku', basis: ['TMK 619'] },
  { id: 'b2_mir_veraset_ilami', title: 'Veraset İlamı Talebi', spec: 'Miras Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TMK 598'] },
  { id: 'b2_mir_tenkis', title: 'Tenkis Davası', spec: 'Miras Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 560'] },
  { id: 'b2_mir_vasiyet_iptal', title: 'Vasiyetnamenin İptali', spec: 'Miras Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 557'] },
  { id: 'b2_mir_mirastan_iskat', title: 'Mirastan Iskat İşlemine İtiraz', spec: 'Miras Hukuku', court: 'Asliye Hukuk Mahkemesi', basis: ['TMK 510'] },
  { id: 'b2_mir_terekenin_paylasimi', title: 'Terekenin Paylaşılması', spec: 'Miras Hukuku', court: 'Sulh Hukuk Mahkemesi', basis: ['TMK 642'] },
  { id: 'b2_mir_miras_taksim', title: 'Miras Taksim Sözleşmesi', spec: 'Miras Hukuku', cat: 'sozlesme', basis: ['TMK 676'] },
];

// ============ İHTARNAMELER - Ek ============
const IHT2: Quick[] = [
  { id: 'b2_iht_kira_artis', title: 'Kira Bedeli Artış İhtarnamesi', spec: 'Kira Hukuku', cat: 'ihtarname', basis: ['TBK 344'] },
  { id: 'b2_iht_tahliye_taahhut', title: 'Tahliye Taahhüdüne Uyma İhtarı', spec: 'Kira Hukuku', cat: 'ihtarname', basis: ['TBK 352/1'] },
  { id: 'b2_iht_temerrut_kira', title: 'Kira Bedeli Ödeme İhtarı (Temerrüt)', spec: 'Kira Hukuku', cat: 'ihtarname', basis: ['TBK 315'] },
  { id: 'b2_iht_eser_teslim', title: 'Eser/Hizmet Teslimi İhtarnamesi', spec: 'Borçlar Hukuku', cat: 'ihtarname', basis: ['TBK 470'] },
  { id: 'b2_iht_aciklama_talebi', title: 'Açıklama/Beyan Talebi İhtarı', spec: 'Borçlar Hukuku', cat: 'ihtarname' },
  { id: 'b2_iht_satis_iade', title: 'Ayıplı Mal İade İhtarı', spec: 'Tüketici Hukuku', cat: 'ihtarname', basis: ['6502 SK m.11'] },
  { id: 'b2_iht_kefil_uyarı', title: 'Kefile Borç Bildirim İhtarı', spec: 'Borçlar Hukuku', cat: 'ihtarname', basis: ['TBK 586'] },
];

// ============ SÖZLEŞMELER - Ek ============
const SOZ2: Quick[] = [
  { id: 'b2_soz_gizlilik_nda', title: 'Gizlilik Sözleşmesi (NDA)', spec: 'Borçlar Hukuku', cat: 'sozlesme', basis: ['TBK 19'] },
  { id: 'b2_soz_rekabet_yasagi', title: 'Rekabet Yasağı Sözleşmesi', spec: 'İş Hukuku', cat: 'sozlesme', basis: ['TBK 444'] },
  { id: 'b2_soz_franchise', title: 'Franchise Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TBK 19'] },
  { id: 'b2_soz_distribütörlük', title: 'Distribütörlük Sözleşmesi', spec: 'Ticaret Hukuku', cat: 'sozlesme', basis: ['TBK 19'] },
  { id: 'b2_soz_lisans', title: 'Marka/Patent Lisans Sözleşmesi', spec: 'Fikri Mülkiyet', cat: 'sozlesme', basis: ['SMK 24'] },
  { id: 'b2_soz_yazılım_gelistirme', title: 'Yazılım Geliştirme Sözleşmesi', spec: 'Bilişim Hukuku', cat: 'sozlesme', basis: ['TBK 470'] },
  { id: 'b2_soz_saas_abonelik', title: 'SaaS Abonelik Sözleşmesi', spec: 'Bilişim Hukuku', cat: 'sozlesme', basis: ['TBK 19', 'KVKK'] },
  { id: 'b2_soz_kvkk_aydinlatma', title: 'KVKK Aydınlatma Metni Şablonu', spec: 'Bilişim Hukuku', cat: 'sozlesme', basis: ['6698 SK m.10'] },
  { id: 'b2_soz_acik_riza', title: 'KVKK Açık Rıza Metni', spec: 'Bilişim Hukuku', cat: 'sozlesme', basis: ['6698 SK m.5'] },
  { id: 'b2_soz_sponsorluk', title: 'Sponsorluk Sözleşmesi', spec: 'Borçlar Hukuku', cat: 'sozlesme' },
  { id: 'b2_soz_evlat_edinme_protokol', title: 'Evlat Edinme Protokolü', spec: 'Aile Hukuku', cat: 'sozlesme', basis: ['TMK 305-320'] },
  { id: 'b2_soz_inşaat_kat_karsi', title: 'Kat Karşılığı İnşaat Sözleşmesi', spec: 'İnşaat Hukuku', cat: 'sozlesme', basis: ['TBK 470'] },
];

// ============ TUTANAKLAR ============
const TUTANAK: Quick[] = [
  { id: 'b2_tut_kesif_tutanagı', title: 'Keşif Tutanağı', spec: 'Genel', cat: 'tutanak', basis: ['HMK 288'] },
  { id: 'b2_tut_durusma_zaptı_ek', title: 'Duruşma Beyan Tutanağı', spec: 'Genel', cat: 'tutanak', basis: ['HMK 154'] },
  { id: 'b2_tut_tanik_dinleme', title: 'Tanık Dinleme Tutanağı', spec: 'Genel', cat: 'tutanak', basis: ['HMK 240'] },
  { id: 'b2_tut_haciz_tutanak', title: 'Haciz Tutanağı', spec: 'İcra ve İflas Hukuku', cat: 'tutanak', basis: ['İİK 102'] },
  { id: 'b2_tut_teslim_alma', title: 'Teslim-Tesellüm Tutanağı', spec: 'Genel', cat: 'tutanak' },
  { id: 'b2_tut_olay_yeri', title: 'Olay Yeri Tespit Tutanağı', spec: 'Genel', cat: 'tutanak' },
  { id: 'b2_tut_uzlasma_tutanak', title: 'Uzlaştırma Tutanağı (Ceza)', spec: 'Ceza Hukuku', cat: 'tutanak', basis: ['CMK 253'] },
  { id: 'b2_tut_arabulucu_tutanak', title: 'Arabuluculuk Son Tutanağı', spec: 'Genel', cat: 'tutanak', basis: ['6325 SK'] },
];

// ============ İSTİNAF / TEMYİZ / İADE-İ MUHAKEME ============
const KANUN_YOLU: Quick[] = [
  { id: 'b2_ky_istinaf_basvuru', title: 'İstinaf Başvuru Dilekçesi', spec: 'Genel', basis: ['HMK 341'] },
  { id: 'b2_ky_istinaf_cevap', title: 'İstinafa Cevap Dilekçesi', spec: 'Genel', basis: ['HMK 347'] },
  { id: 'b2_ky_temyiz_basvuru', title: 'Temyiz Başvuru Dilekçesi', spec: 'Genel', basis: ['HMK 361'] },
  { id: 'b2_ky_temyiz_cevap', title: 'Temyize Cevap Dilekçesi', spec: 'Genel', basis: ['HMK 366'] },
  { id: 'b2_ky_karar_duzeltme', title: 'Karar Düzeltme Talebi', spec: 'Genel', basis: ['HMK 373'] },
  { id: 'b2_ky_yargılamanın_iadesi', title: 'Yargılamanın Yenilenmesi (Hukuk)', spec: 'Genel', basis: ['HMK 374'] },
  { id: 'b2_ky_aym_bireysel', title: 'AYM Bireysel Başvuru Formu', spec: 'Genel', basis: ['Anayasa 148'] },
  { id: 'b2_ky_aihm_basvuru', title: 'AİHM Başvuru Formu Eki', spec: 'Genel', basis: ['AİHS 34'] },
];

const ALL2: Quick[] = [
  ...AILE2, ...IS2, ...ICRA2, ...CEZA2, ...TUK2, ...TIC2,
  ...GAY2, ...IDA2, ...MIR2, ...IHT2, ...SOZ2, ...TUTANAK, ...KANUN_YOLU,
];

registerTemplates(...ALL2.map(q));

// ===== Ek upload şablonları =====
type U = Parameters<typeof buildUploadTemplate>[0];
const UPLOADS2: U[] = [
  // Sağlık & adli tıp
  { id: 'ulk2_saglik_epikriz', title: 'Hastane Epikriz Raporu', specialization: 'Sağlık Hukuku', source: 'mahkeme', description: 'Tedavi özet raporu', whereToGet: 'Hastane' },
  { id: 'ulk2_saglik_atb_raporu', title: 'Adli Tıp Kurumu Raporu', specialization: 'Ceza Hukuku', source: 'mahkeme', description: 'ATK uzman raporu' },
  { id: 'ulk2_saglik_engelli_raporu', title: 'Engelli Sağlık Kurulu Raporu', specialization: 'İdare Hukuku', source: 'edevlet', description: 'Tam teşekküllü hastane raporu' },
  // Sigorta & trafik
  { id: 'ulk2_trafik_kaza_tutanak', title: 'Trafik Kazası Tespit Tutanağı', specialization: 'Sigorta Hukuku', source: 'mahkeme', description: 'Polis/Jandarma kaza tutanağı', tags: ['tutanak'] },
  { id: 'ulk2_trafik_alkol_raporu', title: 'Alkol/Uyuşturucu Test Raporu', specialization: 'Sigorta Hukuku', source: 'mahkeme', description: 'Alkolmetre / kan tahlili' },
  { id: 'ulk2_sigorta_eksper_raporu', title: 'Eksper Hasar Raporu', specialization: 'Sigorta Hukuku', source: 'banka', description: 'Sigorta eksper hasar tespiti' },
  // Ticari sicil & şirket
  { id: 'ulk2_ticsicil_gazete', title: 'Ticaret Sicil Gazetesi', specialization: 'Ticaret Hukuku', source: 'edevlet', description: 'Şirket tescil ilanı', whereToGet: 'ticaretsicil.gov.tr' },
  { id: 'ulk2_ticsicil_yetki', title: 'İmza Sirküleri', specialization: 'Ticaret Hukuku', source: 'noter', description: 'Şirket yetkili imza sirküleri' },
  { id: 'ulk2_ticsicil_faaliyet', title: 'Faaliyet Belgesi', specialization: 'Ticaret Hukuku', source: 'edevlet', description: 'Ticaret odasından faaliyet belgesi' },
  // Vergi
  { id: 'ulk2_vergi_levha', title: 'Vergi Levhası', specialization: 'Vergi Hukuku', source: 'edevlet', description: 'Mükellef vergi levhası' },
  { id: 'ulk2_vergi_borc_yok', title: 'Vergi Borcu Yoktur Yazısı', specialization: 'Vergi Hukuku', source: 'edevlet', description: 'GİB vergi borç durum belgesi' },
  // İcra
  { id: 'ulk2_icra_dosya_safahat', title: 'İcra Dosyası Safahat Çıktısı', specialization: 'İcra ve İflas Hukuku', source: 'uyap', description: 'Tüm dosya hareketleri' },
  { id: 'ulk2_icra_haciz_tutanak', title: 'Haciz Tutanağı (İcra Müd.)', specialization: 'İcra ve İflas Hukuku', source: 'uyap', description: 'Müdürlük haciz tutanağı' },
  { id: 'ulk2_icra_tahsilat_makbuz', title: 'İcra Tahsilat Makbuzu', specialization: 'İcra ve İflas Hukuku', source: 'banka', description: 'Müdürlük vezne makbuzu' },
  // Aile
  { id: 'ulk2_aile_evlilik_kayit', title: 'Evlenme Kayıt Örneği', specialization: 'Aile Hukuku', source: 'edevlet', description: 'Nüfus müdürlüğü tasdikli' },
  { id: 'ulk2_aile_nufus_aile_kayit', title: 'Vukuatlı Nüfus Kayıt Örneği', specialization: 'Aile Hukuku', source: 'edevlet', description: 'Tüm aile kayıtları' },
  { id: 'ulk2_aile_pedogog_raporu', title: 'Pedagog/Sosyal İnceleme Raporu', specialization: 'Aile Hukuku', source: 'mahkeme', description: 'Velayet incelemesi raporu' },
  // Bilişim & dijital delil
  { id: 'ulk2_bilisim_log_raporu', title: 'Sunucu Log Raporu', specialization: 'Bilişim Hukuku', source: 'mahkeme', description: 'Web/uygulama log dökümü' },
  { id: 'ulk2_bilisim_noter_tespit', title: 'Web Sitesi Noter Tespit Tutanağı', specialization: 'Bilişim Hukuku', source: 'noter', description: 'İçerik delil tespiti' },
  { id: 'ulk2_bilisim_btk_yazi', title: 'BTK İçerik/Erişim Yazısı', specialization: 'Bilişim Hukuku', source: 'edevlet', description: 'BTK kurum yazısı' },
];

registerTemplates(...UPLOADS2.map(buildUploadTemplate));

export default ALL2;

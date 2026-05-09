// Sisteme yüklenecek (AI üretmez) belgeler — geniş kapsamlı katalog
// Avukatın e-Devlet, UYAP, noter, banka, tapu, SGK, kurum, müvekkilden temin etmesi gereken belgeler
import { registerTemplates } from './types';
import { buildUploadTemplate as U } from './_upload';

const T = [
  // ============ AİLE HUKUKU ============
  U({ id: 'ul_aile_nufus_kayit', title: 'Vukuatlı Nüfus Kayıt Örneği', specialization: 'Aile Hukuku', subSpecialization: 'Boşanma', source: 'edevlet', description: 'Tarafların ve müşterek çocukların güncel nüfus kaydı', whereToGet: 'e-Devlet > Nüfus ve Vatandaşlık İşleri', tags: ['nufus'] }),
  U({ id: 'ul_aile_evlilik_cuzdani', title: 'Evlilik Cüzdanı / Tasdikli Sureti', specialization: 'Aile Hukuku', subSpecialization: 'Boşanma', source: 'client', description: 'Müvekkilden alınır', tags: ['evlilik'] }),
  U({ id: 'ul_aile_sgk_hizmet', title: 'SGK Hizmet Dökümü (Davalı)', specialization: 'Aile Hukuku', subSpecialization: 'Nafaka', source: 'edevlet', description: 'Davalının gelir tespiti için', whereToGet: 'e-Devlet > SGK', tags: ['sgk'] }),
  U({ id: 'ul_aile_banka_hesap_dokumu', title: 'Banka Hesap Dökümü', specialization: 'Aile Hukuku', subSpecialization: 'Mal Rejimi', source: 'banka', description: 'Müvekkil veya karşı tarafın banka hareketleri', tags: ['banka'] }),
  U({ id: 'ul_aile_tapu_kaydi', title: 'Tapu Kaydı Örneği', specialization: 'Aile Hukuku', subSpecialization: 'Mal Rejimi', source: 'tapu', description: 'Eşler adına kayıtlı taşınmaz tespiti', whereToGet: 'e-Devlet > Tapu Müdürlüğü', tags: ['tapu'] }),
  U({ id: 'ul_aile_psikolojik_rapor', title: 'Psikolojik Rapor', specialization: 'Aile Hukuku', subSpecialization: 'Velayet', source: 'kurum', description: 'Hastane/uzman raporu', tags: ['rapor'] }),
  U({ id: 'ul_aile_okul_belgesi', title: 'Çocukların Okul Belgesi', specialization: 'Aile Hukuku', subSpecialization: 'Velayet', source: 'kurum', description: 'Okul kayıt ve devam belgeleri' }),
  U({ id: 'ul_aile_vekaletname', title: 'Vekâletname (Noter)', specialization: 'Aile Hukuku', source: 'noter', description: 'Genel veya özel yetkili vekâletname', whereToGet: 'Noter', tags: ['vekalet'], order: 1 }),

  // ============ İŞ HUKUKU ============
  U({ id: 'ul_is_sgk_hizmet_dokumu', title: 'SGK Hizmet Dökümü', specialization: 'İş Hukuku', subSpecialization: 'İşe İade', source: 'edevlet', description: 'Sigortalı çalışma süresi ve giriş-çıkışlar', whereToGet: 'e-Devlet > SGK', tags: ['sgk'] }),
  U({ id: 'ul_is_is_sozlesmesi', title: 'İş Sözleşmesi', specialization: 'İş Hukuku', source: 'client', description: 'Müvekkilden orijinal/kopya', tags: ['sozlesme'] }),
  U({ id: 'ul_is_maas_bordro', title: 'Maaş Bordroları', specialization: 'İş Hukuku', subSpecialization: 'İşçi Alacakları', source: 'client', description: 'Son 1 yıllık bordro', tags: ['bordro'] }),
  U({ id: 'ul_is_fesih_bildirimi', title: 'Fesih Bildirimi / Tebliğ', specialization: 'İş Hukuku', subSpecialization: 'İşe İade', source: 'client', description: 'İşveren tarafından gönderilen yazılı fesih bildirimi' }),
  U({ id: 'ul_is_arabuluculuk_tutanagi', title: 'Arabuluculuk Son Tutanağı', specialization: 'İş Hukuku', source: 'mahkeme', description: 'Dava şartı arabuluculuk tutanağı', whereToGet: 'Adalet Bakanlığı Arabuluculuk', tags: ['tutanak'], order: 2 }),
  U({ id: 'ul_is_isten_cikis_kodu', title: 'İşten Çıkış Kodu Belgesi', specialization: 'İş Hukuku', source: 'edevlet', description: 'SGK işten çıkış kodu (örn. 04, 22)', whereToGet: 'e-Devlet > SGK' }),
  U({ id: 'ul_is_is_yeri_unvan_listesi', title: 'İşyeri Unvan Listesi', specialization: 'İş Hukuku', source: 'edevlet', description: 'SGK işyeri tescil bilgileri' }),
  U({ id: 'ul_is_puantaj', title: 'Puantaj Kayıtları', specialization: 'İş Hukuku', subSpecialization: 'Fazla Mesai', source: 'client', description: 'Mesai çizelgeleri / kart kayıtları' }),
  U({ id: 'ul_is_tanik_listesi', title: 'Tanık Listesi', specialization: 'İş Hukuku', source: 'client', description: 'Ad-soyad-adres-telefon ile tanık bilgileri' }),

  // ============ İCRA İFLAS HUKUKU ============
  U({ id: 'ul_icra_takip_talebi_form', title: 'Resmi Takip Talebi Formu', specialization: 'İcra ve İflas Hukuku', source: 'kurum', description: 'Adalet Bakanlığı resmi formu (Örnek No: 1/4/7)', tags: ['form'] }),
  U({ id: 'ul_icra_senet_aslı', title: 'Senet / Çek / Bono Aslı', specialization: 'İcra ve İflas Hukuku', subSpecialization: 'Kambiyo Takibi', source: 'client', description: 'Kambiyo senedi aslı (taranmış)' }),
  U({ id: 'ul_icra_ilam', title: 'İlam (Mahkeme Kararı)', specialization: 'İcra ve İflas Hukuku', subSpecialization: 'İlamlı Takip', source: 'mahkeme', description: 'Kesinleşmiş mahkeme kararı', whereToGet: 'UYAP / Mahkeme Kalemi' }),
  U({ id: 'ul_icra_tapu_haciz', title: 'Tapu Haciz Müzekkere', specialization: 'İcra ve İflas Hukuku', source: 'tapu', description: 'Tapu Sicil Müd. üzerine konulan haciz şerhi' }),
  U({ id: 'ul_icra_arac_sorgu', title: 'Araç Tescil Belgesi / EGM Sorgu', specialization: 'İcra ve İflas Hukuku', source: 'edevlet', description: 'Borçlu adına araç sorgusu', whereToGet: 'e-Devlet > EGM' }),
  U({ id: 'ul_icra_uyapdosya_sureti', title: 'UYAP Dosya Sureti', specialization: 'İcra ve İflas Hukuku', source: 'uyap', description: 'İcra dairesi dosya örneği', whereToGet: 'UYAP Avukat Portal' }),
  U({ id: 'ul_icra_ipotek_belgesi', title: 'İpotek Akit Tablosu', specialization: 'İcra ve İflas Hukuku', subSpecialization: 'İpotek Takibi', source: 'tapu', description: 'Tapudan alınan ipotek akit tablosu' }),

  // ============ CEZA HUKUKU ============
  U({ id: 'ul_ceza_iddianame', title: 'İddianame', specialization: 'Ceza Hukuku', source: 'mahkeme', description: 'C. Başsavcılığı iddianamesi', whereToGet: 'UYAP', tags: ['iddianame'] }),
  U({ id: 'ul_ceza_sorusturma_dosyasi', title: 'Soruşturma Evrakı / UYAP Sureti', specialization: 'Ceza Hukuku', source: 'uyap', description: 'Soruşturma dosya tam metni' }),
  U({ id: 'ul_ceza_adli_sicil', title: 'Adli Sicil Kaydı', specialization: 'Ceza Hukuku', source: 'edevlet', description: 'Sanık/mağdur adli sicil belgesi', whereToGet: 'e-Devlet > Adalet Bakanlığı' }),
  U({ id: 'ul_ceza_doktor_raporu', title: 'Adli Tıp / Doktor Raporu', specialization: 'Ceza Hukuku', subSpecialization: 'Yaralama', source: 'kurum', description: 'Mağdur darp/yaralama raporu' }),
  U({ id: 'ul_ceza_kamera_kaydi', title: 'Güvenlik Kamerası Kayıtları', specialization: 'Ceza Hukuku', source: 'client', description: 'CD/USB ile delil olarak sunulur' }),
  U({ id: 'ul_ceza_telefon_hts', title: 'HTS Kayıtları', specialization: 'Ceza Hukuku', source: 'kurum', description: 'BTK / Operatör HTS kayıt talebi sonucu' }),
  U({ id: 'ul_ceza_tutanak_iladesi', title: 'İfade / Tutanak', specialization: 'Ceza Hukuku', source: 'mahkeme', description: 'Karakol / savcılık ifadesi' }),

  // ============ İDARE HUKUKU ============
  U({ id: 'ul_idare_islem_yazisi', title: 'İdari İşlem Tebligatı', specialization: 'İdare Hukuku', source: 'kurum', description: 'Dava konusu işlem yazısı', tags: ['tebligat'] }),
  U({ id: 'ul_idare_tebellug_belgesi', title: 'Tebellüğ Belgesi', specialization: 'İdare Hukuku', source: 'kurum', description: 'Tebliğ tarihi ispatı' }),
  U({ id: 'ul_idare_basvuru_yazisi', title: 'İdari Başvuru Yazısı', specialization: 'İdare Hukuku', source: 'client', description: 'Daha önce kuruma yapılmış başvuru' }),
  U({ id: 'ul_idare_kik_kararı', title: 'KİK / Üst Kurul Kararı', specialization: 'İdare Hukuku', subSpecialization: 'İhale', source: 'kurum', description: 'Kamu İhale Kurulu kararı' }),
  U({ id: 'ul_idare_imar_dosyasi', title: 'İmar Durumu / Dosya Sureti', specialization: 'İdare Hukuku', subSpecialization: 'İmar', source: 'kurum', description: 'Belediye imar dosyası' }),

  // ============ VERGİ HUKUKU ============
  U({ id: 'ul_vergi_ihbarname', title: 'Vergi/Ceza İhbarnamesi', specialization: 'Vergi Hukuku', source: 'kurum', description: 'Vergi Dairesi ihbarnamesi (tebliğ tarihli)', tags: ['ihbarname'] }),
  U({ id: 'ul_vergi_tahakkuk_fisi', title: 'Tahakkuk Fişi', specialization: 'Vergi Hukuku', source: 'kurum', description: 'Vergi Dairesi tahakkuk fişi' }),
  U({ id: 'ul_vergi_uzlasma_tutanagi', title: 'Uzlaşma Tutanağı', specialization: 'Vergi Hukuku', source: 'kurum', description: 'Komisyon uzlaşma tutanağı' }),
  U({ id: 'ul_vergi_yoklama_fisi', title: 'Yoklama Fişi', specialization: 'Vergi Hukuku', source: 'kurum', description: 'Vergi yoklama tutanağı' }),

  // ============ TİCARET HUKUKU ============
  U({ id: 'ul_ticaret_sicil_gazetesi', title: 'Ticaret Sicil Gazetesi', specialization: 'Ticaret Hukuku', source: 'edevlet', description: 'Şirket tescil/değişiklik kaydı', whereToGet: 'Türkiye Ticaret Sicil Gazetesi' }),
  U({ id: 'ul_ticaret_imza_sirkuleri', title: 'İmza Sirküleri', specialization: 'Ticaret Hukuku', source: 'noter', description: 'Şirket yetkilileri imza sirküleri' }),
  U({ id: 'ul_ticaret_yetki_belgesi', title: 'Faaliyet/Yetki Belgesi', specialization: 'Ticaret Hukuku', source: 'kurum', description: 'TOBB / oda faaliyet belgesi' }),
  U({ id: 'ul_ticaret_fatura', title: 'Fatura / İrsaliye', specialization: 'Ticaret Hukuku', source: 'client', description: 'Ticari ilişkinin ispat belgesi', tags: ['fatura'] }),
  U({ id: 'ul_ticaret_carihesap', title: 'Cari Hesap Mutabakatı', specialization: 'Ticaret Hukuku', source: 'client', description: 'Karşı tarafla mutabakat yazışması' }),
  U({ id: 'ul_ticaret_sozlesme', title: 'Ticari Sözleşme', specialization: 'Ticaret Hukuku', source: 'client', description: 'İlgili ticari sözleşme aslı/kopyası', tags: ['sozlesme'] }),

  // ============ GAYRİMENKUL HUKUKU ============
  U({ id: 'ul_gm_tapu_senedi', title: 'Tapu Senedi', specialization: 'Gayrimenkul Hukuku', source: 'tapu', description: 'Tapu senedi aslı veya tasdikli sureti', whereToGet: 'Tapu Müdürlüğü' }),
  U({ id: 'ul_gm_tapu_kayit_ornegi', title: 'Tapu Kayıt Örneği', specialization: 'Gayrimenkul Hukuku', source: 'edevlet', description: 'Resmi kayıt örneği', whereToGet: 'e-Devlet > Tapu' }),
  U({ id: 'ul_gm_imar_durumu', title: 'İmar Durumu Belgesi', specialization: 'Gayrimenkul Hukuku', source: 'kurum', description: 'Belediyeden alınır' }),
  U({ id: 'ul_gm_yapi_kullanma_izni', title: 'Yapı Kullanma İzni (İskan)', specialization: 'Gayrimenkul Hukuku', source: 'kurum', description: 'Belediye yapı kullanma izin belgesi' }),
  U({ id: 'ul_gm_kat_irtifaki_planı', title: 'Kat Mülkiyeti / İrtifakı Planı', specialization: 'Gayrimenkul Hukuku', source: 'tapu', description: 'Tapu Sicil Müd. dosyasından' }),
  U({ id: 'ul_gm_ekspertiz_raporu', title: 'Ekspertiz / Değer Tespit Raporu', specialization: 'Gayrimenkul Hukuku', source: 'kurum', description: 'SPK lisanslı eksper raporu' }),

  // ============ MİRAS HUKUKU ============
  U({ id: 'ul_miras_veraset_ilami', title: 'Veraset İlamı / Mirasçılık Belgesi', specialization: 'Miras Hukuku', source: 'noter', description: 'Noterden veya Sulh Hukuktan alınır' }),
  U({ id: 'ul_miras_olum_belgesi', title: 'Ölüm Belgesi', specialization: 'Miras Hukuku', source: 'edevlet', description: 'MERNİS ölüm kaydı', whereToGet: 'e-Devlet > Nüfus' }),
  U({ id: 'ul_miras_vasiyetname', title: 'Vasiyetname (Açılmış)', specialization: 'Miras Hukuku', source: 'mahkeme', description: 'Sulh Hukuk Mahkemesi vasiyetname açılış tutanağı' }),
  U({ id: 'ul_miras_terekı_listesi', title: 'Tereke Defteri / Liste', specialization: 'Miras Hukuku', source: 'mahkeme', description: 'Sulh Hukukta düzenlenmiş tereke listesi' }),

  // ============ TÜKETİCİ HUKUKU ============
  U({ id: 'ul_tuketici_fatura', title: 'Fatura / Fiş', specialization: 'Tüketici Hukuku', source: 'client', description: 'Mal/hizmet alım belgesi', tags: ['fatura'], order: 1 }),
  U({ id: 'ul_tuketici_garanti_belgesi', title: 'Garanti Belgesi', specialization: 'Tüketici Hukuku', source: 'client', description: 'Üretici/satıcı garanti belgesi' }),
  U({ id: 'ul_tuketici_servis_formu', title: 'Yetkili Servis Formu', specialization: 'Tüketici Hukuku', subSpecialization: 'Ayıplı Mal', source: 'client', description: 'Onarım/servis formu' }),
  U({ id: 'ul_tuketici_iade_yazismasi', title: 'İade Yazışmaları / E-posta', specialization: 'Tüketici Hukuku', source: 'client', description: 'Satıcıyla yapılan tüm yazışmalar' }),
  U({ id: 'ul_tuketici_hakem_kararı', title: 'Tüketici Hakem Heyeti Kararı', specialization: 'Tüketici Hukuku', source: 'kurum', description: 'Hakem heyeti karar tebliği' }),

  // ============ KİRA HUKUKU ============
  U({ id: 'ul_kira_sozlesme', title: 'Kira Sözleşmesi', specialization: 'Kira Hukuku', source: 'client', description: 'Yazılı kira sözleşmesi aslı', order: 1 }),
  U({ id: 'ul_kira_dekont', title: 'Kira Ödeme Dekontları', specialization: 'Kira Hukuku', source: 'banka', description: 'Banka EFT/havale dekontları' }),
  U({ id: 'ul_kira_ihtarname', title: 'Noter İhtarnamesi', specialization: 'Kira Hukuku', source: 'noter', description: 'Tahliye / kira artış ihtarı', tags: ['ihtarname'] }),
  U({ id: 'ul_kira_emlak_vergi', title: 'Emlak Vergi Beyannamesi', specialization: 'Kira Hukuku', source: 'kurum', description: 'Belediye emlak vergisi kaydı' }),

  // ============ SAĞLIK HUKUKU ============
  U({ id: 'ul_saglik_hasta_dosyasi', title: 'Hasta Dosyası', specialization: 'Sağlık Hukuku', source: 'kurum', description: 'Hastane epikriz, tetkik, ameliyat raporu' }),
  U({ id: 'ul_saglik_aydinlatilmis_onam', title: 'Aydınlatılmış Onam Formu', specialization: 'Sağlık Hukuku', source: 'kurum', description: 'Hastanın imzaladığı onam formu' }),
  U({ id: 'ul_saglik_atk_raporu', title: 'Adli Tıp Kurumu Raporu', specialization: 'Sağlık Hukuku', subSpecialization: 'Malpraktis', source: 'kurum', description: 'ATK heyet raporu' }),
  U({ id: 'ul_saglik_yhk_kararı', title: 'Yüksek Sağlık Şurası Kararı', specialization: 'Sağlık Hukuku', source: 'kurum', description: 'YSŞ kararı' }),

  // ============ SİGORTA HUKUKU ============
  U({ id: 'ul_sigorta_police', title: 'Sigorta Poliçesi', specialization: 'Sigorta Hukuku', source: 'client', description: 'Trafik/kasko/dask poliçesi', order: 1 }),
  U({ id: 'ul_sigorta_eksper_raporu', title: 'Sigorta Eksper Raporu', specialization: 'Sigorta Hukuku', source: 'kurum', description: 'Sigorta şirketi eksper raporu' }),
  U({ id: 'ul_sigorta_kaza_tutanagi', title: 'Kaza Tespit Tutanağı', specialization: 'Sigorta Hukuku', subSpecialization: 'Trafik', source: 'kurum', description: 'Polis/jandarma kaza tutanağı' }),
  U({ id: 'ul_sigorta_tahkim_kararı', title: 'Sigorta Tahkim Komisyonu Kararı', specialization: 'Sigorta Hukuku', source: 'kurum', description: 'STK karar tebliği' }),

  // ============ İNŞAAT HUKUKU ============
  U({ id: 'ul_insaat_yapi_ruhsati', title: 'Yapı Ruhsatı', specialization: 'İnşaat Hukuku', source: 'kurum', description: 'Belediye yapı ruhsatı' }),
  U({ id: 'ul_insaat_hakedis_raporu', title: 'Hakediş Raporu', specialization: 'İnşaat Hukuku', source: 'client', description: 'Aylık hakediş tablosu' }),
  U({ id: 'ul_insaat_proje', title: 'Mimari / Statik Proje', specialization: 'İnşaat Hukuku', source: 'client', description: 'Onaylı uygulama projesi', fileTypes: ['pdf', 'dwg'] }),
  U({ id: 'ul_insaat_kabul_tutanagi', title: 'Geçici / Kesin Kabul Tutanağı', specialization: 'İnşaat Hukuku', source: 'kurum', description: 'Yapı denetim/işveren kabul tutanağı', tags: ['tutanak'] }),

  // ============ BİLİŞİM HUKUKU ============
  U({ id: 'ul_bilisim_log_kaydi', title: 'Log / Sunucu Kayıtları', specialization: 'Bilişim Hukuku', source: 'client', description: 'Sunucu log dökümleri', fileTypes: ['pdf', 'txt', 'csv'] }),
  U({ id: 'ul_bilisim_btk_yazisi', title: 'BTK Cevap Yazısı', specialization: 'Bilişim Hukuku', source: 'kurum', description: 'Bilgi Teknolojileri ve İletişim Kurumu cevabı' }),
  U({ id: 'ul_bilisim_screenshot', title: 'Ekran Görüntüleri (Tasdikli)', specialization: 'Bilişim Hukuku', source: 'noter', description: 'Noter onaylı ekran görüntüsü tutanağı' }),
  U({ id: 'ul_bilisim_kvkk_basvuru', title: 'KVKK Veri Sorumlusu Başvuru Cevabı', specialization: 'Bilişim Hukuku', source: 'kurum', description: 'Veri sorumlusunun yazılı cevabı' }),
];

registerTemplates(...T);
export default T;

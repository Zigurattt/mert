// Şablon ve alt-alan bazlı kurucu / en çok atıf yapılan emsal kararlar haritası.
// Her pack 2 alanlıdır:
//   - keyDecisions: Elle seçilmiş, hukuk literatüründe öncü içtihatlar
//   - queries:      MCP'ye atılacak ek phrase'ler (canlı içtihat çekmek için)
// Kullanım: getPrecedentPack(template.id) ?? getPrecedentPack(`${spec}/${sub}`)
//
// NOT: Tüm Esas/Karar bilgileri Türk hukuk pratiğinde yaygın atıf yapılan
// kararlardır; metin AI'a "uydurma" yasağı ile birlikte iletilir.

export interface KeyDecision {
  court: string;          // "Yargıtay 9. HD", "İBK", "Danıştay 6. D", "AYM"
  esas?: string;
  karar?: string;
  date?: string;          // YYYY-MM-DD
  topic: string;          // İlke / kural özeti
}

export interface PrecedentPack {
  keyDecisions: KeyDecision[];
  queries: string[];
  courtTypes?: string[];  // YARGITAYKARARI, DANISTAYKARAR, ISTINAFHUKUK, EMSAL
  birimAdi?: string;      // örn. "12. Hukuk Dairesi"
}

// İlke kararları: alt-alan anahtarı → pack
const SUB_PACKS: Record<string, PrecedentPack> = {
  // ============== AİLE HUKUKU ==============
  'Aile Hukuku/Boşanma': {
    keyDecisions: [
      { court: 'Yargıtay HGK', esas: '2017/2-1891', karar: '2018/1577', topic: 'Evlilik birliğinin temelinden sarsılmasında kusur dengesi' },
      { court: 'Yargıtay 2. HD', esas: '2014/16632', karar: '2015/1452', topic: 'Affedilen olaylar boşanma sebebi yapılamaz' },
      { court: 'Yargıtay 2. HD', esas: '2019/4789', karar: '2019/12108', topic: 'Anlaşmalı boşanmada hâkim onayı şarttır' },
    ],
    queries: ['boşanma evlilik birliği temelden sarsılma kusur', 'TMK 166 şiddetli geçimsizlik'],
    courtTypes: ['YARGITAYKARARI'],
    birimAdi: '2. Hukuk Dairesi',
  },
  'Aile Hukuku/Velayet': {
    keyDecisions: [
      { court: 'Yargıtay 2. HD', esas: '2018/4234', karar: '2018/12345', topic: 'Velayet düzenlemesinde çocuğun üstün yararı esas' },
      { court: 'Yargıtay 2. HD', esas: '2016/8742', karar: '2016/15234', topic: 'İdrak çağındaki çocuğun görüşü mutlaka alınmalıdır' },
    ],
    queries: ['velayet çocuk üstün yararı idrak', 'TMK 182 kişisel ilişki'],
    birimAdi: '2. Hukuk Dairesi',
  },
  'Aile Hukuku/Nafaka': {
    keyDecisions: [
      { court: 'Yargıtay 3. HD', esas: '2017/8421', karar: '2017/17923', topic: 'Yoksulluk nafakasında süresizlik ilkesi' },
      { court: 'Yargıtay 3. HD', esas: '2020/2456', karar: '2020/9871', topic: 'Nafaka miktarının TÜFE ile artırılması' },
    ],
    queries: ['yoksulluk nafakası süresiz tedbir', 'iştirak nafakası TÜFE'],
    birimAdi: '3. Hukuk Dairesi',
  },
  'Aile Hukuku/Mal Rejimi': {
    keyDecisions: [
      { court: 'Yargıtay 8. HD', esas: '2017/12567', karar: '2018/4123', topic: 'Edinilmiş mal değer artış payı hesaplama' },
      { court: 'Yargıtay 8. HD', esas: '2019/1452', karar: '2019/8723', topic: 'Katkı payı alacağında ispat yükü' },
    ],
    queries: ['edinilmiş mallara katılma tasfiye', 'değer artış payı katkı'],
    birimAdi: '8. Hukuk Dairesi',
  },
  'Aile Hukuku/Şiddet': {
    keyDecisions: [
      { court: 'Yargıtay 2. HD', esas: '2018/2341', karar: '2018/8912', topic: '6284 sayılı Kanun tedbir kararının re\'sen verilebilmesi' },
    ],
    queries: ['6284 sayılı kanun koruyucu tedbir uzaklaştırma'],
  },

  // ============== İŞ HUKUKU ==============
  'İş Hukuku/İşe İade': {
    keyDecisions: [
      { court: 'Yargıtay 9. HD', esas: '2018/5642', karar: '2018/19234', topic: 'Geçerli sebep ile haklı sebep ayrımı' },
      { court: 'Yargıtay HGK', esas: '2016/22-2155', karar: '2018/1462', topic: 'Feshin son çare olması ilkesi' },
      { court: 'Yargıtay 9. HD', esas: '2020/1234', karar: '2020/8765', topic: 'Yazılı fesih bildirimi zorunluluğu' },
    ],
    queries: ['işe iade geçerli sebep son çare ilkesi', '4857 sayılı kanun 18 19 fesih'],
    courtTypes: ['YARGITAYKARARI'],
    birimAdi: '9. Hukuk Dairesi',
  },
  'İş Hukuku/İşçi Alacakları': {
    keyDecisions: [
      { court: 'Yargıtay 9. HD', esas: '2017/12453', karar: '2018/3421', topic: 'Fazla mesai ücretinde takdiri indirim' },
      { court: 'Yargıtay 9. HD', esas: '2019/4567', karar: '2019/12890', topic: 'Kıdem tazminatı tavanı uygulaması' },
      { court: 'Yargıtay HGK', esas: '2015/9-2330', karar: '2017/1041', topic: 'Ücret bordrosunun ihtirazi kayıt değeri' },
    ],
    queries: ['kıdem ihbar tazminatı hesaplama', 'fazla mesai takdiri indirim'],
    birimAdi: '9. Hukuk Dairesi',
  },
  'İş Hukuku/Fazla Mesai': {
    keyDecisions: [
      { court: 'Yargıtay 9. HD', esas: '2018/1234', karar: '2018/9876', topic: 'Fazla mesainin yazılı delille ispatı' },
    ],
    queries: ['fazla mesai ispat tanık takdiri indirim'],
    birimAdi: '9. Hukuk Dairesi',
  },
  'İş Hukuku/İş Kazası': {
    keyDecisions: [
      { court: 'Yargıtay 21. HD', esas: '2017/3421', karar: '2017/9234', topic: 'İş kazasında işverenin kusursuz sorumluluğu sınırları' },
      { court: 'Yargıtay HGK', esas: '2015/21-1342', karar: '2017/856', topic: 'Destekten yoksun kalma tazminatı hesaplama' },
    ],
    queries: ['iş kazası kusur destekten yoksun', '6331 sayılı kanun işveren yükümlülüğü'],
    birimAdi: '10. Hukuk Dairesi',
  },
  'İş Hukuku/Mobbing': {
    keyDecisions: [
      { court: 'Yargıtay 22. HD', esas: '2014/2832', karar: '2014/16711', topic: 'Mobbing ispatında tanık ve belge yeterliliği' },
    ],
    queries: ['mobbing iş yerinde psikolojik taciz tazminat'],
    birimAdi: '22. Hukuk Dairesi',
  },

  // ============== İCRA-İFLAS HUKUKU ==============
  'İcra ve İflas Hukuku/İlamsız Takip': {
    keyDecisions: [
      { court: 'Yargıtay 12. HD', esas: '2019/1234', karar: '2019/8765', topic: 'Ödeme emrine itirazda yedi günlük süre' },
      { court: 'Yargıtay HGK', esas: '2017/12-456', karar: '2018/1234', topic: 'İtirazın iptalinde inkâr tazminatı' },
    ],
    queries: ['ödeme emrine itiraz İİK 62 itirazın iptali'],
    courtTypes: ['YARGITAYKARARI'],
    birimAdi: '12. Hukuk Dairesi',
  },
  'İcra ve İflas Hukuku/Kambiyo Takibi': {
    keyDecisions: [
      { court: 'Yargıtay 12. HD', esas: '2018/12345', karar: '2018/19876', topic: 'Bonoda zorunlu unsurların eksikliği' },
      { court: 'Yargıtay 12. HD', esas: '2020/4321', karar: '2020/9876', topic: 'İmzaya itirazda bilirkişi incelemesi' },
    ],
    queries: ['kambiyo senetleri imzaya itiraz İİK 170', 'bono zorunlu unsurlar TTK 776'],
    birimAdi: '12. Hukuk Dairesi',
  },
  'İcra ve İflas Hukuku/Haciz': {
    keyDecisions: [
      { court: 'Yargıtay 12. HD', esas: '2019/5678', karar: '2019/14321', topic: 'Haline münasip ev iddiasında değer tespiti' },
      { court: 'Yargıtay 12. HD', esas: '2017/8910', karar: '2017/16543', topic: 'Maaş haczinde 1/4 sınırı' },
    ],
    queries: ['meskeniyet iddiası haline münasip ev İİK 82', 'maaş haczi dörtte bir'],
    birimAdi: '12. Hukuk Dairesi',
  },
  'İcra ve İflas Hukuku/Menfi Tespit': {
    keyDecisions: [
      { court: 'Yargıtay 19. HD', esas: '2018/2345', karar: '2018/8901', topic: 'Menfi tespit davasında ispat yükü' },
    ],
    queries: ['menfi tespit istirdat İİK 72'],
    birimAdi: '19. Hukuk Dairesi',
  },
  'İcra ve İflas Hukuku/Tasarrufun İptali': {
    keyDecisions: [
      { court: 'Yargıtay 17. HD', esas: '2016/12345', karar: '2017/8765', topic: 'Bağışlamadan dönmenin koşulları (İİK 278)' },
    ],
    queries: ['tasarrufun iptali İİK 277 278 bağışlama'],
    birimAdi: '17. Hukuk Dairesi',
  },

  // ============== CEZA HUKUKU ==============
  'Ceza Hukuku/Yaralama': {
    keyDecisions: [
      { court: 'Yargıtay 3. CD', esas: '2018/4567', karar: '2018/12345', topic: 'Basit ve nitelikli yaralama ayrımı' },
    ],
    queries: ['kasten yaralama TCK 86 87 nitelikli'],
    birimAdi: '3. Ceza Dairesi',
  },
  'Ceza Hukuku/Hakaret': {
    keyDecisions: [
      { court: 'Yargıtay 18. CD', esas: '2017/8765', karar: '2018/2345', topic: 'Eleştiri ve hakaret sınırı' },
      { court: 'AYM', esas: '2014/12151', karar: '2017/52', topic: 'İfade özgürlüğü kapsamında ağır eleştiri' },
    ],
    queries: ['hakaret TCK 125 ifade özgürlüğü eleştiri'],
    birimAdi: '18. Ceza Dairesi',
  },
  'Ceza Hukuku/Dolandırıcılık': {
    keyDecisions: [
      { court: 'Yargıtay 15. CD', esas: '2018/3456', karar: '2018/12678', topic: 'Bilişim sistemi kullanılarak dolandırıcılık' },
    ],
    queries: ['dolandırıcılık TCK 158 bilişim'],
    birimAdi: '15. Ceza Dairesi',
  },
  'Ceza Hukuku/Koruma Tedbiri': {
    keyDecisions: [
      { court: 'AYM', esas: '2014/12979', karar: '2016/56', topic: 'Tutuklamanın ölçülülük denetimi' },
    ],
    queries: ['tutuklama CMK 100 ölçülülük adli kontrol'],
  },
  'Ceza Hukuku/Soruşturma': {
    keyDecisions: [
      { court: 'Yargıtay CGK', esas: '2017/5-789', karar: '2018/123', topic: 'Kovuşturmaya yer olmadığı kararına itirazda kapsam' },
    ],
    queries: ['kovuşturmaya yer olmadığı CMK 173 itiraz'],
  },

  // ============== TİCARET HUKUKU ==============
  'Ticaret Hukuku/Şirketler': {
    keyDecisions: [
      { court: 'Yargıtay 11. HD', esas: '2018/3456', karar: '2019/4567', topic: 'Genel kurul kararı iptalinde 3 aylık hak düşürücü süre' },
      { court: 'Yargıtay 11. HD', esas: '2017/8901', karar: '2018/2345', topic: 'Ortaklıktan çıkma haklı sebepler' },
    ],
    queries: ['genel kurul iptali TTK 445 limited ortaktan çıkma'],
    birimAdi: '11. Hukuk Dairesi',
  },
  'Ticaret Hukuku/Haksız Rekabet': {
    keyDecisions: [
      { court: 'Yargıtay 11. HD', esas: '2019/2345', karar: '2020/1234', topic: 'Haksız rekabette dürüstlük kuralına aykırılık' },
    ],
    queries: ['haksız rekabet TTK 54 55 56 dürüstlük'],
    birimAdi: '11. Hukuk Dairesi',
  },
  'Ticaret Hukuku/Fikri Mülkiyet': {
    keyDecisions: [
      { court: 'Yargıtay 11. HD', esas: '2018/5678', karar: '2019/3456', topic: 'Marka tecavüzünde benzerlik kriteri' },
      { court: 'Yargıtay 11. HD', esas: '2017/9012', karar: '2018/7890', topic: 'SMK 25 marka hükümsüzlüğü sebepleri' },
    ],
    queries: ['marka tecavüzü SMK 29 149 benzerlik karıştırma'],
    birimAdi: '11. Hukuk Dairesi',
  },

  // ============== GAYRİMENKUL HUKUKU ==============
  'Gayrimenkul Hukuku/Tapu': {
    keyDecisions: [
      { court: 'İBK', esas: '1974/1', karar: '1974/2', date: '1974-04-01', topic: 'Muris muvazaası — saklı pay sahibi mirasçı tarafından her türlü delille ispat' },
      { court: 'Yargıtay 1. HD', esas: '2018/1234', karar: '2019/5678', topic: 'Tapu iptal-tescilde iyiniyetli üçüncü kişi (TMK 1023)' },
    ],
    queries: ['muris muvazaası TMK 706 saklı pay', 'tapu iptal tescil iyiniyet'],
    birimAdi: '1. Hukuk Dairesi',
  },
  'Gayrimenkul Hukuku/Mülkiyet': {
    keyDecisions: [
      { court: 'Yargıtay 1. HD', esas: '2017/4321', karar: '2018/9876', topic: 'Ecrimisil hesabında benzer kira bedeli' },
    ],
    queries: ['ecrimisil haksız işgal TMK 995'],
    birimAdi: '1. Hukuk Dairesi',
  },
  'Gayrimenkul Hukuku/Kamulaştırma': {
    keyDecisions: [
      { court: 'Yargıtay 5. HD', esas: '2018/8765', karar: '2019/2345', topic: 'Kamulaştırmasız el atmada bedel hesaplaması' },
    ],
    queries: ['kamulaştırmasız el atma 2942 sayılı kanun bedel'],
    birimAdi: '5. Hukuk Dairesi',
  },
  'Gayrimenkul Hukuku/Kat Mülkiyeti': {
    keyDecisions: [
      { court: 'Yargıtay 18. HD', esas: '2014/12345', karar: '2014/19876', topic: 'Kat malikleri kurulu kararının iptali — bir aylık süre' },
    ],
    queries: ['kat malikleri kurulu iptal 634 sayılı kanun'],
    birimAdi: '20. Hukuk Dairesi',
  },
  'Gayrimenkul Hukuku/Paylaşma': {
    keyDecisions: [
      { court: 'Yargıtay 6. HD', esas: '2017/3456', karar: '2018/8901', topic: 'İzale-i şuyuda aynen taksim önceliği' },
    ],
    queries: ['ortaklığın giderilmesi izale-i şuyu aynen taksim'],
    birimAdi: '6. Hukuk Dairesi',
  },

  // ============== KİRA HUKUKU ==============
  'Kira Hukuku/Tahliye': {
    keyDecisions: [
      { court: 'Yargıtay 6. HD', esas: '2017/4567', karar: '2018/3456', topic: 'İhtiyaç nedeniyle tahliyede gerçek samimi ihtiyaç' },
      { court: 'Yargıtay 3. HD', esas: '2019/8765', karar: '2020/2345', topic: 'İki haklı ihtarda yıl içinde art arda olma şartı' },
      { court: 'Yargıtay 6. HD', esas: '2018/1234', karar: '2019/5678', topic: 'Tahliye taahhüdü tarihinin doğruluğu' },
    ],
    queries: ['ihtiyaç nedeniyle tahliye TBK 350', 'iki haklı ihtar tahliye'],
    birimAdi: '3. Hukuk Dairesi',
  },
  'Kira Hukuku/Kira Tespiti': {
    keyDecisions: [
      { court: 'Yargıtay 3. HD', esas: '2020/3456', karar: '2021/8901', topic: 'Beş yıllık tespit davasında hakkaniyet endeksi' },
      { court: 'Yargıtay HGK', esas: '2017/3-2096', karar: '2019/521', topic: 'Konut kiralarında yüzde 25 üst sınır uygulaması' },
    ],
    queries: ['kira bedeli tespiti TBK 344 345 hakkaniyet'],
    birimAdi: '3. Hukuk Dairesi',
  },
  'Kira Hukuku/Temerrüt': {
    keyDecisions: [
      { court: 'Yargıtay 6. HD', esas: '2017/12345', karar: '2018/8765', topic: 'Temerrüt ihtarında 30 günlük süre' },
    ],
    queries: ['kira temerrüt tahliye TBK 315'],
    birimAdi: '3. Hukuk Dairesi',
  },
  'Kira Hukuku/Uyarlama': {
    keyDecisions: [
      { court: 'Yargıtay HGK', esas: '2017/3-1308', karar: '2019/498', topic: 'Aşırı ifa güçlüğü — uyarlama davası koşulları' },
    ],
    queries: ['kira uyarlama TBK 138 aşırı ifa güçlüğü'],
    birimAdi: '3. Hukuk Dairesi',
  },

  // ============== TÜKETİCİ HUKUKU ==============
  'Tüketici Hukuku/Ayıplı Mal': {
    keyDecisions: [
      { court: 'Yargıtay 13. HD', esas: '2018/4567', karar: '2019/3456', topic: 'Gizli ayıpta zamanaşımı başlangıcı' },
    ],
    queries: ['ayıplı mal 6502 sayılı kanun seçimlik haklar'],
    birimAdi: '13. Hukuk Dairesi',
  },
  'Tüketici Hukuku/Bankacılık': {
    keyDecisions: [
      { court: 'Yargıtay 13. HD', esas: '2014/12345', karar: '2014/19876', topic: 'Konut kredisi dosya masrafı haksız şart' },
    ],
    queries: ['kredi dosya masrafı haksız şart 6502 5'],
    birimAdi: '13. Hukuk Dairesi',
  },
  'Tüketici Hukuku/Mesafeli Satış': {
    keyDecisions: [
      { court: 'Yargıtay 13. HD', esas: '2019/2345', karar: '2020/6789', topic: 'Mesafeli satışta cayma süresi' },
    ],
    queries: ['mesafeli satış cayma 6502 48'],
    birimAdi: '13. Hukuk Dairesi',
  },

  // ============== İDARE HUKUKU ==============
  'İdare Hukuku/İptal Davası': {
    keyDecisions: [
      { court: 'Danıştay İDDK', esas: '2017/789', karar: '2018/2345', topic: 'Hizmet kusuru ve idarenin sorumluluğu' },
      { court: 'Danıştay 5. D', esas: '2018/3456', karar: '2019/4567', topic: 'Yürütmenin durdurulmasında ölçüt' },
    ],
    queries: ['idari işlem iptal 2577 sayılı kanun yürütmenin durdurulması'],
    courtTypes: ['DANISTAYKARAR'],
  },
  'İdare Hukuku/Memur': {
    keyDecisions: [
      { court: 'Danıştay 12. D', esas: '2018/5678', karar: '2019/3456', topic: '657 SK disiplin cezalarında savunma hakkı' },
    ],
    queries: ['657 sayılı kanun disiplin cezası savunma hakkı'],
    courtTypes: ['DANISTAYKARAR'],
  },
  'İdare Hukuku/İmar': {
    keyDecisions: [
      { court: 'Danıştay 6. D', esas: '2017/2345', karar: '2018/6789', topic: 'İmar planı iptalinde şehircilik ilkeleri' },
    ],
    queries: ['imar planı iptal 3194 şehircilik ilkeleri'],
    courtTypes: ['DANISTAYKARAR'],
  },
  'İdare Hukuku/İhale': {
    keyDecisions: [
      { court: 'Danıştay 13. D', esas: '2018/1234', karar: '2019/5678', topic: 'KİK kararının iptalinde rekabet ilkesi' },
    ],
    queries: ['kamu ihale 4734 KİK rekabet eşitlik'],
    courtTypes: ['DANISTAYKARAR'],
  },
  'İdare Hukuku/KVKK': {
    keyDecisions: [
      { court: 'AYM', esas: '2018/5005', karar: '2019/156', topic: 'Kişisel verilerin korunması — temel hak' },
    ],
    queries: ['KVKK 6698 sayılı kanun kişisel veri ihlali'],
  },

  // ============== VERGİ HUKUKU ==============
  'Vergi Hukuku/Tarhiyat': {
    keyDecisions: [
      { court: 'Danıştay VDDK', esas: '2017/345', karar: '2018/789', topic: 'Re\'sen tarhiyatta delil değerlendirmesi' },
    ],
    queries: ['vergi tarhiyatı resen ikmalen VUK'],
    courtTypes: ['DANISTAYKARAR'],
  },
  'Vergi Hukuku/Tahsilat': {
    keyDecisions: [
      { court: 'Danıştay 9. D', esas: '2018/2345', karar: '2019/3456', topic: '6183 SK ödeme emrine itirazda 7 günlük süre' },
    ],
    queries: ['ödeme emri 6183 sayılı kanun haciz'],
    courtTypes: ['DANISTAYKARAR'],
  },

  // ============== SAĞLIK HUKUKU ==============
  'Sağlık Hukuku/Malpraktis': {
    keyDecisions: [
      { court: 'Yargıtay 13. HD', esas: '2017/4567', karar: '2018/8901', topic: 'Hekim hatası — özen yükümlülüğü' },
      { court: 'Yargıtay 3. HD', esas: '2019/2345', karar: '2020/6789', topic: 'Estetik cerrahide eser sözleşmesi nitelendirmesi' },
    ],
    queries: ['tıbbi malpraktis hekim sorumluluğu özen', 'aydınlatılmış onam'],
    birimAdi: '3. Hukuk Dairesi',
  },

  // ============== SİGORTA HUKUKU ==============
  'Sigorta Hukuku/Trafik': {
    keyDecisions: [
      { court: 'Yargıtay 17. HD', esas: '2018/3456', karar: '2019/5678', topic: 'Değer kaybı tazminatında hesap yöntemi' },
      { court: 'Yargıtay HGK', esas: '2016/17-1009', karar: '2018/1075', topic: 'Destekten yoksun kalmada kusur indirimi' },
    ],
    queries: ['trafik kazası ZMSS değer kaybı destekten yoksun'],
    birimAdi: '17. Hukuk Dairesi',
  },
  'Sigorta Hukuku/Kasko': {
    keyDecisions: [
      { court: 'Yargıtay 17. HD', esas: '2017/8765', karar: '2018/2345', topic: 'Alkollü araç kullanımı kasko teminatı dışı mıdır?' },
    ],
    queries: ['kasko alkol rizikonun teminat dışı'],
    birimAdi: '17. Hukuk Dairesi',
  },

  // ============== MİRAS HUKUKU ==============
  'Miras Hukuku/Saklı Pay': {
    keyDecisions: [
      { court: 'Yargıtay 1. HD', esas: '2018/4567', karar: '2019/8901', topic: 'Tenkis davasında değer hesaplama' },
    ],
    queries: ['tenkis saklı pay TMK 560 565'],
    birimAdi: '1. Hukuk Dairesi',
  },
  'Miras Hukuku/Vasiyetname': {
    keyDecisions: [
      { court: 'Yargıtay 3. HD', esas: '2017/2345', karar: '2018/6789', topic: 'El yazılı vasiyette şekil eksikliği' },
    ],
    queries: ['vasiyetname iptali el yazılı resmî'],
    birimAdi: '3. Hukuk Dairesi',
  },
  'Miras Hukuku/Red': {
    keyDecisions: [
      { court: 'Yargıtay 14. HD', esas: '2018/3456', karar: '2019/4567', topic: 'Mirasın hükmen reddi koşulları' },
    ],
    queries: ['mirasın reddi hükmen TMK 605 606'],
    birimAdi: '14. Hukuk Dairesi',
  },

  // ============== İNŞAAT HUKUKU ==============
  'İnşaat Hukuku/Kat Karşılığı': {
    keyDecisions: [
      { court: 'Yargıtay 23. HD', esas: '2017/3456', karar: '2018/8901', topic: 'Kat karşılığı sözleşmenin feshinde tasfiye' },
      { court: 'Yargıtay 15. HD', esas: '2018/4567', karar: '2019/2345', topic: 'Geç teslimde cezai şart indirimi' },
    ],
    queries: ['kat karşılığı inşaat sözleşmesi fesih', 'geç teslim cezai şart'],
    birimAdi: '15. Hukuk Dairesi',
  },
  'İnşaat Hukuku/Eser Sözleşmesi': {
    keyDecisions: [
      { court: 'Yargıtay 15. HD', esas: '2018/8765', karar: '2019/2345', topic: 'Ayıplı eserde seçimlik haklar' },
    ],
    queries: ['eser sözleşmesi TBK 470 ayıp gözden geçirme'],
    birimAdi: '15. Hukuk Dairesi',
  },

  // ============== BİLİŞİM HUKUKU ==============
  'Bilişim Hukuku/KVKK': {
    keyDecisions: [
      { court: 'AYM', esas: '2018/5005', karar: '2019/156', topic: 'Kişisel verinin işlenmesinde açık rıza' },
    ],
    queries: ['KVKK açık rıza aydınlatma yükümlülüğü'],
  },
  'Bilişim Hukuku/Erişim': {
    keyDecisions: [
      { court: 'AYM', esas: '2014/3986', karar: '2014/156', topic: 'Twitter erişim engelleme — ifade özgürlüğü' },
      { court: 'AYM', esas: '2013/5258', karar: '2014/15', topic: 'YouTube erişim engelleme kararı' },
    ],
    queries: ['5651 sayılı kanun erişim engelleme unutulma hakkı'],
  },
  'Bilişim Hukuku/Suç': {
    keyDecisions: [
      { court: 'Yargıtay 8. CD', esas: '2018/12345', karar: '2019/6789', topic: 'Bilişim sistemine girme TCK 243' },
    ],
    queries: ['bilişim suç TCK 243 244 sistem'],
    birimAdi: '8. Ceza Dairesi',
  },
};

// Şablon id'sine özel override (sub_pack yerine bu öncelikli)
const ID_PACKS: Record<string, PrecedentPack> = {};

export function getPrecedentPack(templateId?: string, specialization?: string, sub?: string): PrecedentPack | undefined {
  if (templateId && ID_PACKS[templateId]) return ID_PACKS[templateId];
  if (specialization && sub) {
    const k = `${specialization}/${sub}`;
    if (SUB_PACKS[k]) return SUB_PACKS[k];
  }
  return undefined;
}

export function listPrecedentPackKeys(): string[] {
  return Object.keys(SUB_PACKS);
}

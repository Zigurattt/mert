/**
 * HUKUKİ YOL HARİTASI MOTORU (Deterministik / AI'sız)
 *
 * Müvekkilin seçtiği uzmanlık + alt-hizmet kombinasyonuna göre:
 *   - görevli mahkeme
 *   - 2026 AAÜT asgari ücreti (sadece bilgilendirme — gerçek tutar avukat görüşmesinde)
 *   - tahmini süre
 *   - sonraki adımlar
 *   - önerilen uzmanlık (avukat arama yönlendirmesi)
 *
 * TBB Madde 7 uyumlu: avukat ismi, başarı vaadi, fiyat tahmini YOK.
 * Tüm rakamlar AAÜT alt sınırı, "asgari" olarak etiketlenmiş.
 */

import { AAUT_LOOKUP } from "@/lib/marketplace/aautLookup";

export interface RoadmapResult {
  caseType: string;              // "İş Hukuku - Kıdem Tazminatı"
  competentCourt: string;        // "İş Mahkemesi"
  aautMinimum: number;           // 45000
  estimatedDurationMonths: string; // "8-14 ay"
  nextSteps: string[];           // ["Arabulucuya başvurun (zorunlu)", ...]
  recommendedSpecialization: string; // "İş Hukuku" (avukat arama filtresi)
  warnings?: string[];           // ["Hak düşürücü süre: 5 yıl"]
}

interface SubServiceRoadmap {
  court: string;
  durationMonths: string;
  nextSteps: string[];
  warnings?: string[];
}

/**
 * Uzmanlık → varsayılan yol haritası (alt-hizmet seçilmediğinde fallback)
 */
const DEFAULT_BY_SPECIALIZATION: Record<string, SubServiceRoadmap> = {
  "Aile Hukuku": {
    court: "Aile Mahkemesi",
    durationMonths: "6-18 ay",
    nextSteps: [
      "Nüfus kayıt örneği ve evlilik cüzdanı temin edin",
      "Mal varlığı dökümünü hazırlayın",
      "Tanık listesi oluşturun (boşanma davalarında kritik)",
      "Stratejik görüşmede dava türünü (anlaşmalı/çekişmeli) belirleyin",
    ],
    warnings: ["Anlaşmalı boşanmada her iki tarafın anlaşması şart"],
  },
  "İş Hukuku": {
    court: "İş Mahkemesi",
    durationMonths: "8-14 ay",
    nextSteps: [
      "Arabulucuya başvuru ZORUNLU (dava şartı, 2 hafta süreç)",
      "İş sözleşmesi, bordro, SGK hizmet dökümü hazırlayın",
      "Fesih bildirim tebligatlarını saklayın",
      "Stratejik görüşmede hak kaybı süresini netleştirin",
    ],
    warnings: ["Kıdem-ihbar için 5 yıl, fazla mesai için 5 yıl zamanaşımı"],
  },
  "Ceza Hukuku": {
    court: "Asliye Ceza / Ağır Ceza Mahkemesi",
    durationMonths: "12-36 ay",
    nextSteps: [
      "Sanıksanız ifade hakkınızı kullanmadan avukatla görüşün",
      "Şikayetçi/mağdursanız delilleri (mesaj, görüntü, tanık) toplayın",
      "Adli sicil ve arşiv kaydı çıkarın",
      "Stratejik görüşmede uzlaştırma kapsamına girip girmediğinizi öğrenin",
    ],
    warnings: ["Bazı suçlarda şikayet için 6 ay süre"],
  },
  "Ağır Ceza": {
    court: "Ağır Ceza Mahkemesi",
    durationMonths: "18-48 ay",
    nextSteps: [
      "TUTUKLAMA / GÖZALTI durumunda 24 saat içinde avukat bulun",
      "Hiçbir ifadeyi avukatsız vermeyin",
      "İddianame ve dosya örneği talep edin",
      "Stratejik görüşmede bağımsız delil toplama planı yapın",
    ],
    warnings: ["Ağır cezalık suçlarda zorunlu müdafilik mevcuttur"],
  },
  "İcra İflas Hukuku": {
    court: "İcra Mahkemesi",
    durationMonths: "3-9 ay",
    nextSteps: [
      "Ödeme/icra emrini tebliğden itibaren 7 gün içinde itiraz edebilirsiniz",
      "Borçlu/alacaklı belgelerini (senet, fatura, sözleşme) hazırlayın",
      "Mal beyanı için 7 günlük süreyi kaçırmayın",
      "Stratejik görüşmede hacze itiraz veya istihkak yolunu değerlendirin",
    ],
    warnings: ["İtiraz süresi geçirilirse takip kesinleşir"],
  },
  "Ticaret Hukuku": {
    court: "Asliye Ticaret Mahkemesi",
    durationMonths: "10-24 ay",
    nextSteps: [
      "Arabuluculuk ZORUNLU (ticari uyuşmazlıklarda dava şartı)",
      "Ticari defterler, faturalar, sözleşmeler ve cari hesap özetleri",
      "Karşı tarafın MERSİS / vergi numarası bilgisi",
      "Stratejik görüşmede TBK / TTK hangi kanun uygulanır netleşir",
    ],
  },
  "Gayrimenkul Hukuku": {
    court: "Asliye Hukuk / Sulh Hukuk Mahkemesi",
    durationMonths: "12-30 ay",
    nextSteps: [
      "Tapu kaydı, kadastro paftası, çap belgesi temin edin",
      "Eski tapu örnekleri (zincirini gösterir) hazırlayın",
      "Bilirkişi raporu için ön hazırlık yapın",
      "Stratejik görüşmede ihtiyati tedbir gerekip gerekmediğini öğrenin",
    ],
    warnings: ["Tapu iptali davalarında 10 yıl zamanaşımı"],
  },
  "Miras Hukuku": {
    court: "Sulh Hukuk Mahkemesi",
    durationMonths: "8-18 ay",
    nextSteps: [
      "Mirasçılık belgesi (veraset ilamı) çıkarın",
      "Murisin mal varlığı dökümünü (tapu, banka, araç) hazırlayın",
      "Vasiyetname varsa açılması için sulh hukuka başvurun",
      "Stratejik görüşmede tenkis veya mal paylaşımı yolunu seçin",
    ],
  },
  "Tüketici": {
    court: "Tüketici Hakem Heyeti / Tüketici Mahkemesi",
    durationMonths: "2-6 ay",
    nextSteps: [
      "104.000 TL altındaki uyuşmazlıklar için ÖNCE Tüketici Hakem Heyeti",
      "Fatura, garanti belgesi, sözleşme ve yazışmaları toplayın",
      "Online başvuru: tuketici.ticaret.gov.tr",
      "Stratejik görüşmede ayıplı mal/hizmet ayrımı netleşir",
    ],
  },
  "Vergi Hukuku": {
    court: "Vergi Mahkemesi",
    durationMonths: "8-20 ay",
    nextSteps: [
      "Vergi/ceza ihbarnamesini tebliğden itibaren 30 gün içinde dava açın",
      "Uzlaşma yolunu (tarhiyat öncesi/sonrası) değerlendirin",
      "Yoklama, takdir komisyonu kararı, beyanname suretleri",
      "Stratejik görüşmede yürütmeyi durdurma talebi ele alınır",
    ],
    warnings: ["30 günlük dava açma süresi kesindir"],
  },
  "İdare Hukuku": {
    court: "İdare Mahkemesi",
    durationMonths: "10-24 ay",
    nextSteps: [
      "İdari işlemin tebliğinden itibaren 60 gün içinde dava açılmalı",
      "İptal davası mı, tam yargı davası mı netleştirilmeli",
      "İşlemi yapan idarenin kararı ve dayanak mevzuat",
      "Stratejik görüşmede yürütmeyi durdurma kararı talep edilebilir",
    ],
    warnings: ["60 günlük dava süresi hak düşürücüdür"],
  },
  "Sigorta Hukuku": {
    court: "Tüketici Mahkemesi / Asliye Ticaret Mahkemesi",
    durationMonths: "6-15 ay",
    nextSteps: [
      "Önce SİGORTA TAHKİM KOMİSYONU'na başvurun (zorunlu değil ama hızlı)",
      "Poliçe, ekspertiz raporu, hasar dosyası hazırlayın",
      "Sigortacının red/eksik ödeme yazışması",
      "Stratejik görüşmede aktüer hesabı yaptırılır",
    ],
  },
  "İnşaat Hukuku": {
    court: "Asliye Hukuk / Asliye Ticaret Mahkemesi",
    durationMonths: "12-30 ay",
    nextSteps: [
      "Kat karşılığı/eser sözleşmesi, ruhsat ve iskan belgeleri",
      "Yapı denetim raporları ve teknik bilirkişi raporu hazırlığı",
      "Müteahhit ile yazışmalar (ihtarname, e-posta, mesaj)",
      "Stratejik görüşmede ayıba karşı tekeffül süresine bakılır",
    ],
    warnings: ["Gizli ayıplar için 5 yıl, ağır kusur için 20 yıl"],
  },
  "Bilişim Hukuku": {
    court: "Asliye Ceza / Asliye Hukuk Mahkemesi",
    durationMonths: "6-18 ay",
    nextSteps: [
      "Dijital delilleri (ekran görüntüsü, log, e-posta) NOTERLE TESPİT ettirin",
      "KVKK ihlali varsa Kişisel Verileri Koruma Kurumu'na başvurun",
      "Domain, hosting, sosyal medya hesap bilgileri",
      "Stratejik görüşmede içeriğin kaldırılması (URL bazlı) yolu netleşir",
    ],
  },
  "Tıbbi Malpraktis": {
    court: "Asliye Hukuk Mahkemesi",
    durationMonths: "18-36 ay",
    nextSteps: [
      "Tüm tıbbi kayıtları (epikriz, tahlil, görüntüleme) noter onaylı alın",
      "Adli Tıp Kurumu'ndan / üniversiteden bilirkişi raporu alınacak",
      "Şikayet için Sağlık Bakanlığı'na paralel başvuru yapılabilir",
      "Stratejik görüşmede tazminat kalemleri (maddi/manevi/destekten yoksun) belirlenir",
    ],
    warnings: ["Tıbbi malpraktis için 5 yıl + 10 yıl ek süre"],
  },
  "Fikri Sınai Haklar": {
    court: "Fikri ve Sınai Haklar Hukuk / Ceza Mahkemesi",
    durationMonths: "12-24 ay",
    nextSteps: [
      "Marka/patent/tasarım tescil belgelerini hazırlayın",
      "İhlal delillerini (ürün, satış, reklam) noter tespiti yapın",
      "Ön ihtiyati tedbir + delil tespiti talep edilebilir",
      "Stratejik görüşmede TPMK itiraz veya hükümsüzlük yolu netleşir",
    ],
  },
  "Tüketici Hukuku": {
    court: "Tüketici Hakem Heyeti / Tüketici Mahkemesi",
    durationMonths: "2-6 ay",
    nextSteps: [
      "104.000 TL altındaki uyuşmazlıklar için ÖNCE Tüketici Hakem Heyeti zorunlu",
      "Fatura, garanti belgesi, sözleşme ve yazışmaları toplayın",
      "Online başvuru: tuketici.ticaret.gov.tr veya e-Devlet",
      "Stratejik görüşmede ayıplı mal/hizmet ve cayma hakkı netleşir",
    ],
    warnings: ["Ayıplı mal için 2 yıl, gizli ayıp için 5 yıl"],
  },
  "Medeni Hukuk": {
    court: "Asliye Hukuk Mahkemesi",
    durationMonths: "8-20 ay",
    nextSteps: [
      "Uyuşmazlığa konu sözleşme, tapu veya kişisel statü belgelerini hazırlayın",
      "Tanık ve yazışma delillerini düzenleyin",
      "Stratejik görüşmede dava türü (tespit, eda, inşai) netleşir",
      "Arabuluculuk uygulanabilir mi değerlendirilir",
    ],
  },
  "İdare Hukuku": {
    court: "İdare Mahkemesi",
    durationMonths: "10-24 ay",
    nextSteps: [
      "İdari işlemin tebliğinden itibaren 60 gün içinde dava açılmalı",
      "İptal davası mı, tam yargı davası mı netleştirilmeli",
      "İşlemi yapan idarenin kararı ve dayanak mevzuat",
      "Stratejik görüşmede yürütmeyi durdurma kararı talep edilebilir",
    ],
    warnings: ["60 günlük dava süresi hak düşürücüdür"],
  },
  "Anayasa Hukuku": {
    court: "Anayasa Mahkemesi (Bireysel Başvuru)",
    durationMonths: "12-36 ay",
    nextSteps: [
      "Tüm iç hukuk yollarının tüketildiğine dair karar örnekleri",
      "Hangi anayasal hakkın ihlal edildiği netleştirilmeli",
      "İhlal kararından itibaren 30 gün içinde başvuru zorunludur",
      "Stratejik görüşmede AİHM yolu da paralel değerlendirilir",
    ],
    warnings: ["30 günlük başvuru süresi kesindir"],
  },
  "İnsan Hakları": {
    court: "Anayasa Mahkemesi / AİHM",
    durationMonths: "24-60 ay",
    nextSteps: [
      "İç hukuk yolları tüketilmeli (Yargıtay/Danıştay sonuna kadar)",
      "AİHM başvurusu için 4 ay süre (kesinleşen karardan itibaren)",
      "İhlal edilen sözleşme maddesi (5, 6, 8, 10 vb.) netleştirilmeli",
      "Stratejik görüşmede pilot karar emsalleri taranır",
    ],
  },
  "Sağlık Hukuku": {
    court: "Asliye Hukuk / İdare Mahkemesi",
    durationMonths: "18-36 ay",
    nextSteps: [
      "Hasta dosyası, epikriz, tahlil ve görüntüleme kayıtları noter onaylı alın",
      "Hekim/hastane sorumluluğu ayrımı önemli (kamu/özel)",
      "Sağlık Bakanlığı'na paralel şikayet başvurusu yapılabilir",
      "Stratejik görüşmede bilirkişi seçimi (Adli Tıp / üniversite) belirlenir",
    ],
    warnings: ["Sağlık hizmeti kaynaklı zararlarda 5 + 10 yıl zamanaşımı"],
  },
  "Bankacılık Hukuku": {
    court: "Asliye Ticaret / Tüketici Mahkemesi",
    durationMonths: "8-18 ay",
    nextSteps: [
      "Kredi sözleşmesi, hesap özetleri, dekontlar",
      "Haksız kesilen ücret/komisyon dökümü hazırlanır",
      "Önce bankaya yazılı başvuru + BDDK / TBB Müşteri Hakem Heyeti",
      "Stratejik görüşmede haksız şart iddiası ele alınır",
    ],
  },
  "Finans Hukuku": {
    court: "Asliye Ticaret Mahkemesi",
    durationMonths: "12-30 ay",
    nextSteps: [
      "Yatırım sözleşmeleri, SPK belgeleri, prospektüsler",
      "Halka arz / izahname hatalarına ilişkin SPK kararları",
      "Aracı kurum yazışmaları ve işlem geçmişi",
      "Stratejik görüşmede SPK ve borsa yaptırımları değerlendirilir",
    ],
  },
  "Rekabet Hukuku": {
    court: "Rekabet Kurulu / İdare Mahkemesi",
    durationMonths: "18-48 ay",
    nextSteps: [
      "Rekabet ihlal delilleri (anlaşma, hakim durum kötüye kullanımı)",
      "Pazar payı analizi ve ekonomik rapor hazırlığı",
      "Önce Rekabet Kurumu'na şikayet, sonra Danıştay yolu",
      "Stratejik görüşmede pişmanlık programı (leniency) değerlendirilir",
    ],
  },
  "Marka Hukuku": {
    court: "Fikri ve Sınai Haklar Hukuk Mahkemesi",
    durationMonths: "12-24 ay",
    nextSteps: [
      "Marka tescil belgesi ve marka kullanım delilleri",
      "İhlal eden ürün/hizmet örnekleri (noter tespiti)",
      "TPMK'ya itiraz / hükümsüzlük başvurusu paralel yürütülebilir",
      "Stratejik görüşmede ihtiyati tedbir + tazminat hesabı yapılır",
    ],
  },
  "Patent Hukuku": {
    court: "Fikri ve Sınai Haklar Hukuk Mahkemesi",
    durationMonths: "18-36 ay",
    nextSteps: [
      "Patent belgesi, istemler ve teknik açıklama",
      "İhlal eden ürünün teknik analizi (bilirkişi raporu)",
      "TPMK ve EPO kayıtları taranır",
      "Stratejik görüşmede patent geçersizliği savunması ele alınır",
    ],
  },
  "Telif Hukuku": {
    court: "Fikri ve Sınai Haklar Hukuk / Ceza Mahkemesi",
    durationMonths: "10-24 ay",
    nextSteps: [
      "Eserin sahipliğini gösteren belgeler (sözleşme, tarih damgası)",
      "İhlal delilleri (kopyalanan içerik, yayın kanalı)",
      "Meslek birliği (MESAM, MÜYAP vb.) üyeliği varsa belgelenir",
      "Stratejik görüşmede manevi/maddi telif hakkı ayrımı netleşir",
    ],
  },
  "Çevre Hukuku": {
    court: "İdare Mahkemesi / Asliye Hukuk",
    durationMonths: "12-36 ay",
    nextSteps: [
      "ÇED raporu, izin belgeleri, denetim tutanakları",
      "Çevre zararını gösteren bilimsel ölçüm/raporlar",
      "Çevre ve Şehircilik Bakanlığı'na paralel şikayet",
      "Stratejik görüşmede yürütmeyi durdurma + tazminat birlikte talep edilir",
    ],
  },
  "Enerji Hukuku": {
    court: "İdare Mahkemesi / Asliye Ticaret",
    durationMonths: "12-30 ay",
    nextSteps: [
      "EPDK lisansları, yatırım sözleşmeleri, alım garantisi belgeleri",
      "Şebeke bağlantı ve sayaç kayıtları",
      "EPDK kararına karşı 60 gün içinde Danıştay'a başvuru",
      "Stratejik görüşmede tarife ve teşvik mevzuatı taranır",
    ],
  },
  "Spor Hukuku": {
    court: "Tahkim Kurulu / TFF / Asliye Hukuk",
    durationMonths: "3-12 ay",
    nextSteps: [
      "Sporcu sözleşmesi, lisans, transfer belgeleri",
      "Önce ilgili federasyon disiplin kuruluna başvuru",
      "TFF Tahkim Kurulu kararları kesindir (yargı yolu kapalı)",
      "Stratejik görüşmede CAS (Lozan) yolu uluslararası uyuşmazlıklarda değerlendirilir",
    ],
  },
  "Ulaştırma Hukuku": {
    court: "Asliye Ticaret / Tüketici Mahkemesi",
    durationMonths: "8-18 ay",
    nextSteps: [
      "Taşıma sözleşmesi, irsaliye, sigorta poliçesi",
      "Hasar/gecikme tutanakları ve fotoğraflar",
      "Karayolu/havayolu/denizyolu mevzuatı ayrımı önemli",
      "Stratejik görüşmede CMR, Montreal veya Lahey kuralları belirlenir",
    ],
  },
  "Denizcilik Hukuku": {
    court: "Asliye Ticaret Mahkemesi (denizcilik ihtisas)",
    durationMonths: "12-30 ay",
    nextSteps: [
      "Konşimento, charter party, sigorta ve gemi belgeleri",
      "Liman ve gümrük tutanakları",
      "Müşterek avarya hesabı için dispeççi raporu",
      "Stratejik görüşmede uluslararası tahkim klozu değerlendirilir",
    ],
  },
  "Havacılık Hukuku": {
    court: "Asliye Ticaret / Tüketici Mahkemesi",
    durationMonths: "6-18 ay",
    nextSteps: [
      "Bilet, biniş kartı, gecikme/iptal bildirimi",
      "Bagaj kayıp/hasar tutanağı (PIR)",
      "SHGM şikayeti paralel yürütülebilir",
      "Stratejik görüşmede Montreal Sözleşmesi tazminat tavanı hesaplanır",
    ],
  },
  "Gümrük Hukuku": {
    court: "Vergi Mahkemesi",
    durationMonths: "8-20 ay",
    nextSteps: [
      "Gümrük beyannamesi, fatura, menşe şahadetnamesi",
      "Tebliğden itibaren 30 gün içinde itiraz / 60 gün içinde dava",
      "Gümrük müşaviri raporları",
      "Stratejik görüşmede tarife pozisyonu ve menşe ihtilafı netleşir",
    ],
    warnings: ["İtiraz süresi geçirilirse vergi/ceza kesinleşir"],
  },
};

/**
 * Bilinen alt-hizmet bazlı override'lar (legalServices.ts'ten gelen alt-hizmet adıyla anahtarlanır)
 */
const SUB_SERVICE_OVERRIDES: Record<string, Partial<SubServiceRoadmap>> = {
  "Anlaşmalı Boşanma Davası": {
    durationMonths: "1-3 ay",
    nextSteps: [
      "Eşinizle birlikte protokol metni hazırlayın (mal/velayet/nafaka)",
      "Nüfus kayıt örneği ve evlilik cüzdanı",
      "Tek celsede sonuçlanır — duruşmaya birlikte katılım şart",
      "Stratejik görüşmede protokol netleşir, duruşma günü 1 hafta sonra alınır",
    ],
  },
  "Çekişmeli Boşanma Davası": {
    durationMonths: "12-24 ay",
    nextSteps: [
      "Boşanma sebebini ispatlayan delilleri toplayın (mesaj, fotoğraf, tanık)",
      "Mal varlığı dökümü (tapu, banka, araç, şirket payı)",
      "Tedbir nafakası talebi için harç ödemeye hazırlanın",
      "Stratejik görüşmede dava dilekçesi taslağı hazırlanır",
    ],
    warnings: ["Affedilen sebepler dava sebebi olamaz"],
  },
  "Kıdem Tazminatı": {
    durationMonths: "8-14 ay",
    nextSteps: [
      "ARABULUCUYA BAŞVURU ZORUNLU — Adalet Bakanlığı portalı veya dilekçe ile",
      "İş sözleşmesi, bordro, SGK hizmet dökümü, fesih bildirimi",
      "Son brüt ücret + ikramiye + yan haklar hesabı yapılır",
      "Stratejik görüşmede arabuluculukta uzlaşma stratejisi belirlenir",
    ],
    warnings: ["Kıdem için 5 yıl zamanaşımı"],
  },
  "İhbar Tazminatı": {
    durationMonths: "8-14 ay",
    nextSteps: [
      "Arabuluculuk zorunlu",
      "Çalışma süresine göre ihbar süresi: 2-8 hafta",
      "Fesih bildiriminin yazılı olması şart",
      "Stratejik görüşmede haksız fesih iddiası ele alınır",
    ],
  },
  "Asliye Ceza Davası": {
    court: "Asliye Ceza Mahkemesi",
    durationMonths: "10-24 ay",
  },
  "Ağır Ceza Davası": {
    court: "Ağır Ceza Mahkemesi",
    durationMonths: "18-48 ay",
  },
  "Tahliye Davası": {
    durationMonths: "6-12 ay",
    nextSteps: [
      "Kira sözleşmesi, ödeme dekontları, ihtarname",
      "Tahliye sebebi (kendi ihtiyacı, tadilat, 10 yıl uzama, vs.) netleşmeli",
      "Önce noter ihtarnamesi gönderilmeli",
      "Stratejik görüşmede doğru tahliye sebebi seçilir (yanlış sebep dava düşürür)",
    ],
  },
  "Veraset İlamı": {
    durationMonths: "1-2 ay",
    nextSteps: [
      "Nüfus kayıt örneği (murisin ve mirasçıların)",
      "E-Devlet üzerinden online başvuru mümkün",
      "Yabancı unsurlu durumlarda mahkemeye gidilir",
    ],
  },
};

/**
 * 3-soruluk form girdileriyle yol haritası üretir
 */
export interface RoadmapInput {
  specialization: string;        // ana uzmanlık (Aile Hukuku, İş Hukuku, ...)
  subService?: string;           // legalServices.ts'ten alt-hizmet
  partyCount?: number;           // taraf sayısı
  hasDocuments?: boolean;        // belge var mı
}

export function generateRoadmap(input: RoadmapInput): RoadmapResult {
  const spec = input.specialization;
  const baseRoadmap = DEFAULT_BY_SPECIALIZATION[spec] ?? DEFAULT_BY_SPECIALIZATION["Aile Hukuku"];
  const override = input.subService ? SUB_SERVICE_OVERRIDES[input.subService] ?? {} : {};

  const merged: SubServiceRoadmap = {
    court: override.court ?? baseRoadmap.court,
    durationMonths: override.durationMonths ?? baseRoadmap.durationMonths,
    nextSteps: override.nextSteps ?? baseRoadmap.nextSteps,
    warnings: override.warnings ?? baseRoadmap.warnings,
  };

  const aautMinimum = AAUT_LOOKUP[spec] ?? 45000;

  // Belge yoksa ek uyarı
  const warnings = [...(merged.warnings || [])];
  if (input.hasDocuments === false) {
    warnings.push("Belgeler eksik — stratejik görüşmede avukat hangi belgelerin temin edilmesi gerektiğini bildirir");
  }
  if (input.partyCount && input.partyCount > 2) {
    warnings.push(`Çoklu taraf (${input.partyCount} kişi) — vekalet ücretine artırım uygulanabilir (AAÜT)`);
  }

  const caseType = input.subService
    ? `${spec} — ${input.subService}`
    : spec;

  return {
    caseType,
    competentCourt: merged.court,
    aautMinimum,
    estimatedDurationMonths: merged.durationMonths,
    nextSteps: merged.nextSteps,
    recommendedSpecialization: spec,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

/**
 * UI için: tüm uzmanlık alanlarının başlıklarını listele (LegalLiteracy form'unda dropdown)
 */
export function getAllSpecializations(): string[] {
  return Object.keys(DEFAULT_BY_SPECIALIZATION).sort((a, b) => a.localeCompare(b, "tr"));
}

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText,
  Shield,
  AlertTriangle,
  Scale,
  CheckCircle2,
  Download,
  Clock,
  XCircle,
  RefreshCw,
  FileCheck,
  Gavel,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ServiceContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
  userType: "client" | "lawyer";
  serviceName?: string;
  lawyerName?: string;
  clientName?: string;
  price?: number;
  consultationFeeProposed?: number;
  isLoading?: boolean;
}

const ServiceContractModal = ({
  isOpen,
  onClose,
  onAccept,
  userType,
  serviceName = "Hukuki Danışmanlık",
  lawyerName = "",
  clientName = "",
  price = 0,
  consultationFeeProposed = 0,
  isLoading = false,
}: ServiceContractModalProps) => {
  const [accepted, setAccepted] = useState(false);
  const { toast } = useToast();

  const today = useMemo(() => new Date().toLocaleDateString("tr-TR"), []);

  // AAÜT bareme göre ücret modeli:
  // - 45.000 TL altı dosyalar için sabit sistem ücreti, üstü için yüzdelik
  // - Müvekkil tarafında %5 sistem kullanım bedeli kalan tutara eklenir (gösterim olarak %5 fazla)
  // - Avukatın geliri SABİTTİR (price); platform avukat payını ayrıca avukat tarafından %5 olarak hesaplar
  // - Ön görüşme bedeli kalan hizmet bedelinden mahsup edilir
  const AAUT_THRESHOLD = 45000;
  const fees = useMemo(() => {
    const consultationCredit = Math.min(consultationFeeProposed, price);
    const remainingServiceFee = Math.max(price - consultationCredit, 0);

    // 45k altı: sabit 500 TL sistem ücreti / üstü: %5
    const isBelowThreshold = price < AAUT_THRESHOLD;
    const clientSystemFee = isBelowThreshold
      ? 500
      : Math.round(remainingServiceFee * 0.05);

    const grandTotal = remainingServiceFee + clientSystemFee;
    const lawyerSystemFee = isBelowThreshold ? 500 : Math.round(price * 0.05);
    const lawyerNet = price - lawyerSystemFee;
    return {
      consultationCredit,
      remainingServiceFee,
      clientSystemFee,
      grandTotal,
      lawyerSystemFee,
      lawyerNet,
      isBelowThreshold,
      threshold: AAUT_THRESHOLD,
    };
  }, [price, consultationFeeProposed]);

  const fmt = (n: number) => n.toLocaleString("tr-TR");

  const handleAccept = () => {
    if (accepted) onAccept();
  };

  const contractText = `AVUKATIMDAN PLATFORM HİZMET SÖZLEŞMESİ

Sözleşme Tarihi: ${today}

TARAFLAR:
1. HİZMET ALAN (MÜVEKKİL): ${clientName || "[Müvekkil Adı]"}
2. HİZMET VEREN (AVUKAT): ${lawyerName || "[Avukat Adı]"}
3. PLATFORM (TEKNOLOJİ VE ALTYAPI SAĞLAYICI): Avukatımdan ("Platform")

HİZMET DETAYLARI:
- Hizmet Türü: ${serviceName}
- Hizmet Bedeli: ${price.toLocaleString("tr-TR")} ₺
- Depozito Tutarı: 1.000 ₺

────────────────────────────────────────────────────────────────

MADDE 1 - SÖZLEŞMENİN KONUSU VE NİTELİĞİ

1.1. İşbu sözleşme, Avukatımdan platformu üzerinden müvekkil ile avukat arasında kurulacak hukuki hizmet ilişkisinin tüm aşamalarını, ödeme koşullarını, tarafların hak ve yükümlülüklerini, iptal/cayma şartlarını ve uyuşmazlık çözüm yollarını düzenler.

1.2. Platform; Türk Borçlar Kanunu, 6502 sayılı Tüketicinin Korunması Hakkında Kanun, 6098 sayılı Borçlar Kanunu, 6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun ve 6698 sayılı KVKK kapsamında yalnızca teknoloji ve altyapı hizmet sağlayıcısı (yer sağlayıcı) konumundadır. Hukuki hizmetin tarafı değildir; vekâlet ilişkisi yalnızca müvekkil ile avukat arasında doğar. TBB Reklam Yasağı Yönetmeliği uyarınca Platform; avukatlık hizmeti sunmaz, yönlendirmez veya pazarlamaz.

1.3. Bu sözleşme; Kullanım Sözleşmesi, Gizlilik Politikası, Çerez Politikası ve Mesafeli Satış Sözleşmesi ile birlikte bütünlük arz eder. Çelişki halinde tarafların aleyhine yorum yapılamaz; ancak Platformun teknoloji ve altyapı sağlayıcı sıfatından kaynaklanan sorumluluk sınırlamaları her halükârda geçerlidir.

────────────────────────────────────────────────────────────────

MADDE 2 - HİZMET İŞ AKIŞI VE AŞAMALARI

2.1. AŞAMA 1 — DEPOZİTO ÖDEMESİ
- Müvekkil, hizmet talebinde bulunurken 1.000 ₺ depozito öder.
- Depozito, avukat yanıtı beklenirken Platformun emanet (escrow) hesabında tutulur.
- Avukatın yanıt süresi: 48 saat.

2.2. AŞAMA 2 — AVUKAT YANITI
a) Kabul: Dava hizmetinde süreç kalan ödeme aşamasına geçer; danışmanlıkta hizmet doğrudan aktifleşir.
b) Ret: Depozito tam olarak müvekkile iade edilir; avukatın aylık ret hakkından (azami 3/ay) bir hak düşülür; müvekkil başka bir avukata başvurabilir.

2.3. AŞAMA 3 — KALAN ÖDEME (Yalnızca Dava Hizmeti)
- Avukatın kabulünden sonra müvekkil kalan tutarı öder.
- Ödeme süresi: 72 saat.
- Süre dolduğunda işlem otomatik iptal edilir; depozitodan %50 ceza kesilir.

2.4. AŞAMA 4 — BELGE YÜKLEME (Yalnızca Dava Hizmeti)
- Avukat 5 gün (120 saat) içinde aşağıdaki zorunlu belgeleri yükler:
  • Vekâlet Kaydı (UYAP QR kodlu)
  • Tensip Tutanağı veya Dava Açma Belgesi
  • Taraf Bilgileri Sorgusu
- Süre dolduğunda işlem otomatik iptal edilir ve müvekkile tam iade yapılır.

2.5. AŞAMA 5 — ADMİN ONAYI
- Platform yönetimi belgeleri 72 saat içinde inceler.
- Onay halinde ödeme avukata aktarılır ve hizmet tamamlanır.
- Red halinde avukata 48 saat düzeltme süresi verilir.

2.6. AŞAMA 6 — BELGE DÜZELTME (Gerekirse)
- Avukat 48 saat içinde belgeleri düzeltir.
- Azami 3 düzeltme hakkı vardır.
- Üçüncü retten sonra müvekkile tam iade yapılır; avukata yazılı uyarı verilir.

────────────────────────────────────────────────────────────────

MADDE 3 - TALEP DURUMUNA GÖRE MÜVEKKİLİN HAKLARI

Aşağıdaki tablo, talebinizin bulunduğu duruma göre sahip olduğunuz tüm haklar ve yapabileceğiniz işlemleri ayrıntılı olarak açıklar. Hiçbir aşamada haklarınızdan habersiz bırakılmazsınız.

3.1. DURUM A — DEPOZİTO ÖDENDİ, AVUKAT HENÜZ YANIT VERMEDİ
Haklarınız:
- Talebinizi koşulsuz iptal edebilir, depozitonuzun %100'ünü geri alabilirsiniz.
- Avukatla mesajlaşma talep edebilirsiniz (avukat kabul ederse).
- 48 saat sonunda avukat yanıt vermezse otomatik iade hakkınız doğar.
İlerleyebileceğiniz Yollar:
- Beklemeyi sürdürmek
- Talebi iptal edip başka bir avukata başvurmak
- Acil danışmanlık moduna geçerek nöbetçi avukata yönlenmek

3.2. DURUM B — AVUKAT KABUL ETTİ, KALAN ÖDEME YAPILMADI
Haklarınız:
- Hizmeti iptal edebilirsiniz; bu durumda depozitonun %50'si (500 ₺) iade edilir, %50'si avukatın hazırlık zamanı için ceza olarak kesilir.
- Hizmet sözleşmesinin tüm detaylarını talep etme hakkınız vardır.
- Avukatla güvenli mesajlaşma kanalı açılır.
İlerleyebileceğiniz Yollar:
- Kalan ödemeyi yaparak Aşama 4'e geçmek
- 72 saat içinde ödeme yapmazsanız sistem otomatik iptal eder
- Açıklayarak iptal etmek (cezai kesinti uygulanır)

3.3. DURUM C — KALAN ÖDEME YAPILDI, AVUKAT BELGE YÜKLEMEDİ
Haklarınız:
- 5 gün dolmadan iptal halinde toplam ödemenin %70'i iade edilir, %30'u avukatın hazırlık masrafları için kesilir.
- Avukat 5 gün içinde belge yüklemezse toplam ödemenin %100'ü iade edilir.
- Avukatın belge yükleme ilerleyişini panelden gerçek zamanlı takip edebilirsiniz.
İlerleyebileceğiniz Yollar:
- Belgelerin yüklenmesini beklemek
- Süre dolarsa otomatik tam iade almak
- Açıklayarak iptal etmek (kısmi iade uygulanır)

3.4. DURUM D — BELGELER YÜKLENDİ, ADMİN ONAYI BEKLENİYOR
Haklarınız:
- Belgeleri inceleme ve itiraz etme hakkınız vardır.
- Sahte/eksik belge tespitinde Platforma şikayet sunabilirsiniz.
- Admin reddi halinde tam iade alabilirsiniz.
- Bu aşamada müvekkil iptal hakkı sona erer; çünkü hizmet fiilen başlamıştır.
İlerleyebileceğiniz Yollar:
- Onayı bekleyip hizmeti devam ettirmek
- Belgelere itiraz dilekçesi sunmak (Platform 5 iş günü içinde inceler)
- Onay sonrası avukatla aktif çalışmaya başlamak

3.5. DURUM E — HİZMET TAMAMLANDI, EMANET SERBEST BIRAKILMA AŞAMASINDA
Haklarınız:
- 48 saatlik itiraz penceresi vardır; itiraz etmezseniz ödeme avukata aktarılır.
- Hizmetten memnun değilseniz dispute (uyuşmazlık) talebi açabilirsiniz.
- Yorum bırakma ve değerlendirme hakkınız vardır (TBB reklam yasağına uygun).
İlerleyebileceğiniz Yollar:
- Onaylayıp süreci kapatmak
- Uyuşmazlık talebi açmak (Platform arabuluculuğa başlar)
- Yorum yazarak deneyimi paylaşmak

3.6. DURUM F — UYUŞMAZLIK / İPTAL TALEBİ AÇIK
Haklarınız:
- Platformun arabuluculuğundan ücretsiz yararlanma hakkınız vardır.
- 5 iş günü içinde Platform kararı bildirilir.
- Karara 3 iş günü içinde itiraz edebilirsiniz.
- İtiraz reddedilirse Tüketici Hakem Heyetine başvurma hakkınız saklıdır.
İlerleyebileceğiniz Yollar:
- Platform arabuluculuğunu kabul etmek
- Tüketici Hakem Heyetine başvurmak
- İstanbul Mahkemelerinde dava açmak

────────────────────────────────────────────────────────────────

MADDE 4 - TALEP DURUMUNA GÖRE AVUKATIN HAKLARI

4.1. DURUM A — TALEBİ İNCELEME (48 saat)
- Talebi kabul veya reddetme hakkı (ret aylık 3 hak ile sınırlı).
- Müvekkilden ek bilgi talep etme hakkı.
- Yanıt vermezse otomatik ret işlenir; ret hakkından düşülür.

4.2. DURUM B — KABUL SONRASI KALAN ÖDEME BEKLENİYOR
- Müvekkilin ödeme yapmaması halinde tazminat hakkı (depozitonun %50'si).
- Ödeme yapılana kadar belge çalışmasına başlamama hakkı.
- 72 saat sonunda otomatik iptalde performans puanı etkilenmez.

4.3. DURUM C — KALAN ÖDEME ALINDI, BELGE YÜKLEME (5 gün)
- Belgeleri sırasıyla yükleme hakkı.
- Belge yükleme süresinin uzatılmasını talep etme (Platform onayına tabi).
- Süre dolarsa müvekkile tam iade yapılır; avukata ciddi uyarı verilir.

4.4. DURUM D — BELGELER YÜKLENDİ, ADMİN ONAYI
- Düzeltme talebine 48 saat içinde 3 kez yanıt verme hakkı.
- Onay sonrası ödeme talebi hakkı (haftalık Cuma 14:00 EFT).
- Üçüncü retten sonra ödeme alamaz; performans puanı düşer.

4.5. DURUM E — HİZMET TAMAMLANDI
- 48 saat itiraz penceresi sonunda otomatik ödeme alma hakkı.
- Müşteri yorumuna yanıt verme hakkı.
- Uyuşmazlık halinde Platform arabuluculuğunda savunma sunma hakkı.

────────────────────────────────────────────────────────────────

MADDE 5 - İPTAL VE İADE TABLOSU (ÖZET)

| Aşama                         | Müvekkil İptali       | Avukat İptali        |
| Depozito sonrası (Aşama 1)    | %100 iade             | %100 iade            |
| Avukat kabulü sonrası (A.2-3) | %50 iade (%50 ceza)   | %100 iade            |
| Kalan ödeme sonrası (Aşama 4) | %70 iade (%30 ceza)   | %100 iade            |
| Belge yüklendikten sonra      | İade yok              | %100 iade            |

Avukat tarafından iptaller: müvekkile her halükârda tam iade; avukata uyarı, performans düşüşü veya geçici askıya alma uygulanır.

────────────────────────────────────────────────────────────────

MADDE 6 - PLATFORMUN SORUMLULUĞU VE SORUMLULUK SINIRLARI (Platform Güvencesi)

6.1. Platform; 6563 sayılı E-Ticaret Kanunu ve 5651 sayılı Kanun kapsamında yer sağlayıcı ve teknoloji/altyapı hizmet sağlayıcısıdır. Vekâlet ilişkisinin tarafı değildir; hukuki hizmet sunmaz, avukatlık faaliyeti yürütmez.

6.2. Platform aşağıdaki konulardan SORUMLU DEĞİLDİR:
- Avukatın hukuki tavsiyelerinin doğruluğu, isabeti ve sonuçları.
- Mahkemelerin verdiği kararlar veya dava sonuçları.
- Avukat-müvekkil arasındaki kişisel anlaşmazlıklar.
- Avukatın Baro nezdindeki disiplin durumu (yalnızca kayıt doğrulaması yapılır).
- Tarafların birbirine verdiği yanlış/eksik bilgilerden doğan zararlar.
- Üçüncü taraf entegrasyonlarının (UYAP, Iyzico, Resend vb.) kesintilerinden doğan dolaylı zararlar.
- Mücbir sebep (force majeure), siber saldırı, doğal afet, salgın hastalık vb. olağanüstü durumlardan doğan gecikmeler.

6.3. Platformun sorumluluğu her halükârda; ilgili işlem için tahsil edilen platform işletim ve teknoloji hizmet bedeli ile sınırlıdır. Dolaylı zarar, kâr kaybı, itibar kaybı, manevi tazminat gibi taleplerden Platform sorumlu tutulamaz.

6.4. Platform; kullanıcı tarafından sağlanan bilgilerin doğruluğunu garanti etmez. Sahte bilgi, sahte belge veya kötüye kullanım durumunda Platform; hesabı askıya alma, kapatma ve adli mercilere bildirme hakkını saklı tutar.

6.5. Müvekkil ve avukat; Platforma karşı doğrudan veya dolaylı bir tazminat, iade veya zarar talebi öne süremez. Tüm talepler ilgili tarafa yöneltilir; Platform yalnızca arabulucu sıfatıyla destek sağlar.

6.6. Platform; teknik altyapının %99,5 erişilebilirlik (uptime) hedefini taahhüt eder; ancak hedefin altında kalınması tek başına tazminat sebebi sayılmaz.

────────────────────────────────────────────────────────────────

MADDE 6/A - ÖN GÖRÜŞME BEDELİ VE MAHSUP MADDESİ

6/A.1. Tanım: Avukatın ilan başvurusunda talep ettiği "Ön Analiz ve Görüşme Bedeli", müvekkilin avukatla yüz yüze veya çevrim içi ön görüşmeye başlamadan önce Platform üzerinden tahsil edilen ve emanet (escrow) hesabında tutulan bir bedeldir. Bu bedel, vekâlet ücretinin bağımsız bir parçası değil; aşağıdaki kurallara göre ya toplam vekâlet ücretine mahsup edilen ya da avukatın ön görüşme emeği karşılığı olarak hak edilen bir avans niteliğindedir.

6/A.2. Bedelin Bileşenleri: Tahsil edilen toplam tutar; (a) Avukatın ön görüşme payı, (b) Sabit Sistem İşletim Bedeli (499 TL) ve (c) %2,5 oranındaki Banka/POS Bedelinden oluşur. Bu bileşenler ödeme ekranında ayrı ayrı gösterilir; müvekkil onaylamadan tahsilat yapılmaz.

6/A.3. Mahsup (ANLAŞMA SAĞLANIRSA) Senaryosu: Müvekkil ile avukat ön görüşme sonrasında dosya için anlaşmaya varır ve ödeme planı oluşturulursa; avukatın ön görüşme payı tutarı, AVUKATIN TALEP ETTİĞİ TOPLAM HİZMET BEDELİNDEN doğrudan eksiltilir. Avukatın geliri sabit olduğundan bu mahsup avukatın gelirinden düşmez; mahsup edilen tutar avukata zaten ön görüşme aşamasında ödenmiş sayılır. Müvekkil, kalan tutarı avukatla anlaşılan ödeme planına göre (peşin, kredi kartı taksiti, EFT veya kısmi ödeme yöntemleriyle) öder. MÜVEKKİL AYNI TUTARI İKİ KEZ ÖDEMEZ. Sistem İşletim Bedeli (499 TL) ve Banka payı Platforma kalır; bu bileşenler hizmet bedeli toplamına eklenmez.

6/A.4. AVUKAT İPTAL EDERSE / ANLAŞMA YAPMAK İSTEMEZSE: Avukatın ön görüşmeden sonra dosyayı almaktan vazgeçmesi, müvekkille anlaşmamayı tercih etmesi veya kendisinden kaynaklı sebeple süreci sonlandırması halinde; ön görüşme payının TAMAMI MÜVEKKİLE İADE EDİLİR ("müvekkilin kendi parası geri verilir"). Sistem İşletim Bedeli (499 TL) ve Banka payı, Platformun fiilen sunduğu tahsilat ve emanet hizmeti karşılığı olduğundan iade edilmez. İade işlemi, avukatın iptal beyanından itibaren 5 iş günü içinde aynı ödeme yöntemine yapılır.

6/A.5. MÜVEKKİL İPTAL EDERSE / ANLAŞMAYA VARMAK İSTEMEZSE: Müvekkilin ön görüşmeden sonra avukatla anlaşmamayı tercih etmesi halinde; ön görüşme payı, avukatın 1 (bir) saatlik mesleki emeği ve hukuki ön analizi karşılığı olarak "HUKUKİ DANIŞMANLIK ÜCRETİ" sıfatıyla AVUKATA ÖDENİR. Müvekkil bu durumda iade talep edemez; çünkü hizmet (görüşme + ön analiz) fiilen ifa edilmiştir (TKHK m. 15/1-ğ). Sistem İşletim Bedeli ve Banka payı yine iade edilmez.

6/A.6. EMANETTE TUTMA (Çift Taraflı Koruma): Ödeme yapıldığı anda tutar, doğrudan avukata veya müvekkile aktarılmaz; PLATFORMUN EMANET (ESCROW) HESABINDA güvenle muhafaza edilir ve bekletilir. Bu mekanizma her iki tarafı da korur: (i) Müvekkil, görüşme yapılmadan paranın avukata gitmediğinden emin olur. (ii) Avukat, görüşmeyi yaptıktan sonra emeğinin karşılıksız kalmayacağından emin olur. (iii) Anlaşmazlık halinde Platform, emanetteki tutarı haklı tarafa aktarır.

6/A.7. OTOMATİK SERBEST BIRAKMA: Görüşme tamamlandıktan sonra 48 (kırk sekiz) saatlik itiraz penceresi başlar. Bu süre içinde:
  - Anlaşma raporlanırsa → Madde 6/A.3 uygulanır (ilk taksite mahsup).
  - Müvekkil itirazsız bekletirse → Madde 6/A.5 uygulanır (avukata danışmanlık ücreti olarak serbest bırakılır).
  - Müvekkil 6/A.8'deki haklı sebeplerle itiraz ederse → uyuşmazlık süreci başlar, tutar emanette kalmaya devam eder.

6/A.8. İTİRAZ HAKKI: Müvekkil; ön görüşmenin (i) avukatın katılmaması, (ii) avukatın görüşmeyi 10 dakikadan az sürede tek taraflı sonlandırması, (iii) avukatın talep edilen uzmanlık alanı dışında bilgi vermesi gibi haklı sebeplerle yapılmadığını ileri sürerse, 48 saatlik pencere içinde Platform Uyuşmazlık Merkezine başvurabilir. Başvuru sonucu Platform tarafından 5 iş günü içinde karara bağlanır; haklı bulunması halinde avukat payı müvekkile iade edilir, Sistem İşletim Bedeli ve Banka payı yine iade edilmez.

6/A.9. Mahsup Tek Yönlüdür: Mahsup yalnızca aynı ilan başvurusu kapsamında ve müvekkilin söz konusu avukatla anlaşması halinde uygulanır. Müvekkil ön görüşmeyi yapan avukatla anlaşmayıp başka bir avukatı seçerse, ön görüşme bedeli mahsup edilmez; 6/A.5 hükmü uygulanır (avukat hak eder).

6/A.10. Platform Sorumluluk Sınırı: Platform; ön görüşmenin içeriği, kalitesi veya sonucundan sorumlu değildir. Avukatın TBB Meslek Kuralları ve Avukatlık Kanunu'na uygun davranma yükümlülüğü kendisine aittir. Platform yalnızca tahsilat, emanet ve serbest bırakma süreçlerinin teknik işleyişini sağlar.

6/A.11. Onay: Müvekkil bu maddeyi açık şekilde okuduğunu, mahsup mantığını, anlaşma sağlanmazsa avukatın iptaline göre iade veya müvekkilin iptaline göre danışmanlık ücreti olarak avukata ödeneceğini ve 48 saatlik itiraz penceresini kabul ettiğini, ödeme ekranında ayrıca onay vereceğini beyan eder. Bu maddeye ilişkin uyuşmazlıklarda Platform iç kayıtları (audit_logs) kesin delil sayılır (HMK m. 193).

────────────────────────────────────────────────────────────────

MADDE 7 - SÜRELİ İŞLEMLER VE BİLDİRİMLER

7.1. Süre Tablosu:
- Avukat yanıt süresi: 48 saat
- Müvekkil kalan ödeme süresi: 72 saat
- Avukat belge yükleme süresi: 5 gün (120 saat)
- Admin onay süresi: 72 saat
- Belge düzeltme süresi: 48 saat
- Müvekkil itiraz penceresi: 48 saat

7.2. Tüm süreler saat bazında, kesintisiz işler. Hafta sonu ve resmi tatiller dahildir. Sistem saati Europe/Istanbul (UTC+3) esas alınır.

7.3. Bildirim Politikası: Süre dolmadan 24 saat önce e-posta, 6 saat önce uygulama içi bildirim gönderilir. Bildirim alamamak süre işleyişini durdurmaz.

────────────────────────────────────────────────────────────────

MADDE 8 - UYUŞMAZLIK ÇÖZÜMÜ

8.1. Birinci Aşama — Platform Arabuluculuğu (5 iş günü, ücretsiz).
8.2. İkinci Aşama — Tüketici Hakem Heyeti veya Tüketici Mahkemesi (yasal limitler dahilinde).
8.3. Son Aşama — İstanbul Mahkemeleri ve İcra Daireleri münhasıran yetkilidir. Türk Hukuku uygulanır.

────────────────────────────────────────────────────────────────

MADDE 9 - YAPTIRIMLAR

9.1. Avukat için: Aylık 3'ten fazla ret → 30 gün geçici askıya alma. Sahte belge → kalıcı kapatma + Baro bildirimi. Süre aşımı → performans puanı düşürme.
9.2. Müvekkil için: Süre aşımı → depozito cezası. Sahte bilgi → hesap kapatma. Kötüye kullanım → kalıcı yasak.

────────────────────────────────────────────────────────────────

MADDE 10 - GİZLİLİK VE KVKK

10.1. Tarafların paylaştığı tüm bilgiler gizlidir ve KVKK uyarınca işlenir.
10.2. Belgeler AES-256 ile şifreli olarak saklanır.
10.3. Üçüncü taraflara veri aktarımı yalnızca yasal zorunluluk halinde yapılır.
10.4. Detaylar Gizlilik Politikası ve Çerez Politikasında düzenlenmiştir.

────────────────────────────────────────────────────────────────

MADDE 11 - DEĞİŞİKLİKLER VE YÜRÜRLÜK

11.1. Platform sözleşme şartlarını güncelleme hakkını saklı tutar; değişiklikler yalnızca yeni işlemler için geçerlidir.
11.2. Mevcut işlemler başlangıç tarihindeki şartlara tabidir.
11.3. İşbu sözleşme her iki tarafın elektronik onayı ile yürürlüğe girer; ıslak imza yerine geçer (5070 sayılı Elektronik İmza Kanunu).
11.4. Sözleşme; hizmetin tamamlanması veya iptali ile sona erer.

────────────────────────────────────────────────────────────────

EK-1: BU İŞLEME ÖZEL ÜCRET DAĞILIMI (HESAPLANMIŞ)

— ÜCRET MODELİ —
${fees.isBelowThreshold
  ? `Bu hizmet için talep edilen bedel (${fmt(price)} ₺), AAÜT 45.000 ₺ baremi altında olduğundan SABİT 500 ₺ "Sistem Kullanım Bedeli" uygulanır. Yüzdelik komisyon kesilmez.`
  : `Bu hizmet için talep edilen bedel (${fmt(price)} ₺), AAÜT 45.000 ₺ baremi üstünde olduğundan %5 oranında "Sistem Kullanım Bedeli" uygulanır.`}

— ÖN GÖRÜŞME BEDELİ (BU AVUKAT İÇİN) —
Başvurduğunuz Avukatın Ön Görüşme Bedeli   : ${fmt(consultationFeeProposed)} ₺
► Bu bedel ÖDENDİĞİ AN doğrudan avukata gitmez; PLATFORMUN EMANET HESABINDA bekletilir.
► İKİ TARAF DA ANLAŞIRSA: Bu tutar, avukatın talep ettiği toplam hizmet bedelinden DOĞRUDAN DÜŞÜLÜR. Aynı parayı iki kez ödemezsiniz.
► AVUKAT ANLAŞMAYI REDDEDERSE: Tamamı SİZE İADE edilir (kendi paranız geri verilir).
► SİZ ANLAŞMAYI REDDEDERSENİZ: Avukatın 1 saatlik mesleki emeği için "hukuki danışmanlık ücreti" olarak avukata ödenir.

— MÜVEKKİL ÖDEMESİ (ÖN GÖRÜŞME SONRASI KALAN) —
Avukatın Talep Ettiği Hizmet Bedeli         : ${fmt(price)} ₺
Ön Görüşmede Ödenen Mahsup                  : - ${fmt(fees.consultationCredit)} ₺
Mahsup Sonrası Kalan Hizmet Bedeli          : ${fmt(fees.remainingServiceFee)} ₺
Sistem Kullanım Bedeli ${fees.isBelowThreshold ? "(Sabit)" : "(%5)"}      : ${fmt(fees.clientSystemFee)} ₺
─────────────────────────────────────────────────────
MÜVEKKİLİN ÖDEYECEĞİ TOPLAM                 : ${fmt(fees.grandTotal)} ₺

NOT: Yukarıdaki toplamda kalan hizmet bedelinin yaklaşık %5'i kadar fazla bir tutar görüyorsunuz. Bu fark, avukatın aldığı bedelden ayrıca platform tarafından kesilen "Sistem Kullanım Bedeli"dir; avukatın bu hizmet için sürekli kullanmak zorunda olduğu yazılım altyapısının ve emanet/güvenlik sisteminin karşılığıdır. Avukatın geliri sabittir; bu kalem avukatın size talep ettiği bedelin İÇİNDEN değil, ek olarak yansıtılır.

— AVUKAT GELİRİ —
Avukatın Talep Ettiği Hizmet Bedeli         : ${fmt(price)} ₺
Sistem Kullanım Bedeli (Avukat) ${fees.isBelowThreshold ? "(Sabit)" : "(%5)"} : - ${fmt(fees.lawyerSystemFee)} ₺
─────────────────────────────────────────────────────
AVUKATIN NET GELİRİ                          : ${fmt(fees.lawyerNet)} ₺

ÖDEME KOLAYLIĞI: Bu toplam tutarı tek seferde ödemek zorunda değilsiniz. Avukatla anlaşılan ödeme planı çerçevesinde Kredi Kartı (taksitli), EFT/Havale veya kısmi ödeme seçeneklerini birlikte kullanabilirsiniz; süreç müvekkilin nakit akışına uyacak şekilde esnek tasarlanmıştır.

────────────────────────────────────────────────────────────────

İşbu sözleşme 11 madde, 1 ek madde (6/A) ve 1 ek (EK-1: Ücret Dağılımı) içermekte olup, ${today} tarihinde elektronik ortamda kabul edilmiştir.

KABUL EDEN MÜVEKKİL: ${clientName || "[Müvekkil Adı]"}
KABUL EDEN AVUKAT: ${lawyerName || "[Avukat Adı]"}
PLATFORM: Avukatımdan (Teknoloji ve Altyapı Hizmet Sağlayıcısı)
`;

  const handleDownloadPdf = () => {
    try {
      const escapeHtml = (str: string) =>
        str
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");

      const htmlBody = escapeHtml(contractText)
        .split(/\n{2,}/)
        .map((block) => {
          const trimmed = block.trim();
          if (!trimmed) return "";
          if (/^MADDE\s|^EK\s|^TARAFLAR:|^HİZMET DETAYLARI:|^KABUL EDEN/i.test(trimmed)) {
            return `<h2>${trimmed.replace(/\n/g, "<br/>")}</h2>`;
          }
          if (/^─+$/.test(trimmed)) {
            return `<hr/>`;
          }
          return `<p>${trimmed.replace(/\n/g, "<br/>")}</p>`;
        })
        .join("\n");

      const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>Avukatımdan - Hizmet Sözleşmesi</title>
<style>
  @page { size: A4; margin: 25mm 22mm 25mm 22mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", "Liberation Sans", sans-serif;
    font-size: 10.5pt;
    line-height: 1.7;
    color: #111827;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page { padding: 4mm 2mm; }
  header {
    text-align: center;
    border-bottom: 2px solid #0f172a;
    padding-bottom: 14px;
    margin-bottom: 24px;
  }
  header h1 {
    margin: 0;
    font-size: 16pt;
    letter-spacing: 0.5px;
    color: #0f172a;
  }
  header .meta {
    font-size: 9pt;
    color: #475569;
    margin-top: 6px;
  }
  main { padding: 0 2mm; }
  h2 {
    font-size: 11.5pt;
    color: #0f172a;
    margin: 22px 0 10px;
    padding-bottom: 5px;
    border-bottom: 1px solid #e2e8f0;
    page-break-after: avoid;
  }
  p {
    margin: 9px 0;
    text-align: justify;
    text-justify: inter-word;
    orphans: 3;
    widows: 3;
  }
  hr { border: 0; border-top: 1px dashed #cbd5e1; margin: 18px 0; }
  footer {
    margin-top: 30px;
    padding-top: 14px;
    border-top: 1px solid #e2e8f0;
    font-size: 8.5pt;
    color: #64748b;
    text-align: center;
    line-height: 1.5;
  }
  @media print {
    .no-print { display: none !important; }
    h2 { break-after: avoid; }
    p { break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="page">
    <header>
      <h1>AVUKATIMDAN — PLATFORM HİZMET SÖZLEŞMESİ</h1>
      <div class="meta">Sözleşme Tarihi: ${escapeHtml(today)} • Teknoloji ve Altyapı Hizmet Sağlayıcısı</div>
    </header>
    <main>${htmlBody}</main>
    <footer>
      Bu belge, Avukatımdan platformu üzerinden elektronik olarak oluşturulmuştur.<br/>
      Avukatımdan; TBB Reklam Yasağı Yönetmeliği uyarınca yalnızca teknoloji ve altyapı hizmet sağlayıcısıdır.
    </footer>
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.focus(); window.print(); }, 250);
    });
  </script>
</body>
</html>`;

      const printWindow = window.open("", "_blank", "width=900,height=1000");
      if (!printWindow) {
        toast({
          title: "Pop-up engellendi",
          description: "PDF indirmek için tarayıcı pop-up engelini kaldırın.",
          variant: "destructive",
        });
        return;
      }
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();

      toast({
        title: "Yazdırma penceresi açıldı",
        description: "Hedef olarak 'PDF olarak kaydet' seçeneğini kullanın.",
      });
    } catch (e) {
      console.error("PDF generation failed", e);
      toast({
        title: "İndirme başarısız",
        description: "PDF oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 text-xl">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Hizmet Sözleşmesi
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              className="mr-6"
            >
              <Download className="h-4 w-4 mr-1.5" />
              PDF İndir
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Üst bilgilendirme kartları */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">Emanet Koruması</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Ödemeler belgeler onaylanana kadar emanette tutulur.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="font-medium text-sm">Süreli İşlemler</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Her aşamada belirlenen sürelere uyulmalıdır.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Scale className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-sm">Adil Sistem</span>
              </div>
              <p className="text-xs text-muted-foreground">
                İptal şartları her iki taraf için açık ve belirlidir.
              </p>
            </div>
          </div>

          {/* Talep durumlarına göre haklar — özet kartlar */}
          {userType === "client" && (
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <FileCheck className="h-4 w-4 text-primary" />
                Talep Durumunuza Göre Haklarınız
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded border border-border bg-card">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                    A. Avukat Yanıtı Bekleniyor
                  </div>
                  <p className="text-muted-foreground">
                    %100 iade ile iptal edebilirsiniz. 48 saat sonunda yanıt yoksa otomatik iade.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                    B. Avukat Kabul Etti
                  </div>
                  <p className="text-muted-foreground">
                    Kalan ödemeyi 72 saat içinde yapın. İptalde %50 iade.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <RefreshCw className="h-3.5 w-3.5 text-blue-500" />
                    C. Belge Yükleme Sürecinde
                  </div>
                  <p className="text-muted-foreground">
                    Avukat 5 gün içinde belge yüklemezse %100 iade. İptalde %70 iade.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <FileCheck className="h-3.5 w-3.5 text-primary" />
                    D. Admin Onay Aşamasında
                  </div>
                  <p className="text-muted-foreground">
                    Belgelere itiraz edebilirsiniz. Bu aşamadan sonra iptal hakkı sona erer.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <Shield className="h-3.5 w-3.5 text-green-500" />
                    E. Hizmet Tamamlandı
                  </div>
                  <p className="text-muted-foreground">
                    48 saat itiraz pencereniz var. Memnun değilseniz uyuşmazlık açabilirsiniz.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <Gavel className="h-3.5 w-3.5 text-destructive" />
                    F. Uyuşmazlık Açık
                  </div>
                  <p className="text-muted-foreground">
                    Platform arabuluculuğu ücretsizdir. Tüketici Hakem Heyetine başvurabilirsiniz.
                  </p>
                </div>
                <div className="p-2 rounded border border-primary/30 bg-primary/5 md:col-span-2">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <Shield className="h-3.5 w-3.5 text-primary" />
                    G. Ön Görüşme Bedeli Ödendi → Anlaşma Sağlanırsa
                  </div>
                  <p className="text-muted-foreground">
                    Ödediğiniz avukat payı, avukatın talep ettiği <strong>toplam hizmet bedelinden eksiltilir</strong> (avukatın geliri sabittir, bu mahsup avukatın gelirinden düşmez). Aynı tutarı iki kez ödemezsiniz. Kalan tutarı <strong>kredi kartı taksiti, EFT veya kısmi ödeme</strong> ile esnek şekilde ödeyebilirsiniz — gözünüz korkmasın.
                  </p>
                </div>
                <div className="p-2 rounded border border-amber-500/30 bg-amber-500/5">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <RefreshCw className="h-3.5 w-3.5 text-amber-500" />
                    H. Avukat İptal Ederse
                  </div>
                  <p className="text-muted-foreground">
                    Ön görüşme payının <strong>tamamı size iade</strong> edilir (kendi paranız geri verilir). Sistem ücreti (499 TL) ve banka payı iade edilmez.
                  </p>
                </div>
                <div className="p-2 rounded border border-amber-500/30 bg-amber-500/5">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <Gavel className="h-3.5 w-3.5 text-amber-500" />
                    I. Müvekkil İptal Ederse
                  </div>
                  <p className="text-muted-foreground">
                    Ön görüşme payı, avukatın 1 saatlik emeği için <strong>"hukuki danışmanlık ücreti"</strong> olarak avukata ödenir.
                  </p>
                </div>
                <div className="p-2 rounded border border-blue-500/30 bg-blue-500/5 md:col-span-2">
                  <div className="flex items-center gap-1.5 font-medium text-foreground mb-0.5">
                    <Shield className="h-3.5 w-3.5 text-blue-500" />
                    J. Çift Taraflı Koruma — Emanette Tutma
                  </div>
                  <p className="text-muted-foreground">
                    Ödediğiniz tutar doğrudan avukata gitmez; <strong>Platformun emanet hesabında muhafaza edilip bekletilir</strong>. Görüşme + 48 saatlik itiraz penceresi sonunda haklı tarafa aktarılır. Hem siz hem avukat aynı anda korunursunuz.
                  </p>
                </div>
              </div>
            </div>
          )}

          {userType === "lawyer" && (
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-blue-500" />
                Talep Durumuna Göre Haklarınız ve Yükümlülükleriniz
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded border border-border bg-card">
                  <div className="font-medium text-foreground mb-0.5">A. İnceleme (48 saat)</div>
                  <p className="text-muted-foreground">
                    Kabul/ret hakkı. Aylık 3 ret hakkı vardır. Yanıt vermezseniz otomatik ret.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="font-medium text-foreground mb-0.5">B. Kabul Sonrası</div>
                  <p className="text-muted-foreground">
                    Müvekkil ödeme yapmazsa %50 tazminat hakkınız doğar.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="font-medium text-foreground mb-0.5">C. Belge Yükleme (5 gün)</div>
                  <p className="text-muted-foreground">
                    UYAP QR kodlu belgeler zorunludur. Süre dolarsa müvekkile tam iade yapılır.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card">
                  <div className="font-medium text-foreground mb-0.5">D. Admin Onayı</div>
                  <p className="text-muted-foreground">
                    3 düzeltme hakkı (48 saat). 3. retten sonra ödeme alamazsınız.
                  </p>
                </div>
                <div className="p-2 rounded border border-border bg-card md:col-span-2">
                  <div className="font-medium text-foreground mb-0.5">E. Tamamlandı</div>
                  <p className="text-muted-foreground">
                    48 saat sonunda otomatik ödeme. Cuma 14:00'te haftalık IBAN transferi yapılır.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Sözleşme tam metni */}
          <ScrollArea className="h-[350px] rounded-lg border border-border bg-muted/30 p-4">
            <pre className="whitespace-pre-wrap text-sm text-foreground font-sans leading-relaxed">
              {contractText}
            </pre>
          </ScrollArea>

          {/* Hesaplanmış Ücret Dağılımı */}
          {price > 0 && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-4">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-primary" />
                <span className="font-semibold text-sm">Bu İşleme Özel Hesaplanmış Ücret Dağılımı</span>
              </div>

              {/* Ücret Modeli Açıklaması */}
              <div className="p-3 rounded-md bg-card border border-border text-xs">
                <div className="font-semibold text-foreground mb-1">📊 Ücret Modeli (AAÜT Baremi)</div>
                <p className="text-muted-foreground leading-relaxed">
                  {fees.isBelowThreshold ? (
                    <>Talep edilen bedel <strong className="text-foreground">{fmt(price)} ₺</strong>, AAÜT <strong>45.000 ₺</strong> baremi <strong>altında</strong> olduğundan <strong className="text-foreground">SABİT 500 ₺ Sistem Kullanım Bedeli</strong> uygulanır. Yüzdelik komisyon kesilmez.</>
                  ) : (
                    <>Talep edilen bedel <strong className="text-foreground">{fmt(price)} ₺</strong>, AAÜT <strong>45.000 ₺</strong> baremi <strong>üstünde</strong> olduğundan <strong className="text-foreground">%5 oranında Sistem Kullanım Bedeli</strong> uygulanır.</>
                  )}
                </p>
              </div>

              {/* Ön Görüşme Bedeli — Vurgulu */}
              {consultationFeeProposed > 0 && (
                <div className="p-4 rounded-md border-2 border-amber-500/50 bg-amber-500/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-foreground">🎯 Bu Avukatın Ön Görüşme Bedeli</span>
                    <span className="text-2xl font-extrabold text-amber-600">{fmt(consultationFeeProposed)} ₺</span>
                  </div>
                  <div className="space-y-2 text-xs leading-relaxed mt-3 pt-3 border-t border-amber-500/30">
                    <p className="text-foreground"><strong>► Bu bedel ödendiği an doğrudan avukata gitmez;</strong> Platformun <strong>EMANET HESABINDA</strong> bekletilir.</p>
                    <p className="text-emerald-700 dark:text-emerald-400"><strong>✅ İKİ TARAF DA ANLAŞIRSA:</strong> Bu tutar avukatın talep ettiği toplam hizmet bedelinden <strong>DOĞRUDAN DÜŞÜLÜR</strong> — aynı parayı iki kez ödemezsiniz.</p>
                    <p className="text-blue-700 dark:text-blue-400"><strong>↩️ AVUKAT REDDEDERSE:</strong> Tamamı <strong>SİZE İADE</strong> edilir (kendi paranız geri verilir).</p>
                    <p className="text-muted-foreground"><strong>📋 SİZ REDDEDERSENİZ:</strong> Avukatın 1 saatlik mesleki emeği için "<strong>hukuki danışmanlık ücreti</strong>" olarak avukata ödenir.</p>
                  </div>
                </div>
              )}

              {/* Müvekkil & Avukat Tabloları */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5">
                  <div className="font-semibold text-foreground mb-1">💳 Müvekkil Ödemesi (Ön Görüşme Sonrası Kalan)</div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Avukatın Talep Ettiği Bedel</span><span className="font-medium">{fmt(price)} ₺</span></div>
                  {fees.consultationCredit > 0 && (
                    <>
                      <div className="flex justify-between"><span className="text-muted-foreground">Ön Görüşmede Ödenen Mahsup</span><span className="font-medium text-emerald-600">- {fmt(fees.consultationCredit)} ₺</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Mahsup Sonrası Kalan</span><span className="font-medium">{fmt(fees.remainingServiceFee)} ₺</span></div>
                    </>
                  )}
                  <div className="flex justify-between"><span className="text-muted-foreground">Sistem Kullanım Bedeli {fees.isBelowThreshold ? "(Sabit)" : "(%5)"}</span><span className="font-medium">+ {fmt(fees.clientSystemFee)} ₺</span></div>
                  <div className="flex justify-between border-t border-border pt-1.5 mt-1.5"><span className="font-semibold text-foreground">Şimdi Ödenecek Toplam</span><span className="font-bold text-primary text-base">{fmt(fees.grandTotal)} ₺</span></div>
                </div>
                <div className="space-y-1.5">
                  <div className="font-semibold text-foreground mb-1">⚖️ Avukat Geliri</div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Avukatın Talep Ettiği Bedel</span><span className="font-medium">{fmt(price)} ₺</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Sistem Kullanım Bedeli {fees.isBelowThreshold ? "(Sabit)" : "(%5)"}</span><span className="font-medium text-destructive">- {fmt(fees.lawyerSystemFee)} ₺</span></div>
                  <div className="flex justify-between border-t border-border pt-1.5 mt-1.5"><span className="font-semibold text-foreground">Avukat Net Geliri</span><span className="font-bold text-primary text-base">{fmt(fees.lawyerNet)} ₺</span></div>
                </div>
              </div>

              {/* %5 Fazla Açıklama Notu — Vurgulu */}
              <div className="p-3 rounded-md border-l-4 border-primary bg-primary/10 text-xs leading-relaxed">
                <p className="text-foreground">
                  <strong>ℹ️ Toplamda neden ~%5 fazla görüyorsunuz?</strong> Avukatın talep ettiği bedele ek olarak bir <strong>"Sistem Kullanım Bedeli"</strong> yansıtılır. Bu kalem; avukatın bu hizmeti yürütürken sürekli kullanmak zorunda olduğu <strong>yazılım altyapısı, emanet (escrow) güvenliği ve dijital arşiv</strong> sisteminin karşılığıdır. Avukatın geliri sabittir; bu tutar avukatın talep ettiği bedelin İÇİNDEN değil, ek olarak alınır — böylece avukat hak ettiği geliri tam olarak alır, siz de ne için ödeme yaptığınızı net görürsünüz.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-border">
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">💳 Ödeme Esnekliği:</strong> Bu tutarı tek seferde ödemek zorunda değilsiniz. Avukatla birlikte oluşturacağınız ödeme planı ile <strong>kredi kartı taksiti, EFT/Havale veya kısmi ödemeleri</strong> birleştirebilirsiniz. Süreç sizin nakit akışınıza göre tasarlanır — gözünüz korkmasın.
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">🛡️ Emanet Koruması:</strong> Tüm tutarlar, hizmet tamamlanıp 48 saatlik itiraz penceresi geçene kadar Platformun emanet (escrow) hesabında muhafaza edilir.
                </p>
              </div>
            </div>
          )}

          {/* Platform güvence notu */}
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="h-4 w-4 text-destructive" />
              <span className="font-medium text-sm">Platform Sorumluluk Sınırı</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Avukatımdan; teknoloji ve altyapı hizmet sağlayıcısı olup vekâlet ilişkisinin tarafı değildir.
              Hukuki tavsiyelerin doğruluğu, dava sonuçları ve taraflar arası anlaşmazlıklardan
              sorumlu tutulamaz. Platform sorumluluğu, ilgili işlem için tahsil edilen platform işletim
              ve teknoloji hizmet bedeli ile sınırlıdır (Madde 6).
            </p>
          </div>

          {/* Onay kutusu */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border">
            <Checkbox
              id="accept-contract"
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked === true)}
              className="mt-0.5"
            />
            <label
              htmlFor="accept-contract"
              className="text-sm cursor-pointer select-none"
            >
              <span className="font-medium">
                Yukarıdaki sözleşmeyi okudum, anladım ve tüm şartları (iptal koşulları, süreler,
                yaptırımlar ve Platform sorumluluk sınırları dahil) kabul ediyorum.
              </span>
              <span className="block text-xs text-muted-foreground mt-1">
                Bu sözleşmeyi kabul ederek yasal yükümlülüklerinizi ve olası ceza/iade
                koşullarını onaylamış olursunuz. Kullanım Sözleşmesi, Gizlilik Politikası ve
                Mesafeli Satış Sözleşmesi ile birlikte değerlendirilir.
              </span>
            </label>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            İptal
          </Button>
          <Button
            onClick={handleAccept}
            disabled={!accepted || isLoading}
            className="min-w-[120px]"
          >
            {isLoading ? "İşleniyor..." : "Sözleşmeyi Kabul Et"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceContractModal;

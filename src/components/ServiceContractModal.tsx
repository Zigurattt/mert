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

  const contractText = `HİZMET SÖZLEŞMESİ

MADDE 1 - SÖZLEŞMENİN TARAFLARI

(1) İşbu Sözleşme; bir tarafta hukuki hizmet alan ${clientName || "...................."} (bundan sonra "Müvekkil" olarak anılacaktır), hizmeti sunacak avukat ${lawyerName || "...................."} (bundan sonra "Avukat" olarak anılacaktır) ile diğer tarafta yalnızca teknoloji ve altyapı hizmet sağlayıcısı sıfatıyla Avukatımdan dijital platformu (bundan sonra "Platform" olarak anılacaktır) arasında aşağıdaki hususlarda mutabakata varılarak, dijital ortamda tanzim ve elektronik onay yoluyla imza edilmiştir.

MADDE 2 – TARAFLARA İLİŞKİN BİLGİLER

(1) Taraf Bilgileri

Müvekkil
Adı Soyadı / Unvanı : ${clientName || "...................."}
Tebligat Adresi     : Platform üyelik kayıtlarındaki adres
E-posta             : Platform üyelik kayıtlarındaki e-posta
Telefon             : Platform üyelik kayıtlarındaki telefon

Avukat
Unvan Adı Soyadı    : Av. ${lawyerName || "...................."}
Baro / Sicil No     : Avukat profil sayfasındaki bilgiler
Tebligat Adresi     : Avukat profil sayfasındaki büro adresi
E-posta             : Platform üyelik kayıtlarındaki e-posta

Platform (Teknoloji ve Altyapı Sağlayıcısı)
Ticari Unvan        : Avukatımdan
Niteliği            : 6563 sayılı Kanun kapsamında yer sağlayıcı / SaaS hizmet sağlayıcı
Tebligat Adresi     : Platform Künye sayfasında yayımlanan adres
E-posta             : info@avukatimdan.com

(2) Her üç taraf, (1). fıkrada belirtilen adresleri tebligat adresi olarak kabul etmişlerdir. Adres değişikliği usulüne uygun şekilde Platform üzerinden veya yazılı olarak diğer tarafa tebliğ edilmedikçe, en son bildirilen adrese yapılacak tebliğ ilgili tarafa yapılmış sayılır.

(3) Taraflar; yazılı tebligat süresi içinde olmak kaydıyla Platform içi mesajlaşma, e-posta veya noter aracılığıyla bildirim yapabilirler. 5070 sayılı Elektronik İmza Kanunu uyarınca elektronik onay ıslak imza yerine geçer.

MADDE 3 – İŞİN TANIMI

(1) Sözleşme konusu iş; Müvekkil tarafından talep edilen ve Avukat tarafından Platform üzerinden kabul edilen "${serviceName}" kapsamında; ön analiz / hukuki danışmanlık / dilekçe hazırlama / dava takibi / uzlaşma / belge inceleme hizmetlerinden Avukatın ilan / başvuru kapsamında belirlediklerini sunmasıdır.

(2) Vekâlet ilişkisi yalnızca Müvekkil ile Avukat arasında doğar. Platform; Avukatlık Kanunu ve TBB Reklam Yasağı Yönetmeliği uyarınca hukuki hizmetin tarafı değildir, hukuki tavsiye sunmaz, Avukat yönlendirmesi yapmaz; yalnızca tarafları buluşturan dijital altyapıyı, ödeme/emanet (escrow) işleyişini ve belge arşivini sağlar.

MADDE 4 - SÖZLEŞMENİN BEDELİ

(1) Sözleşme konusu işin Avukat tarafından talep edilen brüt hizmet bedeli ${fmt(price)} ₺'dir. Bu bedel, Avukatın geliri olarak sabit kabul edilmiştir; aşağıdaki kalemler Avukatın gelirinin İÇİNDEN değil, ek olarak veya ayrıca hesaplanır.

(2) Ücret Modeli (AAÜT Baremi):
${fees.isBelowThreshold
  ? `   Talep edilen bedel ${fmt(price)} ₺, AAÜT 45.000 ₺ baremi ALTINDA olduğundan SABİT 500 ₺ "Sistem Kullanım Bedeli" uygulanır. Yüzdelik komisyon kesilmez.`
  : `   Talep edilen bedel ${fmt(price)} ₺, AAÜT 45.000 ₺ baremi ÜSTÜNDE olduğundan %5 oranında "Sistem Kullanım Bedeli" uygulanır.`}

(3) Ön Görüşme Bedeli: Avukatın bu işlem için belirlediği ön görüşme bedeli ${fmt(consultationFeeProposed)} ₺'dir. Tahsil edildiği anda doğrudan Avukata aktarılmaz; Platformun emanet (escrow) hesabında bekletilir.

(4) Bedelin Akıbeti — Üç Senaryo:
   a) ANLAŞMA SAĞLANIRSA: Ön görüşme bedeli, Avukatın talep ettiği toplam hizmet bedelinden DOĞRUDAN MAHSUP EDİLİR; Müvekkil aynı tutarı iki kez ödemez. Avukatın geliri sabit olduğundan bu mahsup Avukatın gelirinden düşmez.
   b) AVUKAT ANLAŞMAYI REDDEDERSE: Ön görüşme payının tamamı Müvekkile İADE edilir. Sistem Kullanım Bedeli ve banka payları Platformun fiilen sunduğu hizmetin karşılığı olduğundan iade edilmez.
   c) MÜVEKKİL ANLAŞMAYI REDDEDERSE: Ön görüşme payı, Avukatın bir saatlik mesleki emeği ve hukuki ön analizi karşılığı "hukuki danışmanlık ücreti" sıfatıyla Avukata ödenir (TKHK m. 15/1-ğ).

(5) Sözleşme bedeli ve tüm ek kalemler; Iyzico Ödeme Sistemi üzerinden Kredi Kartı (taksitli), EFT/Havale veya kısmi/taksitli ödeme yöntemleriyle, Müvekkilin nakit akışına uygun şekilde ödenebilir. İşbu sözleşmeden doğacak Damga Vergisi ve diğer mali yükümlülükler ilgili tarafa aittir.

MADDE 5 - GEÇERLİLİK, YER, SÜRE VE FESİH

(1) Hizmetin İfa Yeri: Çevrim içi (Platformun video konferans altyapısı, dahili mesajlaşma ve dosya yönetim sistemi) veya Avukatın bildirdiği fiziki büro adresi.

(2) Hizmet Süresi: Avukatın iş tanımında belirttiği veya tarafların ödeme planı kapsamında mutabık kaldığı takvim süresi olup, sürelerin işleyişinde aşağıdaki Platform süre tablosu esas alınır:
   - Avukatın ilk yanıt süresi: 48 saat
   - Müvekkilin kalan ödeme süresi (dava): 72 saat
   - Avukatın belge yükleme süresi: 5 gün (120 saat)
   - Platform belge onayı süresi: 72 saat
   - Belge düzeltme süresi: 48 saat
   - Müvekkilin itiraz penceresi: 48 saat

(3) Sözleşmenin uzatılması, tarafların Platform üzerinden karşılıklı yazılı (elektronik) onayı ile mümkündür.

(4) Sözleşme ücreti veya kalan taksitler öngörülen sürede ödenmediği takdirde Platform, ilgili işlemi otomatik olarak askıya alır veya iptal eder; depozito üzerinden Madde 9'da belirlenen ceza/iade oranları uygulanır.

MADDE 6 - DEĞİŞİKLİK

(1) Bu sözleşme hükümlerinde taraflar, Platform üzerinden karşılıklı olarak elektronik onay vermek suretiyle değişiklikler (örn. ödeme planı revizyonu, ek hizmet kapsamı, süre uzatımı) yapabilirler.

(2) Değişikliği gösterir kayıt, Platformun audit_logs sistemine zaman damgası ile kaydedildiği anda yürürlüğe girer; ayrıca ek bir sözleşme metnine ihtiyaç duyulmaksızın işbu sözleşmenin ayrılmaz parçası sayılır (HMK m. 193).

MADDE 7 - SORUMLULUKLAR

(1) Bu sözleşmede tarafların yükümlülükleri:

   a) Platform, sunulan hukuki hizmetin içeriği, kalitesi veya sonucu açısından herhangi bir sorumluluk üstlenmemekte ve hiçbir taahhütte bulunmuş sayılmamaktadır. Platform; yer sağlayıcı, ödeme işlemcisi ve emanet koruyucusu sıfatıyla yalnızca teknolojik altyapı sağlar.

   b) Müvekkil ve Avukat aralarında bu sözleşmeden doğacak ihtilaflarda Platformun taraf olmadığını kabul etmişlerdir. Taraflar işbu Sözleşmeden ve olası sonuçlarından dolayı Platformdan herhangi bir tazminat veya ifa talebinde bulunamaz. Üçüncü şahısların Platformdan talep edeceği her türlü zarar ve ziyanı, ihlali yapan taraf tazmin etmekle yükümlüdür.

   c) Avukatın birincil ve doğrudan sorumluluğu Müvekkile karşıdır. İşbu sözleşme kapsamında yüklenilen hukuki hizmetin TBB Meslek Kuralları, Avukatlık Kanunu ve ilgili mevzuata uygun olarak ifa edilmesi tamamen Avukata aittir.

   d) Avukat, taahhüt ettiği görev ve sorumluluklarını Platform süre tablosuna uygun olarak eksiksiz yerine getirir; UYAP QR kodlu vekâletname, tensip tutanağı ve taraf bilgileri sorgusu gibi zorunlu belgeleri Platforma yükler.

   e) İşbu sözleşme; her iki tarafın elektronik onayı ve Platformun kayıt sistemine işlenmesi ile yürürlüğe girer.

   f) Müvekkil; hizmetin gereği gibi ifa edilebilmesi için talep edilen bilgi ve belgeleri 15 gün içinde Avukata sağlamakla yükümlüdür. Zamanında temin edilmeyen bilgi ve belgelerden doğacak gecikme ve zararlardan Müvekkil sorumludur.

   g) Avukatın hizmet ifası için zorunlu yol gideri, harç, vergi ve resmî masraflar Müvekkile aittir; bu kalemler hizmet bedelinin DIŞINDA kalır.

   h) Müvekkil, Platform üzerinden oluşturulan ödeme planına uygun şekilde, kredi kartı taksiti / EFT / kısmi ödeme yöntemleri arasından seçeceği yolla zamanında ve eksiksiz ödeme yapacaktır.

   i) Taraflar, işbu sözleşme kapsamında hazırlanan dilekçe, mütalaa ve diğer belgeler üzerinde sözleşmeden kaynaklanan haklar dışında üçüncü şahıslara karşı hak talep edemez.

   j) Taraflar, işbu sözleşmeden kaynaklanan hak ve yükümlülüklerini diğer tarafın yazılı muvafakati ve Platformun onayı olmaksızın üçüncü şahıslara devir/temlik edemez.

   k) Hizmet konusu dışında Müvekkil için yapılacak ek işler (örn. ek dilekçe, yeni dava, ek danışmanlık) Platform üzerinden ayrıca ücretlendirilir ve ayrı bir hizmet sözleşmesine konu olur.

MADDE 8 - GİZLİLİK

(1) Taraflar; bu hizmet kapsamında paylaşılan, açıkça "gizli" olarak tanımlanmış veya niteliği gereği gizli sayılan dosya bilgilerini, dilekçeleri, kişisel verileri ve mali bilgileri; gizlilik ve karşılıklı güven ilkelerine sadık kalarak muhafaza edecek, taraflar arasında karşılıklı yazılı bir anlaşmaya varılmadıkça bu bilgileri üçüncü kişilere iletmeyecek, yayınlamayacaktır.

(2) Bu düzenlemede belirtilen durumlar dışında taraflar; sözleşmenin varlığı, şartları ve aralarında paylaşılan bilgilerin güvenliğini sağlamakla yükümlü olduklarını kabul ederler. Tüm hassas belgeler Platform tarafından AES-256 ile şifrelenerek saklanır; erişim audit_logs sistemine kaydedilir.

(3) Hukuksal ve bürokratik süreçler ile diğer yasal düzenlemelerin (KVKK m. 28, CMK, mahkeme talepleri) ifşayı zorunlu kıldığı durumlar hariç; tarafların sağladığı tüm bildirimler, bilgiler, belgeler ve üçüncü şahıslarla ilgili her türlü husus, önceden alınmış yazılı izne tabi olacaktır. Veri işleme faaliyetleri Platformun Gizlilik Politikası ve KVKK Aydınlatma Metni çerçevesinde yürütülür.

MADDE 9 – SÖZLEŞMENİN FESHİ

(1) Taraflardan biri, bu Sözleşme kapsamındaki yükümlülüklerinden herhangi birini yerine getirmezse; diğer taraf durumu Platform üzerinden veya yazılı olarak bildirecek ve 15 gün içinde gerekli düzeltmenin yapılmasını talep edecektir. Bu süre zarfında düzeltme yapılmazsa ilgili taraf, Sözleşmeyi haklı nedenle feshetme hakkını kullanabilir. Fesih bildirimi Platform üzerinden ve ayrıca taahhütlü mektup veya noter aracılığıyla karşı tarafa tebliğ edilir.

(2) İptal/Fesih halinde aşağıdaki iade tablosu uygulanır:
   - Depozito sonrası, Avukat henüz yanıt vermedi : Müvekkile %100 iade
   - Avukat kabul etti, kalan ödeme yapılmadı     : Müvekkile %50 iade (%50 ceza)
   - Kalan ödeme yapıldı, belge yüklenmedi        : Müvekkile %70 iade (%30 ceza)
   - Belge yüklendi, admin onayında               : Müvekkile iade hakkı yok (hizmet fiilen başlamıştır)
   Avukatın haklı sebep olmaksızın iptali halinde her aşamada Müvekkile %100 iade yapılır; Avukata Platform tarafından ihtar / performans puanı düşüşü / geçici askıya alma yaptırımı uygulanır.

(3) Sözleşmeyi haklı nedenle fesheden taraf, fesih işlemi nedeniyle bakiye hak ve alacaklarını talep etme hakkını saklı tutar. Emanet hesabında bekletilen tutarlar, fesih sebebine göre Platform tarafından haklı tarafa aktarılır.

MADDE 10 - ANLAŞMAZLIKLARIN ÇÖZÜMÜ

(1) Taraflar arasında meydana gelebilecek herhangi bir anlaşmazlık durumunda öncelikle Platform Uyuşmazlık Merkezi'ne (5 iş günü içinde inceleme, ücretsiz arabuluculuk) başvurulur.

(2) Platform kararının tatmin edici bulunmaması halinde 6502 sayılı Tüketicinin Korunması Hakkında Kanun kapsamındaki uyuşmazlıklarda yetkili Tüketici Hakem Heyeti veya Tüketici Mahkemesi'ne başvurulabilir.

(3) Diğer tüm anlaşmazlıklarda yetkili merci, İstanbul (Anadolu) Mahkemeleri, İstanbul Anadolu Arabuluculuk Bürosu ve İcra Daireleri olacaktır. Türk Hukuku uygulanır.

MADDE 11 – MÜCBİR SEBEPLER

(1) İşbu sözleşme kapsamında mücbir sebep; tarafların iradesi dışında gelişen veya meydana gelen, önceden öngörülemeyen ve engellenmesi mümkün olmayan, kaçınılmaz nitelikteki dışsal olayları (doğal afet, salgın hastalık, savaş, siber saldırı, ülke çapında elektrik / internet kesintisi, üçüncü taraf altyapı sağlayıcılarının (Iyzico, Supabase, UYAP vb.) hizmet kesintileri) ifade eder. Bu tür olaylar, tarafların yükümlülüklerini yerine getirmesini tamamen veya kısmen engelleyebilir.

(2) Kanunda belirtilen mücbir sebep halleri nedeniyle sözleşme ve/veya sözleşmeden doğan yükümlülüklerin belirlenen süre içinde yerine getirilememesi durumunda taraflar, sözleşmeyi ve süreleri gerektiği şekilde uzatmayı peşinen kabul ederler. İşin gereği süre uzatımının fayda sağlamayacağını gösteriyorsa, sözleşme karşılıklı olarak feshedilmiş sayılır ve emanet hesabındaki tutar ilgili tarafa iade edilir.

(3) Sözleşmenin feshi durumunda, mücbir sebebin ortaya çıkmasına kadar geçen sürede oluşan yükümlülükler geçerliliğini sürdürür. Taraflar mücbir sebebi gerekçe göstererek önceki yükümlülüklerinden kaçınamazlar.

MADDE 12 - YASAL İKAMETGÂHLAR

(1) Bu sözleşme kapsamında yapılacak ihbar ve tebligatlar; Madde 2'de belirtilen adreslere Platform içi mesajlaşma, e-posta, imza karşılığı elden teslim, iadeli taahhütlü posta veya noter aracılığıyla gerçekleştirilecektir. Taraflar, sözleşme süresi boyunca adres değişikliği yapmaları halinde diğer tarafı Platform üzerinden veya yazılı olarak bilgilendirecektir. Aksi takdirde sözleşmede belirtilen adreslere yapılan tebligat geçerli sayılacaktır.

MADDE 13 - SÖZLEŞME KAYNAKLI VERGİ ÖDEMELERİ

(1) Bu sözleşmeden doğacak Damga Vergisi, KDV ve diğer harçlar; ilgili vergiyi doğuran tarafın yasal yükümlülüğü olup Platform bu kalemlerden sorumlu değildir. Platform; sunduğu Sistem Kullanım Bedeli ve emanet/işlem hizmeti karşılığında düzenleyeceği faturalarda yasal KDV oranını uygular.

MADDE 14 - YÜRÜRLÜK

(1) Ondört maddeden ve EK-1 (Bu İşleme Özel Hesaplanmış Ücret Dağılımı) ekinden oluşan işbu sözleşme; taraflarca ${today} tarihinde elektronik ortamda tanzim ve Platformun audit_logs sistemine işlenmek suretiyle imza edilmiş olup, sözleşmenin bir nüshası Müvekkilin, bir nüshası Avukatın Platform paneline kalıcı olarak arşivlenir.

(2) İşbu sözleşme her iki tarafın elektronik onayı ile yürürlüğe girer (5070 sayılı Elektronik İmza Kanunu m. 5).

────────────────────────────────────────────────────────────────

EK-1: BU İŞLEME ÖZEL HESAPLANMIŞ ÜCRET DAĞILIMI

— ÜCRET MODELİ —
${fees.isBelowThreshold
  ? `Bu hizmet için talep edilen bedel (${fmt(price)} ₺), AAÜT 45.000 ₺ baremi altında olduğundan SABİT 500 ₺ "Sistem Kullanım Bedeli" uygulanır. Yüzdelik komisyon kesilmez.`
  : `Bu hizmet için talep edilen bedel (${fmt(price)} ₺), AAÜT 45.000 ₺ baremi üstünde olduğundan %5 oranında "Sistem Kullanım Bedeli" uygulanır.`}

— ÖN GÖRÜŞME BEDELİ (BU AVUKAT İÇİN) —
Başvurduğunuz Avukatın Ön Görüşme Bedeli   : ${fmt(consultationFeeProposed)} ₺
► Bu bedel ödendiği an doğrudan Avukata gitmez; PLATFORMUN EMANET HESABINDA bekletilir.
► İKİ TARAF DA ANLAŞIRSA: Avukatın talep ettiği toplam hizmet bedelinden DOĞRUDAN DÜŞÜLÜR. Aynı tutarı iki kez ödemezsiniz.
► AVUKAT ANLAŞMAYI REDDEDERSE: Tamamı SİZE İADE edilir.
► SİZ ANLAŞMAYI REDDEDERSENİZ: Avukatın 1 saatlik mesleki emeği için "hukuki danışmanlık ücreti" olarak Avukata ödenir.

— MÜVEKKİL ÖDEMESİ (ÖN GÖRÜŞME SONRASI KALAN) —
Avukatın Talep Ettiği Hizmet Bedeli         : ${fmt(price)} ₺
Ön Görüşmede Ödenen Mahsup                  : - ${fmt(fees.consultationCredit)} ₺
Mahsup Sonrası Kalan Hizmet Bedeli          : ${fmt(fees.remainingServiceFee)} ₺
Sistem Kullanım Bedeli ${fees.isBelowThreshold ? "(Sabit)" : "(%5)"}        : ${fmt(fees.clientSystemFee)} ₺
─────────────────────────────────────────────────────
MÜVEKKİLİN ÖDEYECEĞİ TOPLAM                 : ${fmt(fees.grandTotal)} ₺

NOT: Yukarıdaki toplamda kalan hizmet bedelinin yaklaşık %5'i kadar fazla bir tutar görüyorsunuz. Bu fark, Avukatın aldığı bedelden ayrıca Platform tarafından kesilen "Sistem Kullanım Bedeli"dir; yazılım altyapısının ve emanet/güvenlik sisteminin karşılığıdır. Avukatın geliri sabittir; bu kalem Avukatın talep ettiği bedelin İÇİNDEN değil, ek olarak yansıtılır.

— AVUKAT GELİRİ —
Avukatın Talep Ettiği Hizmet Bedeli         : ${fmt(price)} ₺
Sistem Kullanım Bedeli (Avukat) ${fees.isBelowThreshold ? "(Sabit)" : "(%5)"}: - ${fmt(fees.lawyerSystemFee)} ₺
─────────────────────────────────────────────────────
AVUKATIN NET GELİRİ                          : ${fmt(fees.lawyerNet)} ₺

ÖDEME KOLAYLIĞI: Bu toplam tutarı tek seferde ödemek zorunda değilsiniz. Avukatla anlaşılan ödeme planı çerçevesinde Kredi Kartı (taksitli), EFT/Havale veya kısmi ödeme seçeneklerini birlikte kullanabilirsiniz; süreç Müvekkilin nakit akışına uyacak şekilde esnek tasarlanmıştır.

────────────────────────────────────────────────────────────────

İmza Bölümü:

Müvekkil                    Avukat                    Platform
${(clientName || "....................").padEnd(28)}Av. ${(lawyerName || "....................").padEnd(25)}Avukatımdan
Elektronik Onay             Elektronik Onay           Teknoloji ve Altyapı Sağlayıcısı
Tarih: ${today}            Tarih: ${today}          Tarih: ${today}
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
          if (/^HİZMET SÖZLEŞMESİ$/i.test(trimmed)) {
            return `<h1 class="doc-title">${trimmed}</h1>`;
          }
          if (/^MADDE\s\d+/i.test(trimmed)) {
            return `<h2>${trimmed.replace(/\n/g, "<br/>")}</h2>`;
          }
          if (/^EK-?\d+:/i.test(trimmed) || /^İmza Bölümü:/i.test(trimmed)) {
            return `<h2 class="annex">${trimmed.replace(/\n/g, "<br/>")}</h2>`;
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

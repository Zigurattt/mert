import { useState, useMemo, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
  Info,
  Sparkles,
  Calculator,
  Wallet,
  HandCoins,
  Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ServiceContractInteractiveScenarios from "./ServiceContractInteractiveScenarios";
import ClientPaymentPlanDraft from "./payment/ClientPaymentPlanDraft";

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
  /** Optional context to wire payment plan draft to the right application */
  applicationId?: string;
  caseListingId?: string;
  lawyerId?: string;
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
  applicationId,
  caseListingId,
  lawyerId,
}: ServiceContractModalProps) => {
  const [accepted, setAccepted] = useState(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem("avd:reduceMotion") === "1";
    } catch {
      return false;
    }
  });
  const [showPlanDraft, setShowPlanDraft] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem("avd:reduceMotion", reduceMotion ? "1" : "0");
    } catch {
      /* noop */
    }
  }, [reduceMotion]);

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
  @page { size: A4; margin: 22mm 20mm 20mm 20mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  body {
    font-family: "Times New Roman", "Liberation Serif", Georgia, serif;
    font-size: 11pt;
    line-height: 1.55;
    color: #000000;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page { padding: 0; }
  h1.doc-title {
    text-align: center;
    font-size: 16pt;
    font-weight: bold;
    margin: 0 0 18px;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #000;
  }
  h2 {
    font-size: 12pt;
    font-weight: bold;
    color: #000;
    margin: 18px 0 8px;
    text-transform: uppercase;
    page-break-after: avoid;
  }
  h2.annex {
    margin-top: 24px;
    text-align: center;
    border-top: 1px solid #000;
    padding-top: 12px;
  }
  p {
    margin: 6px 0;
    text-align: justify;
    text-justify: inter-word;
    orphans: 3;
    widows: 3;
    white-space: pre-wrap;
  }
  hr { border: 0; border-top: 1px solid #000; margin: 14px 0; }
  footer {
    margin-top: 24px;
    padding-top: 10px;
    border-top: 1px solid #000;
    font-size: 8.5pt;
    color: #000;
    text-align: center;
    line-height: 1.4;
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
    <main>${htmlBody}</main>
    <footer>
      Bu belge, Avukatımdan platformu üzerinden elektronik olarak oluşturulmuştur ve 5070 sayılı Elektronik İmza Kanunu kapsamında ıslak imza yerine geçer.<br/>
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
      <DialogContent
        className="max-w-4xl max-h-[90vh] bg-card border-border overflow-y-auto"
        data-reduce-motion={reduceMotion ? "true" : undefined}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 text-xl flex-wrap">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Hizmet Sözleşmesi
            </div>
            <div className="flex items-center gap-3 mr-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="reduce-motion"
                  checked={reduceMotion}
                  onCheckedChange={setReduceMotion}
                />
                <Label
                  htmlFor="reduce-motion"
                  className="text-xs font-normal text-muted-foreground cursor-pointer select-none"
                >
                  Hareketi azalt
                </Label>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadPdf}
              >
                <Download className="h-4 w-4 mr-1.5" />
                PDF İndir
              </Button>
            </div>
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

          {/* Talep durumlarına göre haklar — interaktif animasyonlu senaryo seçici */}
          {userType === "client" && <ServiceContractInteractiveScenarios />}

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

          {/* Şimdi Ödenecek — Sadeleştirilmiş, Müvekkil Odaklı */}
          {userType === "client" && consultationFeeProposed > 0 && (
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-5 space-y-5 animate-fade-in">
              {/* Başlık */}
              <div className="flex items-center gap-2 animate-fade-in" style={{ animationDelay: "90ms", animationFillMode: "backwards" }}>
                <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm text-foreground">Şu An Sadece Ön Görüşme Ücretini Ödüyorsunuz</div>
                  <div className="text-[11px] text-muted-foreground">Asıl dava ücreti bu görüşmeden sonra netleşir.</div>
                </div>
                {/* AAÜT bilgi pop-over — yalnızca anlamlı koşulda */}
                {price > 0 && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px] gap-1">
                        <Info className="h-3 w-3" />
                        Detayları gör
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 text-xs space-y-2">
                      <div className="font-semibold text-sm">AAÜT Baremi & Sistem Bedeli</div>
                      <p className="text-muted-foreground leading-relaxed">
                        {fees.isBelowThreshold
                          ? `Avukatın talep ettiği bedel (${fmt(price)} ₺) AAÜT 45.000 ₺ baremi altında olduğundan sabit 500 ₺ sistem kullanım bedeli uygulanır.`
                          : `Avukatın talep ettiği bedel (${fmt(price)} ₺) AAÜT 45.000 ₺ baremi üstünde olduğundan kalan tutar üzerinden %5 sistem kullanım bedeli uygulanır.`}
                      </p>
                      <p className="text-muted-foreground leading-relaxed">
                        Bu kalem avukatın gelirinin <strong className="text-foreground">içinden</strong> değil, ek olarak hesaplanır. Tam dağılım sözleşme metninin EK-1 bölümünde yer alır.
                      </p>
                    </PopoverContent>
                  </Popover>
                )}
              </div>

              {/* Ana Tutar Kartı — Sadece Ön Görüşme */}
              <div
                className="relative overflow-hidden rounded-xl border-2 border-primary/40 bg-gradient-to-br from-primary/10 to-primary/5 p-5 animate-scale-in transition-[transform,opacity] duration-500 ease-out"
                style={{ animationDelay: "180ms", animationFillMode: "backwards" }}
              >
                <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
                <div className="relative">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                    Şimdi ödenecek
                  </div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-4xl font-extrabold text-primary tabular-nums">
                      {fmt(consultationFeeProposed)}
                    </span>
                    <span className="text-xl font-bold text-primary">₺</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Ön görüşme bedeli — tek seferlik
                  </div>
                </div>
              </div>

              {/* Üç Güvence Rozeti */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  {
                    icon: Shield,
                    title: "Emanet Hesapta",
                    desc: "Avukata anında geçmez, Platformda bekler.",
                    delay: 240,
                  },
                  {
                    icon: RefreshCw,
                    title: "Avukat reddederse",
                    desc: "Tamamı size iade edilir.",
                    delay: 300,
                  },
                  {
                    icon: CheckCircle2,
                    title: "Anlaşırsanız",
                    desc: "Asıl ücretten doğrudan düşülür.",
                    delay: 360,
                  },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={i}
                      className="rounded-lg border border-border bg-card p-3 hover-scale animate-fade-in transition-[transform,opacity] duration-500 ease-out"
                      style={{ animationDelay: `${item.delay}ms`, animationFillMode: "backwards" }}
                    >
                      <Icon className="h-4 w-4 text-primary mb-1.5" />
                      <div className="text-xs font-semibold text-foreground mb-0.5">{item.title}</div>
                      <div className="text-[11px] text-muted-foreground leading-snug">{item.desc}</div>
                    </div>
                  );
                })}
              </div>

              {/* Ön Görüşme Bedeli Yaşam Döngüsü — 4 adımlı dikey timeline */}
              <div
                className="rounded-xl border border-border bg-muted/20 p-4 animate-fade-in transition-[transform,opacity] duration-500 ease-out"
                style={{ animationDelay: "420ms", animationFillMode: "backwards" }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4 text-primary" />
                  <div className="text-sm font-semibold text-foreground">Bedelinizin Yolculuğu</div>
                </div>
                <ol className="relative border-l-2 border-border ml-2 space-y-3">
                  {[
                    {
                      icon: Wallet,
                      title: "Ödeme alınır",
                      desc: "Tutar Platformun emanet hesabına geçer; avukata aktarılmaz.",
                    },
                    {
                      icon: HandCoins,
                      title: "Ön görüşme yapılır",
                      desc: "Belirlenen tarih ve saatte avukatla görüşürsünüz.",
                    },
                    {
                      icon: Sparkles,
                      title: "Karar verilir",
                      desc: "Anlaşırsanız asıl ücrete mahsup; anlaşmazsanız iade veya danışmanlık ücreti.",
                    },
                    {
                      icon: CheckCircle2,
                      title: "Aktarım veya iade",
                      desc: "48 saatlik itiraz penceresi sonunda hak sahibine tutar geçer.",
                    },
                  ].map((step, idx) => {
                    const Icon = step.icon;
                    return (
                      <li
                        key={idx}
                        className="ml-4 animate-fade-in"
                        style={{ animationDelay: `${480 + idx * 60}ms`, animationFillMode: "backwards" }}
                      >
                        <span className="absolute -left-[11px] flex h-5 w-5 items-center justify-center rounded-full bg-primary/15 ring-2 ring-card">
                          <Icon className="h-3 w-3 text-primary" />
                        </span>
                        <div className="text-xs font-semibold text-foreground">{step.title}</div>
                        <div className="text-[11px] text-muted-foreground leading-snug">{step.desc}</div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Asıl Dava Ücreti — Sonra */}
              <div
                className="rounded-xl border border-dashed border-border bg-muted/30 p-4 animate-fade-in transition-[transform,opacity] duration-500 ease-out"
                style={{ animationDelay: "720ms", animationFillMode: "backwards" }}
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-amber-500/15 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="text-sm font-semibold text-foreground">
                      Asıl dava ücreti bu görüşmeden sonra belirlenir
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Avukatınızla durumunuzu konuşmadan kesin bir ücret ödemenizi istemiyoruz.
                      Görüşme sonunda; iş kapsamı, süresi ve emek karşılığı <strong className="text-foreground">birlikte</strong> netleştirilir.
                      Anlaşırsanız bugün ödediğiniz <strong className="text-foreground">{fmt(consultationFeeProposed)} ₺</strong> bu tutardan düşülür.
                    </p>
                  </div>
                </div>
              </div>

              {/* Ödeme Esnekliği — Rahatlatıcı */}
              <div
                className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 animate-fade-in transition-[transform,opacity] duration-500 ease-out"
                style={{ animationDelay: "780ms", animationFillMode: "backwards" }}
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-full bg-emerald-500/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="text-sm font-semibold text-foreground">
                      Asıl ücreti tek seferde ödemek zorunda değilsiniz
                    </div>
                    <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold mt-0.5">•</span>
                        <span>Sistem üzerinden <strong className="text-foreground">istediğiniz sayıda taksite</strong> bölebilirsiniz.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold mt-0.5">•</span>
                        <span><strong className="text-foreground">Kredi kartı taksiti, EFT/Havale</strong> veya ikisinin karması kullanılabilir.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold mt-0.5">•</span>
                        <span>Bir taksit yerine <strong className="text-foreground">istediğiniz tutar kadar EFT</strong> gönderebilirsiniz; sistem kalanı otomatik düşer.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold mt-0.5">•</span>
                        <span>Plan sizin nakit akışınıza göre avukatla <strong className="text-foreground">birlikte</strong> oluşturulur.</span>
                      </li>
                    </ul>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPlanDraft(true)}
                      className="mt-2 gap-2"
                    >
                      <Calculator className="h-4 w-4" />
                      Asıl ücret için ödeme planı oluştur
                    </Button>
                  </div>
                </div>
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

      {/* Ödeme Planı Taslağı (Bağlayıcı değil) */}
      <ClientPaymentPlanDraft
        isOpen={showPlanDraft}
        onClose={() => setShowPlanDraft(false)}
        estimatedFee={price}
        caseTitle={serviceName}
        applicationId={applicationId}
        caseListingId={caseListingId}
        lawyerId={lawyerId}
      />
    </Dialog>
  );
};

export default ServiceContractModal;

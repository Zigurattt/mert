// Resmi 14-madde "HİZMET SÖZLEŞMESİ" şablonu (Marmara Üniversitesi formatı uyarlaması)
// Kullanım: legal-tools/ContractModule içinden kullanıcı bu şablonu seçip parametreleri doldurabilir.

export interface HizmetSozlesmesiParams {
  musavirAdi?: string;        // Avukat / Hizmet Veren
  musavirSicil?: string;      // Baro sicil no
  musavirAdres?: string;
  musavirEposta?: string;
  musavirTelefon?: string;

  firmaAdi?: string;          // Müvekkil / Firma
  firmaAdres?: string;
  firmaEposta?: string;
  firmaTelefon?: string;

  isTanimi?: string;          // Madde 3 — işin tanımı
  baslamaTarihi?: string;
  bitisTarihi?: string;
  sure?: string;              // Madde 5 — süre
  yer?: string;               // Hizmetin ifa yeri

  bedelTutar?: string;        // Sözleşme bedeli (TL)
  kdvOrani?: string;          // %20 vb.
  bedelToplam?: string;
  ibanHesap?: string;

  yetkiliMahkeme?: string;    // Madde 10
}

export function generateHizmetSozlesmesi(p: HizmetSozlesmesiParams = {}): string {
  const today = new Date().toLocaleDateString("tr-TR");
  const f = (v?: string, fallback = "...........................") => (v && v.trim() ? v : fallback);

  return `HİZMET SÖZLEŞMESİ

MADDE 1 - SÖZLEŞMENİN TARAFLARI

(1) İşbu Sözleşme; bir tarafta hukuki hizmeti sunacak ${f(p.musavirAdi)} (bundan sonra "Hizmet Veren" olarak anılacaktır) ile diğer tarafta hizmeti alan ${f(p.firmaAdi)} (bundan sonra "Müvekkil" olarak anılacaktır) arasında aşağıdaki hususlarda mutabakata varılarak tanzim ve imza edilmiştir.

MADDE 2 – TARAFLARA İLİŞKİN BİLGİLER

(1) Hizmet Veren ve Müvekkil Bilgileri

Hizmet Veren
Unvan Adı Soyadı : ${f(p.musavirAdi)}
Baro / Sicil No  : ${f(p.musavirSicil)}
Adres            : ${f(p.musavirAdres)}
E-posta          : ${f(p.musavirEposta)}
Telefon          : ${f(p.musavirTelefon)}

Müvekkil
Adı / Unvanı     : ${f(p.firmaAdi)}
Adres            : ${f(p.firmaAdres)}
E-posta          : ${f(p.firmaEposta)}
Telefon          : ${f(p.firmaTelefon)}

(2) Her iki taraf, (1). fıkrada belirtilen adreslerini tebligat adresi olarak kabul etmişlerdir. Adres değişikliği usulüne uygun şekilde karşı tarafa tebliğ edilmedikçe, en son bildirilen adrese yapılacak tebliğ ilgili tarafa yapılmış sayılır.

(3) Taraflar; yazılı tebligatı süresi içinde yapmak kaydıyla kurye, faks veya elektronik posta gibi diğer yollarla da bildirim yapabilirler.

MADDE 3 – İŞİN TANIMI

(1) Sözleşme konusu iş; Müvekkil tarafından talep edilen ve Hizmet Veren tarafından kabul edilen aşağıda kapsamı belirtilen hukuki hizmetin sunulmasıdır:

${f(p.isTanimi, "............................................................................................................")}

MADDE 4 - SÖZLEŞMENİN BEDELİ

(1) Sözleşme konusu işin bedeli ${f(p.bedelTutar, "..............")} TL + (%${f(p.kdvOrani, "..")}) KDV dahil toplam ${f(p.bedelToplam, "..............")} TL olup, sözleşme bedeli aşağıda yer alan hesaba hizmet ifasından önce yatırılacaktır.

Ödeme Yapılacak Hesap Bilgileri:
${f(p.ibanHesap, "IBAN: TR.. .... .... .... .... .... ..")}

(2) İşbu sözleşmeden kaynaklanan veya sözleşme imzalandıktan sonra yürürlüğe girecek yasal düzenlemelerden doğacak tüm vergi, resim, harç ve diğer mali yükümlülükler Müvekkil'in sorumluluğundadır.

MADDE 5 - GEÇERLİLİK, YER, SÜRE VE FESİH

(1) Hizmetin Yapılma Yeri : ${f(p.yer, "..............................")}
    Hizmetin Başlama Tarihi: ${f(p.baslamaTarihi, "..../..../20..")}
    Hizmetin Bitiş Tarihi  : ${f(p.bitisTarihi, "..../..../20..")}

(2) Sözleşmenin süresi, işe başlama tarihinden itibaren ${f(p.sure, "..............")} takvim günüdür/aydır/yıldır.

(3) Sözleşmenin uzatılması için, sözleşme bitim tarihinden en geç 30 gün önce Müvekkil yazılı olarak Hizmet Veren'e başvurmalıdır. Ücret ve ödeme planı gibi hususlar yeniden değerlendirilerek Hizmet Veren tarafından kabul edilmesi koşuluyla uzatılabilir.

(4) Sözleşme ücretinin öngörülen sürede ödenmemesi halinde Hizmet Veren, sözleşmenin iptal edildiğini kabul eder. Sözleşmede öngörülen hizmet ücretlerinin zamanında ödenmemesi durumunda yasal gecikme zammı uygulanabilir.

MADDE 6 - DEĞİŞİKLİK

(1) Bu sözleşme hükümlerinde taraflar karşılıklı olarak anlaşmak suretiyle değişiklikler yapabileceklerdir.

(2) Bu değişiklikleri gösterir belgenin taraflarca imzalanarak imzalı sözleşme metnine eklenmesi, ek bir sözleşmeye ihtiyaç bırakmadan uygulama için yeterli olacaktır.

MADDE 7 - SORUMLULUKLAR

(1) Bu sözleşmede tarafların yükümlülükleri:
    a) Hizmet Veren, sözleşme kapsamında taahhüt ettiği görev ve sorumlulukları TBB Meslek Kuralları ve Avukatlık Kanunu'na uygun olarak eksiksiz ve zamanında gerçekleştirmek ve bu yönde gerekli tüm tedbirleri almakla sorumludur.
    b) Müvekkil, hizmet ile ilgili olarak Hizmet Veren'e istenilen bilgi ve belgeleri 15 gün içerisinde sağlayacaktır. Zamanında temin edilmeyen bilgi ve belgelerden doğacak zararlar Müvekkil'e ait olacaktır.
    c) Hizmet Veren'in hizmeti yerine getirebilmesi için gerekli her türlü masraflar, yol giderleri ve diğer harcamalar Müvekkil tarafından karşılanacaktır.
    d) Müvekkil, sözleşmede belirtilen ödeme planına uygun olarak zamanında ve eksiksiz ödeme yapacaktır.
    e) Taraflar, işbu sözleşme kapsamında hazırlanan çalışmalar üzerinde sözleşmeden kaynaklanan hakları dışında hiçbir hak talep edemezler.
    f) Taraflar, işbu sözleşmeden kaynaklanan hak ve yükümlülüklerini diğer tarafın yazılı muvafakati olmadan üçüncü şahıslara temlik edemezler.
    g) Hizmet konusu dışında Müvekkil için yapılacak diğer işler ayrıca ücrete tabi olacaktır.

MADDE 8 - GİZLİLİK

(1) Taraflar, bu hizmet kapsamında yer alan dosyaya/projeye ilişkin olarak açıkça "gizli" olarak tanımlanmış iş bilgilerini, gizlilik ve karşılıklı güven ilkelerine sadık kalarak muhafaza edecek; taraflar arasında karşılıklı bir anlaşmaya varılmadıkça bu bilgileri diğer kuruluşlar, firmalar veya kişilere iletmeyecek, yayınlamayacak ve bildiri olarak paylaşmayacaktır.

(2) Bu düzenlemede belirtilen durumlar dışında taraflar; sözleşmenin varlığı, şartları ve aralarında paylaşılan bilgilerin güvenliğini sağlamakla yükümlü olduklarını ve bu güvenliği en üst yönetim seviyesinden başlayarak tüm düzeylerde temin ettiklerini kabul etmişlerdir.

(3) Hukuksal ve bürokratik süreçler ile diğer yasal düzenlemelerin ifşayı zorunlu kıldığı durumlar hariç; tarafların sağladığı tüm bildirimler, bilgiler, belgeler, kamu duyuruları ve üçüncü şahıslarla ilgili her türlü husus, önceden alınmış yazılı izne tabi olacaktır.

MADDE 9 – SÖZLEŞMENİN FESHİ

(1) Taraflardan biri, bu Sözleşme kapsamındaki yükümlülüklerinden herhangi birini yerine getirmezse; diğer taraf durumu yazılı olarak bildirecek ve 15 gün içinde gerekli düzeltmenin yapılmasını talep edecektir. Bu süre zarfında düzeltme yapılmazsa ilgili taraf, Sözleşmeyi haklı nedenle feshetme hakkını kullanabilecektir. Fesih işlemi taahhütlü mektup ile karşı tarafa bildirilmelidir.

(2) Bu çerçevede sözleşmeyi haklı nedenle fesheden taraf, fesih işlemi nedeniyle bakiye hak ve alacaklarını talep etme hakkını saklı tutar.

MADDE 10 - ANLAŞMAZLIKLARIN ÇÖZÜMÜ

(1) Taraflar arasında meydana gelebilecek herhangi bir anlaşmazlık durumunda başvurulacak yetkili merci, ${f(p.yetkiliMahkeme, "İstanbul (Anadolu) Mahkemeleri, İstanbul Anadolu Arabuluculuk Bürosu ve İcra Daireleri")} olacaktır.

MADDE 11 – MÜCBİR SEBEPLER

(1) İşbu sözleşme kapsamında mücbir sebep; tarafların iradesi dışında gelişen veya meydana gelen, önceden öngörülemeyen ve engellenmesi mümkün olmayan, kaçınılmaz nitelikteki dışsal olayları ifade eder. Bu tür olaylar tarafların ödev, yükümlülük ve borçlarını yerine getirmesini tamamen veya kısmen engelleyebilir ve sözleşmenin ifasını zorlaştırabilir.

(2) Kanunda belirtilen mücbir sebep halleri nedeniyle sözleşme ve/veya sözleşmeden doğan yükümlülüklerin belirlenen süre içinde yerine getirilememesi durumunda taraflar, sözleşmeyi ve çalışmaların süresini gerektiği şekilde uzatmayı peşinen kabul ederler. Eğer işin gereği süre verilmesinin fayda sağlamayacağını gösteriyorsa sözleşme karşılıklı olarak feshedilmiş sayılır.

(3) Sözleşmenin feshi durumunda mücbir sebebin ortaya çıkmasına kadar geçen süre içinde oluşan yükümlülükler geçerliliğini sürdürür. Taraflar mücbir sebebi gerekçe göstererek önceki yükümlülüklerinden kaçınamazlar.

MADDE 12 - YASAL İKAMETGÂHLAR

(1) Bu sözleşme kapsamında yapılacak ihbar ve tebligatlar; yukarıda belirtilen adreslere yazılı olarak imza karşılığında elden teslim, iadeli taahhütlü posta veya noter aracılığıyla gerçekleştirilecektir. Taraflar, sözleşme süresi boyunca adres değişikliği yapmaları halinde diğer tarafı yazılı olarak bilgilendirecektir. Aksi takdirde, sözleşmede belirtilen adreslere yapılan tebligat ve bildirimler geçerli sayılacaktır.

MADDE 13 - SÖZLEŞME KAYNAKLI VERGİ ÖDEMELERİ

(1) Bu sözleşmeden doğacak Damga Vergisi ve harçlar Müvekkil tarafından ödenecektir.

MADDE 14 - YÜRÜRLÜK

(1) Ondört maddeden oluşan işbu sözleşme, taraflarca ${today} tarihinde dört (4) sayfa sözleşme metni ve iki asıl nüsha olacak şekilde tanzim ve imza edilmiş olup, sözleşmenin bir nüshası Hizmet Veren, bir nüshası da Müvekkil tarafından muhafaza edilecektir.

(2) İşbu sözleşme imzalandığı tarihte yürürlüğe girer.


Hizmet Veren                                Müvekkil
Kaşe / İmza                                 Kaşe / İmza


${f(p.musavirAdi)}                         ${f(p.firmaAdi)}
`;
}

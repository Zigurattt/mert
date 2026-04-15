import consumerLawImage from "@/assets/consumer-law-blog.jpg";
import criminalLawImage from "@/assets/criminal-law-blog.jpg";
import taxLawImage from "@/assets/tax-law-blog.jpg";
import adminLawImage from "@/assets/admin-law-blog.jpg";
import ipLawImage from "@/assets/ip-law-blog.jpg";
import environmentLawImage from "@/assets/environment-law-blog.jpg";
import healthLawImage from "@/assets/health-law-blog.jpg";
import sportsLawImage from "@/assets/sports-law-blog.jpg";
import maritimeLawImage from "@/assets/maritime-law-blog.jpg";
import internationalLawImage from "@/assets/international-law-blog.jpg";
import constitutionalLawImage from "@/assets/constitutional-law-blog.jpg";
import bankruptcyLawImage from "@/assets/bankruptcy-law-blog.jpg";
import rentalLawImage from "@/assets/rental-law-blog.jpg";
import trafficLawImage from "@/assets/traffic-law-blog.jpg";
import mobbingImage from "@/assets/mobbing-blog.jpg";
import franchiseLawImage from "@/assets/franchise-law-blog.jpg";
import ecommerceLawImage from "@/assets/ecommerce-law-blog.jpg";
import socialMediaLawImage from "@/assets/social-media-law-blog.jpg";
import refugeeLawImage from "@/assets/refugee-law-blog.jpg";
import bankingLawImage from "@/assets/banking-law-blog.jpg";

import corporateLawImage from "@/assets/corporate-law-blog.jpg";
import realEstateLawImage from "@/assets/real-estate-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import digitalContractImage from "@/assets/digital-contract-blog.jpg";
import mediationImage from "@/assets/mediation-blog.jpg";
import familyLawImage from "@/assets/family-law-blog.jpg";
import laborLawImage from "@/assets/labor-law-blog.jpg";
import aiLegalTechImage from "@/assets/ai-legal-tech-blog.jpg";

export interface BlogListItem {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  featured?: boolean;
}

export interface BlogPostDetail {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorTitle: string;
  date: string;
  readTime: string;
  image: string;
  secondaryImage?: string;
  images?: string[];
  content: string;
}

export const extraBlogListItems: BlogListItem[] = [
  { id: 11, title: "Tüketici Hakları: İade, Garanti ve Cayma Hakkı Rehberi", excerpt: "Satın aldığınız ürün veya hizmetlerde sorun yaşadığınızda haklarınızı bilmeniz kritik önem taşır. Tüketici mahkemesi süreçlerini ve başvuru yollarını inceliyoruz.", category: "Tüketici Hukuku", author: "Av. Selin Yıldız", date: "25 Mart 2026", readTime: "9 dk", image: consumerLawImage, featured: true },
  { id: 12, title: "Ceza Hukukunda Tutuklama ve Gözaltı Süreçleri", excerpt: "Gözaltına alındığınızda veya tutuklandığınızda bilmeniz gereken haklar, avukat talebi ve itiraz süreçleri hakkında kapsamlı rehber.", category: "Ceza Hukuku", author: "Av. Burak Özkan", date: "22 Mart 2026", readTime: "11 dk", image: criminalLawImage, featured: true },
  { id: 13, title: "2026 Vergi Reformu: Bireyler ve Şirketler İçin Değişiklikler", excerpt: "Yeni vergi düzenlemeleri, KDV indirimleri, gelir vergisi dilimleri ve şirketler için teşvik paketleri hakkında bilmeniz gereken her şey.", category: "Vergi Hukuku", author: "Av. Derya Aksoy", date: "20 Mart 2026", readTime: "10 dk", image: taxLawImage },
  { id: 14, title: "İdari Yargıda İptal Davası: Süreç ve Stratejiler", excerpt: "Devlet kurumlarının hukuka aykırı işlemlerine karşı açılan iptal davaları, yürütmenin durdurulması ve idari başvuru yolları.", category: "İdare Hukuku", author: "Av. Mustafa Eren", date: "18 Mart 2026", readTime: "8 dk", image: adminLawImage },
  { id: 15, title: "Marka Tescili ve Fikri Mülkiyet Koruması", excerpt: "İşletmenizin en değerli varlığı olan markanızı nasıl koruyabilirsiniz? Patent, faydalı model ve endüstriyel tasarım tescil süreçleri.", category: "Fikri Mülkiyet", author: "Av. Canan Bulut", date: "16 Mart 2026", readTime: "7 dk", image: ipLawImage },
  { id: 16, title: "Çevre Kirliliği ve Hukuki Sorumluluk", excerpt: "Çevre kirliliğine neden olan işletmelerin cezai ve tazminat sorumlulukları, ÇED raporu zorunlulukları ve vatandaşların başvuru hakları.", category: "Çevre Hukuku", author: "Av. Emre Koç", date: "14 Mart 2026", readTime: "8 dk", image: environmentLawImage },
  { id: 17, title: "Tıbbi Malpraktis: Doktor Hatası Tazminat Davası", excerpt: "Sağlık hizmetlerinde yaşanan hatalar sonucu açılan tazminat davaları, ispat yükü ve bilirkişi süreçleri hakkında kapsamlı inceleme.", category: "Sağlık Hukuku", author: "Av. Ayşe Demir", date: "13 Mart 2026", readTime: "10 dk", image: healthLawImage },
  { id: 18, title: "Spor Hukuku: Transfer Sözleşmeleri ve Uyuşmazlıklar", excerpt: "Futbolcu transfer sözleşmeleri, bonservis bedelleri, CAS tahkim süreçleri ve kulüp-sporcu arasındaki hukuki ilişkiler.", category: "Spor Hukuku", author: "Av. Ali Yılmaz", date: "11 Mart 2026", readTime: "9 dk", image: sportsLawImage },
  { id: 19, title: "Deniz Ticareti Hukuku ve Navlun Sözleşmeleri", excerpt: "Uluslararası deniz ticaretinde navlun sözleşmeleri, konişmento hukuku, gemi haczi ve deniz sigortası konuları.", category: "Deniz Hukuku", author: "Av. Hasan Kır", date: "9 Mart 2026", readTime: "11 dk", image: maritimeLawImage },
  { id: 20, title: "Uluslararası Sözleşmelerde Uygulanacak Hukuk", excerpt: "Yabancılık unsuru taşıyan sözleşmelerde hangi ülke hukukunun uygulanacağı, tahkim şartı ve yetki anlaşmaları.", category: "Uluslararası Hukuk", author: "Av. Zeynep Acar", date: "7 Mart 2026", readTime: "10 dk", image: internationalLawImage },
  { id: 21, title: "Anayasa Mahkemesine Bireysel Başvuru Rehberi", excerpt: "Temel hak ve özgürlüklerinizin ihlal edildiğini düşünüyorsanız, Anayasa Mahkemesi'ne nasıl başvurabileceğinizi adım adım anlatıyoruz.", category: "Anayasa Hukuku", author: "Av. Mehmet Yılmaz", date: "6 Mart 2026", readTime: "12 dk", image: constitutionalLawImage },
  { id: 22, title: "İcra İflas Hukuku: Borç Tahsili ve Haciz Süreci", excerpt: "Alacaklı ve borçlu perspektifinden icra takibi, haciz işlemleri, istihkak davaları ve itiraz yolları.", category: "İcra İflas Hukuku", author: "Av. Fatma Öz", date: "4 Mart 2026", readTime: "9 dk", image: bankruptcyLawImage },
  { id: 23, title: "Kira Sözleşmelerinde Kiracı ve Ev Sahibi Hakları", excerpt: "2026 yılı kira artış oranları, tahliye davaları, depozito iadesi ve kira uyarlama davaları hakkında güncel bilgiler.", category: "Kira Hukuku", author: "Av. Mehmet Kaya", date: "2 Mart 2026", readTime: "8 dk", image: rentalLawImage },
  { id: 24, title: "Trafik Kazalarında Tazminat ve Sigorta Hakları", excerpt: "Trafik kazası sonrası maddi-manevi tazminat hesaplama, kasko ve trafik sigortası kapsamları, kusur oranı tespiti.", category: "Trafik Hukuku", author: "Av. Burak Özkan", date: "28 Şubat 2026", readTime: "7 dk", image: trafficLawImage },
  { id: 25, title: "İşyerinde Mobbing: Hukuki Süreç ve Tazminat Hakları", excerpt: "Psikolojik taciz (mobbing) nedir, nasıl ispatlanır? İşçinin hakları, işverene karşı dava süreçleri ve tazminat hesaplaması.", category: "İş Hukuku", author: "Av. Selin Yıldız", date: "25 Şubat 2026", readTime: "9 dk", image: mobbingImage },
  { id: 26, title: "Franchise (Bayilik) Sözleşmelerinde Hukuki Riskler", excerpt: "Franchise veren ve alan tarafların hakları, rekabet yasağı, bölge koruma ve sözleşme feshi konularında bilinmesi gerekenler.", category: "Ticaret Hukuku", author: "Av. Canan Bulut", date: "22 Şubat 2026", readTime: "8 dk", image: franchiseLawImage },
  { id: 27, title: "E-Ticaret Hukuku: Satıcı ve Alıcı Yükümlülükleri", excerpt: "Online alışveriş platformlarında mesafeli satış sözleşmeleri, iade politikaları ve dijital ürünlerin hukuki boyutu.", category: "E-Ticaret Hukuku", author: "Av. Derya Aksoy", date: "20 Şubat 2026", readTime: "7 dk", image: ecommerceLawImage },
  { id: 28, title: "Sosyal Medyada Hakaret ve İftira Suçları", excerpt: "Sosyal medya üzerinden işlenen suçlar, içerik kaldırma talepleri, erişim engelleme kararları ve dijital delil toplama.", category: "Bilişim Hukuku", author: "Av. Emre Koç", date: "18 Şubat 2026", readTime: "8 dk", image: socialMediaLawImage },
  { id: 29, title: "Yabancılar ve Göç Hukuku: Oturma ve Çalışma İzni", excerpt: "Türkiye'de yaşayan yabancıların oturma izni, çalışma izni başvuruları, vatandaşlık ve uluslararası koruma süreçleri.", category: "Göç Hukuku", author: "Av. Mustafa Eren", date: "15 Şubat 2026", readTime: "10 dk", image: refugeeLawImage },
  { id: 30, title: "Bankacılık Hukuku: Kredi Sözleşmeleri ve Tüketici Hakları", excerpt: "Banka kredi sözleşmelerindeki haksız şartlar, erken ödeme indirimi, dosya masrafı iadesi ve yapılandırma seçenekleri.", category: "Bankacılık Hukuku", author: "Av. Ali Yılmaz", date: "12 Şubat 2026", readTime: "9 dk", image: bankingLawImage },
];

export const extraBlogPostDetails: Record<string, BlogPostDetail> = {
  "11": {
    id: 11, title: "Tüketici Hakları: İade, Garanti ve Cayma Hakkı Rehberi", excerpt: "Satın aldığınız ürün veya hizmetlerde sorun yaşadığınızda haklarınızı bilmeniz kritik önem taşır.", category: "Tüketici Hukuku", author: "Av. Selin Yıldız", authorTitle: "Tüketici Hukuku Uzmanı", date: "25 Mart 2026", readTime: "9 dk", image: consumerLawImage,
    images: [ecommerceLawImage, digitalContractImage, consumerLawImage],
    content: `
      <h2>Tüketici Hakları Neden Bu Kadar Önemli?</h2>
      <p>Türkiye'de <strong>6502 sayılı Tüketicinin Korunması Hakkında Kanun</strong>, tüketicilerin satın aldıkları mal ve hizmetlerden kaynaklanan mağduriyetlerini gidermek amacıyla geniş kapsamlı koruma mekanizmaları sunmaktadır. 2026 yılı itibarıyla tüketici hakem heyetlerine yapılan başvuru sayısı <strong>yıllık 1,2 milyonu</strong> aşmış durumdadır. Bu rakam, vatandaşların haklarını aramasının ne kadar yaygınlaştığını göstermektedir.</p>
      <p>Tüketici hakları, yalnızca bireysel korumanın ötesinde, <strong>piyasa düzeninin sağlanması</strong> açısından da büyük önem taşımaktadır. Bilinçli tüketicilerin varlığı, satıcıları kaliteli ürün ve hizmet sunmaya teşvik eder ve haksız rekabeti engeller. Avrupa Birliği'nin tüketici koruma direktifleriyle uyumlu olan Türk mevzuatı, bu alanda önemli güvenceler sağlamaktadır.</p>
      <p>Tüketici hukuku, günlük yaşamın her alanına nüfuz eden bir hukuk dalıdır. Bir cep telefonu satın almaktan, bir eğitim kurumuna kayıt yaptırmaya; bir otelde konaklama yapmaktan, bir sağlık hizmeti almaya kadar tüm ticari ilişkilerde tüketici hakları devreye girer. Bu nedenle her bireyin temel tüketici haklarını bilmesi, modern toplum hayatının vazgeçilmez bir gerekliliğidir. Özellikle dijitalleşmenin hız kazandığı günümüzde, online alışveriş platformları üzerinden gerçekleştirilen işlemlerde tüketici haklarının bilinmesi daha da kritik bir hale gelmiştir.</p>

      <blockquote>"Tüketici, piyasa ekonomisinin en önemli aktörüdür. Bilinçli tüketici, adil piyasayı oluşturur." — Avrupa Tüketici Örgütü (BEUC)</blockquote>

      <h2>1. Cayma Hakkı: 14 Gün Kuralı</h2>
      <p><strong>Mesafeli satış sözleşmelerinde</strong> (internet, telefon, TV üzerinden yapılan alışverişler) tüketici, herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin <strong>14 gün içinde</strong> sözleşmeden cayma hakkına sahiptir. Bu süre, malın teslim alındığı günden itibaren başlar. Hizmet sözleşmelerinde ise sözleşmenin kurulduğu tarihten itibaren 14 gün geçerlidir. Satıcı, cayma hakkı konusunda tüketiciyi bilgilendirmemişse bu süre <strong>1 yıla</strong> kadar uzar.</p>
      <p>Cayma hakkı, tüketiciyi korumaya yönelik en güçlü araçlardan biridir. Özellikle <strong>online alışverişlerde</strong> ürünü fiziksel olarak inceleme imkanınız olmadığı için bu hak büyük bir güvence sağlar. Ancak her ürün ve hizmet cayma hakkı kapsamında değildir; bu nedenle istisnaları bilmek de bir o kadar önemlidir.</p>
      <p>Cayma hakkını kullanırken dikkat edilmesi gereken en önemli husus, ürünün <strong>olağan kullanımın ötesinde</strong> kullanılmamış olmasıdır. Ürünü deneyebilirsiniz; ancak bir elbiseyi giyip etiketi söktükten sonra veya bir elektronik cihazı açıp kullandıktan sonra cayma hakkı kullanımı tartışmalı hale gelebilir. Mahkemeler, "deneme" ile "kullanma" arasındaki ince çizgiyi her somut olayda ayrıca değerlendirmektedir. Ayrıca cayma bildiriminin <strong>ispat edilebilir şekilde</strong> yapılması son derece önemlidir; sözlü bildirimler ispat güçlüğü yaratabilir.</p>
      <ul>
        <li><strong>Kişiye özel üretilen ürünler</strong> cayma hakkı kapsamı dışındadır; ancak standart ürünlerde bu hak mutlaktır.</li>
        <li><strong>Dijital içerikler</strong> (indirilen yazılımlar, e-kitaplar) açıldıktan sonra cayma hakkından yararlanılamaz.</li>
        <li><strong>Kozmetik ve iç giyim</strong> ürünlerinde ambalajı açılmamış olma şartı aranır.</li>
        <li><strong>Seyahat, konaklama ve eğlence</strong> hizmetlerinde belirli tarihli rezervasyonlarda cayma hakkı uygulanmayabilir.</li>
        <li><strong>Hızla bozulabilecek</strong> veya son kullanma tarihi geçme ihtimali olan ürünlerde cayma hakkı bulunmaz.</li>
        <li><strong>Gazete ve dergi</strong> abonelikleri hariç olmak üzere, süreli yayınlarda cayma hakkı kullanılamaz.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Pratik Bilgi</div>
        <p><strong>Cayma bildirimini yazılı olarak yapın.</strong> E-posta, noter veya kayıtlı elektronik posta (KEP) ile yapılan bildirimler ispat açısından güçlü kanıt oluşturur. Satıcı, cayma bildiriminin kendisine ulaştığı tarihten itibaren <strong>14 gün içinde</strong> ödemeyi iade etmek zorundadır. İade sürecinde kargo masrafı kural olarak satıcıya aittir; ancak tüketicinin iade kargosunu kendisinin karşılayacağına dair sözleşme hükmü geçerlidir.</p>
      </div>

      <hr>

      <h2>2. Garanti Hakları ve Ayıplı Mal</h2>
      <p>Satın aldığınız üründe <strong>ayıp</strong> (kusur, eksiklik, beklenen kaliteye uymama) tespit ettiğinizde, tüketici olarak dört farklı seçimlik hakkınız bulunmaktadır. Bu haklar kanun tarafından güvence altına alınmıştır ve satıcı bunları kısıtlayamaz. Hangi hakkı kullanacağına karar vermek tamamen tüketicinin inisiyatifindedir; satıcı sizi belirli bir seçeneğe zorlayamaz.</p>
      <p>Ayıplı mal kavramı oldukça geniş yorumlanmaktadır. Ürünün ambalajında belirtilen özellikleri taşımaması, reklamda vaat edilen performansı göstermemesi, teknik standartlara uygun olmaması veya muadil ürünlerden beklenen kaliteyi karşılamaması hallerinin tamamı ayıp kapsamında değerlendirilir. Önemli olan nokta, ayıbın <strong>teslim anında var olmasıdır</strong>; teslimden sonraki ilk altı ay içinde ortaya çıkan ayıpların teslim anında mevcut olduğu karine olarak kabul edilir ve ispat yükü satıcıdadır.</p>
      <ul>
        <li><strong>Ücretsiz onarım:</strong> Ürünün ayıpsız misliyle değiştirilmesi veya ücretsiz tamiri talep edilebilir. Onarım süresi <strong>30 iş gününü</strong> geçemez. Bu süre aşılırsa tüketici diğer seçimlik haklarını kullanabilir.</li>
        <li><strong>Ürün değişimi:</strong> Aynı modelin ayıpsız yeni bir örneğiyle değiştirilmesini isteme hakkı mevcuttur. Stokta yoksa muadil bir ürün teklif edilebilir ancak tüketici bunu kabul etmek zorunda değildir.</li>
        <li><strong>Bedel iadesi:</strong> Sözleşmeden dönme yoluyla ödenen bedelin tamamının iadesini talep edebilirsiniz. Ürünü kullandığınız süre için herhangi bir kesinti yapılamaz.</li>
        <li><strong>Bedelden indirim:</strong> Ürünü kullanmaya devam ederek ayıp oranında bir indirim talep edebilirsiniz. Ayıp oranı bilirkişi tarafından belirlenir.</li>
      </ul>
      <p><strong>Garanti süresi</strong> tüketici mallarında en az <strong>2 yıldır</strong> ve bu süre satıcı tarafından kısaltılamaz. İkinci el ürünlerde bu süre <strong>1 yıldan</strong> az olamaz. Garanti belgesi verilmemiş olsa bile kanuni garanti hakkınız devam eder. Ayrıca üretici, satıcı ve ithalatçı garanti yükümlülüğünden <strong>müteselsilen</strong> sorumludur; yani herhangi birine başvurabilirsiniz.</p>

      <h2>3. Tüketici Hakem Heyetleri</h2>
      <p>2026 yılı itibarıyla <strong>104.000 TL</strong> ve altındaki uyuşmazlıklar için tüketici hakem heyetlerine başvuru zorunludur. Bu sınırın üzerindeki uyuşmazlıklarda doğrudan <strong>tüketici mahkemesine</strong> dava açılabilir. Hakem heyeti kararları, taraflar için bağlayıcıdır ve icra yoluyla takip edilebilir. Başvurular <strong>e-Devlet</strong> üzerinden kolayca yapılabilmektedir.</p>
      <p>Tüketici hakem heyetlerine başvuru ücretsizdir ve avukat tutma zorunluluğu bulunmamaktadır. Başvuru sırasında fatura, garanti belgesi, sözleşme ve yazışma kayıtları gibi belgelerin sunulması, başvurunun olumlu sonuçlanma ihtimalini önemli ölçüde artırır. Hakem heyeti kararlarına <strong>15 gün içinde</strong> tüketici mahkemesine itiraz edilebilir. İtiraz, kararın icrasını durdurmaz; ancak mahkeme ayrıca icranın durdurulmasına karar verebilir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">14 gün</div><div class="stat-label">Cayma Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">2 yıl</div><div class="stat-label">Garanti Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">1,2M</div><div class="stat-label">Yıllık Başvuru</div></div>
        <div class="blog-stat"><div class="stat-value">104K TL</div><div class="stat-label">Hakem Heyeti Sınırı</div></div>
      </div>

      <hr>

      <h2>4. Haksız Ticari Uygulamalar</h2>
      <p>Tüketicilerin karar verme süreçlerini etkileyen <strong>aldatıcı veya agresif ticari uygulamalar</strong> kanun tarafından yasaklanmıştır. Sahte indirimler, yanıltıcı reklamlar, zorunlu paket satışlar ve gizli ücretler bu kapsamdadır. Bu tür uygulamalarla karşılaşan tüketiciler, Ticaret Bakanlığı'na şikayette bulunabilir ve ayrıca tazminat davası açabilir.</p>
      <p>Özellikle <strong>"sınırlı süre"</strong> ve <strong>"son fırsat"</strong> gibi ifadelerle tüketiciyi acele karar vermeye zorlayan uygulamalar agresif ticari uygulama kapsamında değerlendirilir. Bunların yanı sıra, ürünlerin <strong>fiyatlarını önce yapay olarak artırıp sonra indirim</strong> uygulamak da aldatıcı ticari uygulama niteliğindedir ve ciddi idari yaptırımlarla karşılanır.</p>
      <p>Haksız ticari uygulamalar yalnızca bireysel tüketicileri değil, piyasa düzenini de olumsuz etkiler. Reklam Kurulu, aldatıcı reklamlara karşı <strong>durdurma ve düzeltme</strong> kararları verebilmektedir. 2026 yılında güncellenen Reklam Kurulu yönetmeliğiyle, sosyal medya influencer reklamlarında da şeffaflık zorunluluğu getirilmiş ve ücretli içeriklerin açıkça işaretlenmesi mecburi kılınmıştır.</p>

      <h2>5. Taksitli Satışlarda Tüketici Hakları</h2>
      <p><strong>Taksitli satış sözleşmelerinde</strong> tüketici, borçlandığı toplam miktarı önceden ödeme hakkına sahiptir ve bu durumda faiz indirimi talep edebilir. Taksitlerden herhangi birinin vadesinde ödenmemesi halinde satıcı, kalan borcun tamamını muaccel kılabilmek için en az <strong>30 gün süre</strong> vererek tüketiciyi yazılı olarak uyarmalıdır.</p>
      <p>Erken ödeme durumunda tüketiciye yapılacak faiz indirimi, kalan vadedeki faiz tutarının tamamını kapsar. Satıcı, erken ödeme için herhangi bir <strong>cezai şart veya ek ücret</strong> talep edemez. Bu hak, hem mal hem de hizmet satışlarında geçerlidir. Taksitli satışlarda ayrıca toplam maliyet oranının (faiz dahil) açıkça gösterilmesi yasal bir zorunluluktur; bu bilgiyi sözleşmede bulamayan tüketici, sözleşmenin iptalini talep edebilir.</p>

      <h2>6. Abonelik Sözleşmeleri ve İptal Hakları</h2>
      <p>Telefon, internet, spor salonu ve dijital platform abonelikleri gibi sürekli edim içeren sözleşmelerde tüketici, sözleşmeyi <strong>herhangi bir zamanda feshetme</strong> hakkına sahiptir. Satıcı, fesih için cezai şart öngöremez ve tüketiciyi belirli bir süre boyunca sözleşmeye bağlı tutamaz. Fesih bildiriminin satıcıya ulaşmasının ardından fatura kesilmesi durdurulmalıdır. Bu alanda en sık karşılaşılan ihlal, tüketicinin iptal talebine rağmen faturalandırmanın devam etmesidir; böyle bir durumda fazla ödenen bedelin tamamı iade edilmelidir.</p>
    `
  },
  "12": {
    id: 12, title: "Ceza Hukukunda Tutuklama ve Gözaltı Süreçleri", excerpt: "Gözaltına alındığınızda veya tutuklandığınızda bilmeniz gereken haklar.", category: "Ceza Hukuku", author: "Av. Burak Özkan", authorTitle: "Ceza Hukuku Uzmanı", date: "22 Mart 2026", readTime: "11 dk", image: criminalLawImage,
    images: [constitutionalLawImage, adminLawImage, criminalLawImage],
    content: `
      <h2>Gözaltı ve Tutuklama: Temel Farklar</h2>
      <p><strong>Gözaltı</strong> ve <strong>tutuklama</strong>, ceza hukuku uygulamasında sıklıkla karıştırılan iki farklı kavramdır. Gözaltı, bir kişinin Cumhuriyet savcısının emriyle <strong>en fazla 24 saat</strong> süreyle özgürlüğünün kısıtlanmasıdır. Tutuklama ise sulh ceza hakiminin kararıyla bir kişinin <strong>cezaevinde</strong> tutulmasını ifade eder. Her iki durumda da kişinin temel hakları anayasal güvence altındadır.</p>
      <p>Gözaltı, soruşturma aşamasında <strong>delil toplama</strong> ve şüphelinin ifadesini alma amacıyla uygulanan geçici bir tedbirdir. Tutuklama ise daha ağır bir müdahaledir ve ancak hakim kararıyla gerçekleştirilebilir. Her iki tedbir de <strong>masumiyet karinesi</strong> ilkesiyle doğrudan ilişkilidir; kişi suçlu ilan edilmeden yargılanma sürecinde özgürlüğünden yoksun bırakılmaktadır.</p>
      <p>Bu iki tedbir arasındaki farkı anlamak, hukuki süreçte doğru adımları atabilmek için büyük önem taşır. Gözaltında olan bir kişi henüz mahkeme önüne çıkmamıştır ve savcılık aşamasında bulunmaktadır. Tutuklanan kişi ise hakim tarafından değerlendirilmiş ve cezaevine konulmasına karar verilmiştir. Her iki aşamada da kişinin haklarını bilmesi, savunmasını etkili bir şekilde yapabilmesi açısından hayati öneme sahiptir. Uygulamada pek çok kişi bu iki kavramı birbirine karıştırmakta ve haklarını zamanında kullanamamaktadır.</p>

      <blockquote>"Suçluluğu hükmen sabit oluncaya kadar, kimse suçlu sayılamaz." — Anayasa Madde 38</blockquote>

      <h2>1. Gözaltında Haklarınız</h2>
      <p>Gözaltına alınan her bireyin aşağıdaki haklara sahip olduğunu bilmesi büyük önem taşımaktadır. Bu haklar <strong>5271 sayılı Ceza Muhakemesi Kanunu</strong> (CMK) tarafından güvence altına alınmıştır. Kolluğun bu hakları size hatırlatma yükümlülüğü bulunmaktadır. Hakların hatırlatılmaması, elde edilen ifadenin hukuka aykırı delil sayılmasına ve yargılamada kullanılamamasına neden olabilir:</p>
      <ul>
        <li><strong>Susma hakkı:</strong> Aleyhinize olabilecek hiçbir beyanda bulunmak zorunda değilsiniz. Bu hak, soruşturmanın her aşamasında geçerlidir ve kullanılması aleyhlerinize yorumlanamaz.</li>
        <li><strong>Avukat talep etme:</strong> Gözaltının başlangıcından itibaren bir avukat talep edebilirsiniz; avukat gelene kadar ifade vermeyebilirsiniz. Baro tarafından atanan avukat hizmeti ücretsizdir.</li>
        <li><strong>Yakınlarınıza haber verme:</strong> Gözaltına alındığınız bir yakınınıza veya belirlediğiniz bir kişiye derhal bildirilmelidir. Bu hak hiçbir koşulda kısıtlanamaz.</li>
        <li><strong>Gözaltı nedenini öğrenme:</strong> Hangi suçla itham edildiğiniz ve gözaltı gerekçesi size açıkça bildirilmelidir.</li>
        <li><strong>Tıbbi muayene:</strong> Gözaltına alınışta ve serbest bırakılışta tıbbi muayene yaptırma hakkınız vardır. Bu muayene raporları önemli delil niteliği taşır.</li>
        <li><strong>Tercüman hakkı:</strong> Türkçe bilmiyorsanız veya engelli bireyseniz, ifade sırasında tercüman bulundurulması zorunludur.</li>
      </ul>
      <p>Gözaltı sürecinde kolluğun <strong>fiziksel veya psikolojik baskı</strong> uygulaması kesinlikle yasaktır. İşkence ve kötü muamele yasağı, Anayasa ve Avrupa İnsan Hakları Sözleşmesi tarafından mutlak bir yasak olarak düzenlenmiştir. Baskı altında alınan ifadeler, yargılamada delil olarak kullanılamaz. Baskıya maruz kaldığınızı düşünüyorsanız, bu durumu avukatınıza ve tıbbi muayene sırasında doktora mutlaka bildirin.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Kritik Uyarı</div>
        <p>Gözaltı süresi bireysel suçlarda <strong>24 saati</strong> aşamaz. Toplu suçlarda (3 veya daha fazla kişinin birlikte işlediği suçlar) bu süre <strong>4 güne</strong> kadar uzatılabilir. Süre bitiminde savcı, tutuklama talep etmezse kişi serbest bırakılmak zorundadır. Gözaltı süresinin aşılması halinde kişi, <strong>haksız gözaltı tazminatı</strong> talep edebilir.</p>
      </div>

      <hr>

      <h2>2. Tutuklama Şartları</h2>
      <p>Tutuklama, ceza yargılamasında en ağır <strong>koruma tedbiri</strong> olup ancak belirli şartların birlikte gerçekleşmesi halinde uygulanabilir. Tutuklamanın bir ceza değil, tedbir olduğu unutulmamalıdır. Hakim, tutuklama kararı verirken bu koşulların tamamının varlığını somut gerekçelerle açıklamalıdır:</p>
      <ul>
        <li><strong>Kuvvetli suç şüphesi:</strong> Kişinin suçu işlediğine dair somut delillerin bulunması gerekir. Soyut şüphe yeterli değildir.</li>
        <li><strong>Tutuklama nedeni:</strong> Kaçma şüphesi, delil karartma tehlikesi veya tanık üzerinde baskı ihtimali bulunmalıdır.</li>
        <li><strong>Ölçülülük ilkesi:</strong> Tutuklama yerine adli kontrol tedbirlerinin yeterli olup olmadığı değerlendirilmelidir. Adli kontrol yeterliyse tutuklama kararı verilemez.</li>
      </ul>
      <p>Ayrıca bazı suçlarda (örneğin <strong>terör suçları, organize suçlar</strong>) tutuklama nedenlerinin varlığı karine olarak kabul edilir. Bu "katalog suçlar" CMK'nın 100/3. maddesinde sınırlı olarak sayılmıştır. Katalog suçlarda dahi hakimin somut gerekçe göstermesi ve ölçülülük ilkesini değerlendirmesi anayasal bir zorunluluktur. Anayasa Mahkemesi, gerekçesiz veya şablon gerekçeli tutuklama kararlarını ihlal olarak değerlendirmektedir.</p>

      <h2>3. Tutukluluk Süreleri</h2>
      <p>Ağır ceza mahkemesinin görev alanına girmeyen suçlarda tutukluluk süresi en çok <strong>1 yıldır</strong> ve zorunlu hallerde 6 ay daha uzatılabilir. Ağır ceza mahkemesinin görev alanına giren suçlarda ise azami tutukluluk süresi <strong>2 yıl</strong> olup, zorunlu hallerde <strong>3 yıla</strong> kadar uzatılabilir. Bu sürelerin aşılması halinde kişi tahliye edilmelidir.</p>
      <p>Uzun tutukluluk süreleri, <strong>Anayasa Mahkemesi</strong> ve <strong>AİHM</strong> tarafından kişi hürriyeti ve güvenliği hakkının ihlali olarak değerlendirilmektedir. Türkiye aleyhine verilen pek çok AİHM kararı, uzun tutukluluk süreleriyle ilgilidir. Özellikle soruşturma aşamasında tutukluluk süresinin uzaması, yargının hız ve etkinlik sorununa işaret etmektedir. Mahkemelerin tutukluluk incelemelerini <strong>dosya üzerinden</strong> değil, duruşmalı olarak yapması ve sanığın savunmasını dinlemesi hukuki güvencenin temel şartıdır.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">24 saat</div><div class="stat-label">Gözaltı Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">4 gün</div><div class="stat-label">Toplu Suçlarda</div></div>
        <div class="blog-stat"><div class="stat-value">2 yıl</div><div class="stat-label">Ağır Ceza Tutukluluk</div></div>
        <div class="blog-stat"><div class="stat-value">30 gün</div><div class="stat-label">İnceleme Süresi</div></div>
      </div>

      <hr>

      <h2>4. Tutuklama Kararına İtiraz</h2>
      <p>Tutuklama kararına karşı <strong>7 gün</strong> içinde itiraz edilebilir. İtiraz, kararı veren hakimin bağlı olduğu bir üst mahkemeye yapılır. Ayrıca tutukluluk durumunun <strong>en geç 30 günde bir</strong> resen incelenmesi gerekmektedir. Bu inceleme sırasında avukatın hazır bulunma ve görüşlerini sunma hakkı mevcuttur.</p>
      <p>İtiraz dilekçesinde tutuklama şartlarının oluşmadığı, delillerin toplandığı ve kaçma şüphesinin bulunmadığı somut gerekçelerle ortaya konmalıdır. <strong>Adli kontrol</strong> tedbirleri (yurt dışı çıkış yasağı, imza atma, elektronik kelepçe gibi) alternatif olarak talep edilebilir. İtiraz incelemesi sırasında mahkeme, tutuklamanın devamına veya adli kontrol tedbiri uygulanarak tahliyeye karar verebilir. Her tutukluluk incelemesinde yeni delil durumu, yargılama süreci ve kişinin bireysel koşulları yeniden değerlendirilmelidir.</p>

      <h2>5. Adli Kontrol Tedbirleri</h2>
      <p>Tutuklama yerine uygulanabilecek <strong>adli kontrol tedbirleri</strong> şunlardır: yurt dışına çıkış yasağı, belirli aralıklarla imza atma yükümlülüğü, elektronik izleme (kelepçe), konutu terk etmeme, belirli yerlere gitmeme ve güvence bedeli yatırma. Bu tedbirler, kişinin özgürlüğüne daha az müdahale ederek yargılama sürecinin güvence altına alınmasını sağlar.</p>
      <p>Adli kontrol tedbirlerine uyulmaması halinde, tedbirler <strong>tutuklamaya dönüştürülebilir</strong>. Bu nedenle adli kontrol şartlarına titizlikle uyulması büyük önem taşır. Uygulamada en sık karşılaşılan adli kontrol ihlali, imza atma yükümlülüğünün yerine getirilmemesidir. İmza yükümlülüğü genellikle haftada bir veya iki kez belirli bir karakola gidilerek yerine getirilir. Ayrıca adli kontrol tedbirlerinin kaldırılması veya hafifletilmesi her zaman talep edilebilir; değişen koşullar mahkemeye sunularak tedbirin yeniden değerlendirilmesi istenebilir.</p>

      <h2>6. Haksız Tutuklama Tazminatı</h2>
      <p>Beraat eden veya hakkında kovuşturmaya yer olmadığına dair karar verilen kişiler, tutuklu kaldıkları süre için <strong>devletten tazminat</strong> talep edebilir. Bu tazminat, hem maddi hem de manevi zararı kapsar. Başvuru, kararın kesinleşmesinden itibaren <strong>3 ay</strong> içinde ve her halde kararın kesinleşmesinden itibaren <strong>1 yıl</strong> içinde yapılmalıdır. Tazminat miktarı, kişinin tutuklu kaldığı süre, iş kaybı, ailevi etkiler ve psikolojik zarar göz önünde bulundurularak hesaplanır.</p>
    `
  },
  "13": {
    id: 13, title: "2026 Vergi Reformu: Bireyler ve Şirketler İçin Değişiklikler", excerpt: "Yeni vergi düzenlemeleri ve teşvik paketleri hakkında bilmeniz gereken her şey.", category: "Vergi Hukuku", author: "Av. Derya Aksoy", authorTitle: "Vergi Hukuku Uzmanı", date: "20 Mart 2026", readTime: "10 dk", image: taxLawImage,
    images: [bankingLawImage, corporateLawImage, taxLawImage],
    content: `
      <h2>2026 Vergi Reformunun Genel Çerçevesi</h2>
      <p>2026 yılında yürürlüğe giren <strong>kapsamlı vergi reformu</strong>, hem bireysel mükellefleri hem de kurumsal yapıları doğrudan etkileyen köklü değişiklikler içermektedir. Reform, vergi tabanının genişletilmesi, dijital ekonominin vergilendirilmesi ve uluslararası standartlara uyum olmak üzere <strong>üç temel sütun</strong> üzerine inşa edilmiştir.</p>
      <p>Bu reform, OECD'nin <strong>BEPS (Base Erosion and Profit Shifting)</strong> eylem planıyla uyumlu olarak hazırlanmış ve özellikle çokuluslu şirketlerin vergi planlaması uygulamalarını sınırlandırmayı amaçlamaktadır. Türkiye, bu reformla G20 ülkeleri arasındaki vergi uyumunu güçlendirme hedefini ortaya koymuştur.</p>
      <p>Reformun en dikkat çekici yönlerinden biri, <strong>dijital ekonominin vergilendirilmesine</strong> yönelik kapsamlı düzenlemeler içermesidir. Kripto varlık gelirleri, dijital reklam gelirleri ve platform ekonomisi kazançları ilk kez sistematik bir şekilde vergi kapsamına alınmıştır. Ayrıca yeşil dönüşümü teşvik eden vergisel araçlar da reformun önemli bileşenleri arasında yer almaktadır. Reform, yalnızca gelir artırma değil, aynı zamanda vergi adaletini güçlendirme ve ekonomik dönüşümü destekleme hedefleri taşımaktadır.</p>

      <blockquote>"Vergi, devletin vatandaşa sunduğu hizmetlerin karşılığıdır; adil ve şeffaf olmalıdır." — Maliye Bakanlığı Reform Komisyonu</blockquote>

      <h2>1. Gelir Vergisi Dilimleri</h2>
      <p>2026 yılı için <strong>gelir vergisi dilimleri</strong> yeniden düzenlenmiştir. Düşük gelir gruplarının vergi yükü hafifletilirken, yüksek gelir gruplarında kademeli artış uygulanmaktadır. Bu düzenleme, vergi adaletinin sağlanması ve gelir eşitsizliğinin azaltılması hedeflerine hizmet etmektedir:</p>
      <ul>
        <li><strong>0-110.000 TL:</strong> %15 oranında gelir vergisi uygulanır.</li>
        <li><strong>110.000-230.000 TL:</strong> %20 oranında gelir vergisi uygulanır.</li>
        <li><strong>230.000-580.000 TL:</strong> %27 oranında gelir vergisi uygulanır.</li>
        <li><strong>580.000-800.000 TL:</strong> %35 oranında gelir vergisi uygulanır.</li>
        <li><strong>800.000 TL üzeri:</strong> %40 oranında gelir vergisi uygulanır.</li>
      </ul>
      <p>Yeni dilim yapısı, özellikle orta gelir grubundaki mükelleflere önemli bir vergi avantajı sağlamaktadır. Önceki sisteme kıyasla, <strong>yıllık 200.000 TL</strong> gelir elde eden bir mükellefin vergi yükü yaklaşık <strong>%8 oranında</strong> azalmıştır. Buna karşılık yüksek gelirli bireyler için artan oranlılık ilkesi daha belirgin hale getirilmiştir.</p>

      <hr>

      <h2>2. Kurumlar Vergisi ve Teşvikler</h2>
      <p>Kurumlar vergisi oranı <strong>%25</strong> olarak korunurken, teknoloji ve Ar-Ge yatırımlarına yönelik önemli teşvikler getirilmiştir. Yazılım geliştirme faaliyetlerinden elde edilen kazançların <strong>%50'si</strong> kurumlar vergisinden muaf tutulmuştur. Yeşil enerji yatırımları için ise <strong>5 yıl süreyle</strong> vergi indirimi uygulanmaktadır.</p>
      <p>Ayrıca KOBİ'lere yönelik özel bir düzenlemeyle, yıllık cirosu <strong>5 milyon TL'nin</strong> altında kalan işletmelere %5'lik indirimli kurumlar vergisi oranı uygulanması öngörülmüştür. Bu düzenleme, küçük ve orta ölçekli işletmelerin rekabet gücünü artırmayı hedeflemektedir. Teşvik sistemi, bölgesel kalkınma hedefleriyle de entegre edilmiş olup, kalkınma öncelikli illerdeki yatırımlara ek vergi avantajları sunulmaktadır.</p>
      <p>Yatırım teşvik belgesi kapsamında gerçekleştirilen yatırımlarda <strong>KDV istisnası</strong>, <strong>gümrük vergisi muafiyeti</strong> ve <strong>sigorta primi işveren payı desteği</strong> gibi ek avantajlar da sağlanmaktadır. Bu teşviklerin toplamda mükellefe sağladığı mali avantaj, yatırım büyüklüğüne bağlı olarak yatırım maliyetinin <strong>%15 ile %40'ı</strong> arasında değişebilmektedir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Teşvik Fırsatı</div>
        <p>Teknoloji geliştirme bölgelerinde (Teknopark) faaliyet gösteren şirketler, <strong>2028 sonuna kadar</strong> kurumlar vergisi muafiyetinden yararlanmaya devam edecektir. Bu muafiyet, yazılım ihracatından elde edilen geliri de kapsamaktadır. Teknopark'ta çalışan personelin gelir vergisi ve SGK primi de desteklenmektedir.</p>
      </div>

      <h2>3. Dijital Hizmet Vergisi</h2>
      <p><strong>Dijital hizmet vergisi</strong> oranı %7,5 olarak belirlenmiştir. Bu vergi, Türkiye'den elde edilen dijital reklam gelirleri, dijital içerik satışları ve dijital platform hizmetlerini kapsamaktadır. Yıllık cirosu <strong>20 milyon TL'nin</strong> altında kalan işletmeler bu vergiden muaftır.</p>
      <p>Dijital hizmet vergisi, özellikle uluslararası teknoloji devlerinin Türkiye'deki faaliyetlerinden elde ettikleri gelirlerin vergilendirilmesini amaçlamaktadır. Google, Facebook, Amazon gibi şirketlerin Türkiye'deki reklam ve satış gelirleri bu vergi kapsamındadır. Vergi, beyanname usulüyle üçer aylık dönemlerde ödenmektedir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%25</div><div class="stat-label">Kurumlar Vergisi</div></div>
        <div class="blog-stat"><div class="stat-value">%7,5</div><div class="stat-label">Dijital Hizmet Vergisi</div></div>
        <div class="blog-stat"><div class="stat-value">%50</div><div class="stat-label">Ar-Ge Muafiyeti</div></div>
        <div class="blog-stat"><div class="stat-value">5 yıl</div><div class="stat-label">Yeşil Enerji İndirimi</div></div>
      </div>

      <hr>

      <h2>4. E-Fatura ve Dijital Dönüşüm Zorunlulukları</h2>
      <p>Vergi reformuyla birlikte <strong>e-fatura</strong> zorunluluğu genişletilmiştir. 2026 itibarıyla yıllık cirosu <strong>2 milyon TL'yi</strong> aşan tüm mükellefler e-fatura kullanmak zorundadır. Ayrıca e-arşiv fatura, e-defter ve e-irsaliye kullanımı da kademeli olarak zorunlu hale getirilmiştir. Bu düzenlemeler, vergi kayıp ve kaçağını azaltmayı hedeflemektedir.</p>
      <p>Dijital dönüşüm sürecinde işletmelerin karşılaştığı en büyük zorluk, <strong>mevcut muhasebe sistemlerinin güncellenmesi</strong> ve personelin eğitilmesidir. Gelir İdaresi Başkanlığı, geçiş sürecini kolaylaştırmak amacıyla ücretsiz eğitim programları ve teknik destek hizmeti sunmaktadır. E-fatura sistemine entegre olmayan işletmelere <strong>özel usulsüzlük cezası</strong> uygulanmaktadır.</p>

      <h2>5. Kripto Varlık Vergilendirmesi</h2>
      <p>2026 reformunun en yenilikçi düzenlemelerinden biri, <strong>kripto varlık kazançlarının vergilendirilmesidir</strong>. Kripto para alım-satımından elde edilen kazançlar, <strong>değer artışı kazancı</strong> olarak gelir vergisine tabi tutulmaktadır. Yıllık <strong>50.000 TL'lik</strong> istisna tutarı uygulanmakta, bu tutarı aşan kazançlar beyan edilmek zorundadır. Kripto varlık borsalarına da müşteri bilgilerini Gelir İdaresi ile paylaşma yükümlülüğü getirilmiştir.</p>
    `
  },
  "14": {
    id: 14, title: "İdari Yargıda İptal Davası: Süreç ve Stratejiler", excerpt: "Devlet kurumlarının hukuka aykırı işlemlerine karşı açılan iptal davaları.", category: "İdare Hukuku", author: "Av. Mustafa Eren", authorTitle: "İdare Hukuku Uzmanı", date: "18 Mart 2026", readTime: "8 dk", image: adminLawImage,
    images: [constitutionalLawImage, mediationImage, adminLawImage],
    content: `
      <h2>İdari Yargı Sistemi ve Önemi</h2>
      <p><strong>İdari yargı</strong>, devlet ile birey arasındaki uyuşmazlıkların çözümünde temel güvence mekanizmasıdır. İdarenin her türlü eylem ve işlemi yargısal denetime tabidir. Bu ilke, <strong>hukuk devleti</strong> anlayışının en temel yansımasıdır ve Anayasa'nın 125. maddesiyle güvence altına alınmıştır.</p>
      <p>İdari yargı sistemi, <strong>idare mahkemeleri</strong>, <strong>vergi mahkemeleri</strong> ve <strong>Danıştay</strong> olmak üzere üç kademeli bir yapıdan oluşmaktadır. İdare mahkemeleri, bireylerin kamu kurumlarına karşı açtıkları davaların büyük çoğunluğunu inceleyen ilk derece mahkemeleridir. İstinaf aşamasında bölge idare mahkemeleri devreye girer; Danıştay ise en üst yargı mercii olarak temyiz incelemesi yapar ve içtihat birliğini sağlar.</p>
      <p>İdari yargının varlığı, vatandaşların devlet karşısında güçsüz kalmasını önleyen en önemli mekanizmadır. İmar planı değişiklikleri, ruhsat iptalleri, memur disiplin cezaları, öğrenci not itirazları, vergi tarhiyatları ve belediye kararları gibi günlük yaşamı doğrudan etkileyen pek çok konuda idari yargıya başvurulabilir. Yıllık olarak idare mahkemelerinde <strong>500.000'in üzerinde</strong> dava açılmaktadır ve bu davalar hukuk devleti ilkesinin fiilen işlediğinin göstergesidir.</p>

      <blockquote>"İdarenin her türlü eylem ve işlemlerine karşı yargı yolu açıktır." — Anayasa Madde 125</blockquote>

      <h2>1. İptal Davası Nedir?</h2>
      <p><strong>İptal davası</strong>, idarenin hukuka aykırı bir işleminin ortadan kaldırılması amacıyla açılan davadır. İptal kararı, işlemi <strong>başından itibaren</strong> geçersiz kılar. Bu dava türü, yetki, şekil, sebep, konu ve maksat yönlerinden hukuka aykırılık iddiasına dayanır:</p>
      <ul>
        <li><strong>Yetki unsuru:</strong> İşlemi yapan makamın bu konuda yetkili olup olmadığı incelenir. Yetkisiz bir makamın yaptığı işlem ağır ve bariz yetki tecavüzü oluşturur.</li>
        <li><strong>Şekil unsuru:</strong> İşlemin kanunda öngörülen usul ve şekle uygun yapılıp yapılmadığı değerlendirilir. Savunma hakkının tanınmaması tipik bir şekil sakatlığıdır.</li>
        <li><strong>Sebep unsuru:</strong> İşlemin dayandığı hukuki ve fiili gerekçelerin yeterli olup olmadığı araştırılır.</li>
        <li><strong>Konu unsuru:</strong> İşlemin hukuk düzenine uygun olup olmadığı kontrol edilir.</li>
        <li><strong>Maksat unsuru:</strong> İşlemin kamu yararı amacına uygun yapılıp yapılmadığı incelenir. Kişisel çıkar amacıyla yapılan işlemler yetki saptırması oluşturur.</li>
      </ul>

      <hr>

      <h2>2. Dava Açma Süresi</h2>
      <p>İdari işlemlere karşı dava açma süresi, işlemin tebliğinden itibaren <strong>60 gündür</strong>. Vergi mahkemelerinde bu süre <strong>30 gündür</strong>. Bu süreler hak düşürücü nitelikte olup, sürenin kaçırılması halinde dava reddedilir. Ancak idari başvuru yolu tüketilmek istendiğinde, başvuru süreyi durdurur ve idarenin cevap vermemesi halinde zımni ret süresi tamamlandıktan sonra dava süresi yeniden başlar.</p>
      <p>Dava açma süresinin başlangıcı konusunda dikkat edilmesi gereken önemli bir husus, işlemin <strong>yazılı olarak tebliğ edilmesi</strong> gerekliliğidir. Sözlü bildirimler dava süresini başlatmaz. Öğrenme tarihinin ispatı, süre hesaplamasında belirleyici rol oynar. İlan yoluyla yapılan işlemlerde ise ilan tarihinden itibaren süre işlemeye başlar.</p>

      <h2>3. Yürütmenin Durdurulması</h2>
      <p>İptal davası açılması, işlemin <strong>otomatik olarak durmasını sağlamaz</strong>. Bu nedenle dava dilekçesinde ayrıca <strong>yürütmenin durdurulması</strong> talep edilmelidir. Mahkeme, işlemin uygulanması halinde telafisi güç veya imkansız zararlar doğacağını ve işlemin açıkça hukuka aykırı olduğunu tespit ederse yürütmenin durdurulmasına karar verir. Bu karar, davanın sonuçlanmasına kadar işlemin uygulanmasını engeller.</p>
      <p>Yürütmenin durdurulması kararı, idari yargılamanın en etkili araçlarından biridir. Özellikle yıkım kararları, ruhsat iptalleri ve görevden alma gibi geri dönüşü zor olan işlemlerde bu talep hayati önem taşır. Mahkeme, yürütmenin durdurulması talebini genellikle <strong>48 saat ile 7 gün</strong> arasında karara bağlamaktadır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚖️ Pratik Bilgi</div>
        <p>İdari dava açmadan önce ilgili kuruma <strong>itiraz başvurusu</strong> yapmanız faydalı olabilir. Bazı durumlarda idare, yargı sürecine gerek kalmadan işlemini geri alabilir veya düzeltebilir. Bu yol, hem zaman hem de maliyet tasarrufu sağlar.</p>
      </div>

      <hr>

      <h2>4. Tam Yargı Davaları</h2>
      <p>İptal davasından farklı olarak <strong>tam yargı davası</strong>, idarenin hukuka aykırı işlem veya eylemlerinden doğan zararların tazmini amacıyla açılır. Maddi ve manevi tazminat talep edilebilir. İdarenin hizmet kusuru veya kusursuz sorumluluğu hallerinde tam yargı davası açılabilir. Örneğin kamu hastanesinde meydana gelen bir tıbbi hata nedeniyle devlete karşı tam yargı davası açılır.</p>

      <h2>5. İdari Başvuru Yolları</h2>
      <p>Dava açmadan önce <strong>idari başvuru yollarının</strong> tüketilmesi bazı durumlarda zorunludur. Üst makama başvuru, itiraz ve şikayet gibi yollar kullanılabilir. İdari başvuru, dava açma süresini durdurur. İdarenin başvuruya <strong>60 gün</strong> içinde cevap vermemesi halinde başvuru reddedilmiş sayılır ve bu tarihten itibaren dava açma süresi yeniden işlemeye başlar.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">60 gün</div><div class="stat-label">Dava Açma Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">500K+</div><div class="stat-label">Yıllık Dava</div></div>
        <div class="blog-stat"><div class="stat-value">48 saat</div><div class="stat-label">Yürütme Durdurma</div></div>
        <div class="blog-stat"><div class="stat-value">%45</div><div class="stat-label">Kabul Oranı</div></div>
      </div>
    `
  },
  "15": {
    id: 15, title: "Marka Tescili ve Fikri Mülkiyet Koruması", excerpt: "Markanızı nasıl koruyabilirsiniz?", category: "Fikri Mülkiyet", author: "Av. Canan Bulut", authorTitle: "Fikri Mülkiyet Uzmanı", date: "16 Mart 2026", readTime: "7 dk", image: ipLawImage,
    images: [corporateLawImage, digitalContractImage, ipLawImage],
    content: `
      <h2>Fikri Mülkiyet: İşletmelerin Görünmez Hazinesi</h2>
      <p><strong>Fikri mülkiyet hakları</strong>, bir işletmenin en değerli ancak çoğu zaman en az korunan varlıklarıdır. Markalar, patentler, endüstriyel tasarımlar ve telif hakları, işletmelerin rekabet avantajını oluşturur. Türkiye'de <strong>TÜRKPATENT</strong> (Türk Patent ve Marka Kurumu), fikri mülkiyet haklarının tescili ve korunmasından sorumlu kurumdur.</p>
      <p>Küreselleşen ekonomide fikri mülkiyet haklarının değeri her geçen gün artmaktadır. Dünyanın en değerli şirketlerinin varlıklarının <strong>%80'inden fazlası</strong> maddi olmayan varlıklardan (marka değeri, patentler, ticari sırlar) oluşmaktadır. Bu nedenle fikri mülkiyet stratejisi, işletmelerin uzun vadeli başarısının temel taşlarından biridir. Türkiye'de yıllık marka başvuru sayısı <strong>180.000'i</strong> aşmış durumdadır ve bu rakam ülkenin girişimcilik ekosisteminin canlılığını yansıtmaktadır.</p>

      <h2>1. Marka Tescil Süreci</h2>
      <p>Marka tescili, bir işaretin (kelime, logo, şekil, renk, ses) belirli mal veya hizmetler için <strong>münhasır kullanım hakkı</strong> sağlar. Tescilsiz kullanım, marka hakkı doğursa da tescil, ispat kolaylığı ve üçüncü kişilere karşı güçlü bir koruma sağlar. Tescil süreci şu aşamalardan oluşur:</p>
      <ul>
        <li><strong>Araştırma:</strong> Benzer markaların varlığı TÜRKPATENT veri tabanında ve uluslararası veri tabanlarında kontrol edilir. Bu aşama, başvurunun reddedilme riskini önemli ölçüde azaltır.</li>
        <li><strong>Başvuru:</strong> Online veya fiziksel başvuru yapılır. Başvuru, marka örneği, mal/hizmet sınıfları ve başvuru sahibi bilgilerini içerir.</li>
        <li><strong>İnceleme:</strong> TÜRKPATENT tarafından mutlak ve nispi ret nedenleri yönünden inceleme yapılır. Mutlak ret nedenleri re'sen araştırılır.</li>
        <li><strong>Yayın:</strong> Markanın Resmi Marka Bülteni'nde yayınlanması ve <strong>2 ay</strong> süreyle itiraz sürecinin işlemesi.</li>
        <li><strong>Tescil:</strong> İtiraz olmazsa veya itiraz reddedilirse tescil belgesi verilir. Tescil, başvuru tarihinden itibaren hüküm doğurur.</li>
      </ul>
      <p>Marka tescilinde en kritik adım, doğru <strong>Nice sınıflandırmasının</strong> belirlenmesidir. Toplam 45 sınıf bulunmakta olup, her sınıf farklı mal veya hizmet grubunu temsil etmektedir. Yanlış sınıf seçimi, markanın korunmak istenen alanda tescilsiz kalmasına neden olabilir. Ayrıca çok sınıflı başvurularda her ek sınıf için ayrı ücret ödenmektedir.</p>

      <hr>

      <h2>2. Patent ve Faydalı Model</h2>
      <p><strong>Patent</strong>, yeni, buluş basamağı içeren ve sanayiye uygulanabilir buluşlara <strong>20 yıl</strong> süreyle koruma sağlar. <strong>Faydalı model</strong> ise daha düşük yenilik eşiğiyle <strong>10 yıl</strong> süreyle koruma sunar. Patent, buluş sahibine rakiplerinin aynı buluşu ticari olarak kullanmasını engelleme hakkı verir.</p>
      <p>Patent başvurusu sürecinde <strong>araştırma raporu</strong> ve <strong>inceleme raporu</strong> aşamaları zorunludur. Bu raporlar, buluşun yenilik ve buluş basamağı kriterlerini karşılayıp karşılamadığını değerlendirir. Patent başvuru süreci ortalama <strong>2-4 yıl</strong> sürmekte olup, bu sürede buluş sahibi geçici korumadan yararlanır. Uluslararası patent koruması için PCT (Patent İşbirliği Antlaşması) yolu kullanılabilir ve tek bir başvuruyla 150'den fazla ülkede koruma talep edilebilir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">180K+</div><div class="stat-label">Yıllık Başvuru</div></div>
        <div class="blog-stat"><div class="stat-value">10 yıl</div><div class="stat-label">Marka Koruma</div></div>
        <div class="blog-stat"><div class="stat-value">20 yıl</div><div class="stat-label">Patent Koruma</div></div>
        <div class="blog-stat"><div class="stat-value">6-12 ay</div><div class="stat-label">Tescil Süresi</div></div>
      </div>

      <hr>

      <h2>3. İhlal Halinde Başvuru Yolları</h2>
      <p>Marka hakkınızın ihlal edilmesi durumunda <strong>tecavüzün tespiti, men'i ve ref'i davaları</strong> açılabilir. Ayrıca <strong>maddi ve manevi tazminat</strong> talep edilebilir. İhlal eden tarafın elde ettiği kazanç da hak sahibi tarafından talep edilebilmektedir. Savcılığa suç duyurusunda bulunularak <strong>cezai yaptırım</strong> da talep edilebilir.</p>
      <p>Marka ihlali davalarında mahkeme, ihtiyati tedbir olarak ihlalin <strong>derhal durdurulmasına</strong> karar verebilir. Özellikle sahte ürün satışlarında gümrüklerde el koyma, üretim tesislerinde mühürleme ve online satışlarda erişim engeli gibi tedbirler uygulanabilir. İhlal tazminatı hesaplanırken, hak sahibinin uğradığı fiili zarar, yoksun kalınan kazanç ve ihlalcinin elde ettiği gelir yöntemleri ayrı ayrı veya birlikte kullanılabilir.</p>

      <h2>4. Dijital Ortamda Fikri Mülkiyet Koruması</h2>
      <p>İnternet üzerindeki marka ve telif hakkı ihlallerine karşı <strong>FSEK</strong> (Fikir ve Sanat Eserleri Kanunu) kapsamında erişim engeli kararı talep edilebilir. Sosyal medya platformlarındaki taklit hesaplar ve sahte ürün satışları için de hukuki yollara başvurulabilir. E-ticaret platformlarının <strong>bildirim üzerine kaldırma (notice and takedown)</strong> yükümlülüğü bulunmaktadır; hak sahibi, ihlali platform sağlayıcısına bildirdiğinde içeriğin kaldırılması zorunludur.</p>

      <h2>5. Endüstriyel Tasarım Koruması</h2>
      <p><strong>Endüstriyel tasarım tescili</strong>, bir ürünün görsel özelliklerini (şekil, renk, doku, malzeme) koruma altına alır. Tescil süresi <strong>5 yıl</strong> olup, beşer yıllık dönemlerle toplam <strong>25 yıla</strong> kadar uzatılabilir. Mobilya, tekstil, otomotiv ve ambalaj sektörlerinde endüstriyel tasarım koruması büyük ekonomik değer taşımaktadır.</p>
    `
  },
  "16": {
    id: 16, title: "Çevre Kirliliği ve Hukuki Sorumluluk", excerpt: "Çevre kirliliğine neden olan işletmelerin sorumlulukları.", category: "Çevre Hukuku", author: "Av. Emre Koç", authorTitle: "Çevre Hukuku Uzmanı", date: "14 Mart 2026", readTime: "8 dk", image: environmentLawImage,
    images: [adminLawImage, environmentLawImage],
    content: `
      <h2>Çevre Hukuku: Doğanın Avukatı</h2>
      <p><strong>Çevre hukuku</strong>, doğal kaynakların korunması, çevre kirliliğinin önlenmesi ve sürdürülebilir kalkınmanın sağlanması amacıyla oluşturulmuş hukuki çerçevedir. Türkiye'de <strong>2872 sayılı Çevre Kanunu</strong> bu alanın temel düzenlemesidir ve "kirleten öder" ilkesini benimsemiştir. Son yıllarda iklim değişikliği ve çevresel sürdürülebilirlik konularının gündemin ön sıralarına yükselmesiyle, çevre hukuku alanındaki dava sayısı önemli ölçüde artmıştır.</p>
      <p>Çevre hukukunun temel amacı, ekonomik kalkınma ile çevre koruması arasında denge kurmaktır. Sanayi tesislerinin faaliyetleri, madencilik projeleri, enerji üretimi ve kentsel dönüşüm gibi alanlarda çevresel etki değerlendirmesi yapılması zorunlu hale getirilmiştir. Avrupa Birliği Yeşil Mutabakat hedefleriyle uyumlu olarak Türkiye de 2053 yılı net sıfır emisyon hedefini benimsemiş ve bu doğrultuda çevre mevzuatını güçlendirmektedir.</p>

      <h2>1. Çevresel Etki Değerlendirmesi (ÇED)</h2>
      <p>Büyük ölçekli yatırım projeleri için <strong>ÇED raporu</strong> alınması zorunludur. ÇED süreci, projenin çevreye olası etkilerinin değerlendirilmesi ve gerekli önlemlerin belirlenmesi amacıyla yürütülür:</p>
      <ul>
        <li><strong>ÇED gereklidir kararı:</strong> Çevresel etkilerin detaylı incelenmesi gerektiğini belirtir. Bu süreç 1-2 yıl sürebilir.</li>
        <li><strong>ÇED gerekli değildir kararı:</strong> Projenin çevresel etkisinin sınırlı olduğunu gösterir. Bu karar da yargısal denetime tabidir.</li>
        <li><strong>Halkın katılımı toplantısı:</strong> Proje bölgesindeki vatandaşların görüşlerinin alınması zorunludur. Bu toplantılarda dile getirilen endişeler rapora yansıtılmalıdır.</li>
      </ul>
      <p>ÇED sürecinde halkın katılımı, yalnızca bilgilendirme değil, aynı zamanda <strong>demokratik denetim</strong> işlevi görmektedir. Vatandaşlar ve sivil toplum kuruluşları, ÇED raporunun yetersiz olduğunu düşündüklerinde idare mahkemesine başvurarak <strong>ÇED olumlu kararının iptalini</strong> talep edebilirler. Türkiye'de pek çok büyük proje, ÇED iptal davaları sonucunda durdurulmuş veya yeniden değerlendirilmiştir.</p>

      <hr>

      <h2>2. Kirleten Öder İlkesi</h2>
      <p>Bu ilkeye göre çevre kirliliğine neden olan gerçek veya tüzel kişiler, kirliliğin giderilmesi ve eski haline getirilmesi masraflarını <strong>bizzat karşılamak zorundadır.</strong> Bu ilke, çevre kirliliğinin maliyetinin topluma değil, kirliliğe neden olana yüklenmesini amaçlar.</p>
      <p>Kirleten öder ilkesinin uygulanmasında en önemli sorun, <strong>kirliliğin kaynağının tespitidir</strong>. Özellikle birden fazla işletmenin faaliyet gösterdiği sanayi bölgelerinde, kirliliğin hangi işletmeden kaynaklandığının belirlenmesi teknik ve hukuki açıdan karmaşık olabilir. Bu durumlarda bilirkişi incelemeleri ve çevresel izleme verileri belirleyici rol oynar.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🌍 Güncel Gelişme</div>
        <p>2026 yılında yürürlüğe giren <strong>Yeşil Mutabakat Eylem Planı</strong> kapsamında, karbon emisyonu sınırlarını aşan işletmelere uygulanan idari para cezaları <strong>%200 oranında</strong> artırılmıştır. Ayrıca AB sınırında karbon düzenleme mekanizması (SKDM) kapsamında ihracatçı firmaların karbon ayak izini raporlama zorunluluğu getirilmiştir.</p>
      </div>

      <h2>3. Cezai Sorumluluk</h2>
      <p>Çevre kirliliğine kasten veya taksirle neden olan kişiler, <strong>Türk Ceza Kanunu'nun 181-184. maddeleri</strong> uyarınca hapis cezasıyla karşı karşıya kalabilir. Çevrenin kasten kirletilmesi halinde <strong>1 ila 5 yıl</strong> hapis cezası öngörülmektedir. Taksirle kirletme halinde ise ceza yarı oranında indirilir. Tüzel kişiler (şirketler) açısından güvenlik tedbirleri uygulanabilir; bunlar arasında faaliyetin durdurulması, iznin iptali ve müsadere gibi yaptırımlar yer alır.</p>

      <hr>

      <h2>4. Çevre Davalarında Dava Ehliyeti</h2>
      <p>Çevre davalarında dava ehliyeti geniş yorumlanmaktadır. Yalnızca doğrudan zarar görenler değil, <strong>çevre örgütleri ve sivil toplum kuruluşları</strong> da dava açma hakkına sahiptir. Bu yaklaşım, çevre korumasının kamusal niteliğini yansıtmaktadır. Bireylerin çevre hakkı, Anayasa'nın 56. maddesiyle güvence altına alınmıştır ve herkes sağlıklı ve dengeli bir çevrede yaşama hakkına sahiptir.</p>

      <h2>5. İdari Para Cezaları ve Yaptırımlar</h2>
      <p>Çevre mevzuatına aykırı davranan işletmelere <strong>idari para cezası</strong>, <strong>faaliyetin geçici veya süresiz durdurulması</strong>, <strong>tesis kapatma</strong> ve <strong>çevre izni iptali</strong> gibi yaptırımlar uygulanabilir. 2026 yılı itibarıyla çevresel idari para cezalarının üst sınırı <strong>50 milyon TL'ye</strong> yükseltilmiştir. Tekrarlayan ihlallerde ceza miktarı her seferinde iki katına çıkarılmaktadır.</p>
    `
  },
  "17": {
    id: 17, title: "Tıbbi Malpraktis: Doktor Hatası Tazminat Davası", excerpt: "Sağlık hizmetlerinde yaşanan hatalar sonucu açılan tazminat davaları.", category: "Sağlık Hukuku", author: "Av. Ayşe Demir", authorTitle: "Sağlık Hukuku Uzmanı", date: "13 Mart 2026", readTime: "10 dk", image: healthLawImage,
    images: [mediationImage, criminalLawImage, healthLawImage],
    content: `
      <h2>Tıbbi Malpraktis Nedir?</h2>
      <p><strong>Tıbbi malpraktis</strong> (tıbbi hata), sağlık profesyonellerinin mesleki standartlara uygun davranmaması sonucu hastaya zarar verilmesidir. Dünya Sağlık Örgütü verilerine göre hastane yatışlarının <strong>%8-12'sinde</strong> tıbbi hata yaşanmakta ve bunların önemli bir kısmı önlenebilir niteliktedir. Türkiye'de yıllık olarak binlerce tıbbi malpraktis davası açılmakta ve bu davalar hem maddi hem de manevi boyutuyla büyük önem taşımaktadır.</p>
      <p>Tıbbi hata kavramı, yalnızca ameliyat hatalarını değil, <strong>teşhis gecikmeleri</strong>, <strong>yanlış ilaç uygulamaları</strong>, <strong>enfeksiyon kontrolü eksiklikleri</strong> ve <strong>hasta takibindeki aksaklıkları</strong> da kapsamaktadır. Sağlık hizmeti sunan herkes — doktorlar, hemşireler, eczacılar, diş hekimleri ve diğer sağlık profesyonelleri — mesleki standartlara uyma yükümlülüğü altındadır. Bu yükümlülüğe aykırı davranış, hukuki sorumluluk doğurur.</p>

      <h2>1. Tıbbi Hatanın Unsurları</h2>
      <p>Bir tıbbi uygulamanın <strong>hata</strong> olarak nitelendirilebilmesi için dört temel unsurun bir arada bulunması gerekir:</p>
      <ul>
        <li><strong>Hukuka aykırılık:</strong> Sağlık profesyonelinin tıbbi standartlara aykırı davranması. Standart, aynı uzmanlık alanındaki ortalama bir hekimin göstermesi gereken özen düzeyidir.</li>
        <li><strong>Kusur:</strong> Sağlık personelinin gerekli dikkat ve özeni göstermemesi. Kasıt veya ihmal şeklinde ortaya çıkabilir.</li>
        <li><strong>Zarar:</strong> Hastanın bedensel, ruhsal veya ekonomik zarara uğraması. Zarar, tedavi giderleri, iş gücü kaybı ve manevi acıyı kapsar.</li>
        <li><strong>İlliyet bağı:</strong> Zarar ile tıbbi hata arasında nedensellik bağının bulunması. Zararın tıbbi hatadan kaynaklandığının ispatı gerekir.</li>
      </ul>
      <p>Bu unsurların tamamının birlikte gerçekleşmesi zorunludur. Örneğin hekim hata yapmış olsa bile bu hata hastaya zarar vermemişse tazminat yükümlülüğü doğmaz. Aynı şekilde hasta zarar görse bile bu zarar hekimin hatasından kaynaklanmıyorsa (örneğin hastalığın doğal seyri) sorumluluk söz konusu olmaz.</p>

      <hr>

      <h2>2. Dava Sürecinde İspat</h2>
      <p>Tıbbi malpraktis davalarında <strong>bilirkişi raporu</strong> belirleyici rol oynar. Adli Tıp Kurumu veya üniversite hastaneleri bünyesindeki bilirkişi heyetleri, tıbbi uygulamanın standartlara uygun olup olmadığını değerlendirir. Hastanın <strong>aydınlatılmış onam</strong> formunu imzalaması, hekimi her durumda sorumluluktan kurtarmaz.</p>
      <p>Aydınlatılmış onam, hastanın yapılacak tıbbi müdahale, riskleri, alternatifleri ve olası sonuçları hakkında <strong>yeterli ve anlaşılır şekilde bilgilendirilmesini</strong> gerektirir. Şablon formlar imzalatmak yeterli değildir; bilgilendirmenin hastanın anlayabileceği dilde ve düzeyde yapılması zorunludur. Yargıtay kararlarına göre, aydınlatma yükümlülüğünü yerine getirmeyen hekim, müdahale başarılı olsa bile hukuki sorumluluk taşıyabilir.</p>
      <p>İspat sürecinde <strong>tıbbi kayıtlar</strong> (hasta dosyası, ameliyat raporu, hemşire gözlem formu, ilaç uygulama çizelgesi) en önemli delillerdir. Bu kayıtların eksiksiz tutulması hem hastanın hem de hekimin korunması açısından hayati önem taşır. Kayıtlardaki eksiklikler veya sonradan yapılan değişiklikler, mahkeme tarafından hekim aleyhine yorumlanabilir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Önemli Not</div>
        <p>Tıbbi malpraktis davalarında zamanaşımı süresi, zararın öğrenildiği tarihten itibaren <strong>5 yıl</strong> ve her halde fiilin gerçekleştiği tarihten itibaren <strong>20 yıldır.</strong> Zamanaşımı süresinin başlangıcı, tıbbi hatanın fark edildiği an olup, bu anın tespiti uygulamada tartışmalı olabilir.</p>
      </div>

      <h2>3. Tazminat Türleri</h2>
      <p>Tıbbi hata mağdurları hem <strong>maddi</strong> hem de <strong>manevi tazminat</strong> talep edebilir. Maddi tazminat; tedavi giderleri, iş gücü kaybı ve bakım masraflarını kapsarken, manevi tazminat hastanın çektiği acı ve ızdırabın karşılığıdır. Ölüm halinde yakınlar <strong>destekten yoksun kalma tazminatı</strong> talep edebilir.</p>
      <p>Tazminat hesaplamasında hastanın yaşı, mesleği, gelir düzeyi, engel oranı ve bakım ihtiyacı gibi faktörler dikkate alınır. Sürekli iş göremezlik halinde gelecekte kaybedilecek kazanç da hesaplamaya dahil edilir. Son yıllarda mahkemelerin hükmettiği tazminat miktarları önemli ölçüde artmıştır; kalıcı sakatlık durumlarında <strong>milyon TL'yi aşan</strong> tazminatlara hükmedilmektedir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%8-12</div><div class="stat-label">Tıbbi Hata Oranı</div></div>
        <div class="blog-stat"><div class="stat-value">5 yıl</div><div class="stat-label">Zamanaşımı</div></div>
        <div class="blog-stat"><div class="stat-value">%65</div><div class="stat-label">Cerrahi Hatalar</div></div>
        <div class="blog-stat"><div class="stat-value">%90</div><div class="stat-label">Önlenebilir</div></div>
      </div>

      <hr>

      <h2>4. Kamu ve Özel Sağlık Kuruluşlarında Farklılıklar</h2>
      <p>Kamu hastanelerinde meydana gelen tıbbi hatalar için doğrudan doktora değil, <strong>idareye karşı</strong> tam yargı davası açılır. İdare, ödediği tazminatı kusurlu personele <strong>rücu</strong> edebilir. Özel hastanelerde ise hem hastane hem de hekim doğrudan sorumlu tutulabilir. Hastane ile hekim arasındaki sorumluluk <strong>müteselsilen</strong> (birlikte) uygulanır.</p>
      <p>Kamu hastanelerinde dava açma süresi, zararın öğrenildiği tarihten itibaren <strong>1 yıl</strong> ve her halde eylem tarihinden itibaren <strong>5 yıldır</strong>. Özel hastanelerde ise genel zamanaşımı süreleri uygulanır. Bu süre farkı, dava açılacak doğru yargı kolunun belirlenmesini kritik hale getirmektedir.</p>

      <h2>5. Zorunlu Mesleki Sorumluluk Sigortası</h2>
      <p>Türkiye'de tüm hekimlerin <strong>zorunlu mesleki sorumluluk sigortası</strong> yaptırması gerekmektedir. Bu sigorta, tıbbi hata sonucu oluşan zararları belirli bir limite kadar karşılar. Sigorta kapsamı ve limitleri her yıl güncellenmektedir. Ancak sigortanın kasıtlı eylemleri kapsamadığı ve limitlerin çoğu zaman gerçek zarar miktarının altında kaldığı unutulmamalıdır.</p>
    `
  },
  "18": {
    id: 18, title: "Spor Hukuku: Transfer Sözleşmeleri ve Uyuşmazlıklar", excerpt: "Futbolcu transfer sözleşmeleri ve CAS tahkim süreçleri.", category: "Spor Hukuku", author: "Av. Ali Yılmaz", authorTitle: "Spor Hukuku Uzmanı", date: "11 Mart 2026", readTime: "9 dk", image: sportsLawImage,
    images: [internationalLawImage, sportsLawImage],
    content: `
      <h2>Spor Hukuku: Sahanın Ötesindeki Mücadele</h2>
      <p><strong>Spor hukuku</strong>, sporcu-kulüp ilişkilerinden doping düzenlemelerine, transfer kurallarından yayın haklarına kadar geniş bir alanı kapsayan dinamik bir hukuk dalıdır. Özellikle <strong>profesyonel futbol</strong> alanında yüksek mali değerli transferler ve sözleşme uyuşmazlıkları bu dalın en yoğun iş alanlarını oluşturmaktadır.</p>
      <p>Türkiye'de spor hukuku alanı hızla gelişmektedir. Süper Lig kulüplerinin yıllık transfer harcamaları <strong>milyar TL'yi</strong> aşmakta ve bu büyük mali hacim, beraberinde karmaşık hukuki uyuşmazlıkları getirmektedir. Sporcu sözleşmeleri, menajerlik anlaşmaları, sponsorluk sözleşmeleri ve yayın hakları gibi konular, uzmanlaşmış hukuki bilgi gerektirmektedir. Ayrıca e-spor sektörünün büyümesiyle birlikte dijital spor hukuku da yeni bir alan olarak ortaya çıkmaktadır.</p>

      <h2>1. Transfer Sözleşmeleri</h2>
      <p>Profesyonel sporcu sözleşmeleri, tarafların hak ve yükümlülüklerini detaylı şekilde düzenleyen karmaşık belgelerdir. FIFA düzenlemeleri çerçevesinde belirli standartlara uyulması zorunludur:</p>
      <ul>
        <li><strong>Sözleşme süresi:</strong> En az 1 sezon, en fazla 5 sezon olabilir. 18 yaş altı sporcularla en fazla 3 yıllık sözleşme yapılabilir.</li>
        <li><strong>Ücret ve primler:</strong> Aylık ücret, maç primleri, gol primleri, şampiyonluk primleri ve diğer yan haklar detaylı şekilde belirlenmelidir.</li>
        <li><strong>Bonservis ve transfer ücreti:</strong> Kulüpler arası transfer bedelinin belirlenmesi, ödeme koşulları ve taksitlendirme şartları.</li>
        <li><strong>Fesih maddeleri:</strong> Tek taraflı fesih koşulları, cezai yaptırımlar ve serbest kalma bedeli (buy-out clause) düzenlemeleri.</li>
        <li><strong>İmaj hakları:</strong> Sporcunun görüntüsünün ticari kullanımına ilişkin hakların paylaşımı giderek daha önemli hale gelmektedir.</li>
      </ul>
      <p>Transfer sözleşmelerinde en sık karşılaşılan uyuşmazlık, <strong>haklı sebeple fesih</strong> konusundadır. Sporcunun ücretinin ödenmemesi, sağlık koşullarının sağlanmaması veya sportif nedenlerle kadro dışı bırakılması haklı fesih nedeni oluşturabilir. Kulüp açısından ise sporcunun disiplin ihlalleri, doping kullanımı veya performans düşüklüğü fesih gerekçesi olabilir.</p>

      <hr>

      <h2>2. CAS (Spor Tahkim Mahkemesi) Süreci</h2>
      <p><strong>CAS</strong> (Court of Arbitration for Sport), Lozan merkezli uluslararası spor uyuşmazlıkları tahkim kurumudur. CAS kararları <strong>kesin ve bağlayıcıdır.</strong> CAS'a başvuru, genellikle ulusal federasyon veya FIFA kararlarına karşı yapılır ve süreç ortalama <strong>6-12 ay</strong> sürmektedir.</p>
      <p>CAS yargılaması, olağan tahkim ve temyiz tahkimi olmak üzere iki şekilde yürütülür. Temyiz tahkiminde, ulusal federasyonların veya FIFA'nın aldığı kararlar yeniden incelenir. CAS hakemlerinin spor hukukunda uzmanlaşmış kişilerden seçilmesi, kararların kalitesini ve tutarlılığını sağlamaktadır. Türk kulüpleri ve sporcuları da CAS'a sıklıkla başvurmaktadır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚽ Güncel Gelişme</div>
        <p>FIFA'nın 2025'te güncellediği transfer kurallarına göre, 18 yaş altı sporcuların uluslararası transferlerinde <strong>eğitim tazminatı</strong> zorunlu hale getirilmiştir. Ayrıca menajerlik komisyonlarına üst sınır getirilmiş ve şeffaflık zorunlulukları artırılmıştır.</p>
      </div>

      <h2>3. Doping ve Disiplin Hukuku</h2>
      <p>Doping ihlali tespit edilen sporculara <strong>2 ila 8 yıl</strong> arası men cezası uygulanabilir. Kasıtlı doping kullanımında ceza <strong>4 yıldan</strong> başlar. WADA (Dünya Anti-Doping Ajansı) kuralları tüm uluslararası federasyonlar tarafından uygulanmaktadır. Türkiye'de TÜRKİYE Anti-Doping Komisyonu bu alandaki ulusal otoritedir.</p>
      <p>Doping testlerinde <strong>biyolojik pasaport</strong> sistemi giderek yaygınlaşmaktadır. Bu sistem, sporcunun kan ve idrar değerlerini uzun süreli olarak takip eder ve anormal değişimleri tespit eder. Bir sporcunun doping ihlali nedeniyle men edilmesi halinde, bu süre zarfında elde ettiği tüm sportif sonuçlar da iptal edilir.</p>

      <hr>

      <h2>4. Yayın Hakları ve Sponsorluk</h2>
      <p>Spor yayın hakları, modern sporun en önemli gelir kalemlerinden birini oluşturmaktadır. Türkiye'de futbol yayın hakları <strong>milyar dolar</strong> seviyesinde pazarlanmaktadır. Yayın hakkı sözleşmeleri, coğrafi kapsam, platform (TV, internet, mobil) ve süre bakımından detaylı düzenlenmektedir. Sponsorluk anlaşmalarında ise markanın kullanım hakları, sporcu imaj yönetimi ve rekabet yasağı gibi konular önemli hukuki sorunlar yaratabilir.</p>
    `
  },
  "19": {
    id: 19, title: "Deniz Ticareti Hukuku ve Navlun Sözleşmeleri", excerpt: "Uluslararası deniz ticaretinde hukuki konular.", category: "Deniz Hukuku", author: "Av. Hasan Kır", authorTitle: "Deniz Hukuku Uzmanı", date: "9 Mart 2026", readTime: "11 dk", image: maritimeLawImage,
    images: [internationalLawImage, corporateLawImage, maritimeLawImage],
    content: `
      <h2>Deniz Hukuku: Küresel Ticaretin Omurgası</h2>
      <p>Dünya ticaretinin <strong>%90'ından fazlası</strong> deniz yoluyla gerçekleştirilmektedir. <strong>Türk Ticaret Kanunu'nun</strong> beşinci kitabı deniz ticaretini düzenlemektedir. Türkiye, Boğazlar sayesinde uluslararası deniz ticaretinde stratejik bir konuma sahiptir ve deniz hukuku alanındaki uyuşmazlıklar hem ulusal hem de uluslararası boyutuyla büyük önem taşımaktadır.</p>
      <p>Deniz hukuku, kökleri antik çağlara uzanan en eski hukuk dallarından biridir. Günümüzde uluslararası sözleşmeler (Hague-Visby Kuralları, Hamburg Kuralları, Rotterdam Kuralları) ve ulusal mevzuat tarafından düzenlenmektedir. Türkiye, <strong>1929 Uluslararası Denizde Çatışmayı Önleme Tüzüğü</strong> ve <strong>1982 BM Deniz Hukuku Sözleşmesi</strong> dahil pek çok uluslararası sözleşmenin tarafıdır.</p>

      <h2>1. Navlun Sözleşmeleri</h2>
      <p>Navlun sözleşmesi, yükün deniz yoluyla taşınmasını düzenleyen temel sözleşme türüdür. İki ana kategoriye ayrılır:</p>
      <ul>
        <li><strong>Sefer çarteri (Voyage Charter):</strong> Belirli bir yükün belirli limanlar arasında taşınması için yapılır. Navlun bedeli genellikle ton başına hesaplanır. Yükleme ve boşaltma süreleri (laytime) ve süre aşımı tazminatı (demurrage) kritik maddelerdir.</li>
        <li><strong>Zaman çarteri (Time Charter):</strong> Geminin belirli bir süre için kiralanmasıdır. Kiracı, gemiyi ticari olarak işletir; armatör teknik yönetimi üstlenir. Günlük kira bedeli (hire) ödenir.</li>
        <li><strong>Bareboat (Çıplak gemi) çarteri:</strong> Geminin mürettebatsız olarak kiralanmasıdır; kiracı hem ticari hem teknik yönetimden sorumludur.</li>
      </ul>
      <p>Navlun sözleşmelerinde <strong>standart formlar</strong> (Gencon, NYPE, Baltime) yaygın olarak kullanılmaktadır. Bu formlar, uluslararası ticaret uygulamalarında kabul görmüş şartları içerir; ancak taraflar özel maddeler (rider clauses) ekleyerek sözleşmeyi ihtiyaçlarına göre özelleştirebilir.</p>

      <hr>

      <h2>2. Konişmento (Bill of Lading)</h2>
      <p><strong>Konişmento</strong>, deniz taşımacılığının en önemli belgesidir. Üç temel işlevi vardır: yükün teslim alındığının kanıtı, taşıma sözleşmesinin delili ve yük üzerindeki mülkiyet hakkını temsil eden <strong>kıymetli evraktır.</strong> Konişmentonun ciro edilmesiyle yük üzerindeki hak devredilir; bu özellik, uluslararası ticarette ödeme güvenliğini sağlayan akreditif (letter of credit) sisteminin temelini oluşturur.</p>
      <p>Konişmento türleri arasında <strong>temiz konişmento</strong> (yükün hasarsız teslim alındığını gösteren), <strong>kirli konişmento</strong> (yükte hasar veya eksiklik kaydı içeren) ve <strong>through konişmento</strong> (birden fazla taşıma modunu kapsayan) sayılabilir. Konişmentodaki kayıtlar, taşıyanın sorumluluğunun belirlenmesinde belirleyici delil niteliğindedir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🚢 Önemli Bilgi</div>
        <p>İstanbul Boğazı'ndan yıllık <strong>42.000'den fazla</strong> gemi geçiş yapmaktadır. Bu yoğunluk, deniz kazaları ve çevresel kirlilik riskini artırmakta ve Boğazlar'dan geçiş rejimini düzenleyen <strong>Montrö Sözleşmesi</strong> güncelliğini korumaktadır.</p>
      </div>

      <hr>

      <h2>3. Gemi Haczi ve İhtiyati Tedbir</h2>
      <p>Deniz alacakları için gemilerin <strong>ihtiyati haczi</strong> talep edilebilir. Bu yol, özellikle yabancı bayraklı gemilere karşı <strong>etkili bir tahsilat aracıdır.</strong> 1999 tarihli Cenevre Sözleşmesi, gemi haczinin uluslararası çerçevesini belirler. Haciz, geminin Türk limanında bulunduğu sırada uygulanabilir ve gemi, alacak miktarını karşılayacak güvence verilene kadar limanda tutulur.</p>
      <p>Gemi haczi talebi, mahkemeye yapılan acil başvuruyla gerçekleştirilir ve genellikle <strong>24 saat</strong> içinde karara bağlanır. Haczin uygulanmasında zamanlama kritiktir; çünkü gemi limandan ayrıldığında haciz uygulanamaz. Bu nedenle deniz hukuku avukatları, liman bilgi sistemlerini yakından takip ederek geminin limanda bulunduğu dar zaman diliminde hızlıca hareket etmek zorundadır.</p>

      <h2>4. Deniz Sigortası</h2>
      <p>Deniz sigortası, taşınan yük, gemi gövdesi ve üçüncü kişi sorumluluğunu kapsar. <strong>P&I (Protection and Indemnity)</strong> sigortası, armatörlerin üçüncü şahıslara karşı sorumluluklarını güvence altına alır ve uluslararası deniz ticaretinin vazgeçilmez unsurlarından biridir. P&I kulüpleri, karşılıklı sigorta esasına dayalı olarak çalışır ve armatörlere geniş kapsamlı koruma sağlar.</p>
      <p>Yük sigortası ise taşınan malların deniz tehlikelerine karşı korunmasını sağlar. <strong>Institute Cargo Clauses</strong> (A, B, C) uluslararası standart sigorta şartlarını belirler. A şartları en geniş kapsamlı korumayı sunarken, C şartları yalnızca temel riskleri (batma, yangın, çarpışma) kapsar.</p>

      <h2>5. Çarpışma ve Kurtarma Hukuku</h2>
      <p>Denizde çarpışma halinde her iki geminin <strong>kusur oranına</strong> göre sorumluluk paylaştırılır. Deniz kurtarma faaliyetleri ise <strong>"kurtarma başarılı olursa ücret" (no cure no pay)</strong> ilkesine dayanır. Kurtarma ücreti, kurtarılan değer, tehlikenin boyutu ve kurtarma operasyonunun zorluğu gibi faktörler dikkate alınarak hesaplanır. 1989 Uluslararası Kurtarma Sözleşmesi bu alandaki temel düzenlemedir.</p>
    `
  },
  "20": {
    id: 20, title: "Uluslararası Sözleşmelerde Uygulanacak Hukuk", excerpt: "Yabancılık unsuru taşıyan sözleşmelerde uygulanacak hukuk.", category: "Uluslararası Hukuk", author: "Av. Zeynep Acar", authorTitle: "Uluslararası Hukuk Uzmanı", date: "7 Mart 2026", readTime: "10 dk", image: internationalLawImage,
    images: [digitalContractImage, internationalLawImage],
    content: `
      <h2>Milletlerarası Özel Hukuk ve Kanunlar İhtilafı</h2>
      <p>Küreselleşmenin hız kazanmasıyla birlikte <strong>yabancılık unsuru</strong> taşıyan sözleşmelerin sayısı her geçen yıl artmaktadır. Bu tür sözleşmelerde en temel soru, uyuşmazlık halinde <strong>hangi ülke hukukunun uygulanacağıdır.</strong> Türkiye'de bu konu, <strong>5718 sayılı Milletlerarası Özel Hukuk ve Usul Hukuku Hakkında Kanun</strong> (MÖHUK) tarafından düzenlenmektedir.</p>
      <p>Uluslararası ticaretin genişlemesi, farklı hukuk sistemlerinin karşılaşmasını kaçınılmaz kılmaktadır. Bir Türk şirketinin Alman bir firmadan mal satın aldığı, ödemenin ABD doları üzerinden yapıldığı ve malın Çin'den sevk edildiği bir sözleşmede, uyuşmazlık halinde dört farklı ülke hukukunun uygulanma ihtimali bulunmaktadır. Bu karmaşıklık, hukuk seçimi ve tahkim şartlarının sözleşmede açıkça düzenlenmesini zorunlu kılmaktadır.</p>

      <h2>1. Hukuk Seçimi (Lex Voluntatis)</h2>
      <p>Tarafların sözleşmeye uygulanacak hukuku <strong>serbestçe seçme hakkı</strong> bulunmaktadır. Bu seçim, uluslararası sözleşme hukukunun en temel ilkelerinden biridir:</p>
      <ul>
        <li><strong>Açık hukuk seçimi:</strong> Sözleşmede "Bu sözleşme Türk hukukuna tabidir" gibi açık ifadeler. En tercih edilen ve en güvenli yöntemdir.</li>
        <li><strong>Zımni hukuk seçimi:</strong> Tarafların davranışlarından ve sözleşmenin bütününden anlaşılan tercih. Örneğin sözleşmede belirli bir ülkenin mahkemelerinin yetkili kılınması, o ülke hukukunun seçildiğine karine oluşturabilir.</li>
        <li><strong>Kısmi hukuk seçimi:</strong> Sözleşmenin farklı bölümlerine farklı hukukların uygulanması (dépeçage). Örneğin sözleşmenin geçerliliğine bir ülke hukuku, ifa koşullarına başka bir ülke hukuku uygulanabilir.</li>
      </ul>
      <p>Hukuk seçimi yapılırken dikkat edilmesi gereken önemli bir husus, seçilen hukukun sözleşme konusuyla <strong>makul bir bağlantısının</strong> bulunmasıdır. Bazı ülkeler, bağlantısız hukuk seçimini geçersiz sayabilir. Ayrıca hukuk seçimi, üçüncü kişilerin haklarını ve tüketici koruma gibi emredici kuralları ortadan kaldıramaz.</p>

      <hr>

      <h2>2. Tahkim Şartı ve Yetki Anlaşmaları</h2>
      <p>Uluslararası sözleşmelerde uyuşmazlıkların çözümü için en yaygın tercih edilen yöntem <strong>uluslararası tahkimdir</strong>. <strong>ICC</strong> (Uluslararası Ticaret Odası) tahkimi sıklıkla tercih edilmektedir. Tahkim kararları, <strong>New York Sözleşmesi</strong> kapsamında 170'ten fazla ülkede tanınır ve icra edilir; bu özellik, tahkimi ulusal mahkeme kararlarına göre daha avantajlı kılmaktadır.</p>
      <p>Tahkim şartı hazırlanırken <strong>tahkim kurumu</strong> (ICC, ISTAC, LCIA), <strong>tahkim yeri</strong>, <strong>hakem sayısı</strong>, <strong>tahkim dili</strong> ve <strong>uygulanacak hukuk</strong> açıkça belirtilmelidir. Eksik veya belirsiz tahkim şartları, uyuşmazlık aşamasında ciddi sorunlara yol açabilir ve tahkim sürecinin başlamasını geciktirebilir. Türkiye'de İstanbul Tahkim Merkezi (ISTAC) uluslararası ticari uyuşmazlıklarda giderek daha fazla tercih edilmektedir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">170+</div><div class="stat-label">NY Sözleşmesi Üyesi</div></div>
        <div class="blog-stat"><div class="stat-value">ICC</div><div class="stat-label">En Tercih Edilen</div></div>
        <div class="blog-stat"><div class="stat-value">6 ay</div><div class="stat-label">Ortalama Süre</div></div>
        <div class="blog-stat"><div class="stat-value">%85</div><div class="stat-label">İcra Oranı</div></div>
      </div>

      <hr>

      <h2>3. Hukuk Seçimi Yapılmamışsa</h2>
      <p>Tarafların hukuk seçimi yapmadığı durumlarda, MÖHUK'un bağlama kuralları devreye girer. Sözleşmeye <strong>en sıkı ilişkili hukuk</strong> uygulanır. Bu genellikle karakteristik edimi yerine getiren tarafın (satıcı, hizmet sağlayıcı) mutad meskeninin bulunduğu ülke hukukudur. Örneğin bir mal satış sözleşmesinde satıcının ülke hukuku, bir hizmet sözleşmesinde hizmet sağlayıcının ülke hukuku uygulanır.</p>
      <p>Ancak sözleşmenin başka bir ülke hukukuyla <strong>daha sıkı ilişkili</strong> olduğu açıkça anlaşılıyorsa, bu hukuk uygulanabilir. Bu esneklik, hakime somut olayın özelliklerine göre en adil çözümü bulma imkanı tanır. Tüketici sözleşmelerinde ve iş sözleşmelerinde ise zayıf tarafı korumak amacıyla özel bağlama kuralları uygulanır.</p>

      <h2>4. Kamu Düzeni Müdahalesi</h2>
      <p>Yabancı hukukun uygulanmasının Türk kamu düzenine açıkça aykırı sonuçlar doğuracağı durumlarda, mahkeme yabancı hukuku uygulamayı <strong>reddedebilir</strong> ve Türk hukukunu uygular. Kamu düzeni müdahalesi istisnai bir araçtır ve yalnızca temel değerlerin (insan hakları, ahlak kuralları, anayasal ilkeler) ihlal edildiği durumlarda devreye girer.</p>
    `
  },
  "21": {
    id: 21, title: "Anayasa Mahkemesine Bireysel Başvuru Rehberi", excerpt: "Temel haklarınızın ihlal edilmesi durumunda başvuru yolları.", category: "Anayasa Hukuku", author: "Av. Mehmet Yılmaz", authorTitle: "Anayasa Hukuku Uzmanı", date: "6 Mart 2026", readTime: "12 dk", image: constitutionalLawImage,
    images: [adminLawImage, criminalLawImage, constitutionalLawImage],
    content: `
      <h2>Bireysel Başvuru: Temel Hakların Son Kalesi</h2>
      <p><strong>Anayasa Mahkemesi'ne bireysel başvuru</strong>, 2012 yılından itibaren Türk hukuk sistemine dahil edilmiştir. Başvuru hakkı, hem Türk vatandaşları hem de Türkiye'de bulunan yabancılar için geçerlidir. Bu mekanizma, temel hak ve özgürlüklerin korunmasında <strong>ulusal düzeydeki son çare</strong> niteliğindedir ve AİHM'e başvuru öncesinde tüketilmesi gereken bir yargı yoludur.</p>
      <p>Bireysel başvuru hakkının tanınması, Türk hukuk sisteminde devrim niteliğinde bir adımdır. Bu mekanizma sayesinde bireyler, temel haklarının ihlal edildiğini düşündüklerinde doğrudan Anayasa Mahkemesi'ne başvurarak anayasal güvencelerden yararlanabilmektedir. 2012'den bu yana <strong>400.000'den fazla</strong> bireysel başvuru yapılmış olması, bu hakkın vatandaşlar tarafından ne denli benimsendiğini göstermektedir.</p>

      <h2>1. Başvuru Şartları</h2>
      <p>Bireysel başvuru yapabilmek için aşağıdaki şartların tamamının sağlanması gerekmektedir:</p>
      <ul>
        <li><strong>Konu bakımından:</strong> Yalnızca Anayasa'da ve AİHS'de güvence altına alınan temel hak ve özgürlüklerin ihlali. Yasama işlemleri, düzenleyici idari işlemler ve Anayasa Mahkemesi kararları başvuru kapsamı dışındadır.</li>
        <li><strong>Olağan başvuru yollarının tüketilmesi:</strong> İlk derece, istinaf ve temyiz aşamalarının tamamlanması. İdari başvuru yolları da tüketilmelidir.</li>
        <li><strong>Süre:</strong> Olağan başvuru yollarının tükendiği tarihten itibaren <strong>30 gün.</strong> Bu süre kesindir ve uzatılamaz.</li>
        <li><strong>Kişi bakımından:</strong> Güncel ve kişisel bir hak ihlali iddiasının bulunması. Potansiyel veya soyut ihlal iddiaları kabul edilmez.</li>
      </ul>
      <p>Başvuru formu, Anayasa Mahkemesi'nin resmi web sitesinden indirilebilir ve posta veya mahkeme kalemleri aracılığıyla iletilebilir. Başvuruda ihlal iddiasının somut delillerle desteklenmesi, başvurunun kabul edilebilirliği açısından büyük önem taşır. Avukat tutma zorunluluğu yoktur; ancak sürecin karmaşıklığı nedeniyle profesyonel destek önerilmektedir.</p>

      <hr>

      <h2>2. En Sık İhlal Edilen Haklar</h2>
      <p>Anayasa Mahkemesi'nin istatistiklerine göre en sık ihlal tespit edilen haklar şunlardır:</p>
      <ul>
        <li><strong>Mülkiyet hakkı:</strong> Kamulaştırma bedel uyuşmazlıkları, idari el atma ve vergi tarhiyatları. Tüm ihlal kararlarının yaklaşık %30'unu oluşturur.</li>
        <li><strong>Adil yargılanma hakkı:</strong> Makul sürede yargılanma, gerekçeli karar hakkı, silahların eşitliği ve mahkemeye erişim hakkı. En yüksek ihlal oranına sahip haktır.</li>
        <li><strong>Kişi hürriyeti:</strong> Uzun tutukluluk süreleri, gözaltı koşulları ve tutuklama kararlarının gerekçelendirilmesi.</li>
        <li><strong>İfade özgürlüğü:</strong> Basın özgürlüğü, sosyal medya paylaşımları ve akademik ifade özgürlüğü. Son yıllarda bu alandaki başvurular önemli ölçüde artmıştır.</li>
        <li><strong>Özel yaşamın gizliliği:</strong> Kişisel verilerin korunması, haberleşme özgürlüğü ve özel hayatın ifşası.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">📊 İstatistik</div>
        <p>Anayasa Mahkemesi <strong>400.000'den fazla</strong> bireysel başvuru almıştır. Kabul edilen başvuruların yaklaşık <strong>%35'inde</strong> ihlal kararı verilmiştir. İhlal tespit edilen başvurularda mahkeme, yeniden yargılama yapılmasına veya tazminat ödenmesine karar verebilir.</p>
      </div>

      <hr>

      <h2>3. AİHM'e Başvuru</h2>
      <p>Anayasa Mahkemesi'nin başvuruyu reddetmesi veya ihlal kararında yeterli tazminat sağlamaması halinde, <strong>AİHM'e</strong> başvuru yolu açıktır. Başvuru süresi, Anayasa Mahkemesi kararının tebliğinden itibaren <strong>4 aydır.</strong> AİHM, Avrupa İnsan Hakları Sözleşmesi kapsamındaki hakların ihlalini inceler ve ihlal tespit etmesi halinde tazminata hükmeder.</p>
      <p>AİHM başvurusu, Anayasa Mahkemesi bireysel başvurusunun tüketilmesinden sonra yapılmalıdır. AİHM'in yargılama süreci ortalama <strong>3-5 yıl</strong> sürmektedir. Türkiye, AİHM'e en fazla başvuru yapılan ülkeler arasında yer almaktadır ve bu durum, bireysel başvuru mekanizmasının etkin işlediğinin bir göstergesidir.</p>

      <h2>4. Pilot Karar Usulü</h2>
      <p>Yapısal sorunlardan kaynaklanan toplu ihlallerde Anayasa Mahkemesi <strong>pilot karar</strong> verebilir. Bu karar, benzer başvuruların tamamına uygulanacak genel ilkeleri belirler ve yasama organına düzenleme yapma yükümlülüğü getirir. Pilot karar usulü, mahkemenin iş yükünü azaltırken, sistemik sorunların köklü çözümünü sağlamaktadır.</p>
      <p>Pilot karar sonrasında ilgili kamu kurumlarının gerekli düzenlemeleri makul süre içinde yapması beklenir. Düzenleme yapılmaması halinde Anayasa Mahkemesi, bekleyen tüm başvurularda bireysel olarak ihlal kararı verebilir. Bu mekanizma, yasama ve yürütme organlarını harekete geçirme işlevi görmektedir.</p>

      <h2>5. Bireysel Başvurunun Sonuçları</h2>
      <p>İhlal kararı verilmesi halinde Anayasa Mahkemesi iki tür sonuca hükmedebilir: <strong>yeniden yargılama</strong> veya <strong>tazminat</strong>. Yeniden yargılama kararı, ilgili mahkemenin davayı yeniden incelemesini zorunlu kılar. Tazminat kararı ise maddi ve manevi zararın karşılanmasını sağlar. Tazminat miktarları genellikle <strong>5.000 TL ile 100.000 TL</strong> arasında değişmektedir.</p>
    `
  },
  "22": {
    id: 22, title: "İcra İflas Hukuku: Borç Tahsili ve Haciz Süreci", excerpt: "Alacaklı ve borçlu perspektifinden icra takibi.", category: "İcra İflas Hukuku", author: "Av. Fatma Öz", authorTitle: "İcra İflas Hukuku Uzmanı", date: "4 Mart 2026", readTime: "9 dk", image: bankruptcyLawImage,
    images: [bankingLawImage, bankruptcyLawImage],
    content: `
      <h2>İcra Hukuku: Alacak Tahsilinin Hukuki Yolu</h2>
      <p><strong>İcra ve iflas hukuku</strong>, borçlarını ödemeyen kişilere karşı alacaklıların haklarını <strong>devlet gücüyle</strong> tahsil etmesini sağlar. Türkiye'de yıllık <strong>15 milyonun üzerinde</strong> icra takibi başlatılmaktadır. Bu devasa rakam, icra hukukunun günlük ticari yaşamdaki kritik rolünü açıkça ortaya koymaktadır.</p>
      <p>İcra hukuku, alacaklı ile borçlu arasındaki dengeyi sağlamayı amaçlar. Alacaklının alacağını tahsil etme hakkını korurken, borçlunun asgari yaşam standardını da güvence altına alır. Bu denge, haczedilemez mallar, maaş haczi sınırları ve borçlunun korunmasına yönelik düzenlemelerle sağlanmaktadır.</p>

      <h2>1. İcra Takibi Türleri</h2>
      <p>İcra takibi, alacağın niteliğine göre farklı usullerle başlatılabilir:</p>
      <ul>
        <li><strong>İlamsız icra:</strong> Mahkeme kararına dayanmadan başlatılır. Borçlunun <strong>7 gün</strong> içinde itiraz hakkı vardır. İtiraz edilmezse takip kesinleşir ve haciz aşamasına geçilir.</li>
        <li><strong>İlamlı icra:</strong> Kesinleşmiş mahkeme kararına dayanır. İcra emrine <strong>7 gün</strong> içinde ödenmezse haciz uygulanır. Borçlunun itiraz hakkı sınırlıdır.</li>
        <li><strong>Kambiyo senetleri:</strong> Çek, senet ve poliçeye dayanan özel takip. İtiraz süresi <strong>5 gündür.</strong> İmza itirazı yapılması halinde icra mahkemesi incelemesi yapılır.</li>
        <li><strong>Rehnin paraya çevrilmesi:</strong> İpotek veya taşınır rehni karşılığında yapılan takip. Önce rehinli malın satışı yapılır.</li>
      </ul>
      <p>Takip türünün doğru seçilmesi, sürecin hızını ve etkinliğini doğrudan etkiler. Yanlış takip yolu seçilmesi halinde takibin iptali söz konusu olabilir ve alacaklı zaman kaybedebilir. Bu nedenle uzman bir avukattan destek almak büyük önem taşımaktadır.</p>

      <hr>

      <h2>2. Haciz İşlemleri</h2>
      <p>Haciz, borçlunun mallarına el konularak alacağın tahsil edilmesi sürecidir. Ancak bazı mallar <strong>haczedilemez:</strong></p>
      <ul>
        <li><strong>Lüzumlu eşya:</strong> Yaşam için zorunlu ev eşyaları (yatak, buzdolabı, çamaşır makinesi gibi).</li>
        <li><strong>Maaşın 1/4'ü:</strong> Maaşın yalnızca dörtte biri haczedilebilir; kalan kısım borçlunun korunması amacıyla dokunulmazdır.</li>
        <li><strong>Meslek araçları:</strong> Borçlunun geçimini sağladığı aletler ve makineler.</li>
        <li><strong>Emekli aylığı:</strong> SGK emekli aylığının tamamı haczedilemez; ancak borçlunun onayı ile maaştan kesinti yapılabilir.</li>
      </ul>
      <p>Haciz işlemi sırasında icra müdürü, borçlunun evine veya iş yerine giderek malları tespit eder ve yediemine teslim eder. Borçlu, haciz sırasında hazır bulunmak zorunda değildir; ancak kapının açılmaması halinde çilingir yardımıyla girilebilir. Haciz tutanağı, icra dosyasının en önemli belgelerinden biridir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Borçlular İçin Uyarı</div>
        <p>İcra takibine <strong>7 gün içinde</strong> itiraz etmezseniz, takip kesinleşir ve haciz işlemleri başlar. İtirazınızın haksız bulunması halinde <strong>%20 oranında icra inkar tazminatı</strong> ödemeniz gerekebilir. Bu nedenle itiraz kararını dikkatli değerlendirin.</p>
      </div>

      <hr>

      <h2>3. Konkordato</h2>
      <p><strong>Konkordato</strong>, mali güçlük içindeki borçlunun alacaklılarıyla anlaşarak borçlarını yapılandırmasını sağlar. Mahkeme tarafından <strong>geçici mühlet</strong> verilen borçluya karşı icra takipleri durur. Konkordato süresi, geçici mühlet dahil toplam <strong>23 ayı</strong> geçemez.</p>
      <p>Konkordato sürecinde borçlu, işletme faaliyetlerine devam edebilir ancak mahkeme tarafından atanan <strong>konkordato komiseri</strong> denetiminde hareket eder. Alacaklıların oluşturduğu heyet, borçlunun sunduğu ödeme planını oylar. Alacaklıların <strong>yarıdan fazlasının ve alacak tutarının üçte ikisinin</strong> onayı ile konkordato projesi kabul edilir.</p>

      <h2>4. İflas Süreci</h2>
      <p>Borçlunun malvarlığının borçlarını karşılayamayacağı durumlarda <strong>iflas</strong> yoluna başvurulur. İflas kararı, borçlunun tüm mal varlığının tasfiye edilmesini ve alacaklılara paylaştırılmasını sağlar. İflas masasına giren tüm alacaklılar, alacak sıralamasına göre ödeme alır. İmtiyazlı alacaklar (işçi ücretleri, nafaka) öncelikli olarak ödenir.</p>

      <h2>5. Elektronik İcra Sistemi</h2>
      <p>UYAP entegrasyonu sayesinde icra işlemlerinin büyük bölümü <strong>elektronik ortamda</strong> yürütülmektedir. E-haciz sistemiyle banka hesapları, araçlar ve taşınmazlar üzerindeki haciz işlemleri dakikalar içinde gerçekleştirilebilmektedir. Bu sistem, icra sürecini hızlandırırken maliyetleri de önemli ölçüde düşürmüştür.</p>
    `
  },
  "23": {
    id: 23, title: "Kira Sözleşmelerinde Kiracı ve Ev Sahibi Hakları", excerpt: "2026 yılı kira düzenlemeleri ve tahliye süreçleri.", category: "Kira Hukuku", author: "Av. Mehmet Kaya", authorTitle: "Gayrimenkul Hukuku Uzmanı", date: "2 Mart 2026", readTime: "8 dk", image: rentalLawImage,
    images: [realEstateLawImage, rentalLawImage],
    content: `
      <h2>Kira Hukuku: Ev Sahibi-Kiracı Dengesinin Sağlanması</h2>
      <p>Türkiye'de <strong>konut kira artışları</strong> son yıllarda toplumsal gündemin en önemli konularından biri olmuştur. Özellikle büyük şehirlerde kira bedellerindeki hızlı yükseliş, kiracıları zor durumda bırakmış ve yasal düzenlemeler gündeme gelmiştir. Kira hukuku, <strong>Türk Borçlar Kanunu'nun 299-378. maddeleri</strong> arasında düzenlenmiş olup, hem kiracıyı hem de ev sahibini koruyan dengeli bir sistem öngörmektedir.</p>
      <p>Kira ilişkisi, toplumun büyük bir kesimini doğrudan etkileyen sosyal ve ekonomik bir konudur. Türkiye'de nüfusun yaklaşık <strong>%35'i</strong> kirada yaşamaktadır ve bu oran büyük şehirlerde <strong>%50'ye</strong> kadar çıkmaktadır. Bu nedenle kira hukukundaki düzenlemeler, milyonlarca insanın yaşam kalitesini doğrudan etkilemektedir.</p>

      <h2>1. Kira Artış Oranı</h2>
      <p>Konut kiralarında yıllık artış oranı, <strong>bir önceki yılın TÜFE oranıyla</strong> sınırlandırılmıştır. Bu sınırlama, kiracıları fahiş artışlara karşı korumak amacıyla uygulanmaktadır:</p>
      <ul>
        <li><strong>Yeni kira dönemi:</strong> Artış yalnızca her yenileme döneminde uygulanabilir. Dönem içinde artış yapılamaz.</li>
        <li><strong>5 yılı aşan kiralarda:</strong> Emsal kira tespiti davası açılabilir. Bu durumda hakim, rayiç bedeli ve hakkaniyeti gözeterek yeni kira bedelini belirler.</li>
        <li><strong>İş yeri kiraları:</strong> Artış oranı serbesttir ancak hakkaniyete aykırı artışlar uyarlanabilir.</li>
        <li><strong>Yeni sözleşmelerde:</strong> İlk kira bedeli taraflarca serbestçe belirlenir; ancak sonraki yıllar TÜFE sınırlamasına tabidir.</li>
      </ul>
      <p>Kira artış sınırlaması, <strong>yalnızca konut kiraları</strong> için geçerlidir; iş yeri ve çatılı iş yeri kiraları bu sınırlamadan muaftır. Ancak iş yeri kiralarında da dürüstlük kuralına aykırı artışlar mahkeme tarafından uyarlanabilir. Kira artış oranının hesaplanmasında TÜFE'nin 12 aylık ortalaması esas alınır.</p>

      <hr>

      <h2>2. Tahliye Sebepleri</h2>
      <p>Kiraya veren, sözleşme süresinin sonunda kiracıyı <strong>istediği zaman tahliye edemez</strong>. Tahliye, ancak kanunda sayılan belirli nedenlerle ve yargısal süreç sonucunda mümkündür:</p>
      <ul>
        <li><strong>Kiraya verenin ihtiyacı:</strong> Kendisi, eşi, altsoyu, üstsoyu veya kanunen bakmakla yükümlü olduğu kişilerin konut ihtiyacı. İhtiyacın samimi ve zorunlu olması gerekir.</li>
        <li><strong>Yeni malikin ihtiyacı:</strong> Taşınmazı satın alan yeni malik, edinme tarihinden itibaren <strong>1 ay</strong> içinde yazılı bildirim yaparak 6 ay sonra tahliye davası açabilir.</li>
        <li><strong>Tahliye taahhüdü:</strong> Kiracının kiralanan tesliminden sonra imzaladığı yazılı taahhüt. Sözleşme imzalanmadan önce alınan taahhütler geçersizdir.</li>
        <li><strong>İki haklı ihtar:</strong> Bir yılda iki kez kira borcunu ödememe nedeniyle ihtara muhatap olan kiracıya karşı tahliye davası açılabilir.</li>
        <li><strong>10 yıllık uzama:</strong> Sözleşmenin 10 yıllık uzama süresinin sonunda ev sahibi, herhangi bir neden göstermeksizin tahliye davası açabilir.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Kiracılar İçin</div>
        <p><strong>Depozito miktarı</strong> 3 aylık kira bedelini aşamaz ve kira süresi sonunda geri ödenmelidir. Depozito, <strong>vadeli mevduat hesabına</strong> yatırılmalı ve getirisi kiracıya ait olmalıdır. Ev sahibi, depozitoyu ancak kira borcunun ödenmemesi veya kiralananın hasarı gibi durumlarda kesebilir.</p>
      </div>

      <hr>

      <h2>3. Kira Uyarlama Davası</h2>
      <p>Olağanüstü koşulların (yüksek enflasyon, ekonomik kriz, salgın hastalık) kira bedelini aşırı ölçüde değiştirmesi halinde taraflar <strong>kira uyarlama davası</strong> açabilir. Bu dava, hem kiracı hem de ev sahibi tarafından açılabilir. Mahkeme, emsal kira bedelleri, enflasyon oranı ve tarafların ekonomik durumunu değerlendirerek adil bir kira bedeli belirler.</p>
      <p>Uyarlama davasında mahkeme, <strong>bilirkişi incelemesi</strong> yaptırarak bölgedeki emsal kira bedellerini tespit eder. Mahkemenin belirlediği yeni kira bedeli, dava tarihinden itibaren geçerli olur. Yargıtay, kira uyarlama davalarında <strong>hakkaniyete</strong> önem vermekte ve her iki tarafın menfaatlerini dengelemeye çalışmaktadır.</p>

      <h2>4. Kiracının Korunması</h2>
      <p>Türk hukuku, kiracıyı güçlü şekilde korumaktadır. Kira sözleşmesi, belirlenen sürenin sonunda <strong>otomatik olarak birer yıllık dönemlerle uzar</strong>. Ev sahibi, yalnızca kanunda sayılan haklı nedenlerle ve dava yoluyla tahliye talep edebilir. Kiracının tahliyesi için <strong>mahkeme kararı</strong> zorunludur; ev sahibi, kiracıyı zorla evden çıkaramaz. Zorla tahliye girişimi suç teşkil eder.</p>

      <h2>5. Ev Sahibinin Hakları</h2>
      <p>Ev sahibi de kira ilişkisinde korunmaktadır. Kiracının kira borcunu ödememesi halinde <strong>ihtarname</strong> göndererek borcun 30 gün içinde ödenmesini talep edebilir. Borcun ödenmemesi halinde <strong>tahliye</strong> ve <strong>icra takibi</strong> yollarına başvurabilir. Ayrıca kiracının taşınmaza verdiği zararlar için tazminat talep etme hakkı saklıdır.</p>
    `
  },
  "24": {
    id: 24, title: "Trafik Kazalarında Tazminat ve Sigorta Hakları", excerpt: "Trafik kazası sonrası tazminat hesaplama ve sigorta kapsamları.", category: "Trafik Hukuku", author: "Av. Burak Özkan", authorTitle: "Tazminat Hukuku Uzmanı", date: "28 Şubat 2026", readTime: "7 dk", image: trafficLawImage,
    images: [consumerLawImage, trafficLawImage],
    content: `
      <h2>Trafik Kazasında Haklarınız</h2>
      <p>Türkiye'de yıllık <strong>1,2 milyonun üzerinde</strong> trafik kazası meydana gelmektedir. Bu kazalarda binlerce kişi hayatını kaybetmekte, on binlerce kişi yaralanmakta ve büyük maddi hasarlar oluşmaktadır. Trafik kazası sonrasında doğru adımları atmak, hem sağlığınızı hem de hukuki haklarınızı korumak açısından büyük önem taşır.</p>
      <p>Trafik kazası sonrası yapılması gereken ilk şey, <strong>kaza tespit tutanağı</strong> düzenlenmesidir. Maddi hasarlı ve yaralamasız kazalarda taraflar kendi aralarında kaza tespit tutanağı doldurabilir. Yaralanmalı veya ölümlü kazalarda ise mutlaka trafik polisi çağrılmalıdır. Kaza yerinde çekilen fotoğraflar, tanık bilgileri ve kamera kayıtları, ilerideki hukuki süreçte önemli delil niteliği taşır.</p>

      <h2>1. Tazminat Türleri</h2>
      <p>Trafik kazası mağdurları çeşitli tazminat talepleri ileri sürebilir:</p>
      <ul>
        <li><strong>Maddi tazminat:</strong> Araç hasarı, tedavi masrafları, iş gücü kaybı ve bakıcı giderleri gibi somut mali kayıpları kapsar.</li>
        <li><strong>Manevi tazminat:</strong> Acı, ızdırap ve psikolojik travmanın karşılığıdır. Miktarı mahkeme tarafından takdir edilir.</li>
        <li><strong>Destekten yoksun kalma:</strong> Ölümlü kazalarda, hayatını kaybeden kişinin bakmakla yükümlü olduğu kişilere ödenen tazminattır. Eş, çocuklar ve anne-baba bu tazminattan yararlanabilir.</li>
        <li><strong>Geçici iş göremezlik:</strong> Tedavi süresince çalışamadığınız dönemdeki gelir kaybı.</li>
        <li><strong>Sürekli iş göremezlik:</strong> Kalıcı sakatlık nedeniyle gelecekte kaybedilecek kazancın karşılığı. Maluliyet oranı dikkate alınarak hesaplanır.</li>
      </ul>

      <hr>

      <h2>2. Sigorta Kapsamları</h2>
      <p>Trafik kazasında tazminat talepleri öncelikle sigorta şirketine yöneltilir:</p>
      <ul>
        <li><strong>Zorunlu Trafik Sigortası:</strong> Üçüncü kişilere verilen zararları karşılar. Her aracın yaptırması zorunludur. Teminat limitleri her yıl güncellenir.</li>
        <li><strong>Kasko Sigortası:</strong> Kendi aracınıza gelen hasarı karşılar. İhtiyari bir sigortadır ancak kredi ile alınan araçlarda genellikle zorunlu tutulur.</li>
        <li><strong>İhtiyari Mali Mesuliyet:</strong> Trafik sigortası limitlerini aşan hasarlar için ek teminat sağlar.</li>
        <li><strong>Ferdi Kaza Sigortası:</strong> Araç içindeki yolcuların yaralanma ve ölüm risklerini kapsar.</li>
      </ul>
      <p>Sigorta şirketine başvuru, kaza tarihinden itibaren <strong>en kısa sürede</strong> yapılmalıdır. Sigorta şirketi, hasar ihbarından itibaren <strong>8 iş günü</strong> içinde hasar tespiti yapmak ve kabul edilen tazminatı ödemek zorundadır. Tazminat teklifini yetersiz bulan mağdur, <strong>Sigorta Tahkim Komisyonu'na</strong> veya mahkemeye başvurabilir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">1,2M</div><div class="stat-label">Yıllık Kaza</div></div>
        <div class="blog-stat"><div class="stat-value">2 yıl</div><div class="stat-label">Zamanaşımı</div></div>
        <div class="blog-stat"><div class="stat-value">%60</div><div class="stat-label">Kusurlu Taraftan</div></div>
        <div class="blog-stat"><div class="stat-value">30 gün</div><div class="stat-label">Sigorta Yanıt</div></div>
      </div>

      <hr>

      <h2>3. Kusur Tespiti</h2>
      <p>Trafik kazalarında kusur oranları <strong>bilirkişi raporu</strong> ile belirlenir. Kaza tespit tutanağı, mobese kayıtları, araç takip sistemi verileri ve tanık ifadeleri kusur tespitinde kullanılır. Kusur oranı, tazminat miktarını doğrudan etkiler; tarafların kusuru oranında tazminat sorumluluğu paylaştırılır.</p>
      <p>Trafik kazalarında <strong>zamanaşımı süresi</strong> zarar ve faili öğrenme tarihinden itibaren <strong>2 yıl</strong>, her halde kaza tarihinden itibaren <strong>10 yıldır</strong>. Ceza davası açılması halinde ceza zamanaşımı süresi uygulanır ve bu süre genellikle daha uzundur. Zamanaşımı süresini kaçırmamak için kaza sonrası en kısa sürede hukuki danışmanlık almanız önerilir.</p>

      <h2>4. Sigorta Tahkim Komisyonu</h2>
      <p>Sigorta şirketiyle anlaşmazlık yaşanması durumunda <strong>Sigorta Tahkim Komisyonu'na</strong> başvurulabilir. Bu başvuru, mahkeme sürecine göre çok daha hızlıdır ve genellikle <strong>4 ay</strong> içinde sonuçlanır. Komisyon kararları bağlayıcıdır ve belirli tutarın altındaki uyuşmazlıklarda kesindir.</p>

      <h2>5. Ölümlü Kazalarda Cezai Süreç</h2>
      <p>Ölümlü trafik kazalarında failin <strong>taksirle öldürme</strong> suçundan yargılanması söz konusu olur. Bilinçli taksir halinde ceza <strong>2 yıldan 15 yıla</strong> kadar hapis cezasıdır. Alkollü veya aşırı hızlı araç kullanımı, bilinçli taksir karinesi oluşturur. Ceza davasında verilen mahkumiyet kararı, tazminat davasında kusur tespitini kolaylaştırır.</p>
    `
  },
  "25": {
    id: 25, title: "İşyerinde Mobbing: Hukuki Süreç ve Tazminat Hakları", excerpt: "Psikolojik taciz nedir ve nasıl ispatlanır?", category: "İş Hukuku", author: "Av. Selin Yıldız", authorTitle: "İş Hukuku Uzmanı", date: "25 Şubat 2026", readTime: "9 dk", image: mobbingImage,
    images: [laborLawImage, mediationImage, mobbingImage],
    content: `
      <h2>Mobbing: İşyerinde Psikolojik Şiddet</h2>
      <p><strong>Mobbing</strong>, bir çalışanın işyerinde sistematik olarak baskıya, dışlanmaya veya yıldırmaya maruz kalmasıdır. Bu davranışların <strong>en az altı ay süreyle</strong> tekrarlanması halinde mobbing oluşur. Mobbing, yalnızca üst yöneticiden çalışana değil, eşit pozisyondaki çalışanlar arasında ve hatta alttan üste doğru da gerçekleşebilir.</p>
      <p>Türkiye'de mobbing konusundaki farkındalık son yıllarda önemli ölçüde artmış ve bu alandaki dava sayısı hızla yükselmiştir. Araştırmalara göre çalışanların yaklaşık <strong>%30'u</strong> hayatlarının bir döneminde mobbing'e maruz kalmaktadır. Mobbing, mağdurda ciddi psikolojik sorunlara (depresyon, anksiyete, uyku bozuklukları) ve fiziksel sağlık problemlerine yol açabilmektedir.</p>

      <h2>1. Mobbing Davranışları</h2>
      <p>Mobbing, çeşitli şekillerde kendini gösterebilir ve genellikle birden fazla davranış biçimi bir arada uygulanır:</p>
      <ul>
        <li><strong>Mesleki izolasyon:</strong> Toplantılardan dışlanma, bilgi paylaşımının kesilmesi, e-posta dağıtım listelerinden çıkarılma.</li>
        <li><strong>Aşırı iş yükü veya iş vermeme:</strong> Kapasitesinin çok üzerinde veya altında iş verilmesi. Nitelikli çalışana basit işler verilerek aşağılanması.</li>
        <li><strong>Sürekli eleştiri:</strong> Yapılan işin haksız yere eleştirilmesi, başarıların görmezden gelinmesi, küçümseme.</li>
        <li><strong>Sözel taciz:</strong> Aşağılama, dalga geçme, lakap takma, herkesin önünde azarlama.</li>
        <li><strong>Fiziksel izolasyon:</strong> Çalışanın ofisten uzak bir yere taşınması, iletişim araçlarının kısıtlanması.</li>
        <li><strong>Kariyer engelleme:</strong> Terfi hakkının engellenmesi, eğitim fırsatlarından yoksun bırakılma, referans vermeme.</li>
      </ul>

      <hr>

      <h2>2. İspat ve Deliller</h2>
      <p>Mobbing davalarında ispat konusu, sürecin sistematik ve sürekli olduğunun ortaya konmasıdır. Kullanılabilecek deliller:</p>
      <ul>
        <li><strong>E-posta ve mesajlaşmalar:</strong> Dijital yazışmalar güçlü delildir. Aşağılayıcı veya tehdit içeren mesajlar, mobbing'in en somut kanıtlarıdır.</li>
        <li><strong>Tanık beyanları:</strong> İş arkadaşlarının ifadeleri belirleyicidir. Ancak mevcut çalışanların tanıklık yapmaktan kaçınması sık karşılaşılan bir sorundur.</li>
        <li><strong>Sağlık raporları:</strong> Psikolojik tedavi kayıtları, ilaç kullanımı ve rapor geçmişi. Bu kayıtlar, mobbing'in mağdur üzerindeki etkisini somutlaştırır.</li>
        <li><strong>Performans değerlendirmeleri:</strong> Öncesi-sonrası karşılaştırması. Mobbing öncesi yüksek performans gösteren çalışanın sonraki dönemde düşen performansı önemli bir göstergedir.</li>
        <li><strong>Günlük tutma:</strong> Yaşanan olayların tarih, saat, yer ve tanıklar belirtilerek kayıt altına alınması büyük fayda sağlar.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">⚖️ Yargıtay Kararı</div>
        <p>"Mobbing iddialarında kesin ve mutlak bir ispat aranmaz; <strong>olguların bir bütün olarak değerlendirilmesi</strong> yeterlidir." Bu karar, mobbing mağdurlarının ispat yükünü önemli ölçüde hafifletmiştir. Mağdurun mobbing'e maruz kaldığına dair kuvvetli emareler sunması yeterlidir; bunun üzerine mobbing uygulamadığını ispat yükü işverene geçer.</p>
      </div>

      <hr>

      <h2>3. Tazminat Hakları</h2>
      <p>Mobbing mağduru, iş sözleşmesini <strong>haklı nedenle feshederek</strong> kıdem tazminatı, ihbar tazminatı ve <strong>manevi tazminat</strong> talep edebilir. Mahkemeler <strong>50.000 TL ile 500.000 TL</strong> arasında manevi tazminata hükmetmektedir. Son yıllarda tazminat miktarları artış eğilimindedir ve özellikle ağır mobbing vakalarında yüksek tazminatlar görülmektedir.</p>
      <p>Mobbing nedeniyle iş sözleşmesinin haklı nedenle feshi halinde işçi, <strong>işsizlik sigortasından</strong> da yararlanabilir. Ayrıca mobbing uygulayan kişi hakkında <strong>ceza davası</strong> açılması da mümkündür; eziyet, tehdit ve hakaret suçları gündeme gelebilir.</p>

      <h2>4. İşverenin Yükümlülükleri</h2>
      <p>İşveren, çalışanlarını mobbing'e karşı koruma yükümlülüğü altındadır. İş Sağlığı ve Güvenliği Kanunu kapsamında <strong>psikososyal risk değerlendirmesi</strong> yapılmalı ve gerekli önlemler alınmalıdır. Mobbing şikayetlerini görmezden gelen işveren, oluşan zararlardan doğrudan sorumludur.</p>
      <p>İşverenin alması gereken önlemler arasında mobbing farkındalık eğitimleri düzenlemek, şikayet mekanizmaları oluşturmak, soruşturma prosedürleri belirlemek ve mobbing uygulayan personele yaptırım uygulamak yer almaktadır. Bu önlemlerin alınmaması, işverenin <strong>kusur sorumluluğunu</strong> artırır.</p>

      <h2>5. Mobbing Başvuru Yolları</h2>
      <p>Mobbing'e maruz kalan çalışanlar, iş mahkemesine dava açmadan önce çeşitli başvuru yollarını kullanabilir: ALO 170 Çalışma Hayatı hattı, <strong>TBMM İnsan Hakları Komisyonu</strong>, Kamu Denetçiliği Kurumu (Ombudsman) ve Çalışma ve Sosyal Güvenlik Bakanlığı İş Müfettişliği. Bu başvurular, dava öncesi delil toplama açısından da faydalı olabilir.</p>
    `
  },
  "26": {
    id: 26, title: "Franchise (Bayilik) Sözleşmelerinde Hukuki Riskler", excerpt: "Franchise veren ve alan tarafların hakları.", category: "Ticaret Hukuku", author: "Av. Canan Bulut", authorTitle: "Ticaret Hukuku Uzmanı", date: "22 Şubat 2026", readTime: "8 dk", image: franchiseLawImage,
    images: [corporateLawImage, digitalContractImage, franchiseLawImage],
    content: `
      <h2>Franchise Sistemi: Fırsatlar ve Riskler</h2>
      <p><strong>Franchise (bayilik) sözleşmesi</strong>, bir markanın işletme modelinin üçüncü kişilere kullandırılmasını düzenler. Türkiye'de franchise sektörü <strong>yıllık %15</strong> büyüme oranıyla en hızlı gelişen iş modellerinden biridir. Gıda, perakende, eğitim ve hizmet sektörlerinde yüzlerce marka, franchise sistemiyle genişlemektedir.</p>
      <p>Franchise sistemi, girişimciler için düşük riskle iş sahibi olma fırsatı sunarken, marka sahipleri için de hızlı büyüme imkanı sağlar. Ancak bu ilişkinin hukuki çerçevesinin doğru kurulmaması, her iki taraf için de ciddi mali ve hukuki risklere yol açabilir. Franchise sözleşmesinin detaylı hazırlanması ve tarafların hak ile yükümlülüklerinin açıkça belirlenmesi, başarılı bir franchise ilişkisinin temelini oluşturur.</p>

      <h2>1. Sözleşmenin Temel Unsurları</h2>
      <p>Franchise sözleşmesi, detaylı şekilde düzenlenmesi gereken çok yönlü bir belgedir:</p>
      <ul>
        <li><strong>Franchise bedeli:</strong> Giriş ücreti (entry fee) ve düzenli royalty ödemeleri. Royalty genellikle cironun %3-8'i arasında değişir.</li>
        <li><strong>Bölge koruma:</strong> Coğrafi alan ve münhasırlık hakkı. Franchise verenin aynı bölgede başka franchise vermemesi güvencesi.</li>
        <li><strong>Eğitim ve destek:</strong> Eğitim programları, pazarlama desteği, işletme rehberleri ve teknik destek yükümlülükleri.</li>
        <li><strong>Sözleşme süresi:</strong> Genellikle 5-10 yıl; yenileme koşulları, öncelik hakkı ve yenileme bedeli önemlidir.</li>
        <li><strong>Fesih şartları:</strong> Hangi durumlarda sona erdirilebileceği, ihtar süreleri ve fesih sonrası yükümlülükler açıkça belirtilmelidir.</li>
        <li><strong>Kalite standartları:</strong> Ürün ve hizmet kalitesinin korunmasına yönelik standartlar ve denetim mekanizmaları.</li>
      </ul>

      <hr>

      <h2>2. Rekabet Yasağı</h2>
      <p>Franchise sözleşmelerinde <strong>rekabet yasağı</strong> maddesi, franchise alanın benzer faaliyetlerde bulunmasını yasaklar. Ancak <strong>süre, yer ve konu</strong> bakımından makul sınırlar içinde kalması gerekir. Yargıtay, aşırı geniş kapsamlı rekabet yasaklarını geçersiz saymaktadır.</p>
      <p>Sözleşme süresince rekabet yasağı genellikle mutlaktır. Sözleşme sona erdikten sonra ise en fazla <strong>2 yıl</strong> süreyle ve franchise bölgesiyle sınırlı olarak uygulanabilir. Rekabet yasağının ihlali halinde franchise veren, <strong>cezai şart</strong> talep edebilir ve mahkemeden ihlalin durdurulmasını isteyebilir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Dikkat</div>
        <p>Franchise sözleşmesi imzalamadan önce mutlaka <strong>ön bilgilendirme formu</strong> talep edin. Bu form, franchise verenin mali durumu, dava geçmişi, mevcut franchise sayısı ve kapatılan şube bilgilerini içermelidir. Ayrıca mevcut franchise sahipleriyle görüşerek deneyimlerini öğrenmeniz büyük fayda sağlar.</p>
      </div>

      <hr>

      <h2>3. Sözleşme Feshi ve Tazminat</h2>
      <p>Haksız fesih halinde franchise alan, yaptığı yatırımların karşılığı olarak <strong>tazminat talep edebilir.</strong> Yatırım giderleri, kaybedilen kazanç ve müşteri portföyü tazminat hesaplamasında dikkate alınır. Sözleşmenin erken feshinde franchise verenin giriş ücretini iade yükümlülüğü olup olmadığı, sözleşme hükümlerine göre belirlenir.</p>
      <p>Franchise verenin sözleşmeyi haksız yere feshetmesi veya destek yükümlülüklerini yerine getirmemesi halinde franchise alan, <strong>hem maddi hem de manevi tazminat</strong> talep edebilir. Ayrıca sözleşmedeki haksız şartların geçersizliği de mahkemeden istenebilir.</p>

      <h2>4. Türkiye'de Franchise Mevzuatı</h2>
      <p>Türkiye'de henüz bağımsız bir franchise kanunu bulunmamaktadır. Franchise sözleşmeleri, <strong>Türk Borçlar Kanunu</strong>, <strong>Türk Ticaret Kanunu</strong> ve <strong>Rekabet Kanunu</strong> hükümleri çerçevesinde değerlendirilmektedir. AB uyum süreciyle birlikte kapsamlı bir franchise düzenlemesi hazırlıkları devam etmektedir.</p>
      <p>Rekabet Kurumu, franchise sözleşmelerini <strong>dikey anlaşmalar</strong> kapsamında değerlendirmektedir. Franchise sözleşmelerindeki münhasırlık, fiyat belirleme ve rekabet yasağı hükümleri, Rekabet Kanunu açısından inceleme konusu olabilir. Belirli muafiyet koşullarını karşılayan franchise sözleşmeleri, Rekabet Kurumu'nun grup muafiyet tebliğinden yararlanabilir.</p>

      <h2>5. Uluslararası Franchise</h2>
      <p>Yabancı markaların Türkiye'de franchise vermesi veya Türk markalarının yurt dışına açılması durumunda, <strong>uygulanacak hukuk</strong>, <strong>uyuşmazlık çözüm yolu</strong> ve <strong>döviz kursu riskleri</strong> gibi ek konuların sözleşmede detaylıca düzenlenmesi gerekir. Uluslararası franchise ilişkilerinde dil farklılıkları, kültürel uyum ve yasal farklılıklar önemli zorluklar oluşturabilir.</p>
    `
  },
  "27": {
    id: 27, title: "E-Ticaret Hukuku: Satıcı ve Alıcı Yükümlülükleri", excerpt: "Online alışveriş platformlarında hukuki sorumluluklar.", category: "E-Ticaret Hukuku", author: "Av. Derya Aksoy", authorTitle: "E-Ticaret Hukuku Uzmanı", date: "20 Şubat 2026", readTime: "7 dk", image: ecommerceLawImage,
    images: [consumerLawImage, dataProtectionLawImage, ecommerceLawImage],
    content: `
      <h2>E-Ticaretin Hukuki Boyutu</h2>
      <p>Türkiye'de e-ticaret hacmi 2025 yılında <strong>2 trilyon TL'yi</strong> aşmıştır. Bu devasa pazar, beraberinde karmaşık hukuki sorunları da getirmektedir. Tüm e-ticaret sitelerinin <strong>ETBİS'e</strong> (Elektronik Ticaret Bilgi Sistemi) kayıt yaptırması zorunludur. ETBİS kaydı olmadan e-ticaret faaliyeti yürütmek idari para cezası gerektirir.</p>
      <p>E-ticaret hukuku, tüketici hukuku, kişisel verilerin korunması, rekabet hukuku ve vergi hukuku gibi farklı alanların kesişim noktasında yer almaktadır. <strong>6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun</strong> ve ilgili yönetmelikler, e-ticaretin temel hukuki çerçevesini oluşturmaktadır. 2026 yılında yapılan kapsamlı değişikliklerle platform sorumluluğu güçlendirilmiş ve tüketici koruması artırılmıştır.</p>

      <h2>1. Satıcının Yükümlülükleri</h2>
      <p>E-ticaret faaliyeti yürüten satıcıların yerine getirmesi gereken temel yükümlülükler:</p>
      <ul>
        <li><strong>Ön bilgilendirme:</strong> Kimlik bilgileri, ürün özellikleri, fiyat ve teslimat koşulları açıkça belirtilmelidir. Gizli ücret uygulanamaz.</li>
        <li><strong>Cayma hakkı bilgilendirmesi:</strong> 14 günlük cayma hakkı hakkında bilgilendirme zorunludur. Cayma formu sunulmalıdır.</li>
        <li><strong>Sipariş onayı:</strong> Her sipariş için elektronik onay gönderilmelidir. Onay, siparişin alındığını ve işleme konulduğunu teyit eder.</li>
        <li><strong>Teslimat süresi:</strong> En geç <strong>30 gün</strong> içinde teslim edilmelidir. Bu sürede teslim edilemezse tüketici sözleşmeden cayabilir.</li>
        <li><strong>Güvenli ödeme:</strong> Ödeme bilgilerinin güvenli şekilde işlenmesi ve saklanması zorunludur. PCI DSS uyumluluğu gerekir.</li>
      </ul>
      <p>Satıcının bu yükümlülüklere uymaması halinde <strong>idari para cezası</strong>, <strong>site kapatma</strong> ve <strong>tazminat sorumluluğu</strong> gündeme gelir. Özellikle ön bilgilendirme eksikliği, cayma hakkı süresini 1 yıla uzatır ve tüketici lehine sonuçlar doğurur.</p>

      <hr>

      <h2>2. Platform Sorumluluğu</h2>
      <p>2026 yılında güncellenen düzenlemelerle, platformların <strong>satıcı doğrulaması</strong> yapması ve tüketici şikayetlerini 48 saat içinde yanıtlaması zorunlu hale getirilmiştir. Pazar yeri (marketplace) modelinde platform, satıcıların kimlik ve iletişim bilgilerini doğrulamak, hukuka aykırı içerikleri kaldırmak ve tüketici şikayetlerini yönetmek zorundadır.</p>
      <p>Büyük ölçekli platformlar (yıllık işlem hacmi <strong>100 milyar TL'yi</strong> aşanlar) için ek yükümlülükler getirilmiştir: reklam kütüphanesi oluşturma, algoritma şeffaflığı, iç denetim birimi kurma ve periyodik uyum raporlama. Bu düzenlemeler, AB Dijital Hizmetler Yasası'yla uyumlu olarak hazırlanmıştır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🛒 E-Ticaret İpucu</div>
        <p>Online alışveriş yaparken siparişinizin <strong>ekran görüntüsünü</strong> alın ve ödeme dekontunuzu saklayın. Ürün teslimatı sırasında kargo görevlisi önünde paketi kontrol edin; hasarlı ürünü teslim almayın ve tutanak tutturun.</p>
      </div>

      <hr>

      <h2>3. Kişisel Veri Koruma</h2>
      <p>E-ticaret sitelerinin topladığı kişisel veriler <strong>KVKK kapsamında</strong> korunmaktadır. Müşteri verilerinin açık rıza olmaksızın paylaşılması <strong>idari para cezasını</strong> gerektirir. E-ticaret sitelerinin gizlilik politikası, çerez politikası ve aydınlatma metni yayınlaması zorunludur.</p>
      <p>Özellikle müşteri alışveriş geçmişi, ödeme bilgileri ve adres verileri hassas bilgiler olup, güçlü güvenlik önlemleriyle korunmalıdır. Veri ihlali halinde Kişisel Verileri Koruma Kurulu'na <strong>72 saat</strong> içinde bildirim yapılması zorunludur. İhlalden etkilenen kişilere de bildirim yapılmalıdır.</p>

      <h2>4. Dropshipping ve Hukuki Sorumluluk</h2>
      <p><strong>Dropshipping</strong> iş modelinde satıcı, ürünü fiziksel olarak stoklamadan aracılık yapmaktadır. Ancak bu durum satıcıyı hukuki sorumluluktan kurtarmaz; tüketiciye karşı <strong>ayıplı mal sorumluluğu</strong> ve garanti yükümlülüğü devam eder. Dropshipping yapan satıcının, tedarikçisiyle olan ilişkisini tüketiciye karşı ileri sürmesi mümkün değildir.</p>
      <p>Dropshipping modelinde teslimat süreleri genellikle uzun olduğundan, satıcının <strong>gerçekçi teslimat süresi</strong> belirtmesi ve tüketiciyi bilgilendirmesi büyük önem taşır. Aksi halde tüketici, geç teslimat nedeniyle sözleşmeden cayma ve ücret iadesi talep edebilir.</p>

      <h2>5. Sosyal Ticaret ve Influencer Satışları</h2>
      <p>Sosyal medya üzerinden yapılan satışlar da e-ticaret mevzuatına tabidir. Instagram, TikTok gibi platformlar üzerinden ürün satan kişilerin de <strong>vergi mükellefiyeti</strong> tesis etmesi, e-ticaret bilgilendirme yükümlülüklerini yerine getirmesi ve tüketici haklarına uyması zorunludur. Reklam niteliğindeki paylaşımların <strong>#reklam</strong> etiketi ile işaretlenmesi mecburidir.</p>
    `
  },
  "28": {
    id: 28, title: "Sosyal Medyada Hakaret ve İftira Suçları", excerpt: "Sosyal medya üzerinden işlenen suçlar ve hukuki süreçler.", category: "Bilişim Hukuku", author: "Av. Emre Koç", authorTitle: "Bilişim Hukuku Uzmanı", date: "18 Şubat 2026", readTime: "8 dk", image: socialMediaLawImage,
    images: [dataProtectionLawImage, criminalLawImage, socialMediaLawImage],
    content: `
      <h2>Dijital Çağda Hakaret ve İftira</h2>
      <p>Sosyal medya kullanımının yaygınlaşmasıyla birlikte, <strong>dijital ortamda işlenen suçların</strong> sayısı katlanarak artmıştır. Twitter, Instagram, Facebook ve TikTok gibi platformlarda paylaşılan içerikler, ceza hukuku kapsamında suç teşkil edebilir. Dijital ortamda işlenen suçlar, geleneksel suçlardan farklı olarak <strong>geniş bir kitleye ulaşma</strong> potansiyeli taşıdığından, hukuki sonuçları daha ağır olabilir.</p>
      <p>Türkiye'de sosyal medya kullanıcı sayısı <strong>70 milyonu</strong> aşmıştır ve her gün milyonlarca paylaşım yapılmaktadır. Bu yoğun dijital etkileşim ortamında, bir anlık öfkeyle yapılan paylaşımlar ciddi hukuki sonuçlara yol açabilmektedir. Özellikle anonim hesaplar üzerinden yapılan hakaret ve iftira içerikli paylaşımlar, mağdurlar için büyük psikolojik travma oluşturmaktadır.</p>

      <h2>1. Hakaret Suçu (TCK m. 125)</h2>
      <p>Hakaret suçu, bir kişinin onur, şeref ve saygınlığını zedeleyecek nitelikte somut bir fiil veya olgu isnat etmek veya sövmek suretiyle işlenir:</p>
      <ul>
        <li><strong>Basit hakaret:</strong> 3 aydan 2 yıla kadar hapis veya adli para cezası. Somut olay ve koşullara göre ceza miktarı belirlenir.</li>
        <li><strong>Aleni hakaret:</strong> Ceza 1/6 oranında artırılır; sosyal medya paylaşımları aleniyete açık olduğundan bu kapsamdadır. Bir tweet veya Instagram paylaşımı binlerce kişi tarafından görülebilir.</li>
        <li><strong>Kamu görevlisine hakaret:</strong> Ceza 1 yıldan az olamaz. Bu suç, şikayete tabi değildir ve resen soruşturulur.</li>
        <li><strong>Cumhurbaşkanına hakaret (TCK m. 299):</strong> 1 yıldan 4 yıla kadar hapis cezası öngörülmektedir.</li>
      </ul>
      <p>Hakaret suçunun oluşması için, söylenen sözlerin veya yapılan paylaşımların <strong>onur kırıcı nitelikte</strong> olması yeterlidir; doğru veya yanlış olmasının önemi yoktur. Ancak eleştiri hakkı kapsamında kalan ve kişisel saldırı niteliği taşımayan ifadeler hakaret oluşturmaz. Bu ayrımın belirlenmesi, mahkemelerin somut olayda değerlendirmesine bırakılmıştır.</p>

      <hr>

      <h2>2. İftira Suçu (TCK m. 267)</h2>
      <p>İftira suçu, bir kişiye hukuka aykırı bir fiil isnat ederek soruşturma başlatılmasına neden olmaktır. Cezası <strong>1 yıldan 4 yıla kadar</strong> hapis cezasıdır. Sosyal medyada bir kişi hakkında asılsız suç iddialarında bulunmak, savcılığa ihbar niteliği taşıyabilir ve iftira suçunu oluşturabilir.</p>
      <p>İftira suçu, hakaret suçundan farklı olarak <strong>somut bir hukuka aykırı fiilin isnat edilmesini</strong> gerektirir. "Dolandırıcı", "hırsız" gibi ifadeler somut suç isnadı niteliğindedir ve iftira suçunu oluşturabilir. Sosyal medyada yapılan bu tür paylaşımlar, paylaşımın ulaştığı kitle nedeniyle ağırlaştırılmış ceza gerektirebilir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🔒 Dijital Delil</div>
        <p>Sosyal medyada suça maruz kaldığınızda, paylaşımın <strong>ekran görüntüsünü</strong> alın ve mümkünse <strong>noter kanalıyla tespit</strong> yaptırın. Ekran görüntüsü tek başına yeterli delil olmayabilir; çünkü manipüle edilebilir. Noter tespiti veya e-noter üzerinden yapılan tespit, mahkemede güçlü bir delil oluşturur.</p>
      </div>

      <hr>

      <h2>3. İçerik Kaldırma ve Erişim Engeli</h2>
      <p>5651 sayılı Kanun kapsamında, kişilik haklarını ihlal eden içeriklerin <strong>4 saat içinde</strong> kaldırılması için platform sağlayıcılarına bildirim yapılabilir. Türkiye'de temsilci bulundurmayan platformlara <strong>bant genişliği daraltma</strong> ve <strong>reklam yasağı</strong> gibi yaptırımlar uygulanabilir.</p>
      <p>İçerik kaldırma talebi, doğrudan platform sağlayıcısına veya <strong>sulh ceza hakimliğine</strong> yapılabilir. Hakim, kişilik haklarının ihlal edildiğini tespit ederse içeriğe erişimin engellenmesine karar verir. Bu karar, Erişim Sağlayıcıları Birliği (ESB) tarafından uygulanır. Ayrıca URL bazlı engelleme yerine <strong>içerik bazlı engelleme</strong> tercih edilmekte, böylece platformun tamamının engellenmesi önlenmektedir.</p>

      <h2>4. Sahte Hesaplar ve Kimlik Gizleme</h2>
      <p>Sahte hesap üzerinden suç işlenmesi durumunda, mahkeme kararıyla platform sağlayıcısından <strong>IP adresi</strong> ve kimlik bilgileri talep edilebilir. Yabancı platformlar için <strong>uluslararası adli yardım</strong> mekanizmaları devreye girer. VPN kullanımı, failin tespitini zorlaştırsa da imkansız kılmaz.</p>
      <p>Sahte hesap açarak başka bir kişinin kimliğini kullanmak, ayrı bir suç olan <strong>kişisel verilerin hukuka aykırı kaydedilmesi</strong> suçunu da oluşturur. Bu suçun cezası 1 yıldan 3 yıla kadar hapis cezasıdır. Ayrıca mağdurun rızası olmaksızın fotoğraflarının kullanılması, özel hayatın gizliliğini ihlal suçunu oluşturabilir.</p>

      <h2>5. Siber Zorbalık ve Çocukların Korunması</h2>
      <p>Çocuk ve gençlere yönelik <strong>siber zorbalık</strong> (cyberbullying) giderek artan ciddi bir sorun olarak karşımıza çıkmaktadır. 18 yaş altı bireylere yönelik dijital taciz, tehdit ve aşağılama durumlarında aileler savcılığa suç duyurusunda bulunabilir. Çocuk mahkemelerinde yürütülen bu davalarda mağdurun korunması önceliklidir. Okulların da siber zorbalık konusunda önlem alma ve bildirim yükümlülüğü bulunmaktadır.</p>
    `
  },
  "29": {
    id: 29, title: "Yabancılar ve Göç Hukuku: Oturma ve Çalışma İzni", excerpt: "Türkiye'de yaşayan yabancıların hakları ve izin süreçleri.", category: "Göç Hukuku", author: "Av. Mustafa Eren", authorTitle: "Göç Hukuku Uzmanı", date: "15 Şubat 2026", readTime: "10 dk", image: refugeeLawImage,
    images: [internationalLawImage, adminLawImage, refugeeLawImage],
    content: `
      <h2>Türkiye'de Yabancılar Hukuku</h2>
      <p>Türkiye'de <strong>5 milyonun üzerinde</strong> yabancı uyruklu kişi yaşamaktadır. Bu rakam, ülkenin göç hukuku alanındaki düzenlemelerinin ne kadar önemli olduğunu göstermektedir. <strong>6458 sayılı Yabancılar ve Uluslararası Koruma Kanunu</strong>, bu alandaki temel yasal çerçeveyi oluşturmaktadır.</p>
      <p>Türkiye, coğrafi konumu itibarıyla hem transit göç hem de hedef göç ülkesi niteliği taşımaktadır. Suriye iç savaşı sonrasında milyonlarca kişiye geçici koruma sağlayan Türkiye, dünyanın en fazla mülteci barındıran ülkesi konumundadır. Bununla birlikte, ekonomik, eğitim ve evlilik amaçlı göç de önemli bir yer tutmaktadır. Bu çok boyutlu göç yapısı, farklı ikamet ve çalışma izni türlerini zorunlu kılmaktadır.</p>

      <h2>1. Oturma İzni Türleri</h2>
      <p>Türkiye'de yabancılara verilen oturma izinleri, amaca göre farklı kategorilere ayrılır:</p>
      <ul>
        <li><strong>Kısa dönem:</strong> Turizm, ticari iş, eğitim, bilimsel araştırma, gayrimenkul sahipliği gibi amaçlarla en fazla 2 yıl süreyle verilir. Her uzatmada koşulların devam ettiği gösterilmelidir.</li>
        <li><strong>Aile ikamet izni:</strong> Türk vatandaşıyla evli yabancılara veya Türkiye'de oturma izni olan yabancının aile üyelerine verilir. Süre, sponsor kişinin izin süresiyle sınırlıdır.</li>
        <li><strong>Öğrenci ikamet izni:</strong> Yükseköğrenim görecek yabancılara eğitim süresiyle sınırlı olarak verilir. Ön lisans, lisans, yüksek lisans ve doktora programları kapsamındadır.</li>
        <li><strong>Uzun dönem:</strong> Kesintisiz en az 8 yıl yaşamış yabancılara süresiz olarak verilir. Uzun dönem ikamet izni sahibi, Türk vatandaşlarıyla eşit haklara sahiptir (seçme-seçilme hakkı hariç).</li>
        <li><strong>İnsani ikamet izni:</strong> Olağanüstü durumlarda veya sınır dışı edilmesi mümkün olmayan yabancılara verilir.</li>
      </ul>
      <p>Oturma izni başvuruları, yurt dışından Türk konsolosluklarına veya yurt içinden <strong>İl Göç İdaresi Müdürlüklerine</strong> yapılır. Başvurular e-ikamet sistemi üzerinden online olarak gerçekleştirilebilir. Başvuru değerlendirme süresi genellikle <strong>30-90 gün</strong> arasındadır.</p>

      <hr>

      <h2>2. Çalışma İzni</h2>
      <p>Yabancıların Türkiye'de çalışabilmesi için <strong>çalışma izni</strong> alması zorunludur. Çalışma izni başvuruları, Çalışma ve Sosyal Güvenlik Bakanlığı'na yapılır. İzinsiz çalıştırılan her yabancı için işverene <strong>idari para cezası</strong> uygulanır ve yabancının sınır dışı edilmesi söz konusu olabilir.</p>
      <p>Çalışma izni türleri: <strong>süreli çalışma izni</strong> (en fazla 1 yıl, uzatılabilir), <strong>süresiz çalışma izni</strong> (en az 8 yıl çalışma izniyle yaşayanlar), <strong>bağımsız çalışma izni</strong> (kendi işini kuranlar) ve <strong>turkuaz kart</strong> (nitelikli yabancı iş gücü için). Turkuaz kart, yüksek nitelikli profesyonellere, yatırımcılara ve akademisyenlere süresiz çalışma ve ikamet hakkı sağlar.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🌍 Vatandaşlık Yolu</div>
        <p><strong>5 yıl kesintisiz</strong> ikamet eden yabancılar vatandaşlığa başvurabilir. 400.000 USD gayrimenkul yatırımıyla veya 500.000 USD sermaye yatırımıyla <strong>istisnai vatandaşlık</strong> alınabilir. Türk vatandaşıyla evli yabancılar ise evliliğin 3. yılından itibaren vatandaşlığa başvurabilir.</p>
      </div>

      <hr>

      <h2>3. Uluslararası Koruma</h2>
      <p>Türkiye'de üç farklı uluslararası koruma mekanizması bulunmaktadır:</p>
      <ul>
        <li><strong>Mülteci statüsü:</strong> Avrupa ülkelerinden gelen ve coğrafi sınırlama kapsamında değerlendirilen başvurucular için.</li>
        <li><strong>Şartlı mülteci:</strong> Avrupa dışı ülkelerden gelen ve güvenli üçüncü ülkeye yerleştirilene kadar Türkiye'de kalan kişiler.</li>
        <li><strong>İkincil koruma:</strong> Mülteci veya şartlı mülteci olarak nitelendirilemeyen ancak ülkesine geri gönderilmesi halinde ciddi zarar görecek kişiler.</li>
      </ul>
      <p>Geçici koruma ise Suriyeli sığınmacılara uygulanan özel bir rejimdir. Geçici koruma kapsamındaki yabancılar, sağlık, eğitim ve sosyal yardım hizmetlerinden yararlanabilir. Bu rejim, bireysel statü belirleme yerine <strong>kitlesel akın</strong> durumlarında uygulanan toplu bir koruma mekanizmasıdır.</p>

      <h2>4. Sınır Dışı Etme ve İtiraz</h2>
      <p>Sınır dışı etme kararına karşı <strong>7 gün</strong> içinde idare mahkemesine itiraz edilebilir. İtiraz süresince sınır dışı etme işlemi durur. Ayrıca geri gönderme yasağı (<strong>non-refoulement</strong>) ilkesi kapsamında, kişinin hayatı veya özgürlüğü tehlike altındaysa sınır dışı edilemez. Bu ilke, uluslararası hukukun emredici kurallarından (jus cogens) biridir ve hiçbir koşulda ihlal edilemez.</p>
      <p>Sınır dışı etme kararı verilmesi halinde kişi, <strong>geri gönderme merkezlerinde</strong> tutulabilir. Bu merkezlerde kalma süresi en fazla <strong>12 aydır</strong>. Kişinin avukata, tercümana ve BMMYK temsilcisine erişim hakkı güvence altındadır. İdare mahkemesinin sınır dışı etme kararını iptal etmesi halinde kişi derhal serbest bırakılır.</p>

      <h2>5. Yabancıların Mülk Edinme Hakkı</h2>
      <p>Yabancı gerçek kişiler, Türkiye'de <strong>taşınmaz edinme hakkına</strong> sahiptir. Ancak askeri yasak bölgelerde ve güvenlik bölgelerinde taşınmaz edinemezler. Ayrıca bir yabancının edinebileceği taşınmaz alanı, ilçe yüz ölçümünün <strong>%10'unu</strong> geçemez. Mütekabiliyet ilkesi uygulanmakta olup, Türk vatandaşlarının o ülkede mülk edinemediği durumlarda karşılıklılık gereği izin verilmeyebilir.</p>
    `
  },
  "30": {
    id: 30, title: "Bankacılık Hukuku: Kredi Sözleşmeleri ve Tüketici Hakları", excerpt: "Banka kredi sözleşmelerindeki haklar ve iadeler.", category: "Bankacılık Hukuku", author: "Av. Ali Yılmaz", authorTitle: "Bankacılık Hukuku Uzmanı", date: "12 Şubat 2026", readTime: "9 dk", image: bankingLawImage,
    images: [consumerLawImage, taxLawImage, bankingLawImage],
    content: `
      <h2>Bankacılık İşlemlerinde Tüketici Koruması</h2>
      <p><strong>5411 sayılı Bankacılık Kanunu</strong> ve BDDK düzenlemeleri bu alandaki temel hukuki çerçeveyi oluşturmaktadır. Bankacılık sektörü, Türkiye'de en fazla tüketici şikayeti alan sektörlerin başında gelmektedir. Kredi sözleşmelerindeki haksız şartlar, gizli ücretler ve haksız uygulamalar, milyonlarca tüketiciyi doğrudan etkilemektedir.</p>
      <p>Türkiye'de bireysel kredi hacmi <strong>3 trilyon TL'yi</strong> aşmıştır ve bu devasa hacim, bankacılık hukuku alanındaki uyuşmazlıkların boyutunu göstermektedir. Tüketici hakem heyetlerine yapılan başvuruların önemli bir kısmı bankacılık işlemleriyle ilgilidir. BDDK, bankaların tüketicilere karşı yükümlülüklerini sıkı denetim altında tutmaktadır.</p>

      <h2>1. Kredi Sözleşmelerinde Dikkat Edilecek Noktalar</h2>
      <p>Kredi sözleşmesi imzalamadan önce aşağıdaki hususlara dikkat edilmelidir:</p>
      <ul>
        <li><strong>Yıllık maliyet oranı:</strong> Tüm masrafları (faiz, komisyon, sigorta, dosya masrafı) içeren toplam maliyet gösterilmelidir. Bu oran, farklı bankaları karşılaştırmanın en güvenilir yoludur.</li>
        <li><strong>Dosya masrafı:</strong> Makul olanı aşan masraflar iade talep edilebilir. Yargıtay, kredi tutarının %1'ini aşan dosya masraflarını haksız şart olarak değerlendirmektedir.</li>
        <li><strong>Erken ödeme:</strong> Banka <strong>%1'den fazla</strong> erken ödeme komisyonu talep edemez. Sabit faizli kredilerde %2'ye kadar çıkabilir.</li>
        <li><strong>Sigorta dayatması:</strong> Bankalar kredi kullandırımını sigorta şartına bağlayamaz. Kredi hayat sigortası ihtiyaridir ve tüketici isterse yapılmayabilir.</li>
        <li><strong>Değişken faiz riski:</strong> Değişken faizli kredilerde faiz oranının referans faize endeksli olması ve artış limitlerinin belirlenmesi gerekir.</li>
      </ul>
      <p>Kredi sözleşmesini imzalamadan önce <strong>ön bilgilendirme formu</strong> talep edin. Bu form, kredinin tüm koşullarını, toplam maliyeti ve ödeme planını içerir. Formu dikkatlice incelemeden sözleşme imzalamayın. Sözleşmedeki anlaşılmayan maddelerin açıklanmasını talep etme hakkınız vardır.</p>

      <hr>

      <h2>2. Dosya Masrafı İadesi</h2>
      <p>Makul tutarı aşan dosya masrafları <strong>haksız şart</strong> niteliğindedir. Son 10 yıl içinde ödenen masraflar için geri ödeme talep edilebilir. Yargıtay'ın yerleşik içtihadına göre, makul masraf hesabında bankanın kredi için katlandığı gerçek maliyet esas alınır; ancak uygulamada bankaların bu maliyeti kanıtlayamaması nedeniyle masrafın büyük kısmının iadesi yönünde kararlar verilmektedir.</p>
      <p>Dosya masrafı iadesi için önce tüketici hakem heyetine veya tüketici mahkemesine başvurulabilir. Başvuruda kredi sözleşmesi, ödeme dekontları ve banka ekstresi gibi belgeler sunulmalıdır. Hakem heyeti ve mahkemeler, bu tür başvuruları genellikle <strong>tüketici lehine</strong> sonuçlandırmaktadır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💰 İade Hakkınız</div>
        <p><strong>Dosya masrafı, ipotek tesis ücreti ve ekspertiz masrafları</strong> için tüketici hakem heyetine başvurabilirsiniz. Zamanaşımı süresi <strong>10 yıldır.</strong> Birden fazla kredi kullanmışsanız, her biri için ayrı başvuru yapabilirsiniz. Başvuru ücretsizdir ve avukat tutma zorunluluğu yoktur.</p>
      </div>

      <hr>

      <h2>3. Kredi Kartı Hakları</h2>
      <p>Kredi kartı kullanımında tüketicilerin bilmesi gereken önemli haklar:</p>
      <ul>
        <li><strong>Harcama itirazı:</strong> Tanımadığınız harcamalar için <strong>10 gün</strong> içinde bankaya bildirim yapılmalıdır. Banka, tutarı geçici olarak iade eder ve soruşturma başlatır.</li>
        <li><strong>Kart aidatı iptali:</strong> Yıllık kart aidatı ödemek istemiyorsanız, bankayı arayarak iptal talep edebilirsiniz. Banka, aidatı kaldırmak zorunda değildir ancak genellikle müşteri kaybetmemek için kabul eder.</li>
        <li><strong>Faiz oranı değişikliği:</strong> Banka, faiz oranını değiştirmeden önce tüketiciyi <strong>30 gün</strong> öncesinden bilgilendirmelidir.</li>
        <li><strong>Asgari ödeme:</strong> Asgari ödeme tutarı, borç bakiyesinin en az <strong>%20'si</strong> oranında belirlenmiştir.</li>
      </ul>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%1</div><div class="stat-label">Max Erken Ödeme</div></div>
        <div class="blog-stat"><div class="stat-value">10 yıl</div><div class="stat-label">Zamanaşımı</div></div>
        <div class="blog-stat"><div class="stat-value">10 gün</div><div class="stat-label">İtiraz Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">104K TL</div><div class="stat-label">Hakem Heyeti Sınırı</div></div>
      </div>

      <h2>4. Yapılandırma ve Refinansman</h2>
      <p>Kredi borcunu ödemekte güçlük çeken tüketiciler, bankadan <strong>yapılandırma</strong> talep edebilir. Yapılandırma, vade uzatma veya taksit yeniden düzenleme şeklinde olabilir. Ayrıca daha uygun koşullarda başka bir bankadan <strong>refinansman kredisi</strong> kullanarak mevcut borcun kapatılması da yaygın bir yöntemdir.</p>
      <p>Yapılandırma talebinin kabul edilmemesi halinde, borçlunun <strong>BDDK'ya şikayet</strong> hakkı vardır. BDDK, bankaların yapılandırma taleplerini değerlendirmesini denetlemektedir. Ayrıca kredi borcunu hiç ödeyemeyen tüketiciler, <strong>kişisel iflas</strong> (borcun yapılandırılması yoluyla ödeme planı oluşturma) mekanizmasından yararlanabilir.</p>

      <h2>5. Dijital Bankacılık ve Güvenlik</h2>
      <p>Mobil bankacılık ve internet bankacılığı işlemlerinde güvenlik, en önemli konuların başında gelmektedir. Bankaların <strong>güçlü müşteri kimlik doğrulaması</strong> (iki faktörlü doğrulama) uygulaması zorunludur. Yetkisiz işlemler sonucu oluşan zararlardan kural olarak banka sorumludur; ancak tüketicinin ağır ihmalinin bulunması halinde sorumluluk paylaştırılabilir. Şüpheli bir işlem fark ettiğinizde derhal bankanızı arayarak kartınızı veya hesabınızı bloke ettirin.</p>
    `
  },
};

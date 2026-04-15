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
  {
    id: 11,
    title: "Tüketici Hakları: İade, Garanti ve Cayma Hakkı Rehberi",
    excerpt: "Satın aldığınız ürün veya hizmetlerde sorun yaşadığınızda haklarınızı bilmeniz kritik önem taşır. Tüketici mahkemesi süreçlerini ve başvuru yollarını inceliyoruz.",
    category: "Tüketici Hukuku",
    author: "Av. Selin Yıldız",
    date: "25 Mart 2026",
    readTime: "9 dk",
    image: consumerLawImage,
    featured: true,
  },
  {
    id: 12,
    title: "Ceza Hukukunda Tutuklama ve Gözaltı Süreçleri",
    excerpt: "Gözaltına alındığınızda veya tutuklandığınızda bilmeniz gereken haklar, avukat talebi ve itiraz süreçleri hakkında kapsamlı rehber.",
    category: "Ceza Hukuku",
    author: "Av. Burak Özkan",
    date: "22 Mart 2026",
    readTime: "11 dk",
    image: criminalLawImage,
    featured: true,
  },
  {
    id: 13,
    title: "2026 Vergi Reformu: Bireyler ve Şirketler İçin Değişiklikler",
    excerpt: "Yeni vergi düzenlemeleri, KDV indirimleri, gelir vergisi dilimleri ve şirketler için teşvik paketleri hakkında bilmeniz gereken her şey.",
    category: "Vergi Hukuku",
    author: "Av. Derya Aksoy",
    date: "20 Mart 2026",
    readTime: "10 dk",
    image: taxLawImage,
  },
  {
    id: 14,
    title: "İdari Yargıda İptal Davası: Süreç ve Stratejiler",
    excerpt: "Devlet kurumlarının hukuka aykırı işlemlerine karşı açılan iptal davaları, yürütmenin durdurulması ve idari başvuru yolları.",
    category: "İdare Hukuku",
    author: "Av. Mustafa Eren",
    date: "18 Mart 2026",
    readTime: "8 dk",
    image: adminLawImage,
  },
  {
    id: 15,
    title: "Marka Tescili ve Fikri Mülkiyet Koruması",
    excerpt: "İşletmenizin en değerli varlığı olan markanızı nasıl koruyabilirsiniz? Patent, faydalı model ve endüstriyel tasarım tescil süreçleri.",
    category: "Fikri Mülkiyet",
    author: "Av. Canan Bulut",
    date: "16 Mart 2026",
    readTime: "7 dk",
    image: ipLawImage,
  },
  {
    id: 16,
    title: "Çevre Kirliliği ve Hukuki Sorumluluk",
    excerpt: "Çevre kirliliğine neden olan işletmelerin cezai ve tazminat sorumlulukları, ÇED raporu zorunlulukları ve vatandaşların başvuru hakları.",
    category: "Çevre Hukuku",
    author: "Av. Emre Koç",
    date: "14 Mart 2026",
    readTime: "8 dk",
    image: environmentLawImage,
  },
  {
    id: 17,
    title: "Tıbbi Malpraktis: Doktor Hatası Tazminat Davası",
    excerpt: "Sağlık hizmetlerinde yaşanan hatalar sonucu açılan tazminat davaları, ispat yükü ve bilirkişi süreçleri hakkında kapsamlı inceleme.",
    category: "Sağlık Hukuku",
    author: "Av. Ayşe Demir",
    date: "13 Mart 2026",
    readTime: "10 dk",
    image: healthLawImage,
  },
  {
    id: 18,
    title: "Spor Hukuku: Transfer Sözleşmeleri ve Uyuşmazlıklar",
    excerpt: "Futbolcu transfer sözleşmeleri, bonservis bedelleri, CAS tahkim süreçleri ve kulüp-sporcu arasındaki hukuki ilişkiler.",
    category: "Spor Hukuku",
    author: "Av. Ali Yılmaz",
    date: "11 Mart 2026",
    readTime: "9 dk",
    image: sportsLawImage,
  },
  {
    id: 19,
    title: "Deniz Ticareti Hukuku ve Navlun Sözleşmeleri",
    excerpt: "Uluslararası deniz ticaretinde navlun sözleşmeleri, konişmento hukuku, gemi haczi ve deniz sigortası konuları.",
    category: "Deniz Hukuku",
    author: "Av. Hasan Kır",
    date: "9 Mart 2026",
    readTime: "11 dk",
    image: maritimeLawImage,
  },
  {
    id: 20,
    title: "Uluslararası Sözleşmelerde Uygulanacak Hukuk",
    excerpt: "Yabancılık unsuru taşıyan sözleşmelerde hangi ülke hukukunun uygulanacağı, tahkim şartı ve yetki anlaşmaları.",
    category: "Uluslararası Hukuk",
    author: "Av. Zeynep Acar",
    date: "7 Mart 2026",
    readTime: "10 dk",
    image: internationalLawImage,
  },
  {
    id: 21,
    title: "Anayasa Mahkemesine Bireysel Başvuru Rehberi",
    excerpt: "Temel hak ve özgürlüklerinizin ihlal edildiğini düşünüyorsanız, Anayasa Mahkemesi'ne nasıl başvurabileceğinizi adım adım anlatıyoruz.",
    category: "Anayasa Hukuku",
    author: "Av. Mehmet Yılmaz",
    date: "6 Mart 2026",
    readTime: "12 dk",
    image: constitutionalLawImage,
  },
  {
    id: 22,
    title: "İcra İflas Hukuku: Borç Tahsili ve Haciz Süreci",
    excerpt: "Alacaklı ve borçlu perspektifinden icra takibi, haciz işlemleri, istihkak davaları ve itiraz yolları.",
    category: "İcra İflas Hukuku",
    author: "Av. Fatma Öz",
    date: "4 Mart 2026",
    readTime: "9 dk",
    image: bankruptcyLawImage,
  },
  {
    id: 23,
    title: "Kira Sözleşmelerinde Kiracı ve Ev Sahibi Hakları",
    excerpt: "2026 yılı kira artış oranları, tahliye davaları, depozito iadesı ve kira uyarlama davaları hakkında güncel bilgiler.",
    category: "Kira Hukuku",
    author: "Av. Mehmet Kaya",
    date: "2 Mart 2026",
    readTime: "8 dk",
    image: rentalLawImage,
  },
  {
    id: 24,
    title: "Trafik Kazalarında Tazminat ve Sigorta Hakları",
    excerpt: "Trafik kazası sonrası maddi-manevi tazminat hesaplama, kasko ve trafik sigortası kapsamları, kusur oranı tespiti.",
    category: "Trafik Hukuku",
    author: "Av. Burak Özkan",
    date: "28 Şubat 2026",
    readTime: "7 dk",
    image: trafficLawImage,
  },
  {
    id: 25,
    title: "İşyerinde Mobbing: Hukuki Süreç ve Tazminat Hakları",
    excerpt: "Psikolojik taciz (mobbing) nedir, nasıl ispatlanır? İşçinin hakları, işverene karşı dava süreçleri ve tazminat hesaplaması.",
    category: "İş Hukuku",
    author: "Av. Selin Yıldız",
    date: "25 Şubat 2026",
    readTime: "9 dk",
    image: mobbingImage,
  },
  {
    id: 26,
    title: "Franchise (Bayilik) Sözleşmelerinde Hukuki Riskler",
    excerpt: "Franchise veren ve alan tarafların hakları, rekabet yasağı, bölge koruma ve sözleşme feshi konularında bilinmesi gerekenler.",
    category: "Ticaret Hukuku",
    author: "Av. Canan Bulut",
    date: "22 Şubat 2026",
    readTime: "8 dk",
    image: franchiseLawImage,
  },
  {
    id: 27,
    title: "E-Ticaret Hukuku: Satıcı ve Alıcı Yükümlülükleri",
    excerpt: "Online alışveriş platformlarında mesafeli satış sözleşmeleri, iade politikaları ve dijital ürünlerin hukuki boyutu.",
    category: "E-Ticaret Hukuku",
    author: "Av. Derya Aksoy",
    date: "20 Şubat 2026",
    readTime: "7 dk",
    image: ecommerceLawImage,
  },
  {
    id: 28,
    title: "Sosyal Medyada Hakaret ve İftira Suçları",
    excerpt: "Sosyal medya üzerinden işlenen suçlar, içerik kaldırma talepleri, erişim engelleme kararları ve dijital delil toplama.",
    category: "Bilişim Hukuku",
    author: "Av. Emre Koç",
    date: "18 Şubat 2026",
    readTime: "8 dk",
    image: socialMediaLawImage,
  },
  {
    id: 29,
    title: "Yabancılar ve Göç Hukuku: Oturma ve Çalışma İzni",
    excerpt: "Türkiye'de yaşayan yabancıların oturma izni, çalışma izni başvuruları, vatandaşlık ve uluslararası koruma süreçleri.",
    category: "Göç Hukuku",
    author: "Av. Mustafa Eren",
    date: "15 Şubat 2026",
    readTime: "10 dk",
    image: refugeeLawImage,
  },
  {
    id: 30,
    title: "Bankacılık Hukuku: Kredi Sözleşmeleri ve Tüketici Hakları",
    excerpt: "Banka kredi sözleşmelerindeki haksız şartlar, erken ödeme indirimi, dosya masrafı iadesi ve yapılandırma seçenekleri.",
    category: "Bankacılık Hukuku",
    author: "Av. Ali Yılmaz",
    date: "12 Şubat 2026",
    readTime: "9 dk",
    image: bankingLawImage,
  },
];

export const extraBlogPostDetails: Record<string, BlogPostDetail> = {
  "11": {
    id: 11,
    title: "Tüketici Hakları: İade, Garanti ve Cayma Hakkı Rehberi",
    excerpt: "Satın aldığınız ürün veya hizmetlerde sorun yaşadığınızda haklarınızı bilmeniz kritik önem taşır.",
    category: "Tüketici Hukuku",
    author: "Av. Selin Yıldız",
    authorTitle: "Tüketici Hukuku Uzmanı",
    date: "25 Mart 2026",
    readTime: "9 dk",
    image: consumerLawImage,
    secondaryImage: ecommerceLawImage,
    content: `
      <h2>Tüketici Hakları Neden Bu Kadar Önemli?</h2>
      <p>Türkiye'de <strong>6502 sayılı Tüketicinin Korunması Hakkında Kanun</strong>, tüketicilerin satın aldıkları mal ve hizmetlerden kaynaklanan mağduriyetlerini gidermek amacıyla geniş kapsamlı koruma mekanizmaları sunmaktadır. 2026 yılı itibarıyla tüketici hakem heyetlerine yapılan başvuru sayısı <strong>yıllık 1,2 milyonu</strong> aşmış durumdadır. Bu rakam, vatandaşların haklarını aramasının ne kadar yaygınlaştığını göstermektedir.</p>

      <blockquote>"Tüketici, piyasa ekonomisinin en önemli aktörüdür. Bilinçli tüketici, adil piyasayı oluşturur." — Avrupa Tüketici Örgütü (BEUC)</blockquote>

      <h2>1. Cayma Hakkı: 14 Gün Kuralı</h2>
      <p><strong>Mesafeli satış sözleşmelerinde</strong> (internet, telefon, TV üzerinden yapılan alışverişler) tüketici, herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin <strong>14 gün içinde</strong> sözleşmeden cayma hakkına sahiptir. Bu süre, malın teslim alındığı günden itibaren başlar. Hizmet sözleşmelerinde ise sözleşmenin kurulduğu tarihten itibaren 14 gün geçerlidir. Satıcı, cayma hakkı konusunda tüketiciyi bilgilendirmemişse bu süre <strong>1 yıla</strong> kadar uzar.</p>
      <ul>
        <li><strong>Kişiye özel üretilen ürünler</strong> cayma hakkı kapsamı dışındadır; ancak standart ürünlerde bu hak mutlaktır.</li>
        <li><strong>Dijital içerikler</strong> (indirilen yazılımlar, e-kitaplar) açıldıktan sonra cayma hakkından yararlanılamaz.</li>
        <li><strong>Kozmetik ve iç giyim</strong> ürünlerinde ambalajı açılmamış olma şartı aranır.</li>
        <li><strong>Seyahat, konaklama ve eğlence</strong> hizmetlerinde belirli tarihli rezervasyonlarda cayma hakkı uygulanmayabilir.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Pratik Bilgi</div>
        <p><strong>Cayma bildirimini yazılı olarak yapın.</strong> E-posta, noter veya kayıtlı elektronik posta (KEP) ile yapılan bildirimler ispat açısından güçlü kanıt oluşturur. Satıcı, cayma bildiriminin kendisine ulaştığı tarihten itibaren <strong>14 gün içinde</strong> ödemeyi iade etmek zorundadır.</p>
      </div>

      <hr>

      <h2>2. Garanti Hakları ve Ayıplı Mal</h2>
      <p>Satın aldığınız üründe <strong>ayıp</strong> (kusur, eksiklik, beklenen kaliteye uymama) tespit ettiğinizde, tüketici olarak dört farklı seçimlik hakkınız bulunmaktadır. Bu haklar kanun tarafından güvence altına alınmıştır ve satıcı bunları kısıtlayamaz:</p>
      <ul>
        <li><strong>Ücretsiz onarım:</strong> Ürünün ayıpsız misliyle değiştirilmesi veya ücretsiz tamiri talep edilebilir.</li>
        <li><strong>Ürün değişimi:</strong> Aynı modelin ayıpsız yeni bir örneğiyle değiştirilmesini isteme hakkı mevcuttur.</li>
        <li><strong>Bedel iadesi:</strong> Sözleşmeden dönme yoluyla ödenen bedelin tamamının iadesini talep edebilirsiniz.</li>
        <li><strong>Bedelden indirim:</strong> Ürünü kullanmaya devam ederek ayıp oranında bir indirim talep edebilirsiniz.</li>
      </ul>
      <p><strong>Garanti süresi</strong> tüketici mallarında en az <strong>2 yıldır</strong> ve bu süre satıcı tarafından kısaltılamaz. İkinci el ürünlerde bu süre <strong>1 yıldan</strong> az olamaz. Garanti belgesi verilmemiş olsa bile kanuni garanti hakkınız devam eder.</p>

      <h2>3. Tüketici Hakem Heyetleri</h2>
      <p>2026 yılı itibarıyla <strong>104.000 TL</strong> ve altındaki uyuşmazlıklar için tüketici hakem heyetlerine başvuru zorunludur. Bu sınırın üzerindeki uyuşmazlıklarda doğrudan <strong>tüketici mahkemesine</strong> dava açılabilir. Hakem heyeti kararları, taraflar için bağlayıcıdır ve icra yoluyla takip edilebilir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">14 gün</div><div class="stat-label">Cayma Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">2 yıl</div><div class="stat-label">Garanti Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">1,2M</div><div class="stat-label">Yıllık Başvuru</div></div>
        <div class="blog-stat"><div class="stat-value">104K TL</div><div class="stat-label">Hakem Heyeti Sınırı</div></div>
      </div>

      <h2>4. Haksız Ticari Uygulamalar</h2>
      <p>Tüketicilerin karar verme süreçlerini etkileyen <strong>aldatıcı veya agresif ticari uygulamalar</strong> kanun tarafından yasaklanmıştır. Sahte indirimler, yanıltıcı reklamlar, zorunlu paket satışlar ve gizli ücretler bu kapsamdadır. Bu tür uygulamalarla karşılaşan tüketiciler, Ticaret Bakanlığı'na şikayette bulunabilir ve ayrıca tazminat davası açabilir.</p>
    `
  },
  "12": {
    id: 12,
    title: "Ceza Hukukunda Tutuklama ve Gözaltı Süreçleri",
    excerpt: "Gözaltına alındığınızda veya tutuklandığınızda bilmeniz gereken haklar.",
    category: "Ceza Hukuku",
    author: "Av. Burak Özkan",
    authorTitle: "Ceza Hukuku Uzmanı",
    date: "22 Mart 2026",
    readTime: "11 dk",
    image: criminalLawImage,
    secondaryImage: constitutionalLawImage,
    content: `
      <h2>Gözaltı ve Tutuklama: Temel Farklar</h2>
      <p><strong>Gözaltı</strong> ve <strong>tutuklama</strong>, ceza hukuku uygulamasında sıklıkla karıştırılan iki farklı kavramdır. Gözaltı, bir kişinin Cumhuriyet savcısının emriyle <strong>en fazla 24 saat</strong> süreyle özgürlüğünün kısıtlanmasıdır. Tutuklama ise sulh ceza hakiminin kararıyla bir kişinin <strong>cezaevinde</strong> tutulmasını ifade eder. Her iki durumda da kişinin temel hakları anayasal güvence altındadır.</p>

      <blockquote>"Suçluluğu hükmen sabit oluncaya kadar, kimse suçlu sayılamaz." — Anayasa Madde 38</blockquote>

      <h2>1. Gözaltında Haklarınız</h2>
      <p>Gözaltına alınan her bireyin aşağıdaki haklara sahip olduğunu bilmesi büyük önem taşımaktadır. Bu haklar <strong>5271 sayılı Ceza Muhakemesi Kanunu</strong> (CMK) tarafından güvence altına alınmıştır:</p>
      <ul>
        <li><strong>Susma hakkı:</strong> Aleyhinize olabilecek hiçbir beyanda bulunmak zorunda değilsiniz. Bu hak, soruşturmanın her aşamasında geçerlidir.</li>
        <li><strong>Avukat talep etme:</strong> Gözaltının başlangıcından itibaren bir avukat talep edebilirsiniz; avukat gelene kadar ifade vermeyebilirsiniz.</li>
        <li><strong>Yakınlarınıza haber verme:</strong> Gözaltına alındığınız bir yakınınıza veya belirlediğiniz bir kişiye derhal bildirilmelidir.</li>
        <li><strong>Gözaltı nedenini öğrenme:</strong> Hangi suçla itham edildiğiniz ve gözaltı gerekçesi size açıkça bildirilmelidir.</li>
        <li><strong>Tıbbi muayene:</strong> Gözaltına alınışta ve serbest bırakılışta tıbbi muayene yaptırma hakkınız vardır.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Kritik Uyarı</div>
        <p>Gözaltı süresi bireysel suçlarda <strong>24 saati</strong> aşamaz. Toplu suçlarda (3 veya daha fazla kişinin birlikte işlediği suçlar) bu süre <strong>4 güne</strong> kadar uzatılabilir. Süre bitiminde savcı, tutuklama talep etmezse kişi serbest bırakılmak zorundadır.</p>
      </div>

      <hr>

      <h2>2. Tutuklama Şartları</h2>
      <p>Tutuklama, ceza yargılamasında en ağır <strong>koruma tedbiri</strong> olup ancak belirli şartların birlikte gerçekleşmesi halinde uygulanabilir. Tutuklamanın bir ceza değil, tedbir olduğu unutulmamalıdır:</p>
      <ul>
        <li><strong>Kuvvetli suç şüphesi:</strong> Kişinin suçu işlediğine dair somut delillerin bulunması gerekir.</li>
        <li><strong>Tutuklama nedeni:</strong> Kaçma şüphesi, delil karartma tehlikesi veya tanık üzerinde baskı ihtimali bulunmalıdır.</li>
        <li><strong>Ölçülülük ilkesi:</strong> Tutuklama yerine adli kontrol tedbirlerinin yeterli olup olmadığı değerlendirilmelidir.</li>
      </ul>

      <h2>3. Tutukluluk Süreleri</h2>
      <p>Ağır ceza mahkemesinin görev alanına girmeyen suçlarda tutukluluk süresi en çok <strong>1 yıldır</strong> ve zorunlu hallerde 6 ay daha uzatılabilir. Ağır ceza mahkemesinin görev alanına giren suçlarda ise azami tutukluluk süresi <strong>2 yıl</strong> olup, zorunlu hallerde <strong>3 yıla</strong> kadar uzatılabilir. Bu sürelerin aşılması halinde kişi tahliye edilmelidir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">24 saat</div><div class="stat-label">Gözaltı Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">4 gün</div><div class="stat-label">Toplu Suçlarda</div></div>
        <div class="blog-stat"><div class="stat-value">2 yıl</div><div class="stat-label">Ağır Ceza Tutukluluk</div></div>
        <div class="blog-stat"><div class="stat-value">30 gün</div><div class="stat-label">İtiraz Süresi</div></div>
      </div>

      <h2>4. Tutuklama Kararına İtiraz</h2>
      <p>Tutuklama kararına karşı <strong>7 gün</strong> içinde itiraz edilebilir. İtiraz, kararı veren hakimin bağlı olduğu bir üst mahkemeye yapılır. Ayrıca tutukluluk durumunun <strong>en geç 30 günde bir</strong> resen incelenmesi gerekmektedir. Bu inceleme sırasında avukatın hazır bulunma ve görüşlerini sunma hakkı mevcuttur.</p>
    `
  },
  "13": {
    id: 13,
    title: "2026 Vergi Reformu: Bireyler ve Şirketler İçin Değişiklikler",
    excerpt: "Yeni vergi düzenlemeleri ve teşvik paketleri hakkında bilmeniz gereken her şey.",
    category: "Vergi Hukuku",
    author: "Av. Derya Aksoy",
    authorTitle: "Vergi Hukuku Uzmanı",
    date: "20 Mart 2026",
    readTime: "10 dk",
    image: taxLawImage,
    secondaryImage: bankingLawImage,
    content: `
      <h2>2026 Vergi Reformunun Genel Çerçevesi</h2>
      <p>2026 yılında yürürlüğe giren <strong>kapsamlı vergi reformu</strong>, hem bireysel mükellefleri hem de kurumsal yapıları doğrudan etkileyen köklü değişiklikler içermektedir. Reform, vergi tabanının genişletilmesi, dijital ekonominin vergilendirilmesi ve uluslararası standartlara uyum olmak üzere <strong>üç temel sütun</strong> üzerine inşa edilmiştir.</p>

      <blockquote>"Vergi, devletin vatandaşa sunduğu hizmetlerin karşılığıdır; adil ve şeffaf olmalıdır." — Maliye Bakanlığı Reform Komisyonu</blockquote>

      <h2>1. Gelir Vergisi Dilimleri</h2>
      <p>2026 yılı için <strong>gelir vergisi dilimleri</strong> yeniden düzenlenmiştir. Düşük gelir gruplarının vergi yükü hafifletilirken, yüksek gelir gruplarında kademeli artış uygulanmaktadır. İlk dilim olan <strong>110.000 TL'ye</strong> kadar %15 oranında vergi uygulanırken, 800.000 TL üzeri gelirler için oran <strong>%40'a</strong> çıkmıştır.</p>
      <ul>
        <li><strong>0-110.000 TL:</strong> %15 oranında gelir vergisi uygulanır.</li>
        <li><strong>110.000-230.000 TL:</strong> %20 oranında gelir vergisi uygulanır.</li>
        <li><strong>230.000-580.000 TL:</strong> %27 oranında gelir vergisi uygulanır.</li>
        <li><strong>580.000-800.000 TL:</strong> %35 oranında gelir vergisi uygulanır.</li>
        <li><strong>800.000 TL üzeri:</strong> %40 oranında gelir vergisi uygulanır.</li>
      </ul>

      <hr>

      <h2>2. Kurumlar Vergisi ve Teşvikler</h2>
      <p>Kurumlar vergisi oranı <strong>%25</strong> olarak korunurken, teknoloji ve Ar-Ge yatırımlarına yönelik önemli teşvikler getirilmiştir. Yazılım geliştirme faaliyetlerinden elde edilen kazançların <strong>%50'si</strong> kurumlar vergisinden muaf tutulmuştur. Yeşil enerji yatırımları için ise <strong>5 yıl süreyle</strong> vergi indirimi uygulanmaktadır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Teşvik Fırsatı</div>
        <p>Teknoloji geliştirme bölgelerinde (Teknopark) faaliyet gösteren şirketler, <strong>2028 sonuna kadar</strong> kurumlar vergisi muafiyetinden yararlanmaya devam edecektir. Bu muafiyet, yazılım ihracatından elde edilen geliri de kapsamaktadır.</p>
      </div>

      <h2>3. Dijital Hizmet Vergisi</h2>
      <p><strong>Dijital hizmet vergisi</strong> oranı %7,5 olarak belirlenmiştir. Bu vergi, Türkiye'den elde edilen dijital reklam gelirleri, dijital içerik satışları ve dijital platform hizmetlerini kapsamaktadır. Yıllık cirosu <strong>20 milyon TL'nin</strong> altında kalan işletmeler bu vergiden muaftır.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%25</div><div class="stat-label">Kurumlar Vergisi</div></div>
        <div class="blog-stat"><div class="stat-value">%7,5</div><div class="stat-label">Dijital Hizmet Vergisi</div></div>
        <div class="blog-stat"><div class="stat-value">%50</div><div class="stat-label">Ar-Ge Muafiyeti</div></div>
        <div class="blog-stat"><div class="stat-value">5 yıl</div><div class="stat-label">Yeşil Enerji İndirimi</div></div>
      </div>
    `
  },
  "14": {
    id: 14, title: "İdari Yargıda İptal Davası: Süreç ve Stratejiler", excerpt: "Devlet kurumlarının hukuka aykırı işlemlerine karşı açılan iptal davaları.", category: "İdare Hukuku", author: "Av. Mustafa Eren", authorTitle: "İdare Hukuku Uzmanı", date: "18 Mart 2026", readTime: "8 dk", image: adminLawImage, secondaryImage: constitutionalLawImage,
    content: `
      <h2>İdari Yargı Sistemi ve Önemi</h2>
      <p><strong>İdari yargı</strong>, devlet ile birey arasındaki uyuşmazlıkların çözümünde temel güvence mekanizmasıdır. İdarenin her türlü eylem ve işlemi yargısal denetime tabidir. Bu ilke, <strong>hukuk devleti</strong> anlayışının en temel yansımasıdır ve Anayasa'nın 125. maddesiyle güvence altına alınmıştır.</p>

      <blockquote>"İdarenin her türlü eylem ve işlemlerine karşı yargı yolu açıktır." — Anayasa Madde 125</blockquote>

      <h2>1. İptal Davası Nedir?</h2>
      <p><strong>İptal davası</strong>, idarenin hukuka aykırı bir işleminin ortadan kaldırılması amacıyla açılan davadır. İptal kararı, işlemi <strong>başından itibaren</strong> geçersiz kılar. Bu dava türü, yetki, şekil, sebep, konu ve maksat yönlerinden hukuka aykırılık iddiasına dayanır.</p>
      <ul>
        <li><strong>Yetki unsuru:</strong> İşlemi yapan makamın bu konuda yetkili olup olmadığı incelenir.</li>
        <li><strong>Şekil unsuru:</strong> İşlemin kanunda öngörülen usul ve şekle uygun yapılıp yapılmadığı değerlendirilir.</li>
        <li><strong>Sebep unsuru:</strong> İşlemin dayandığı hukuki ve fiili gerekçelerin yeterli olup olmadığı araştırılır.</li>
        <li><strong>Konu unsuru:</strong> İşlemin hukuk düzenine uygun olup olmadığı kontrol edilir.</li>
        <li><strong>Maksat unsuru:</strong> İşlemin kamu yararı amacına uygun yapılıp yapılmadığı incelenir.</li>
      </ul>

      <hr>

      <h2>2. Dava Açma Süresi</h2>
      <p>İptal davası açma süresi, tebliğ tarihinden itibaren <strong>60 gündür.</strong> Vergi mahkemelerinde bu süre <strong>30 gün</strong> olarak uygulanır. Süresinde açılmayan davalar, <strong>esasa girilmeden reddedilir.</strong></p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Süre Uyarısı</div>
        <p>İdari başvuru yapılması halinde, başvurunun reddedilmesinden veya 60 gün içinde cevap verilmemesinden itibaren dava açma süresi yeniden işlemeye başlar. <strong>Zımni ret</strong> (cevap verilmemesi) halinde de dava açılabilir.</p>
      </div>

      <h2>3. Yürütmenin Durdurulması</h2>
      <p><strong>Yürütmenin durdurulması</strong>, dava konusu idari işlemin uygulanmasının geçici olarak askıya alınmasını sağlar. Bunun için iki şartın birlikte gerçekleşmesi gerekir: işlemin uygulanması halinde <strong>telafisi güç veya imkansız zararların</strong> doğması ve işlemin açıkça <strong>hukuka aykırı</strong> olması.</p>
    `
  },
  "15": {
    id: 15, title: "Marka Tescili ve Fikri Mülkiyet Koruması", excerpt: "Markanızı nasıl koruyabilirsiniz?", category: "Fikri Mülkiyet", author: "Av. Canan Bulut", authorTitle: "Fikri Mülkiyet Hukuku Uzmanı", date: "16 Mart 2026", readTime: "7 dk", image: ipLawImage, secondaryImage: franchiseLawImage,
    content: `
      <h2>Fikri Mülkiyet: İşletmenizin Görünmez Kalesi</h2>
      <p><strong>Fikri mülkiyet hakları</strong>, bir işletmenin yaratıcı ve entelektüel üretimlerinin hukuki koruma altına alınmasını sağlar. Marka, patent, faydalı model, endüstriyel tasarım ve telif hakkı bu korumanın temel bileşenleridir. <strong>Türk Patent ve Marka Kurumu</strong> (TÜRKPATENT) verileri, 2025 yılında <strong>180.000'den fazla</strong> marka başvurusu yapıldığını göstermektedir.</p>

      <h2>1. Marka Tescil Süreci</h2>
      <p>Marka tescil başvurusu, <strong>TÜRKPATENT</strong> üzerinden çevrimiçi veya fiziksel olarak yapılabilir. Süreç genellikle <strong>6-12 ay</strong> sürmektedir:</p>
      <ul>
        <li><strong>Ön araştırma:</strong> Aynı veya benzer bir markanın daha önce tescil edilip edilmediğinin kontrolü.</li>
        <li><strong>Başvuru:</strong> Marka örneği, mal/hizmet sınıfları ve başvuru formuyla TÜRKPATENT'e başvuru.</li>
        <li><strong>İnceleme:</strong> Mutlak ve nispi ret nedenlerinin değerlendirilmesi.</li>
        <li><strong>Yayın:</strong> İlan bülteninde 2 ay süreyle yayınlanma ve itiraz süreci.</li>
        <li><strong>Tescil:</strong> İtiraz olmazsa veya itiraz reddedilirse tescil belgesi verilir.</li>
      </ul>

      <hr>

      <h2>2. Patent ve Faydalı Model</h2>
      <p><strong>Patent</strong>, yeni, buluş basamağı içeren ve sanayiye uygulanabilir buluşlara <strong>20 yıl</strong> süreyle koruma sağlar. <strong>Faydalı model</strong> ise daha düşük yenilik eşiğiyle <strong>10 yıl</strong> süreyle koruma sunar. Patent başvurusu daha uzun ve maliyetli bir süreç olsa da sağladığı koruma kapsamı çok daha geniştir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">180K+</div><div class="stat-label">Yıllık Başvuru</div></div>
        <div class="blog-stat"><div class="stat-value">10 yıl</div><div class="stat-label">Marka Koruma</div></div>
        <div class="blog-stat"><div class="stat-value">20 yıl</div><div class="stat-label">Patent Koruma</div></div>
        <div class="blog-stat"><div class="stat-value">6-12 ay</div><div class="stat-label">Tescil Süresi</div></div>
      </div>

      <h2>3. İhlal Halinde Başvuru Yolları</h2>
      <p>Marka hakkınızın ihlal edilmesi durumunda <strong>tecavüzün tespiti, men'i ve ref'i davaları</strong> açılabilir. Ayrıca <strong>maddi ve manevi tazminat</strong> talep edilebilir. İhlal eden tarafın elde ettiği kazanç da hak sahibi tarafından talep edilebilmektedir.</p>
    `
  },
  "16": {
    id: 16, title: "Çevre Kirliliği ve Hukuki Sorumluluk", excerpt: "Çevre kirliliğine neden olan işletmelerin sorumlulukları.", category: "Çevre Hukuku", author: "Av. Emre Koç", authorTitle: "Çevre Hukuku Uzmanı", date: "14 Mart 2026", readTime: "8 dk", image: environmentLawImage,
    content: `
      <h2>Çevre Hukuku: Doğanın Avukatı</h2>
      <p><strong>Çevre hukuku</strong>, doğal kaynakların korunması, çevre kirliliğinin önlenmesi ve sürdürülebilir kalkınmanın sağlanması amacıyla oluşturulmuş hukuki çerçevedir. Türkiye'de <strong>2872 sayılı Çevre Kanunu</strong> bu alanın temel düzenlemesidir ve "kirleten öder" ilkesini benimsemiştir.</p>

      <h2>1. Çevresel Etki Değerlendirmesi (ÇED)</h2>
      <p>Büyük ölçekli yatırım projeleri için <strong>ÇED raporu</strong> alınması zorunludur. ÇED süreci, projenin çevreye olası etkilerinin değerlendirilmesi ve gerekli önlemlerin belirlenmesi amacıyla yürütülür. ÇED olumlu kararı alınmadan projeye başlanması halinde <strong>faaliyetin durdurulması</strong> ve idari para cezası uygulanır.</p>
      <ul>
        <li><strong>ÇED gereklidir kararı:</strong> Çevresel etkilerin detaylı incelenmesi gerektiğini belirtir.</li>
        <li><strong>ÇED gerekli değildir kararı:</strong> Projenin çevresel etkisinin sınırlı olduğunu gösterir.</li>
        <li><strong>Halkın katılımı toplantısı:</strong> Proje bölgesindeki vatandaşların görüşlerinin alınması zorunludur.</li>
      </ul>

      <hr>

      <h2>2. Kirleten Öder İlkesi</h2>
      <p>Bu ilkeye göre çevre kirliliğine neden olan gerçek veya tüzel kişiler, kirliliğin giderilmesi ve eski haline getirilmesi masraflarını <strong>bizzat karşılamak zorundadır.</strong> Ayrıca çevre kirliliğinden zarar gören üçüncü kişilerin <strong>tazminat talep etme hakkı</strong> bulunmaktadır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🌍 Güncel Gelişme</div>
        <p>2026 yılında yürürlüğe giren <strong>Yeşil Mutabakat Eylem Planı</strong> kapsamında, karbon emisyonu sınırlarını aşan işletmelere uygulanan idari para cezaları <strong>%200 oranında</strong> artırılmıştır.</p>
      </div>

      <h2>3. Cezai Sorumluluk</h2>
      <p>Çevre kirliliğine kasten veya taksirle neden olan kişiler, <strong>Türk Ceza Kanunu'nun 181-184. maddeleri</strong> uyarınca hapis cezasıyla karşı karşıya kalabilir. Çevrenin kasten kirletilmesi halinde <strong>1 ila 5 yıl</strong> hapis cezası öngörülmektedir.</p>
    `
  },
  "17": {
    id: 17, title: "Tıbbi Malpraktis: Doktor Hatası Tazminat Davası", excerpt: "Sağlık hizmetlerinde yaşanan hatalar sonucu açılan tazminat davaları.", category: "Sağlık Hukuku", author: "Av. Ayşe Demir", authorTitle: "Sağlık Hukuku Uzmanı", date: "13 Mart 2026", readTime: "10 dk", image: healthLawImage,
    content: `
      <h2>Tıbbi Malpraktis Nedir?</h2>
      <p><strong>Tıbbi malpraktis</strong> (tıbbi hata), sağlık profesyonellerinin mesleki standartlara uygun davranmaması sonucu hastaya zarar verilmesidir. Dünya Sağlık Örgütü verilerine göre hastane yatışlarının <strong>%8-12'sinde</strong> tıbbi hata yaşanmakta ve bunların önemli bir kısmı önlenebilir niteliktedir.</p>

      <h2>1. Tıbbi Hatanın Unsurları</h2>
      <p>Bir tıbbi uygulamanın <strong>hata</strong> olarak nitelendirilebilmesi için dört temel unsurun bir arada bulunması gerekir:</p>
      <ul>
        <li><strong>Hukuka aykırılık:</strong> Sağlık profesyonelinin tıbbi standartlara aykırı davranması.</li>
        <li><strong>Kusur:</strong> Sağlık personelinin gerekli dikkat ve özeni göstermemesi.</li>
        <li><strong>Zarar:</strong> Hastanın bedensel, ruhsal veya ekonomik zarara uğraması.</li>
        <li><strong>İlliyet bağı:</strong> Zarar ile tıbbi hata arasında nedensellik bağının bulunması.</li>
      </ul>

      <hr>

      <h2>2. Dava Sürecinde İspat</h2>
      <p>Tıbbi malpraktis davalarında <strong>bilirkişi raporu</strong> belirleyici rol oynar. Adli Tıp Kurumu veya üniversite hastaneleri bünyesindeki bilirkişi heyetleri, tıbbi uygulamanın standartlara uygun olup olmadığını değerlendirir. Hastanın <strong>aydınlatılmış onam</strong> formunu imzalaması, hekimi her durumda sorumluluktan kurtarmaz.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Önemli Not</div>
        <p>Tıbbi malpraktis davalarında zamanaşımı süresi, zararın öğrenildiği tarihten itibaren <strong>5 yıl</strong> ve her halde fiilin gerçekleştiği tarihten itibaren <strong>20 yıldır.</strong></p>
      </div>

      <h2>3. Tazminat Türleri</h2>
      <p>Tıbbi hata mağdurları hem <strong>maddi</strong> hem de <strong>manevi tazminat</strong> talep edebilir. Maddi tazminat; tedavi giderleri, iş gücü kaybı ve bakım masraflarını kapsarken, manevi tazminat hastanın çektiği acı ve ızdırabın karşılığıdır.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%8-12</div><div class="stat-label">Tıbbi Hata Oranı</div></div>
        <div class="blog-stat"><div class="stat-value">5 yıl</div><div class="stat-label">Zamanaşımı</div></div>
        <div class="blog-stat"><div class="stat-value">%65</div><div class="stat-label">Cerrahi Hatalar</div></div>
        <div class="blog-stat"><div class="stat-value">%90</div><div class="stat-label">Önlenebilir</div></div>
      </div>
    `
  },
  "18": {
    id: 18, title: "Spor Hukuku: Transfer Sözleşmeleri ve Uyuşmazlıklar", excerpt: "Futbolcu transfer sözleşmeleri ve CAS tahkim süreçleri.", category: "Spor Hukuku", author: "Av. Ali Yılmaz", authorTitle: "Spor Hukuku Uzmanı", date: "11 Mart 2026", readTime: "9 dk", image: sportsLawImage,
    content: `
      <h2>Spor Hukuku: Sahanın Ötesindeki Mücadele</h2>
      <p><strong>Spor hukuku</strong>, sporcu-kulüp ilişkilerinden doping düzenlemelerine, transfer kurallarından yayın haklarına kadar geniş bir alanı kapsayan dinamik bir hukuk dalıdır. Özellikle <strong>profesyonel futbol</strong> alanında yüksek mali değerli transferler ve sözleşme uyuşmazlıkları bu dalın en yoğun iş alanlarını oluşturmaktadır.</p>

      <h2>1. Transfer Sözleşmeleri</h2>
      <p>Profesyonel futbolcu transfer sözleşmeleri, <strong>FIFA Oyuncu Statüsü ve Transfer Yönetmeliği</strong> ile Türkiye Futbol Federasyonu düzenlemelerine tabidir. Sözleşmelerde aşağıdaki unsurlar bulunmalıdır:</p>
      <ul>
        <li><strong>Sözleşme süresi:</strong> En az 1 sezon, en fazla 5 sezon olabilir.</li>
        <li><strong>Ücret ve primler:</strong> Aylık ücret, maç primleri, gol primleri ve diğer yan haklar.</li>
        <li><strong>Bonservis ve transfer ücreti:</strong> Kulüpler arası transfer bedelinin belirlenmesi.</li>
        <li><strong>Fesih maddeleri:</strong> Tek taraflı fesih koşulları ve cezai yaptırımlar.</li>
      </ul>

      <hr>

      <h2>2. CAS (Spor Tahkim Mahkemesi) Süreci</h2>
      <p><strong>CAS</strong> (Court of Arbitration for Sport), Lozan merkezli uluslararası spor uyuşmazlıkları tahkim kurumudur. FIFA, UEFA ve TFF kararlarına karşı CAS'a başvurulabilir. CAS kararları <strong>kesin ve bağlayıcıdır.</strong></p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚽ Güncel Gelişme</div>
        <p>FIFA'nın 2025'te güncellediği transfer kurallarına göre, 18 yaş altı sporcuların uluslararası transferlerinde <strong>eğitim tazminatı</strong> zorunlu hale getirilmiştir. Bu düzenleme, altyapı yatırımı yapan kulüpleri koruma altına almaktadır.</p>
      </div>

      <h2>3. Doping ve Disiplin Hukuku</h2>
      <p><strong>WADA (Dünya Anti-Doping Ajansı)</strong> kuralları, tüm spor dallarında geçerlidir. Doping ihlali tespit edilen sporculara <strong>2 ila 8 yıl</strong> arası men cezası uygulanabilir. Kasıtlı doping kullanımında ceza <strong>4 yıldan</strong> başlar.</p>
    `
  },
  "19": {
    id: 19, title: "Deniz Ticareti Hukuku ve Navlun Sözleşmeleri", excerpt: "Uluslararası deniz ticaretinde hukuki konular.", category: "Deniz Hukuku", author: "Av. Hasan Kır", authorTitle: "Deniz Hukuku Uzmanı", date: "9 Mart 2026", readTime: "11 dk", image: maritimeLawImage,
    content: `
      <h2>Deniz Hukuku: Küresel Ticaretin Omurgası</h2>
      <p>Dünya ticaretinin <strong>%90'ından fazlası</strong> deniz yoluyla gerçekleştirilmektedir. Bu devasa ticaret hacmi, deniz hukukunu uluslararası ticaretin en kritik alanlarından biri haline getirmektedir. <strong>Türk Ticaret Kanunu'nun</strong> beşinci kitabı deniz ticaretini düzenlemekte olup, uluslararası sözleşmeler de bu alanda belirleyici rol oynamaktadır.</p>

      <h2>1. Navlun Sözleşmeleri</h2>
      <p><strong>Navlun sözleşmesi</strong>, yük taşıma karşılığında ödenen bedeli ve tarafların yükümlülüklerini belirleyen temel deniz ticareti sözleşmesidir. İki ana türü bulunmaktadır:</p>
      <ul>
        <li><strong>Sefer çarteri (Voyage Charter):</strong> Belirli bir yükün belirli limanlar arasında taşınması için yapılan sözleşmedir.</li>
        <li><strong>Zaman çarteri (Time Charter):</strong> Geminin belirli bir süre için kiralanmasını öngören sözleşmedir.</li>
      </ul>

      <hr>

      <h2>2. Konişmento (Bill of Lading)</h2>
      <p><strong>Konişmento</strong>, deniz taşımacılığının en önemli belgesidir. Üç temel işlevi vardır: yükün teslim alındığının kanıtı, taşıma sözleşmesinin delili ve yük üzerindeki mülkiyet hakkını temsil eden <strong>kıymetli evraktır.</strong> Konişmentonun ciro edilmesiyle yük üzerindeki haklar devredilmiş olur.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🚢 Önemli Bilgi</div>
        <p>İstanbul Boğazı'ndan yıllık <strong>42.000'den fazla</strong> gemi geçiş yapmaktadır. Boğaz geçişlerinde meydana gelen kazalarda Türk mahkemeleri yetkilidir ve <strong>uluslararası deniz hukuku</strong> sözleşmeleri uygulanır.</p>
      </div>

      <h2>3. Gemi Haczi ve İhtiyati Tedbir</h2>
      <p>Deniz alacakları için gemilerin <strong>ihtiyati haczi</strong> talep edilebilir. 1999 tarihli Cenevre Sözleşmesi kapsamında, deniz alacağı sahibi alacaklılar geminin seferden alıkonulmasını isteyebilir. Bu yol, özellikle yabancı bayraklı gemilere karşı <strong>etkili bir tahsilat aracıdır.</strong></p>
    `
  },
  "20": {
    id: 20, title: "Uluslararası Sözleşmelerde Uygulanacak Hukuk", excerpt: "Yabancılık unsuru taşıyan sözleşmelerde uygulanacak hukuk.", category: "Uluslararası Hukuk", author: "Av. Zeynep Acar", authorTitle: "Uluslararası Hukuk Uzmanı", date: "7 Mart 2026", readTime: "10 dk", image: internationalLawImage,
    content: `
      <h2>Milletlerarası Özel Hukuk ve Kanunlar İhtilafı</h2>
      <p>Küreselleşmenin hız kazanmasıyla birlikte <strong>yabancılık unsuru</strong> taşıyan sözleşmelerin sayısı her geçen yıl artmaktadır. Bu tür sözleşmelerde en temel soru, uyuşmazlık halinde <strong>hangi ülke hukukunun uygulanacağıdır.</strong> Türk hukukunda bu konu, <strong>5718 sayılı Milletlerarası Özel Hukuk ve Usul Hukuku Hakkında Kanun</strong> (MÖHUK) ile düzenlenmektedir.</p>

      <h2>1. Hukuk Seçimi (Lex Voluntatis)</h2>
      <p>Taraflar, sözleşmelerine <strong>uygulanacak hukuku serbestçe</strong> belirleyebilirler. Bu ilke, uluslararası ticaretin temel taşlarından biridir. Ancak seçilen hukukun sözleşmeyle <strong>gerçek bir bağlantısının</strong> olması beklenir.</p>
      <ul>
        <li><strong>Açık hukuk seçimi:</strong> Sözleşmede "Bu sözleşme Türk hukukuna tabidir" gibi açık ifadeler.</li>
        <li><strong>Zımni hukuk seçimi:</strong> Tarafların davranışlarından ve sözleşmenin genel yapısından anlaşılan tercih.</li>
        <li><strong>Kısmi hukuk seçimi:</strong> Sözleşmenin farklı bölümlerine farklı hukukların uygulanması.</li>
      </ul>

      <hr>

      <h2>2. Tahkim Şartı ve Yetki Anlaşmaları</h2>
      <p>Uluslararası sözleşmelerde <strong>ICC (Milletlerarası Ticaret Odası)</strong> tahkimi sıklıkla tercih edilmektedir. Tahkim kararları, <strong>New York Sözleşmesi</strong> kapsamında 170'ten fazla ülkede tanınmakta ve icra edilmektedir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">170+</div><div class="stat-label">NY Sözleşmesi Üyesi</div></div>
        <div class="blog-stat"><div class="stat-value">ICC</div><div class="stat-label">En Tercih Edilen</div></div>
        <div class="blog-stat"><div class="stat-value">6 ay</div><div class="stat-label">Ortalama Tahkim Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">%85</div><div class="stat-label">İcra Oranı</div></div>
      </div>
    `
  },
  "21": {
    id: 21, title: "Anayasa Mahkemesine Bireysel Başvuru Rehberi", excerpt: "Temel haklarınızın ihlal edilmesi durumunda başvuru yolları.", category: "Anayasa Hukuku", author: "Av. Mehmet Yılmaz", authorTitle: "Anayasa Hukuku Uzmanı", date: "6 Mart 2026", readTime: "12 dk", image: constitutionalLawImage,
    content: `
      <h2>Bireysel Başvuru: Temel Hakların Son Kalesi</h2>
      <p><strong>Anayasa Mahkemesi'ne bireysel başvuru</strong>, 2012 yılından itibaren Türk hukuk sistemine dahil edilmiş olup, Avrupa İnsan Hakları Sözleşmesi kapsamındaki temel hak ve özgürlüklerin ihlal edildiği iddiasıyla başvurulan <strong>olağanüstü bir hukuk yoludur.</strong> Başvuru hakkı, hem Türk vatandaşları hem de Türkiye'de bulunan yabancılar için geçerlidir.</p>

      <h2>1. Başvuru Şartları</h2>
      <ul>
        <li><strong>Konu bakımından:</strong> Yalnızca Anayasa'da ve AİHS'de güvence altına alınan temel hak ve özgürlüklerin ihlali iddia edilebilir.</li>
        <li><strong>Olağan başvuru yollarının tüketilmesi:</strong> İlk derece mahkemesi, istinaf ve temyiz aşamalarının tamamlanmış olması gerekir.</li>
        <li><strong>Süre:</strong> Olağan başvuru yollarının tükendiği tarihten itibaren <strong>30 gün</strong> içinde başvurulmalıdır.</li>
        <li><strong>Kişi bakımından:</strong> Güncel ve kişisel bir hak ihlali iddiasının bulunması gerekir.</li>
      </ul>

      <hr>

      <h2>2. En Sık İhlal Edilen Haklar</h2>
      <p>Anayasa Mahkemesi istatistiklerine göre en sık ihlal kararı verilen alanlar şunlardır:</p>
      <ul>
        <li><strong>Mülkiyet hakkı:</strong> Kamulaştırma bedel uyuşmazlıkları ve el atma davaları.</li>
        <li><strong>Adil yargılanma hakkı:</strong> Makul sürede yargılanma, silahların eşitliği ve gerekçeli karar hakkı.</li>
        <li><strong>Kişi hürriyeti ve güvenliği:</strong> Uzun tutukluluk süreleri ve keyfi gözaltılar.</li>
        <li><strong>İfade özgürlüğü:</strong> Basın özgürlüğü ve sosyal medya paylaşımları.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">📊 İstatistik</div>
        <p>Anayasa Mahkemesi, kuruluşundan bu yana <strong>400.000'den fazla</strong> bireysel başvuru almıştır. Kabul edilebilir bulunan başvuruların yaklaşık <strong>%35'inde</strong> ihlal kararı verilmiştir.</p>
      </div>

      <h2>3. AİHM'e Başvuru</h2>
      <p>Anayasa Mahkemesi'nin başvuruyu reddetmesi veya ihlal bulmaması halinde, <strong>Avrupa İnsan Hakları Mahkemesi'ne (AİHM)</strong> başvuru yolu açıktır. AİHM başvurusu, Anayasa Mahkemesi kararının tebliğinden itibaren <strong>4 ay</strong> içinde yapılmalıdır.</p>
    `
  },
  "22": {
    id: 22, title: "İcra İflas Hukuku: Borç Tahsili ve Haciz Süreci", excerpt: "Alacaklı ve borçlu perspektifinden icra takibi.", category: "İcra İflas Hukuku", author: "Av. Fatma Öz", authorTitle: "İcra İflas Hukuku Uzmanı", date: "4 Mart 2026", readTime: "9 dk", image: bankruptcyLawImage,
    content: `
      <h2>İcra Hukuku: Alacak Tahsilinin Hukuki Yolu</h2>
      <p><strong>İcra ve iflas hukuku</strong>, borçlarını ödemeyen kişilere karşı alacaklıların haklarını <strong>devlet gücüyle</strong> tahsil etmesini sağlayan hukuk dalıdır. Türkiye'de yıllık <strong>15 milyonun üzerinde</strong> icra takibi başlatılmakta olup, bu rakam icra hukukunun toplumsal yaşamdaki önemini açıkça ortaya koymaktadır.</p>

      <h2>1. İcra Takibi Türleri</h2>
      <ul>
        <li><strong>İlamsız icra:</strong> Herhangi bir mahkeme kararına dayanmadan başlatılan takiptir. Borçlunun <strong>7 gün</strong> içinde itiraz hakkı vardır.</li>
        <li><strong>İlamlı icra:</strong> Kesinleşmiş mahkeme kararına dayanan takiptir. İtiraz imkanı sınırlıdır.</li>
        <li><strong>Kambiyo senetleri:</strong> Çek, senet ve poliçeye dayanan özel icra takibidir. İtiraz süresi <strong>5 gündür.</strong></li>
      </ul>

      <hr>

      <h2>2. Haciz İşlemleri</h2>
      <p>Haciz, borçlunun malvarlığına el konularak alacağın karşılanması işlemidir. Ancak bazı mallar <strong>haczedilemez:</strong></p>
      <ul>
        <li><strong>Lüzumlu eşya:</strong> Borçlunun ve ailesinin yaşamı için zorunlu ev eşyaları.</li>
        <li><strong>Maaşın 1/4'ü:</strong> Borçlunun maaşının yalnızca dörtte biri haczedilebilir; kalan kısmı dokunulmazdır.</li>
        <li><strong>Meslek araçları:</strong> Borçlunun geçimini sağladığı meslek aletleri haczedilemez.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Borçlular İçin Uyarı</div>
        <p>İcra takibine <strong>7 gün içinde</strong> itiraz etmezseniz, takip kesinleşir ve haciz işlemleri başlar. İtirazınızı mutlaka süresinde ve yazılı olarak yapınız.</p>
      </div>

      <h2>3. İflas ve Konkordato</h2>
      <p><strong>Konkordato</strong>, mali güçlük içindeki borçlunun alacaklılarıyla anlaşarak borçlarını yapılandırmasını sağlayan bir kurumdur. Mahkeme tarafından <strong>geçici mühlet</strong> verilen borçluya karşı icra takipleri durur ve bu sürede borçlu ticari faaliyetine devam edebilir.</p>
    `
  },
  "23": {
    id: 23, title: "Kira Sözleşmelerinde Kiracı ve Ev Sahibi Hakları", excerpt: "2026 yılı kira düzenlemeleri ve tahliye süreçleri.", category: "Kira Hukuku", author: "Av. Mehmet Kaya", authorTitle: "Gayrimenkul Hukuku Uzmanı", date: "2 Mart 2026", readTime: "8 dk", image: rentalLawImage,
    content: `
      <h2>Kira Hukuku: Ev Sahibi-Kiracı Dengesinin Sağlanması</h2>
      <p>Türkiye'de <strong>konut kira artışları</strong> son yıllarda toplumsal gündemin en önemli konularından biri olmuştur. <strong>6098 sayılı Türk Borçlar Kanunu</strong>, kira ilişkilerini detaylı bir şekilde düzenlemekte ve her iki tarafın haklarını koruma altına almaktadır.</p>

      <h2>1. Kira Artış Oranı</h2>
      <p>Konut kiralarında yıllık artış oranı, <strong>bir önceki yılın TÜFE oranıyla</strong> sınırlandırılmıştır. 2026 yılı itibarıyla bu oran <strong>%25</strong> olarak belirlenmiştir. Bu sınırın üzerinde yapılan artışlar geçersizdir ve kiracı fazla ödediği bedeli geri talep edebilir.</p>
      <ul>
        <li><strong>Yeni kira dönemi:</strong> Kira artışı yalnızca her yenileme döneminde uygulanabilir.</li>
        <li><strong>5 yılı aşan kiralarda:</strong> Beş yılı aşan kira sözleşmelerinde kiraya veren, TÜFE üzerinden emsal kira tespiti davası açabilir.</li>
        <li><strong>İş yeri kiraları:</strong> İş yeri kiralarında artış oranı serbest bırakılmıştır; ancak hakkaniyete aykırı artışlar uyarlanabilir.</li>
      </ul>

      <hr>

      <h2>2. Tahliye Sebepleri</h2>
      <p>Kiracının tahliyesi ancak <strong>kanunda sayılan sınırlı sebeplerle</strong> mümkündür:</p>
      <ul>
        <li><strong>Kiraya verenin ihtiyacı:</strong> Kendisi, eşi veya çocuklarının konut ihtiyacı nedeniyle tahliye talep edilebilir.</li>
        <li><strong>Yeni malikin ihtiyacı:</strong> Taşınmazı satın alan yeni malik, edinme tarihinden itibaren <strong>1 ay</strong> içinde bildirimde bulunarak tahliye isteyebilir.</li>
        <li><strong>Tahliye taahhüdü:</strong> Kiracının imzaladığı yazılı tahliye taahhüdü geçerlidir.</li>
        <li><strong>İki haklı ihtar:</strong> Bir kira yılında iki kez kira borcunu ödememe nedeniyle ihtar alan kiracı tahliye edilebilir.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Kiracılar İçin</div>
        <p>Kira sözleşmesi yapılırken <strong>depozito miktarı</strong> 3 aylık kira bedelini aşamaz. Depozito, kira süresi sonunda kiracıya geri ödenmek zorundadır; kesinti ancak hasar olması halinde yapılabilir.</p>
      </div>
    `
  },
  "24": {
    id: 24, title: "Trafik Kazalarında Tazminat ve Sigorta Hakları", excerpt: "Trafik kazası sonrası tazminat hesaplama ve sigorta kapsamları.", category: "Trafik Hukuku", author: "Av. Burak Özkan", authorTitle: "Tazminat Hukuku Uzmanı", date: "28 Şubat 2026", readTime: "7 dk", image: trafficLawImage,
    content: `
      <h2>Trafik Kazasında Haklarınız</h2>
      <p>Türkiye'de yıllık <strong>1,2 milyonun üzerinde</strong> trafik kazası meydana gelmekte ve bunların önemli bir kısmında <strong>ölüm veya yaralanma</strong> sonucu doğmaktadır. Trafik kazası mağdurlarının tazminat haklarını bilmesi, mağduriyetin giderilmesi açısından hayati önem taşımaktadır.</p>

      <h2>1. Tazminat Türleri</h2>
      <ul>
        <li><strong>Maddi tazminat:</strong> Araç hasarı, tedavi masrafları, iş gücü kaybı ve bakıcı giderleri.</li>
        <li><strong>Manevi tazminat:</strong> Kazadan kaynaklanan acı, ızdırap ve psikolojik travmanın karşılığı.</li>
        <li><strong>Destekten yoksun kalma:</strong> Ölümlü kazalarda hayatını kaybeden kişinin bakmakla yükümlü olduğu kişilere ödenen tazminat.</li>
      </ul>

      <hr>

      <h2>2. Sigorta Kapsamları</h2>
      <p><strong>Zorunlu trafik sigortası</strong> (ZMSS), üçüncü şahıslara verilen zararları karşılar. <strong>Kasko sigortası</strong> ise aracın kendisine verilen zararları güvence altına alır. Trafik sigortası limitleri 2026 yılında artırılmıştır:</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">1,2M</div><div class="stat-label">Yıllık Kaza Sayısı</div></div>
        <div class="blog-stat"><div class="stat-value">2 yıl</div><div class="stat-label">Zamanaşımı</div></div>
        <div class="blog-stat"><div class="stat-value">%60</div><div class="stat-label">Kusurlu Taraftan</div></div>
        <div class="blog-stat"><div class="stat-value">30 gün</div><div class="stat-label">Sigorta Yanıt Süresi</div></div>
      </div>

      <h2>3. Kusur Tespiti</h2>
      <p>Trafik kazalarında kusur oranları <strong>bilirkişi raporu</strong> ile belirlenir. Kaza tespit tutanağı, mobese kayıtları, tanık ifadeleri ve araçtaki hasar izleri kusur tespitinde kullanılan başlıca delillerdir. Kusursuz olan taraf, karşı tarafın sigortasından <strong>tazminatın tamamını</strong> talep edebilir.</p>
    `
  },
  "25": {
    id: 25, title: "İşyerinde Mobbing: Hukuki Süreç ve Tazminat Hakları", excerpt: "Psikolojik taciz nedir ve nasıl ispatlanır?", category: "İş Hukuku", author: "Av. Selin Yıldız", authorTitle: "İş Hukuku Uzmanı", date: "25 Şubat 2026", readTime: "9 dk", image: mobbingImage,
    content: `
      <h2>Mobbing: İşyerinde Psikolojik Şiddet</h2>
      <p><strong>Mobbing</strong> (psikolojik taciz), bir çalışanın işyerinde sistematik olarak baskıya, dışlanmaya veya yıldırmaya maruz kalmasıdır. Bu davranışların <strong>en az altı ay süreyle</strong> ve düzenli olarak tekrarlanması halinde mobbing oluşur. Yargıtay içtihatları, mobbingin tespitinde <strong>sistematik</strong> ve <strong>sürekli</strong> olma koşulunu aramaktadır.</p>

      <h2>1. Mobbing Davranışları</h2>
      <ul>
        <li><strong>Mesleki izolasyon:</strong> Çalışanın toplantılardan dışlanması, bilgi paylaşımının kesilmesi.</li>
        <li><strong>Aşırı iş yükü veya iş vermeme:</strong> Kapasitesinin çok üzerinde veya altında iş verilmesi.</li>
        <li><strong>Sürekli eleştiri:</strong> Yapılan işin sürekli ve haksız yere eleştirilmesi.</li>
        <li><strong>Sözel taciz:</strong> Aşağılama, dalga geçme, lakap takma gibi davranışlar.</li>
        <li><strong>Fiziksel alan kısıtlaması:</strong> Çalışma alanının daraltılması, malzemelerin alınması.</li>
      </ul>

      <hr>

      <h2>2. İspat ve Deliller</h2>
      <p>Mobbing davalarında <strong>ispat yükü</strong> önem taşır. İşçi, mobbingin varlığına dair güçlü olgusal kanıtlar sunmalıdır:</p>
      <ul>
        <li><strong>E-posta ve mesajlaşmalar:</strong> Dijital yazışmalar güçlü delil oluşturur.</li>
        <li><strong>Tanık beyanları:</strong> İş arkadaşlarının ifadeleri belirleyici olabilir.</li>
        <li><strong>Sağlık raporları:</strong> Psikolojik tedavi kayıtları ve ilaç reçeteleri.</li>
        <li><strong>Performans değerlendirmeleri:</strong> Mobbingden önceki ve sonraki değerlendirme farkları.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">⚖️ Yargıtay Kararı</div>
        <p>Yargıtay 22. Hukuk Dairesi: "Mobbing iddialarında kesin ve mutlak bir ispat aranmaz; <strong>olguların bir bütün olarak değerlendirilmesi</strong> yeterlidir." Bu karar, mobbing mağdurlarının ispat yükünü önemli ölçüde hafifletmiştir.</p>
      </div>

      <h2>3. Tazminat Hakları</h2>
      <p>Mobbing mağduru çalışan, iş sözleşmesini <strong>haklı nedenle feshederek</strong> kıdem tazminatı, ihbar tazminatı ve ayrıca <strong>manevi tazminat</strong> talep edebilir. Mahkemeler, mobbingin ağırlığına göre <strong>50.000 TL ile 500.000 TL</strong> arasında manevi tazminata hükmetmektedir.</p>
    `
  },
  "26": {
    id: 26, title: "Franchise (Bayilik) Sözleşmelerinde Hukuki Riskler", excerpt: "Franchise veren ve alan tarafların hakları.", category: "Ticaret Hukuku", author: "Av. Canan Bulut", authorTitle: "Ticaret Hukuku Uzmanı", date: "22 Şubat 2026", readTime: "8 dk", image: franchiseLawImage,
    content: `
      <h2>Franchise Sistemi: Fırsatlar ve Riskler</h2>
      <p><strong>Franchise (bayilik) sözleşmesi</strong>, bir markanın işletme modelinin, bilgi birikiminin (know-how) ve ticari itibarının belirli koşullar altında üçüncü kişilere kullandırılmasını düzenleyen bir sözleşmedir. Türkiye'de franchise sektörü <strong>yıllık %15</strong> büyüme oranıyla en hızlı gelişen iş modellerinden biridir.</p>

      <h2>1. Sözleşmenin Temel Unsurları</h2>
      <ul>
        <li><strong>Franchise bedeli:</strong> Giriş ücreti ve düzenli royalty ödemeleri.</li>
        <li><strong>Bölge koruma:</strong> Franchise alanın faaliyet göstereceği coğrafi alan ve münhasırlık hakkı.</li>
        <li><strong>Eğitim ve destek:</strong> Franchise verenin sağlayacağı eğitim, pazarlama desteği ve işletme rehberleri.</li>
        <li><strong>Sözleşme süresi:</strong> Genellikle 5-10 yıl olarak belirlenir; yenileme koşulları önemlidir.</li>
        <li><strong>Fesih şartları:</strong> Hangi durumlarda sözleşmenin sona erdirilebileceği açıkça belirtilmelidir.</li>
      </ul>

      <hr>

      <h2>2. Rekabet Yasağı</h2>
      <p>Franchise sözleşmelerinde sıklıkla yer alan <strong>rekabet yasağı</strong> maddesi, franchise alanın sözleşme süresince ve sona erdikten sonra belirli bir süre benzer faaliyetlerde bulunmasını yasaklar. Ancak bu yasağın <strong>süre, yer ve konu</strong> bakımından makul sınırlar içinde kalması gerekir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Dikkat</div>
        <p>Franchise sözleşmesi imzalamadan önce mutlaka <strong>ön bilgilendirme formu</strong> talep edin. Bu form, franchise verenin mali durumu, dava geçmişi ve mevcut franchise sayısı gibi kritik bilgileri içerir.</p>
      </div>

      <h2>3. Sözleşme Feshi ve Tazminat</h2>
      <p>Haksız fesih halinde franchise alan, yaptığı yatırımların karşılığı olarak <strong>tazminat talep edebilir.</strong> Yatırım giderleri, kaybedilen kazanç ve müşteri portföyü tazminat hesaplamasında dikkate alınan başlıca kalemlerdir.</p>
    `
  },
  "27": {
    id: 27, title: "E-Ticaret Hukuku: Satıcı ve Alıcı Yükümlülükleri", excerpt: "Online alışveriş platformlarında hukuki sorumluluklar.", category: "E-Ticaret Hukuku", author: "Av. Derya Aksoy", authorTitle: "E-Ticaret Hukuku Uzmanı", date: "20 Şubat 2026", readTime: "7 dk", image: ecommerceLawImage,
    content: `
      <h2>E-Ticaretin Hukuki Boyutu</h2>
      <p>Türkiye'de e-ticaret hacmi 2025 yılında <strong>2 trilyon TL'yi</strong> aşmıştır. <strong>6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun</strong> ve ilgili yönetmelikler, online ticaretin hukuki çerçevesini çizmektedir. Tüm e-ticaret sitelerinin <strong>ETBİS'e</strong> (Elektronik Ticaret Bilgi Sistemi) kayıt yaptırması zorunludur.</p>

      <h2>1. Satıcının Yükümlülükleri</h2>
      <ul>
        <li><strong>Ön bilgilendirme:</strong> Satıcının kimlik bilgileri, ürün özellikleri, fiyat ve teslimat koşulları açıkça belirtilmelidir.</li>
        <li><strong>Cayma hakkı bilgilendirmesi:</strong> Tüketicinin 14 günlük cayma hakkı hakkında açıkça bilgilendirilmesi zorunludur.</li>
        <li><strong>Sipariş onayı:</strong> Her sipariş için elektronik onay gönderilmelidir.</li>
        <li><strong>Teslimat süresi:</strong> Ürün en geç <strong>30 gün</strong> içinde teslim edilmelidir; aksi halde tüketici sözleşmeden dönebilir.</li>
      </ul>

      <hr>

      <h2>2. Platform Sorumluluğu</h2>
      <p><strong>E-ticaret aracı hizmet sağlayıcıları</strong> (pazaryerleri), satıcıların hukuka aykırı faaliyetlerinden belirli koşullar altında sorumlu tutulabilir. 2026 yılında güncellenen düzenlemelerle, platformların <strong>satıcı doğrulaması</strong> yapması ve tüketici şikayetlerini 48 saat içinde yanıtlaması zorunlu hale getirilmiştir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🛒 E-Ticaret İpucu</div>
        <p>Online alışveriş yaparken siparişinizin <strong>ekran görüntüsünü</strong> alın ve ödeme dekontunuzu saklayın. Olası uyuşmazlıklarda bu belgeler güçlü delil oluşturacaktır.</p>
      </div>

      <h2>3. Kişisel Veri Koruma</h2>
      <p>E-ticaret sitelerinin topladığı kişisel veriler <strong>KVKK kapsamında</strong> korunmaktadır. Müşteri verilerinin açık rıza olmaksızın üçüncü kişilerle paylaşılması <strong>idari para cezasını</strong> gerektirir.</p>
    `
  },
  "28": {
    id: 28, title: "Sosyal Medyada Hakaret ve İftira Suçları", excerpt: "Sosyal medya üzerinden işlenen suçlar ve hukuki süreçler.", category: "Bilişim Hukuku", author: "Av. Emre Koç", authorTitle: "Bilişim Hukuku Uzmanı", date: "18 Şubat 2026", readTime: "8 dk", image: socialMediaLawImage,
    content: `
      <h2>Dijital Çağda Hakaret ve İftira</h2>
      <p>Sosyal medya kullanımının yaygınlaşmasıyla birlikte, <strong>dijital ortamda işlenen suçların</strong> sayısı katlanarak artmıştır. Twitter, Instagram, Facebook ve TikTok gibi platformlardaki paylaşımlar, <strong>Türk Ceza Kanunu</strong> kapsamında suç oluşturabilir ve ciddi hukuki sonuçlar doğurabilir.</p>

      <h2>1. Hakaret Suçu (TCK m. 125)</h2>
      <p>Bir kişinin <strong>onur, şeref ve saygınlığını rencide edecek</strong> nitelikte sözler söylemek veya paylaşım yapmak hakaret suçunu oluşturur. Sosyal medyada hakaret, <strong>aleni hakaret</strong> sayıldığından ceza artırılmaktadır:</p>
      <ul>
        <li><strong>Basit hakaret:</strong> 3 aydan 2 yıla kadar hapis veya adli para cezası.</li>
        <li><strong>Aleni hakaret:</strong> Ceza 1/6 oranında artırılır; sosyal medya paylaşımları bu kapsamdadır.</li>
        <li><strong>Kamu görevlisine hakaret:</strong> Ceza 1 yıldan az olamaz.</li>
      </ul>

      <hr>

      <h2>2. İftira Suçu (TCK m. 267)</h2>
      <p><strong>İftira</strong>, bir kişiye hukuka aykırı bir fiil isnat ederek soruşturma veya kovuşturma başlatılmasına neden olmaktır. Sosyal medyada bir kişiyi asılsız suçlamalarla hedef alan paylaşımlar iftira suçu kapsamında değerlendirilir. Cezası <strong>1 yıldan 4 yıla kadar</strong> hapis cezasıdır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🔒 Dijital Delil</div>
        <p>Sosyal medyada suça maruz kaldığınızda, paylaşımın <strong>ekran görüntüsünü</strong> alın, URL adresini kaydedin ve mümkünse <strong>noter kanalıyla tespit</strong> yaptırın. Silinen paylaşımlar bile noter tespiti ile kanıtlanabilir.</p>
      </div>

      <h2>3. İçerik Kaldırma ve Erişim Engeli</h2>
      <p>Sulh ceza hakimliğinden <strong>erişim engeli</strong> kararı talep edilebilir. 5651 sayılı Kanun kapsamında, kişilik haklarını ihlal eden içeriklerin <strong>4 saat içinde</strong> kaldırılması için platform sağlayıcılarına bildirim yapılabilir.</p>
    `
  },
  "29": {
    id: 29, title: "Yabancılar ve Göç Hukuku: Oturma ve Çalışma İzni", excerpt: "Türkiye'de yaşayan yabancıların hakları ve izin süreçleri.", category: "Göç Hukuku", author: "Av. Mustafa Eren", authorTitle: "Göç Hukuku Uzmanı", date: "15 Şubat 2026", readTime: "10 dk", image: refugeeLawImage,
    content: `
      <h2>Türkiye'de Yabancılar Hukuku</h2>
      <p>Türkiye, coğrafi konumu itibarıyla <strong>göç hareketlerinin</strong> merkezinde yer almaktadır. <strong>6458 sayılı Yabancılar ve Uluslararası Koruma Kanunu</strong> (YUKK), yabancıların Türkiye'ye girişi, kalışı ve çıkışı ile uluslararası koruma süreçlerini düzenlemektedir. Ülkede <strong>5 milyonun üzerinde</strong> yabancı uyruklu kişi yaşamaktadır.</p>

      <h2>1. Oturma İzni Türleri</h2>
      <ul>
        <li><strong>Kısa dönem:</strong> Turizm, ticari iş, eğitim gibi amaçlarla en fazla 2 yıl süreli verilir.</li>
        <li><strong>Aile ikamet izni:</strong> Türk vatandaşıyla evli yabancılara veya Türkiye'de oturma izni olan yabancıların aile üyelerine verilir.</li>
        <li><strong>Öğrenci ikamet izni:</strong> Türkiye'de yükseköğrenim görecek yabancılara verilir.</li>
        <li><strong>Uzun dönem:</strong> Kesintisiz en az 8 yıl Türkiye'de yaşamış yabancılara süresiz olarak verilir.</li>
      </ul>

      <hr>

      <h2>2. Çalışma İzni</h2>
      <p>Yabancıların Türkiye'de çalışabilmesi için <strong>Çalışma ve Sosyal Güvenlik Bakanlığı'ndan</strong> çalışma izni alması zorunludur. İzinsiz çalıştırılan her yabancı için işverene <strong>idari para cezası</strong> uygulanır.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">🌍 Vatandaşlık Yolu</div>
        <p>Türkiye'de en az <strong>5 yıl kesintisiz</strong> ikamet eden, geçim kaynağına sahip olan ve Türkçe bilgisi yeterli bulunan yabancılar <strong>Türk vatandaşlığına</strong> başvurabilir. Ayrıca 400.000 USD'lik gayrimenkul yatırımıyla da <strong>istisnai vatandaşlık</strong> alınabilmektedir.</p>
      </div>

      <h2>3. Uluslararası Koruma</h2>
      <p><strong>Mülteci statüsü</strong>, geçici koruma ve ikincil koruma olmak üzere üç farklı uluslararası koruma mekanizması bulunmaktadır. Başvurular <strong>İl Göç İdaresi Müdürlüklerine</strong> yapılmakta olup, başvuru sahibi süreç boyunca sınır dışı edilemez.</p>
    `
  },
  "30": {
    id: 30, title: "Bankacılık Hukuku: Kredi Sözleşmeleri ve Tüketici Hakları", excerpt: "Banka kredi sözleşmelerindeki haklar ve iadeler.", category: "Bankacılık Hukuku", author: "Av. Ali Yılmaz", authorTitle: "Bankacılık Hukuku Uzmanı", date: "12 Şubat 2026", readTime: "9 dk", image: bankingLawImage,
    content: `
      <h2>Bankacılık İşlemlerinde Tüketici Koruması</h2>
      <p>Bankacılık sektörü, bireylerin günlük finansal işlemlerinden büyük ölçekli ticari kredilere kadar geniş bir yelpazede hizmet sunmaktadır. <strong>5411 sayılı Bankacılık Kanunu</strong> ve BDDK düzenlemeleri, bu alandaki temel hukuki çerçeveyi oluşturmaktadır. Tüketici kredilerinde ise <strong>6502 sayılı Kanun</strong> ek koruma sağlamaktadır.</p>

      <h2>1. Kredi Sözleşmelerinde Dikkat Edilecek Noktalar</h2>
      <ul>
        <li><strong>Yıllık maliyet oranı:</strong> Faiz oranının yanı sıra tüm masrafları içeren toplam maliyet gösterilmelidir.</li>
        <li><strong>Dosya masrafı:</strong> Yargıtay içtihatlarına göre makul olanı aşan dosya masrafları iade talep edilebilir.</li>
        <li><strong>Erken ödeme:</strong> Tüketici kredilerinde erken ödeme hakkı mevcuttur ve banka <strong>%1'den fazla</strong> erken ödeme komisyonu talep edemez.</li>
        <li><strong>Sigorta dayatması:</strong> Bankalar kredi kullandırımını sigorta yaptırma şartına bağlayamaz.</li>
      </ul>

      <hr>

      <h2>2. Dosya Masrafı İadesi</h2>
      <p><strong>Yargıtay Hukuk Genel Kurulu</strong> kararlarına göre, bankalar tarafından alınan ve makul tutarı aşan dosya masrafları <strong>haksız şart</strong> niteliğindedir ve iade edilmelidir. Son 10 yıl içinde ödenen dosya masrafları için geri ödeme talebinde bulunulabilir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💰 İade Hakkınız</div>
        <p>Bankanızdan kredi kullanırken ödediğiniz <strong>dosya masrafı, ipotek tesis ücreti ve ekspertiz masrafları</strong> için tüketici hakem heyetine veya tüketici mahkemesine başvurarak iade talep edebilirsiniz. Zamanaşımı süresi <strong>10 yıldır.</strong></p>
      </div>

      <h2>3. Kredi Kartı Hakları</h2>
      <p>Kredi kartı kullanıcıları, <strong>internet alışverişlerinde</strong> cayma hakkını kullanarak ödeme iadesini doğrudan bankadan talep edebilir. Harcama itirazları <strong>10 gün</strong> içinde bankaya bildirilmelidir. Banka, itirazı araştırırken tutarı geçici olarak müşteri hesabına iade eder.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%1</div><div class="stat-label">Max Erken Ödeme</div></div>
        <div class="blog-stat"><div class="stat-value">10 yıl</div><div class="stat-label">Zamanaşımı</div></div>
        <div class="blog-stat"><div class="stat-value">10 gün</div><div class="stat-label">İtiraz Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">104K TL</div><div class="stat-label">Hakem Heyeti Sınırı</div></div>
      </div>
    `
  },
};

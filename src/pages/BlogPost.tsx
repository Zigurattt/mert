import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowLeft, Clock, Share2, BookOpen } from "lucide-react";

import familyLawImage from "@/assets/family-law-blog.jpg";
import laborLawImage from "@/assets/labor-law-blog.jpg";
import realEstateLawImage from "@/assets/real-estate-law-blog.jpg";
import corporateLawImage from "@/assets/corporate-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";
import aiLegalTechImage from "@/assets/ai-legal-tech-blog.jpg";
import cyberLawImage from "@/assets/cyber-law-blog.jpg";
import mediationImage from "@/assets/mediation-blog.jpg";
import digitalContractImage from "@/assets/digital-contract-blog.jpg";
import { extraBlogPostDetails } from "@/data/blogPostsExtra";

interface BlogPostData {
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

const blogPosts: Record<string, BlogPostData> = {
  "7": {
    id: 7,
    title: "2026'da Yapay Zeka Hukuk Sektörünü Nasıl Dönüştürüyor?",
    excerpt: "Yapay zeka destekli sözleşme analizi, dava tahmini ve hukuki araştırma araçlarının avukatlık mesleğine etkisini ve gelecekte bizi nelerin beklediğini inceliyoruz.",
    category: "Hukuk Teknolojisi",
    author: "Av. Mehmet Yılmaz",
    authorTitle: "Bilişim Hukuku Uzmanı",
    date: "10 Nisan 2026",
    readTime: "12 dk",
    image: aiLegalTechImage,
    secondaryImage: digitalContractImage,
    content: `
      <h2>Yapay Zeka: Hukuk Sektöründe Sessiz Devrim</h2>
      <p><strong>2026 yılı</strong> itibarıyla yapay zeka, hukuk sektöründe artık deneysel bir teknoloji olmaktan çıkıp <strong>günlük iş akışlarının ayrılmaz parçası</strong> haline geldi. Türkiye'deki hukuk büroları da bu dönüşüme hızla ayak uyduruyor. Uluslararası hukuk firmalarının %78'i en az bir <strong>yapay zeka aracını</strong> aktif olarak kullanırken, Türkiye'de bu oran %42'ye ulaştı. Peki bu dönüşüm tam olarak neyi kapsıyor ve avukatlar için ne anlama geliyor? Bu soruların cevabını, sektördeki en güncel gelişmeleri analiz ederek vermeye çalışacağız.</p>

      <blockquote>"Yapay zeka avukatların yerini almayacak; ama yapay zekayı kullanan avukatlar, kullanmayanların yerini alacak." — Richard Susskind, Hukuk Teknolojisi Profesörü</blockquote>

      <h2>1. Sözleşme Analizi ve Hata Tespiti</h2>
      <p>Yapay zeka destekli <strong>sözleşme analiz araçları</strong>, yüzlerce sayfalık belgeleri saniyeler içinde tarayarak potansiyel riskleri, eksik maddeleri ve uyumsuz klauzları tespit edebiliyor. Geleneksel yöntemlerle bir avukatın <strong>3-4 saatte</strong> inceleyeceği kapsamlı bir sözleşmeyi, yapay zeka <strong>2 dakikadan kısa sürede</strong> analiz edebiliyor. Bu durum, özellikle büyük ölçekli <strong>birleşme ve devralma</strong> (M&A) süreçlerinde devrim niteliğinde bir hız kazandırıyor.</p>
      <p>Türkiye özelinde bu araçlar son derece gelişmiş yeteneklere sahip:</p>
      <ul>
        <li><strong>Türk Borçlar Kanunu uyumu:</strong> Sözleşme maddelerinin TBK'ya uygunluğunu otomatik olarak kontrol eder ve uyumsuz maddeleri kırmızı bayrakla işaretler.</li>
        <li><strong>Emsal kararlarla karşılaştırma:</strong> Yargıtay içtihatlarıyla çelişen hükümleri anında vurgular ve ilgili karar numaralarını referans olarak sunar.</li>
        <li><strong>Risk skorlaması:</strong> Her maddeyi düşük, orta ve yüksek risk olarak sınıflandırır; bu sayede avukat en kritik noktaya odaklanabilir.</li>
        <li><strong>Alternatif öneri:</strong> Riskli maddeler için hukuken güvenli alternatif metinler önererek sözleşme hazırlama sürecini büyük ölçüde hızlandırır.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">💡 Pratik Bilgi</div>
        <p>Ancak burada kritik nokta şudur: <strong>AI avukatın yerini almıyor, ona zaman kazandırıyor.</strong> Nihai değerlendirme ve strateji kararı her zaman deneyimli avukatın uhdesinde kalmalıdır. Yapay zekanın sunduğu analiz, avukatın karar verme sürecini destekleyen bir araçtır.</p>
      </div>

      <h2>2. Dava Tahmini ve Karar Analizi</h2>
      <p><strong>Makine öğrenmesi algoritmaları</strong>, Yargıtay ve Bölge Adliye Mahkemesi kararlarından oluşan devasa veri setlerini analiz ederek dava sonuçlarını tahmin edebiliyor. Bu teknoloji, avukatların müvekkillere daha gerçekçi beklentiler sunmasını sağlıyor ve <strong>dava stratejisinin</strong> bilimsel verilerle desteklenmesine olanak tanıyor. Özellikle <strong>iş hukuku</strong> ve <strong>tüketici hukuku</strong> gibi emsal kararların belirleyici olduğu alanlarda tahmin doğruluğu %85'e kadar yükseliyor.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%85</div><div class="stat-label">Tahmin Doğruluğu</div></div>
        <div class="blog-stat"><div class="stat-value">2 dk</div><div class="stat-label">Sözleşme Analizi</div></div>
        <div class="blog-stat"><div class="stat-value">%78</div><div class="stat-label">Global Kullanım Oranı</div></div>
        <div class="blog-stat"><div class="stat-value">%42</div><div class="stat-label">Türkiye Kullanım Oranı</div></div>
      </div>

      <p>Bu teknoloji şu alanlarda yaygın olarak kullanılıyor:</p>
      <ul>
        <li><strong>Başarı olasılığı:</strong> Davanın kazanılma şansını yüzdesel olarak belirler ve benzer davalardaki sonuçları karşılaştırmalı sunar.</li>
        <li><strong>Tazminat tahmini:</strong> Benzer davalardaki tazminat miktarlarını istatistiksel olarak analiz ederek gerçekçi bir beklenti oluşturur.</li>
        <li><strong>Süre tahmini:</strong> Davanın ortalama ne kadar süreceğine dair öngörü sunar; bu bilgi özellikle müvekkil yönetiminde son derece değerlidir.</li>
        <li><strong>Strateji önerisi:</strong> Hangi hukuki argümanların geçmiş davalarda daha etkili olduğunu somut verilerle gösterir.</li>
      </ul>
      <p>Elbette her dava <strong>kendine özgüdür</strong> ve yapay zeka tahminleri kesin sonuç değil, <strong>yol gösterici</strong> niteliğindedir. Deneyimli bir avukatın hukuki değerlendirmesi ve stratejik bakış açısı her zaman ön planda olmaya devam edecektir.</p>

      <hr>

      <h2>3. Hukuki Araştırma Otomasyonu</h2>
      <p>Geleneksel hukuki araştırma, saatlerce süren <strong>içtihat, mevzuat ve doktrin taraması</strong> gerektirir. Bir avukatın belirli bir konudaki güncel Yargıtay kararlarını bulması, ilgili kanun maddelerini incelemesi ve doktrindeki görüşleri derlemesi <strong>en az yarım gün</strong> alabilir. Yapay zeka destekli araştırma araçları bu süreci köklü şekilde değiştiriyor; aynı işi <strong>dakikalar içinde</strong> tamamlayarak avukata muazzam bir verimlilik artışı sağlıyor.</p>
      <ul>
        <li><strong>Doğal dilde soru sorma:</strong> "Kiracının tahliye edilebileceği durumlar nelerdir?" gibi günlük dilde sorular sorarak ilgili mevzuatı anında bulabilirsiniz.</li>
        <li><strong>Benzer dava listeleme:</strong> Otomatik olarak emsal kararları listeler ve karşılaştırmalı analiz yapar.</li>
        <li><strong>Kanun değişikliği takibi:</strong> Mevzuat değişikliklerini anlık olarak takip eder ve devam eden dosyalara etkisini değerlendirir.</li>
        <li><strong>Akademik özet:</strong> İlgili akademik makaleleri analiz eder, özetler ve en güçlü doktriner görüşleri öne çıkarır.</li>
      </ul>

      <div class="blog-highlight">
        <strong>📊 Sektör Verisi:</strong> 2025 yılında yapılan bir araştırmaya göre, yapay zeka kullanan hukuk büroları araştırma süresini ortalama <strong>%60 oranında</strong> azaltmış ve bu sayede müvekkil sayılarını %30 artırmıştır.
      </div>

      <h2>4. Etik ve Hukuki Sınırlar</h2>
      <p>Yapay zeka kullanımının <strong>hukuki ve etik boyutları</strong> da yoğun bir şekilde tartışılmaktadır. Türkiye Barolar Birliği'nin <strong>2025 yılında</strong> yayınladığı rehber ilkeler, bu alandaki en kapsamlı düzenleme olarak öne çıkıyor. Bu ilkeler çerçevesinde avukatların uyması gereken kurallar son derece net bir şekilde belirlenmiştir:</p>
      <ul>
        <li>Yapay zeka çıktıları hiçbir koşulda <strong>"hukuki danışmanlık"</strong> olarak sunulamaz; bu çıktılar yalnızca avukatın iç değerlendirmesine yardımcı araçlardır.</li>
        <li>Avukat, yapay zekanın ürettiği <strong>her çıktıyı bizzat doğrulamak</strong> ve kontrol etmekle yükümlüdür.</li>
        <li>Müvekkil verilerinin yapay zeka araçlarıyla paylaşılması, <strong>KVKK kapsamında açık rıza</strong> gerektirir.</li>
        <li>Yapay zeka kararları <strong>şeffaf ve açıklanabilir</strong> olmalı; "kara kutu" yaklaşımı kabul edilmemektedir.</li>
      </ul>

      <hr>

      <h2>5. Gelecekte Bizi Neler Bekliyor?</h2>
      <p><strong>2027 ve sonrası</strong> için beklenen gelişmeler, hukuk sektörünü daha da köklü bir şekilde dönüştürecek niteliktedir. Yapay zekanın <strong>doğal dil işleme</strong> yeteneklerindeki hızlı gelişim, hukuk alanında tamamen yeni uygulama alanları açmaktadır:</p>
      <ul>
        <li><strong>Çok dilli analiz:</strong> Türkçe-İngilizce arası otomatik hukuki çeviri ve uluslararası mevzuat karşılaştırması yapabilecek sistemler.</li>
        <li><strong>Sesli asistan:</strong> Duruşma sırasında anlık içtihat önerileri sunarak avukatın müdahale kapasitesini artıran teknolojiler.</li>
        <li><strong>Blockchain entegrasyonu:</strong> Akıllı sözleşmelerin otomatik yürütülmesi ve değiştirilemez dijital kayıt tutma sistemleri.</li>
        <li><strong>Sanal duruşmalar:</strong> Yapay zeka destekli online yargılama süreçleri ve sanal duruşma salonu teknolojileri.</li>
      </ul>

      <blockquote>"Hukuk mesleğinin geleceği, teknolojiyi bir rakip değil güçlü bir müttefik olarak gören avukatların elinde şekillenecektir. Bu dönüşüme bugünden hazırlanan hukukçular, yarının liderlerini oluşturacaktır."</blockquote>

      <p>Sonuç olarak, yapay zeka hukuk mesleğini yok etmiyor — onu <strong>köklü bir şekilde dönüştürüyor</strong>. Bu dönüşüme hazırlıklı olan, teknolojiyi benimseyip etik sınırlar içinde kullanan avukatlar, geleceğin hukuk dünyasında öne çıkacaktır. Önemli olan, teknolojiyi bir rakip değil <strong>güçlü bir yardımcı</strong> olarak görmek ve sürekli kendini geliştirmektir.</p>
    `
  },
  "8": {
    id: 8,
    title: "Siber Suçlarda Hukuki Süreç ve Mağdur Hakları",
    excerpt: "Siber dolandırıcılık, kimlik hırsızlığı ve veri ihlali durumlarında başvurulacak hukuki yollar ve dijital delil toplama süreçleri hakkında kapsamlı rehber.",
    category: "Bilişim Hukuku",
    author: "Av. Zeynep Acar",
    authorTitle: "Siber Hukuk Danışmanı",
    date: "5 Nisan 2026",
    readTime: "9 dk",
    image: cyberLawImage,
    secondaryImage: dataProtectionLawImage,
    content: `
      <h2>Siber Suçlar: Dijital Çağın Karanlık Yüzü</h2>
      <p>Dijitalleşme hayatımızı pek çok açıdan kolaylaştırırken, beraberinde <strong>yeni ve karmaşık suç türlerini</strong> de getirdi. Türkiye'de siber suçlar her yıl ciddi bir artış gösteriyor; <strong>2025 yılında</strong> Emniyet Genel Müdürlüğü Siber Suçlarla Mücadele Daire Başkanlığı'na yapılan başvurular bir önceki yıla göre <strong>%35 oranında arttı</strong>. Bu artışın arkasında dijital bankacılığın yaygınlaşması, sosyal medya kullanımının artması ve <strong>uzaktan çalışma modelinin</strong> kalıcı hale gelmesi gibi faktörler bulunmaktadır. Mağdurların büyük çoğunluğu ise haklarını bilmedikleri için hukuki süreçleri başlatmakta geç kalmaktadır.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%35</div><div class="stat-label">Başvuru Artışı (2025)</div></div>
        <div class="blog-stat"><div class="stat-value">8 Yıl</div><div class="stat-label">Zamanaşımı Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">7 Yıl</div><div class="stat-label">Maks. Hapis Cezası</div></div>
      </div>

      <h2>Siber Suç Türleri ve Tanımları</h2>
      <p><strong>Türk Ceza Kanunu</strong> kapsamında siber suçlar ayrıntılı bir şekilde düzenlenmiştir. Bu düzenlemeler, dijital ortamda işlenen suçların cezai yaptırımlarını ve mağdur haklarını güvence altına almaktadır. En yaygın siber suç türleri şunlardır:</p>

      <h3>a) Bilişim Sistemlerine Girme (TCK m.243)</h3>
      <p>Bir bilişim sisteminin bütününe ya da bir kısmına, <strong>hukuka aykırı olarak girmek</strong> veya orada kalmaya devam etmek suçtur. Bu suçun cezası <strong>1 yıldan 3 yıla kadar</strong> hapis cezasıdır. Eğer bu fiil nedeniyle sistemdeki veriler yok olur veya değişirse, ceza <strong>6 aydan 2 yıla kadar</strong> artırılır. Özellikle kurumsal ağlara yetkisiz erişim, e-posta hesabı ele geçirme ve sosyal medya hesabı çalma gibi durumlar bu kapsamda değerlendirilmektedir.</p>

      <h3>b) Bilişim Sistemini Engelleme, Bozma (TCK m.244)</h3>
      <p>Bir bilişim sisteminin işleyişini <strong>engellemek, bozmak veya verileri yok etmek</strong>, 1 yıldan 5 yıla kadar hapis cezasını gerektirir. <strong>Bankacılık sistemlerine</strong> yönelik saldırılarda ceza yarı oranında artırılır. DDoS saldırıları, fidye yazılımları (ransomware) ve kasıtlı veri silme eylemleri bu madde kapsamında cezalandırılmaktadır.</p>

      <h3>c) Banka ve Kredi Kartı Dolandırıcılığı (TCK m.245)</h3>
      <p>Başkasına ait banka veya kredi kartını kullanmak, <strong>sahte kart üretmek</strong> veya satmak <strong>3 yıldan 7 yıla kadar</strong> hapis cezası ile cezalandırılır. Suçun <strong>örgütlü olarak</strong> işlenmesi halinde ceza iki katına kadar artırılır. Online alışveriş dolandırıcılığı, kart kopyalama (skimming) ve phishing yoluyla kart bilgisi ele geçirme bu suçun en yaygın işleniş biçimleridir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚠️ Önemli Uyarı</div>
        <p><strong>Kişisel verilerin ele geçirilmesi</strong> (TCK m.136) ayrı bir suç olarak düzenlenmiştir. Kişisel verileri hukuka aykırı olarak ele geçirmek, yaymak veya başkasına vermek <strong>2 yıldan 4 yıla kadar</strong> hapis cezasını gerektirir. Bu suç özellikle veri ihlali (data breach) olaylarında gündeme gelmektedir.</p>
      </div>

      <hr>

      <h2>Mağdur Olduğunuzda Yapmanız Gerekenler</h2>
      <p>Siber suç mağduru olduğunuzu fark ettiğiniz anda, <strong>derhal harekete geçmeniz</strong> son derece önemlidir. Dijital deliller hızla silinebilir veya üzerine yazılabilir; bu nedenle zaman faktörü kritik bir rol oynamaktadır. İzlemeniz gereken adımlar şunlardır:</p>
      <ol>
        <li><strong>Delilleri hemen koruyun:</strong> Ekran görüntüleri alın, e-postaları kaydedin, mesajları ve işlem kayıtlarını arşivleyin. Mümkünse tüm kanıtları bir USB belleğe veya bulut depolamaya yedekleyin.</li>
        <li><strong>Savcılığa suç duyurusunda bulunun:</strong> En yakın Cumhuriyet Başsavcılığı'na yazılı başvuru yapın. Siber suçlarda zamanaşımı süresi <strong>8 yıldır</strong>; ancak erken başvuru, delillerin korunması açısından hayati önemdedir.</li>
        <li><strong>Siber suçlar birimine bildirin:</strong> Emniyet Genel Müdürlüğü'ne <strong>www.egm.gov.tr</strong> üzerinden veya <strong>155</strong> polis imdat hattından ihbarda bulunabilirsiniz.</li>
        <li><strong>Bankanızı derhal bilgilendirin:</strong> Finansal dolandırıcılık durumunda bankanızı anında arayarak hesaplarınızı geçici olarak dondurun ve şüpheli işlemleri bildirin.</li>
        <li><strong>KVKK'ya şikayette bulunun:</strong> Kişisel verileriniz ihlal edildiyse, Kişisel Verileri Koruma Kurumu'na başvurarak haklarınızı arayabilirsiniz.</li>
      </ol>

      <h2>Dijital Delil Toplama Süreci</h2>
      <p>Dijital delillerin mahkemede <strong>geçerli ve güvenilir</strong> kabul edilebilmesi için belirli teknik ve hukuki standartlara uygun olarak toplanması zorunludur. Bu standartlara uyulmadığında deliller reddedilebilir ve dava aleyhinize sonuçlanabilir. Dikkat edilmesi gereken temel ilkeler şunlardır:</p>
      <ul>
        <li><strong>Bütünlük (Integrity):</strong> Delilin hiçbir şekilde değiştirilmediğini kanıtlayan <strong>hash değerleri</strong> (MD5, SHA-256) alınmalı ve kayıt altına alınmalıdır.</li>
        <li><strong>Gözetim zinciri (Chain of Custody):</strong> Delilin kimden kime, hangi tarih ve saatte geçtiği eksiksiz olarak belgelenmelidir.</li>
        <li><strong>Uzmanlık:</strong> Dijital deliller, alanında yetkin bir <strong>bilirkişi</strong> tarafından incelenmeli ve raporlanmalıdır.</li>
        <li><strong>Yasal yetki:</strong> Delil toplama işlemi, mahkeme kararı veya savcılık talimatıyla gerçekleştirilmeli; hukuka aykırı yollarla elde edilen deliller kullanılmamalıdır.</li>
      </ul>

      <div class="blog-highlight">
        <strong>🔒 Korunma İpucu:</strong> Güçlü ve benzersiz şifreler kullanın, iki faktörlü kimlik doğrulamayı aktif edin, şüpheli e-posta ve bağlantılara asla tıklamayın. Düzenli olarak kredi raporunuzu kontrol edin ve güvenilir bir antivirüs yazılımı kullanın.
      </div>

      <p>Siber suçlarla etkili bir şekilde mücadele, hem <strong>bireysel farkındalığı</strong> hem de <strong>güçlü hukuki mekanizmaları</strong> gerektirir. Mağdur olduğunuzda panik yapmadan, yukarıdaki adımları dikkatli bir şekilde takip ederek haklarınızı koruyabilirsiniz. Uzman bir <strong>bilişim hukuku avukatına</strong> danışmanız, sürecin sağlıklı ve etkili bir şekilde yürütülmesi açısından büyük önem taşımaktadır.</p>
    `
  },
  "9": {
    id: 9,
    title: "Arabuluculuk ile Uyuşmazlık Çözümü: Avantajları ve Süreci",
    excerpt: "Mahkemeye gitmeden uyuşmazlıkları çözmenin en etkili yolu olan arabuluculuk sürecinin aşamaları, maliyetleri ve başarı oranları.",
    category: "Arabuluculuk",
    author: "Av. Hasan Kır",
    authorTitle: "Arabuluculuk Uzmanı",
    date: "1 Nisan 2026",
    readTime: "7 dk",
    image: mediationImage,
    secondaryImage: corporateLawImage,
    content: `
      <h2>Arabuluculuk: Mahkemeye Alternatif Barışçıl Çözüm</h2>
      <p>Türkiye'de yargı sistemindeki yoğunluk ve davaların uzun sürmesi, <strong>alternatif uyuşmazlık çözüm yöntemlerini</strong> ön plana çıkardı. Arabuluculuk, tarafların gönüllü olarak bir araya gelerek <strong>bağımsız ve tarafsız bir üçüncü kişinin</strong> yardımıyla uyuşmazlıklarını çözdüğü son derece etkili bir yöntemdir. Özellikle <strong>2018 yılından</strong> itibaren zorunlu arabuluculuk kapsamının genişletilmesiyle birlikte, bu yöntem Türk hukuk sisteminin vazgeçilmez bir parçası haline gelmiştir. Mahkemelerdeki dosya yükünü önemli ölçüde azaltan arabuluculuk, taraflara daha hızlı, daha ekonomik ve daha barışçıl bir çözüm yolu sunmaktadır.</p>

      <blockquote>"En iyi dava, hiç açılmayan davadır. Arabuluculuk, tarafların kendi çözümlerini üretmesine olanak tanıyan, modern hukuk dünyasının en değerli araçlarından biridir."</blockquote>

      <h2>Arabuluculuk Nedir?</h2>
      <p><strong>6325 sayılı Hukuk Uyuşmazlıklarında Arabuluculuk Kanunu</strong>'na göre arabuluculuk; sistematik teknikler uygulayarak, görüşmek ve müzakerelerde bulunmak amacıyla tarafları bir araya getiren, onların birbirlerini anlamalarını ve bu suretle <strong>çözümlerini kendilerinin üretmesini</strong> sağlamak için aralarında iletişim sürecinin kurulmasını gerçekleştiren, tarafların çözüm üretemediklerinin ortaya çıkması hâlinde çözüm önerisinde de bulunabilen, uzmanlık eğitimi almış olan <strong>tarafsız ve bağımsız bir üçüncü kişinin</strong> katılımıyla yürütülen uyuşmazlık çözüm yöntemidir. Bu süreçte arabulucu, taraflar arasında bir <strong>köprü görevi</strong> üstlenir; ancak karar verme yetkisi tamamen taraflara aittir.</p>

      <h2>Zorunlu ve İhtiyari Arabuluculuk</h2>
      <h3>Zorunlu Arabuluculuk (Dava Şartı)</h3>
      <p>Aşağıdaki uyuşmazlık türlerinde dava açmadan önce <strong>arabuluculuğa başvurmak zorunludur</strong>. Bu zorunluluk yerine getirilmeden açılan davalar, mahkeme tarafından usulden reddedilir:</p>
      <ul>
        <li><strong>İş hukuku:</strong> İşe iade talepleri, kıdem ve ihbar tazminatı, fazla mesai, yıllık izin ve diğer işçilik alacakları.</li>
        <li><strong>Ticaret hukuku:</strong> Ticari davalarda konusu bir miktar para olan alacak ve tazminat talepleri.</li>
        <li><strong>Tüketici hukuku:</strong> Tüketici mahkemelerinin görev alanına giren tüm uyuşmazlıklar.</li>
        <li><strong>Kira hukuku:</strong> Kira ilişkisinden kaynaklanan uyuşmazlıklar (tahliye davaları hariç).</li>
      </ul>

      <h3>İhtiyari Arabuluculuk</h3>
      <p>Tarafların üzerinde <strong>serbestçe tasarruf edebilecekleri</strong> tüm özel hukuk uyuşmazlıklarında, taraflar dilerlerse arabuluculuğa başvurabilir. Bu tamamen gönüllü bir süreçtir ve taraflardan birinin talebi yeterlidir.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">%65</div><div class="stat-label">İş Uyuşm. Başarı</div></div>
        <div class="blog-stat"><div class="stat-value">%55</div><div class="stat-label">Ticari Uyuşm. Başarı</div></div>
        <div class="blog-stat"><div class="stat-value">%60</div><div class="stat-label">Tüketici Uyuşm. Başarı</div></div>
        <div class="blog-stat"><div class="stat-value">3 Hafta</div><div class="stat-label">Ort. Çözüm Süresi</div></div>
      </div>

      <hr>

      <h2>Arabuluculuk Süreci Nasıl İşler?</h2>
      <p>Arabuluculuk süreci, <strong>yapılandırılmış bir müzakere</strong> çerçevesinde beş temel aşamadan oluşur:</p>
      <ol>
        <li><strong>Başvuru:</strong> Taraflardan biri adliyelerdeki arabuluculuk bürosuna başvurur veya Arabuluculuk Daire Başkanlığı'nın resmi listesinden arabulucu seçer.</li>
        <li><strong>Arabulucu atanması:</strong> Adliye arabuluculuk bürosu listeden sırayla arabulucu atar veya taraflar birlikte belirleyerek ortak bir arabulucu seçer.</li>
        <li><strong>İlk oturum:</strong> Arabulucu, tarafları süreç hakkında bilgilendirir ve müzakerenin kurallarını açıklar. Taraflar avukatlarıyla birlikte katılabilir.</li>
        <li><strong>Müzakere oturumları:</strong> Taraflar, arabulucunun kolaylaştırıcılığında karşılıklı müzakere eder. Ortalama <strong>2-3 oturum</strong> yeterli olmaktadır.</li>
        <li><strong>Sonuç:</strong> Taraflar anlaşırsa anlaşma tutanağı düzenlenir; anlaşamazlarsa son tutanak düzenlenerek dava yoluna başvurabilirler.</li>
      </ol>

      <div class="blog-callout">
        <div class="blog-callout-title">⏱️ Yasal Süreler</div>
        <p><strong>İş uyuşmazlıklarında</strong> arabulucu 3 hafta içinde süreci sonuçlandırmalıdır (1 hafta uzatılabilir). <strong>Ticari uyuşmazlıklarda</strong> süre 6 haftadır (2 hafta uzatılabilir). <strong>Tüketici uyuşmazlıklarında</strong> ise 3 hafta olup 1 hafta uzatılabilir.</p>
      </div>

      <h2>Arabuluculuğun Avantajları</h2>
      <p>Arabuluculuk, geleneksel yargılama sürecine kıyasla taraflara pek çok önemli avantaj sunmaktadır:</p>
      <ul>
        <li><strong>Hız:</strong> Davalar yıllarca sürerken, arabuluculuk birkaç hafta içinde sonuçlanır; bu da tarafların hayatlarına daha çabuk dönmesini sağlar.</li>
        <li><strong>Düşük maliyet:</strong> Mahkeme harçları, avukatlık ücretleri ve diğer yargılama giderlerinden önemli ölçüde tasarruf sağlanır.</li>
        <li><strong>Gizlilik:</strong> Süreç tamamen gizlidir ve tarafların ticari veya kişisel itibarı korunur.</li>
        <li><strong>Esneklik:</strong> Taraflar kendi çözümlerini üretir; mahkeme kararlarındaki katı formüller yerine, her iki tarafın da memnun olacağı yaratıcı çözümler bulunabilir.</li>
        <li><strong>İlişki koruma:</strong> Özellikle ticari ilişkilerde, taraflar arası iş bağı ve güven korunur.</li>
        <li><strong>İcra edilebilirlik:</strong> Anlaşma belgesi, icra edilebilirlik şerhi alındığında <strong>mahkeme ilamı</strong> niteliğinde olup doğrudan icraya konulabilir.</li>
      </ul>

      <p>Arabuluculuk, Türk yargı sisteminin yükünü hafifletirken vatandaşlara <strong>hızlı, ekonomik ve barışçıl</strong> bir çözüm yolu sunmaktadır. Uyuşmazlığınızın niteliğine göre arabuluculuk yolunu değerlendirmeniz, size hem zaman hem de maliyet açısından büyük avantaj sağlayabilir. Uzman bir avukattan destek alarak süreci en verimli şekilde yönetebilirsiniz.</p>
    `
  },
  "10": {
    id: 10,
    title: "Dijital Sözleşmelerin Hukuki Geçerliliği",
    excerpt: "E-imza ile imzalanan sözleşmelerin yasal durumu, elektronik ticaret sözleşmelerinde dikkat edilmesi gerekenler ve ispat yükü konuları.",
    category: "Sözleşme Hukuku",
    author: "Av. Ali Yılmaz",
    authorTitle: "Sözleşme Hukuku Uzmanı",
    date: "28 Mart 2026",
    readTime: "8 dk",
    image: digitalContractImage,
    secondaryImage: aiLegalTechImage,
    content: `
      <h2>Dijital Sözleşmeler: Hukuki Çerçeve ve Güncel Durum</h2>
      <p>Dijitalleşmenin hızlanmasıyla birlikte sözleşmelerin <strong>elektronik ortamda</strong> yapılması günlük hayatın vazgeçilmez bir parçası oldu. E-ticaret alışverişlerinden kurumsal anlaşmalara, freelance iş sözleşmelerinden kira kontratlarına kadar her alanda <strong>dijital sözleşmeler</strong> kullanılmaktadır. Peki bu sözleşmeler ne kadar geçerli? <strong>E-imza ile ıslak imza</strong> arasında hukuki fark var mı? Hangi durumlarda dijital sözleşme yeterli olmayabilir? Bu yazıda tüm bu soruları, güncel mevzuat ve yargı kararları ışığında ayrıntılı olarak yanıtlıyoruz.</p>

      <h2>Elektronik İmza Türleri ve Hukuki Değerleri</h2>
      <p><strong>5070 sayılı Elektronik İmza Kanunu</strong> çerçevesinde üç farklı elektronik imza türü tanınmakta olup, her birinin hukuki geçerliliği farklıdır:</p>

      <h3>1. Basit Elektronik İmza</h3>
      <p>E-posta adresiniz, kullanıcı adı-şifre kombinasyonunuz veya bir web sitesinde <strong>"Kabul Ediyorum" butonuna tıklamanız</strong> basit elektronik imza kapsamında değerlendirilir. Hukuki geçerliliği sınırlıdır; mahkemede <strong>ispat aracı</strong> olarak kullanılabilir ancak ıslak imza yerine geçmez. Günlük online işlemlerin büyük çoğunluğu bu imza türü ile gerçekleştirilmektedir.</p>

      <h3>2. Güvenli Elektronik İmza (Nitelikli E-İmza)</h3>
      <p>Elektronik Sertifika Hizmet Sağlayıcıları (ESHS) tarafından verilen <strong>nitelikli sertifikaya</strong> dayanan güvenli elektronik imza, 5070 sayılı Kanun'a göre <strong>ıslak imza ile aynı hukuki değere sahiptir</strong>. Bu son derece önemli bir hükümdür. Güvenli elektronik imzanın sağladığı güvenceler şunlardır:</p>
      <ul>
        <li>Münhasıran <strong>imza sahibine</strong> ait olması ve başkası tarafından kullanılamaması.</li>
        <li>İmza sahibinin <strong>kimliğini kesin olarak</strong> doğrulaması.</li>
        <li>İmzalanan verinin <strong>değiştirilmediğini</strong> kriptografik olarak garanti etmesi.</li>
        <li><strong>Nitelikli elektronik sertifikaya</strong> dayanarak geri döndürülemez bir güvenlik sağlaması.</li>
      </ul>

      <div class="blog-highlight">
        <strong>📱 Mobil İmza:</strong> Mobil operatörler aracılığıyla kullanılan <strong>mobil imza</strong> da güvenli elektronik imza niteliğindedir ve ıslak imza ile tam hukuki eşdeğerdir. e-Devlet işlemlerinde yaygın olarak kullanılmaktadır.
      </div>

      <hr>

      <h2>Dijital Sözleşmelerde Geçerlilik Şartları</h2>
      <p>Bir dijital sözleşmenin hukuken geçerli sayılabilmesi için <strong>dört temel şartın</strong> bir arada bulunması gerekmektedir:</p>
      <ul>
        <li><strong>Tarafların ehliyeti:</strong> Sözleşme yapan kişilerin <strong>fiil ehliyetine</strong> sahip olması; yani reşit, ayırt etme gücüne sahip ve kısıtlı olmaması gerekir.</li>
        <li><strong>İrade beyanı:</strong> Tarafların sözleşme yapmaya yönelik <strong>açık ve özgür iradelerinin</strong> bulunması; hile, tehdit veya yanılma hallerinde sözleşme iptal edilebilir.</li>
        <li><strong>Şekil şartı:</strong> Kanunun özel şekil şartı aradığı sözleşmelerde (taşınmaz satışı, kefalet, miras sözleşmesi vb.) dijital sözleşme tek başına yeterli olmayabilir.</li>
        <li><strong>Hukuka uygunluk:</strong> Sözleşmenin konusu ve amacı hukuka, ahlaka ve <strong>kişilik haklarına aykırı</strong> olmamalıdır.</li>
      </ul>

      <h2>E-Ticaret Sözleşmelerinde Özel Kurallar</h2>
      <p><strong>6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun</strong> kapsamında, e-ticaret sözleşmelerinde tüketiciyi korumaya yönelik özel düzenlemeler bulunmaktadır:</p>
      <ul>
        <li><strong>Ön bilgilendirme yükümlülüğü:</strong> Tüketiciye sözleşme öncesinde ürün/hizmet detayları, toplam fiyat, teslimat koşulları ve cayma hakkı bilgileri eksiksiz olarak verilmelidir.</li>
        <li><strong>Cayma hakkı:</strong> Mesafeli satış sözleşmelerinde tüketici, herhangi bir gerekçe göstermeksizin <strong>14 gün içinde</strong> cayma hakkına sahiptir.</li>
        <li><strong>Onay mekanizması:</strong> Tüketicinin sözleşmeyi bilinçli olarak onayladığına dair <strong>açık bir irade beyanı</strong> alınmalıdır; önceden işaretlenmiş kutucuklar kabul edilmez.</li>
        <li><strong>Saklama yükümlülüğü:</strong> E-ticaret sözleşmeleri en az <strong>3 yıl</strong> süreyle saklanmalı ve talep halinde tüketiciye sunulabilmelidir.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">📋 Dikkat Edilmesi Gereken 5 Altın Kural</div>
        <ol>
          <li>Önemli sözleşmelerde mutlaka <strong>güvenli elektronik imza</strong> kullanın.</li>
          <li>Sözleşme metnini ve eklerini <strong>PDF formatında</strong> saklayın ve yedekleyin.</li>
          <li>Karşı tarafın kimliğini doğrulama mekanizması kurun.</li>
          <li>Sözleşme koşullarında <strong>uyuşmazlık çözüm yöntemini</strong> (arabuluculuk, tahkim) mutlaka belirleyin.</li>
          <li>KVKK uyumu kapsamında <strong>kişisel veri işleme aydınlatma metnini</strong> sözleşmeye ekleyin.</li>
        </ol>
      </div>

      <h2>İspat Yükü ve Dijital Deliller</h2>
      <p>Dijital sözleşmelerde uyuşmazlık çıkması halinde <strong>ispat konusu</strong> kritik önem taşımaktadır. Delil türüne göre ispat gücü farklılık gösterir:</p>
      <ul>
        <li><strong>Güvenli elektronik imza</strong> ile imzalanmış belgeler, aksi ispatlanıncaya kadar geçerlidir ve <strong>kesin delil</strong> niteliği taşır.</li>
        <li><strong>Basit elektronik imza</strong> ile yapılan sözleşmeler, <strong>takdiri delil</strong> niteliğindedir; hakimin değerlendirmesine bırakılır.</li>
        <li>Sunucu logları, <strong>IP kayıtları ve zaman damgaları</strong> ispat aracı olarak kullanılabilir.</li>
        <li>Ekran görüntüleri ve e-posta yazışmaları <strong>destekleyici delil</strong> olarak kabul edilir.</li>
      </ul>

      <p>Dijital sözleşmeler, doğru araçlar ve bilgiyle kullanıldığında <strong>tamamen geçerli ve güvenli</strong> bir yöntemdir. Özellikle ticari ilişkilerde hız ve verimlilik sağlarken, hukuki güvenliğinizden ödün vermemeniz için uzman bir avukattan destek almanızı öneriyoruz.</p>
    `
  },
  "1": {
    id: 1,
    title: "Boşanma Davalarında Dikkat Edilmesi Gereken 10 Nokta",
    excerpt: "Boşanma süreci hem duygusal hem de hukuki açıdan zorlu bir süreçtir. Çocuk velayeti, mal paylaşımı ve nafaka gibi kritik konularda dikkat edilmesi gereken önemli noktalar.",
    category: "Aile Hukuku",
    author: "Av. Ayşe Demir",
    authorTitle: "Aile Hukuku Uzmanı",
    date: "15 Mart 2026",
    readTime: "8 dk",
    image: familyLawImage,
    secondaryImage: mediationImage,
    content: `
      <h2>Boşanma Sürecinde Bilmeniz Gereken Her Şey</h2>
      <p>Boşanma, <strong>Türk Medeni Kanunu'nun 161-184. maddeleri</strong> arasında düzenlenen, evlilik birliğini sona erdiren önemli bir hukuki süreçtir. Her yıl Türkiye'de <strong>yaklaşık 180.000 çift</strong> boşanma davası açmaktadır. Bu süreçte doğru adımları atmak, hem sizin hem de çocuklarınızın geleceğini korumak açısından büyük önem taşır. Duygusal kararlardan kaçınmak, haklarınızı bilmek ve sürecin her aşamasında bilinçli hareket etmek, uzun vadede size büyük fayda sağlayacaktır.</p>

      <blockquote>"Boşanma, bir evliliğin sonu değil, yeni bir hayatın başlangıcıdır. Önemli olan bu süreci doğru yönetmek ve haklarınızı en iyi şekilde korumaktır."</blockquote>

      <h2>1. Boşanma Türünü Doğru Belirleyin</h2>
      <p>Türk hukukunda iki temel boşanma türü bulunmaktadır ve doğru türü seçmek sürecin hızını ve sonucunu doğrudan etkiler:</p>
      <ul>
        <li><strong>Anlaşmalı boşanma (TMK m.166/3):</strong> Evliliğin en az <strong>1 yıl sürmüş olması</strong>, tarafların birlikte başvurması veya birinin diğerinin davasını kabul etmesi ve hakimin tarafları <strong>bizzat dinlemesi</strong> gerekir. En hızlı yöntem budur; genellikle tek celsede sonuçlanır.</li>
        <li><strong>Çekişmeli boşanma:</strong> Taraflar anlaşamazsa, <strong>özel veya genel boşanma sebeplerine</strong> dayanılarak dava açılır. Bu süreç 1-3 yıl sürebilir ve delil sunumu kritik önem taşır.</li>
      </ul>

      <h2>2. Çocuk Velayetini Planlayın</h2>
      <p>Velayet konusu, boşanma davalarının <strong>en hassas ve en tartışmalı boyutudur</strong>. Hakim kararını verirken, her şeyden önce <strong>çocuğun üstün yararını</strong> esas alır. Bu ilke, tüm velayet kararlarının temel taşıdır:</p>
      <ul>
        <li><strong>0-3 yaş arası</strong> çocuklarda genellikle anneye velayet verilir; ancak bu kural kesin değildir.</li>
        <li>Büyük çocukların <strong>kendi görüşleri</strong> de hakim tarafından dinlenir ve değerlendirilir.</li>
        <li>Velayeti almayan eş için <strong>kişisel ilişki (görüşme) düzenlemesi</strong> yapılır.</li>
        <li>Velayet, <strong>değişen koşullara göre</strong> her zaman değiştirilebilir; bu durum kesin hüküm teşkil etmez.</li>
      </ul>

      <h2>3. Nafaka Türlerini Bilin</h2>
      <p>Türk hukukunda <strong>üç farklı nafaka türü</strong> bulunmakta olup, her birinin koşulları ve süreleri farklıdır:</p>
      <ul>
        <li><strong>Tedbir nafakası:</strong> Dava süresince geçimini sağlayamayacak olan eşe, mahkeme kararıyla ödenen nafaka türüdür.</li>
        <li><strong>İştirak nafakası:</strong> Velayeti almayan eşin, çocuğun bakım ve eğitim giderleri için ödediği nafakadır.</li>
        <li><strong>Yoksulluk nafakası (TMK m.175):</strong> Boşanma yüzünden yoksulluğa düşecek eşe, <strong>süresiz olarak</strong> ödenen nafakadır. Ancak yeniden evlenme veya haysiyetsiz yaşam sürme halinde kaldırılır.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">🏠 Önemli: Aile Konutu Koruması</div>
        <p><strong>Aile konutu, TMK m.194 ile özel koruma altındadır.</strong> Eşlerden biri diğerinin açık rızası olmadan aile konutunu satamaz, devredemez veya üzerindeki hakları sınırlayamaz. Tapu müdürlüğüne "aile konutu şerhi" koydurmak, konutunuzu koruma altına almanın en etkili yoludur.</p>
      </div>

      <hr>

      <h2>4. Mal Paylaşımı Rejimini Anlayın</h2>
      <p><strong>01.01.2002 tarihinden sonra</strong> evlenenler için "edinilmiş mallara katılma rejimi" geçerlidir. Bu rejim çerçevesinde mal paylaşımının temel kuralları şunlardır:</p>
      <ul>
        <li>Evlilik süresince edinilen mallar <strong>eşit olarak bölüşülür</strong>; bu kural emredici niteliktedir.</li>
        <li>Evlilik öncesi edinilen mallar <strong>kişisel mal</strong> sayılır ve paylaşıma dahil edilmez.</li>
        <li>Miras veya bağış yoluyla edinilen mallar da <strong>kişisel mal</strong> kapsamındadır.</li>
        <li>Ancak kişisel malların <strong>gelirleri</strong> (kira, faiz vb.) edinilmiş mal sayılır ve paylaşıma tabidir.</li>
      </ul>

      <h2>5. Delilleri Önceden Hazırlayın</h2>
      <p>Çekişmeli boşanma davalarında <strong>deliller son derece kritik</strong> bir rol oynamaktadır. Mahkemede kullanılabilecek delil türleri şunlardır:</p>
      <ul>
        <li><strong>Tanık beyanları:</strong> Yakın çevreden güvenilir tanıkların ifadeleri büyük önem taşır.</li>
        <li><strong>Yazışmalar:</strong> Mesaj, e-posta ve sosyal medya yazışmaları delil olarak kullanılabilir.</li>
        <li><strong>Banka hesap hareketleri:</strong> Mali durumun tespitinde vazgeçilmez belgelerdir.</li>
        <li><strong>Fotoğraf ve video kayıtları:</strong> Ancak <strong>hukuka uygun</strong> yollarla elde edilmiş olmaları şarttır; gizli çekim kabul edilmez.</li>
      </ul>

      <div class="blog-highlight">
        <strong>💡 Uzman Tavsiyesi:</strong> Boşanma sürecinde öfke ve intikam duygularına kapılmayın. Duygusal kararlar, uzun vadede size ve çocuklarınıza zarar verebilir. Bir uzman avukatla çalışmak, objektif değerlendirme yapmanızı ve haklarınızı en iyi şekilde korumanızı sağlar.
      </div>

      <h2>6-10. Diğer Kritik Noktalar</h2>
      <ul>
        <li><strong>Arabuluculuğu değerlendirin:</strong> Boşanma davalarında zorunlu olmasa da, özellikle <strong>mal paylaşımı ve velayet düzenlemelerinde</strong> arabuluculuk tarafların uzlaşmasını kolaylaştırabilir.</li>
        <li><strong>Mali durumunuzu koruyun:</strong> Ortak hesaplardan büyük çekimler yapmayın, kredi kartı limitlerini kontrol edin ve <strong>tüm mali hareketlerinizi</strong> belgeleyin.</li>
        <li><strong>Çocuklarınızı koruyun:</strong> Onları asla taraf haline getirmeyin. Çocukların <strong>psikolojik sağlığı</strong> her şeyden önemlidir; gerekirse bir çocuk psikoloğundan destek alın.</li>
        <li><strong>Sosyal medyada dikkatli olun:</strong> Boşanma sürecinde paylaşımlarınız <strong>aleyhinize delil</strong> olarak kullanılabilir.</li>
        <li><strong>Uzman avukat desteği alın:</strong> Her durumun kendine özgü olduğunu unutmayın; kendi koşullarınıza uygun hukuki danışmanlık almak için deneyimli bir <strong>aile hukuku avukatına</strong> başvurmanızı tavsiye ederiz.</li>
      </ul>

      <p>Boşanma süreci zor olabilir; ancak doğru planlama, bilinçli adımlar ve <strong>uzman desteğiyle</strong> haklarınızı en iyi şekilde koruyabilirsiniz. Unutmayın, bu süreç bir son değil, <strong>yeni bir başlangıçtır</strong>.</p>
    `
  },
  "2": {
    id: 2,
    title: "İş Kazalarında Tazminat Hakları ve Başvuru Süreci",
    excerpt: "İş kazası geçiren çalışanların hangi haklara sahip olduğu ve tazminat başvuru sürecinin nasıl işlediği hakkında bilmeniz gereken her şey.",
    category: "İş Hukuku",
    author: "Av. Mehmet Kaya",
    authorTitle: "İş Hukuku Uzmanı",
    date: "12 Mart 2026",
    readTime: "6 dk",
    image: laborLawImage,
    secondaryImage: familyLawImage,
    content: `
      <h2>İş Kazası ve Hukuki Haklarınız</h2>
      <p><strong>5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu'nun 13. maddesi</strong>ne göre iş kazası; sigortalının <strong>işyerinde bulunduğu sırada</strong>, işveren tarafından yürütülmekte olan iş nedeniyle, görevli olarak başka bir yere gönderilmesi yüzünden, emziren kadın sigortalının çocuğuna süt vermek için ayrılan zamanlarda veya sigortalıların işverence sağlanan bir taşıtla işe gidip gelmeleri sırasında meydana gelen ve sigortalıyı hemen veya sonradan bedenen ya da ruhen <strong>engelli hâle getiren olaydır</strong>. Türkiye'de her yıl <strong>yüz binlerce iş kazası</strong> meydana gelmekte ve ne yazık ki pek çok çalışan haklarını bilmediği için hak kaybına uğramaktadır.</p>

      <blockquote>"İş güvenliği bir lüks değil, temel bir insan hakkıdır. Her çalışanın güvenli bir ortamda çalışma ve iş kazası durumunda tazminat talep etme hakkı vardır."</blockquote>

      <h2>İş Kazası Sonrası Yapılması Gerekenler</h2>
      <p>İş kazası meydana geldiğinde, <strong>zamanında ve doğru adımlar atmak</strong> hem sağlığınız hem de hukuki haklarınız açısından hayati önem taşımaktadır:</p>
      <ol>
        <li><strong>Acil tıbbi müdahale:</strong> Öncelik her zaman sağlıktır. İşveren, <strong>derhal sağlık hizmeti sağlamakla</strong> yükümlüdür; aksi halde ek sorumluluk doğar.</li>
        <li><strong>Kaza bildirimi:</strong> İşveren, kazayı <strong>3 iş günü içinde</strong> SGK'ya bildirmek zorundadır. Bu yükümlülüğü yerine getirmezse idari para cezası uygulanır.</li>
        <li><strong>Tutanak düzenleme:</strong> Olay yerinde <strong>tanıklar huzurunda</strong> kaza tutanağı düzenlenmeli ve imzalanmalıdır; bu belge dava sürecinde kritik delil niteliğindedir.</li>
        <li><strong>İş müfettişi incelemesi:</strong> Ciddi kazalarda <strong>Çalışma ve Sosyal Güvenlik Bakanlığı</strong> iş müfettişleri bağımsız inceleme yapar.</li>
        <li><strong>Delil toplama:</strong> Kamera kayıtları, tanık ifadeleri, tıbbi raporlar ve iş güvenliği belgeleri eksiksiz olarak toplanmalıdır.</li>
      </ol>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">10 Yıl</div><div class="stat-label">Zamanaşımı Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">3 Gün</div><div class="stat-label">SGK Bildirim Süresi</div></div>
        <div class="blog-stat"><div class="stat-value">%10+</div><div class="stat-label">Sürekli İş Göremezlik</div></div>
      </div>

      <h2>Talep Edilebilecek Tazminat Kalemleri</h2>
      <h3>1. Maddi Tazminat</h3>
      <p>İş kazası sonucunda ortaya çıkan <strong>somut mali kayıplar</strong> maddi tazminat kapsamında talep edilir:</p>
      <ul>
        <li><strong>Tedavi giderleri:</strong> SGK tarafından karşılanmayan özel hastane, ilaç ve rehabilitasyon harcamaları.</li>
        <li><strong>Kazanç kaybı:</strong> Çalışılamayan süredeki <strong>gelir kaybının tamamı</strong> talep edilebilir.</li>
        <li><strong>Sürekli iş göremezlik:</strong> Kalıcı sakatlık durumunda <strong>ömür boyu kazanç kaybı</strong> aktüerya hesabıyla belirlenir.</li>
        <li><strong>Bakıcı giderleri:</strong> Bakıma muhtaç hale gelme durumunda bakıcı masrafları tazminata eklenir.</li>
      </ul>

      <h3>2. Manevi Tazminat</h3>
      <p>İş kazası sonucu yaşanan <strong>acı, elem ve ıstırap</strong> nedeniyle talep edilir. Miktar, hakimin takdirine bırakılmıştır. Yargıtay içtihatlarına göre; kazanın ağırlığı, <strong>işverenin kusur oranı</strong>, işçinin yaşı, mesleği ve sosyal durumu gibi faktörler değerlendirilir.</p>

      <h3>3. Destekten Yoksun Kalma Tazminatı</h3>
      <p>İş kazası sonucu <strong>ölüm meydana gelmesi</strong> halinde, ölenin desteğinden yoksun kalan eş, çocuklar ve bakmakla yükümlü olduğu kişiler bu tazminatı talep edebilir.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">⚖️ Kusur Oranı Kritik Önemdedir</div>
        <p>Tazminat miktarı belirlenirken <strong>kusur oranı</strong> en belirleyici faktördür. İşverenin iş güvenliği önlemlerini almaması, eğitim vermemesi ve uygun ekipman sağlamaması <strong>işveren kusuru</strong> olarak değerlendirilir. İşçinin güvenlik kurallarına uymaması ise <strong>müterafik kusur</strong> olarak tazminattan düşülür.</p>
      </div>

      <h2>SGK Hakları ve Ödenekler</h2>
      <ul>
        <li><strong>Geçici iş göremezlik ödeneği:</strong> İstirahat süresince günlük kazancın <strong>2/3'ü</strong> SGK tarafından ödenir.</li>
        <li><strong>Sürekli iş göremezlik geliri:</strong> <strong>%10 ve üzeri</strong> iş gücü kaybında süresiz olarak bağlanır.</li>
        <li><strong>Ölüm geliri:</strong> Hak sahiplerine <strong>aylık bağlanır</strong> ve bu gelir her yıl güncellenir.</li>
        <li><strong>Cenaze yardımı:</strong> SGK tarafından defin giderleri karşılanır.</li>
      </ul>

      <div class="blog-highlight">
        <strong>⏰ Zamanaşımı Uyarısı:</strong> İş kazasından doğan tazminat davaları için zamanaşımı süresi <strong>10 yıldır</strong>. Süre, kazanın meydana geldiği tarihten başlar. Meslek hastalıklarında ise hastalığın öğrenildiği tarih esas alınır. Geç kalmayın!
      </div>

      <p>İş kazası geçiren her çalışanın <strong>geniş kapsamlı hukuki hakları</strong> bulunmaktadır. Sürecin doğru yönetilmesi ve herhangi bir hak kaybı yaşanmaması için mutlaka deneyimli bir <strong>iş hukuku avukatına</strong> başvurmanızı öneririz. Unutmayın, zamanaşımı süreleri işlemektedir ve erken müdahale büyük önem taşımaktadır.</p>
    `
  },
  "3": {
    id: 3,
    title: "Gayrimenkul Alım Satımında Hukuki Riskler",
    excerpt: "Ev alırken karşılaşabileceğiniz hukuki sorunlar ve bunlardan nasıl korunabileceğiniz konusunda uzman tavsiyeleri.",
    category: "Gayrimenkul Hukuku",
    author: "Av. Fatma Öz",
    authorTitle: "Gayrimenkul Hukuku Uzmanı",
    date: "10 Mart 2026",
    readTime: "7 dk",
    image: realEstateLawImage,
    secondaryImage: corporateLawImage,
    content: `
      <h2>Gayrimenkul Alırken Dikkat Etmeniz Gerekenler</h2>
      <p>Ev veya arsa almak, çoğu insanın hayatında yapacağı <strong>en büyük finansal yatırımdır</strong>. Türkiye'de gayrimenkul sektörü her yıl milyarlarca liralık bir hacme sahiptir ve ne yazık ki bu büyük pazarda <strong>dolandırıcılık ve hukuki sorunlar</strong> da oldukça yaygındır. Yanlış adımlar, yıllar süren davalara ve ciddi maddi kayıplara yol açabilir. Bu nedenle gayrimenkul satın almadan önce kapsamlı bir <strong>hukuki araştırma</strong> yapmak ve uzman desteği almak son derece önemlidir.</p>

      <blockquote>"Bir gayrimenkulün değeri, sadece metrekaresi ve konumuyla değil, tapu sicilindeki hukuki durumunun temizliğiyle ölçülür."</blockquote>

      <h2>Tapu Sicili İncelemesi: İlk ve En Kritik Adım</h2>
      <p>Gayrimenkul almadan önce <strong>mutlaka tapu sicilini</strong> incelemeniz gerekmektedir. Bu inceleme, satın alma kararınızı doğrudan etkileyecek bilgiler içerir:</p>
      <ul>
        <li><strong>Mülkiyet durumu:</strong> Satıcı gerçekten malik mi? Hisseli tapu mu, müstakil tapu mu? <strong>E-Devlet</strong> üzerinden tapu bilgilerini kendiniz de sorgulayabilirsiniz.</li>
        <li><strong>Takyidatlar:</strong> İpotek, haciz, şerh veya intifa hakkı var mı? Bunlardan herhangi biri mülkü <strong>satışa engel</strong> olabilir.</li>
        <li><strong>İmar durumu:</strong> Arsa ise imar planında ne olarak görünüyor? Tarla mı, konut alanı mı, ticari alan mı?</li>
        <li><strong>Beyanlar:</strong> Aile konutu şerhi veya kat irtifakı durumu gibi özel kayıtlar bulunmakta mıdır?</li>
      </ul>

      <h2>En Sık Karşılaşılan Hukuki Riskler</h2>

      <h3>1. Sahte Vekaletname ile Satış</h3>
      <p>Dolandırıcılar, <strong>sahte vekaletname düzenleyerek</strong> başkalarının gayrimenkullerini satabilir. Bu son derece tehlikeli bir dolandırıcılık yöntemidir. Korunma yolu: Vekaletnameyi veren <strong>noterin doğrulamasını</strong> mutlaka yapın ve e-Devlet üzerinden tapu bilgilerini bizzat kontrol edin.</p>

      <h3>2. Hisseli Tapu Sorunu</h3>
      <p>Birden fazla kişiye ait taşınmazlarda, <strong>tüm hissedarların onayı</strong> olmadan satış yapılamaz. Yapılırsa diğer hissedarların <strong>şufa (önalım) hakkı</strong> bulunur; 3 ay içinde aynı bedelle satın alabilirler ve bu durum sizi ciddi bir hukuki belirsizliğe sürükleyebilir.</p>

      <h3>3. İmar ve Yapı Güvenliği Sorunları</h3>
      <ul>
        <li><strong>Kaçak yapı riski:</strong> İskan (yapı kullanma izni) belgesi olmayan binalarda oturmak ve kredi kullanmak mümkün olmayabilir.</li>
        <li><strong>İmar planı değişikliği:</strong> Gelecekte yapılacak plan değişiklikleri mülkünüzün değerini ve kullanımını doğrudan etkileyebilir.</li>
        <li><strong>Deprem güvenliği:</strong> Türkiye'nin deprem kuşağında olması nedeniyle yapı denetim raporu, zemin etüdü ve <strong>DASK poliçesi</strong> mutlaka kontrol edilmelidir.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">💰 Vergisel Yükümlülükler</div>
        <ul>
          <li><strong>Tapu harcı:</strong> Alıcı ve satıcı ayrı ayrı satış bedelinin <strong>%2'sini</strong> öder.</li>
          <li><strong>Emlak vergisi:</strong> Her yıl belediyeye düzenli olarak ödenmesi gereken vergidir.</li>
          <li><strong>Değer artış kazancı:</strong> 5 yıl içinde satılan gayrimenkulde <strong>gelir vergisi</strong> doğabilir.</li>
          <li><strong>KDV:</strong> İlk satışlarda (müteahhitten) %1, %10 veya %20 oranında KDV uygulanır.</li>
        </ul>
      </div>

      <hr>

      <h2>Sözleşme ve Tapu Devri Aşaması</h2>
      <p>Gayrimenkul alım sürecinin her aşamasında <strong>yazılı belge</strong> düzenlenmesi ve koşulların net olarak belirlenmesi büyük önem taşır:</p>
      <ul>
        <li><strong>Ön sözleşme:</strong> Gayrimenkul satış vaadi <strong>noter huzurunda</strong> düzenlenmeli ve tapu siciline şerh edilmelidir.</li>
        <li><strong>Kaparo:</strong> Kaparo ödemeleri mutlaka <strong>yazılı belge</strong> ile ve iade koşulları net şekilde belirtilerek yapılmalıdır.</li>
        <li><strong>Ödeme planı:</strong> Taksitli satışlarda tüm koşullar ve gecikme cezaları sözleşmede açıkça yer almalıdır.</li>
        <li><strong>Tapu devri:</strong> randevu.tkgm.gov.tr üzerinden randevu alarak, gerekli belgelerle tapu müdürlüğüne başvurun.</li>
      </ul>

      <p>Gayrimenkul alım satımı, ciddi hukuki riskler barındıran karmaşık bir süreçtir. Yukarıdaki riskleri minimize etmek ve <strong>yatırımınızı güvence altına almak</strong> için mutlaka bir gayrimenkul hukuku avukatından profesyonel destek almanızı öneriyoruz. Bu küçük yatırım, gelecekte sizi büyük kayıplardan koruyabilir.</p>
    `
  },
  "4": {
    id: 4,
    title: "Şirket Kurarken Bilinmesi Gereken Hukuki Düzenlemeler",
    excerpt: "Yeni bir şirket kurmak isteyenler için güncel mevzuat ve dikkat edilmesi gereken hukuki noktalar.",
    category: "Şirketler Hukuku",
    author: "Av. Ali Yılmaz",
    authorTitle: "Ticaret Hukuku Uzmanı",
    date: "8 Mart 2026",
    readTime: "9 dk",
    image: corporateLawImage,
    secondaryImage: digitalContractImage,
    content: `
      <h2>Türkiye'de Şirket Kuruluş Rehberi</h2>
      <p>Girişimcilik ekosistemi hızla büyüyen Türkiye'de, şirket kurmak artık çok daha kolay ve erişilebilir bir süreçtir. <strong>MERSİS sistemi</strong> sayesinde birçok işlem online olarak tamamlanabilmektedir. Ancak doğru şirket türünü seçmek, ana sözleşmeyi titizlikle hazırlamak ve <strong>yasal yükümlülükleri eksiksiz bilmek</strong>, işletmenizin geleceği için hayati önem taşır. Yanlış bir tercih, ileride ciddi vergisel ve hukuki sorunlara yol açabilir.</p>

      <blockquote>"Şirket kurmak kolaydır; zor olan, onu doğru temeller üzerine inşa etmektir. Başlangıçta yapılan hukuki hatalar, yıllar sonra katlanarak büyür."</blockquote>

      <h2>Şirket Türleri ve Karşılaştırması</h2>

      <h3>1. Şahıs İşletmesi</h3>
      <p><strong>Tek kişiyle</strong> kurulabilir ve sermaye şartı yoktur. Kuruluş maliyeti düşüktür; ancak işletme sahibi tüm borçlardan <strong>şahsen ve sınırsız olarak sorumludur</strong>. Vergilendirme, gelir vergisi üzerinden yapılır (%15-40 arası artan oranlı). <strong>Küçük ölçekli</strong> işletmeler ve serbest meslek sahipleri için uygundur.</p>

      <h3>2. Limited Şirket (Ltd. Şti.)</h3>
      <p>En az 1, en fazla 50 ortakla kurulabilir. <strong>Asgari sermaye 10.000 TL'dir.</strong> Ortaklar, koydukları sermaye ile sınırlı sorumludur; bu özellik kişisel varlıkların korunması açısından büyük avantaj sağlar. <strong>Kurumlar vergisi %25</strong> olarak uygulanır. KOBİ'ler ve orta ölçekli işletmeler için idealdir.</p>

      <h3>3. Anonim Şirket (A.Ş.)</h3>
      <p>En az 1 ortakla kurulabilir. <strong>Asgari sermaye 50.000 TL</strong>'dir (kayıtlı sermaye sistemini kabul edenlerde 100.000 TL). Hisse senedi çıkarabilir, <strong>halka açılabilir</strong> ve yatırımcı çekme kapasitesi yüksektir. Yönetim kurulu zorunludur. Büyük ölçekli işletmeler ve <strong>büyüme hedefi olan şirketler</strong> için uygundur.</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">10K TL</div><div class="stat-label">Ltd. Asgari Sermaye</div></div>
        <div class="blog-stat"><div class="stat-value">50K TL</div><div class="stat-label">A.Ş. Asgari Sermaye</div></div>
        <div class="blog-stat"><div class="stat-value">%25</div><div class="stat-label">Kurumlar Vergisi</div></div>
      </div>

      <hr>

      <h2>Kuruluş Aşamaları</h2>
      <p>Şirket kuruluşu, <strong>belirli bir sıra takip eden</strong> aşamalardan oluşur. Bu aşamalar doğru ve eksiksiz tamamlandığında şirketiniz yasal olarak faaliyete geçer:</p>
      <ol>
        <li><strong>Ana sözleşme hazırlama:</strong> Şirketin unvanı, merkezi, amacı, sermayesi, ortakların payları ve yönetim yapısını belirleyin. Bu belge şirketinizin anayasasıdır.</li>
        <li><strong>MERSİS başvurusu:</strong> mersis.gtb.gov.tr üzerinden online başvuru yapın.</li>
        <li><strong>Potansiyel vergi numarası:</strong> İnteraktif Vergi Dairesi'nden alın.</li>
        <li><strong>Sermaye blokajı:</strong> Şirket sermayesinin <strong>%25'ini</strong> bankaya yatırın (kalan 24 ay içinde tamamlanır).</li>
        <li><strong>Ticaret Sicili tescili:</strong> İlgili Ticaret Sicil Müdürlüğü'ne başvurun.</li>
        <li><strong>Vergi dairesi kaydı:</strong> İşe başlama bildirimi yapın.</li>
        <li><strong>SGK kaydı:</strong> Çalışan istihdam edecekseniz işyeri bildirgesi verin.</li>
        <li><strong>İmza sirküleri:</strong> Noterde düzenlettirin.</li>
      </ol>

      <div class="blog-callout">
        <div class="blog-callout-title">📋 Yıllık Yasal Yükümlülükler</div>
        <ul>
          <li><strong>Genel kurul:</strong> Her yıl olağan genel kurul toplantısı yapılmalıdır.</li>
          <li><strong>Vergi beyannameleri:</strong> KDV, muhtasar, kurumlar vergisi beyannameleri zamanında verilmelidir.</li>
          <li><strong>Defter tutma:</strong> Yasal defterler (yevmiye, kebir, envanter) düzenli tutulmalıdır.</li>
          <li><strong>SGK bildirgeleri:</strong> Aylık prim ve hizmet belgeleri eksiksiz verilmelidir.</li>
          <li><strong>Bağımsız denetim:</strong> Belirli ölçütleri aşan şirketlerde bağımsız denetim zorunludur.</li>
        </ul>
      </div>

      <p>Doğru şirket türünü seçmek ve <strong>kuruluş sürecini hatasız tamamlamak</strong>, işletmenizin uzun vadeli başarısı için kritik öneme sahiptir. Bu süreçte bir <strong>ticaret hukuku avukatı</strong> ve deneyimli bir mali müşavirle çalışmanız, ileride karşılaşabileceğiniz pek çok sorunu baştan önleyecektir.</p>
    `
  },
  "5": {
    id: 5,
    title: "Dijital Platformlarda Kişisel Verilerin Korunması",
    excerpt: "KVKK kapsamında dijital platformlarda kişisel verilerinizi nasıl koruyabileceğiniz ve haklarınız nelerdir?",
    category: "Bilişim Hukuku",
    author: "Av. Zeynep Acar",
    authorTitle: "Kişisel Veri Koruma Uzmanı",
    date: "5 Mart 2026",
    readTime: "5 dk",
    image: dataProtectionLawImage,
    secondaryImage: cyberLawImage,
    content: `
      <h2>Kişisel Verileriniz Ne Kadar Güvende?</h2>
      <p>Dijital çağda her gün onlarca platforma kişisel bilgilerimizi paylaşıyoruz. Sosyal medya hesaplarından e-ticaret sitelerine, bankacılık uygulamalarından sağlık platformlarına kadar <strong>kişisel verilerimiz</strong> sürekli olarak işleniyor. Peki bu veriler ne kadar güvende? <strong>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK)</strong>, vatandaşların kişisel verilerinin korunması için kapsamlı bir yasal çerçeve sunmaktadır. Ancak haklarınızı bilmeden onları koruyamazsınız.</p>

      <blockquote>"Kişisel veriniz, dijital dünyada en değerli varlığınızdır. Onu korumak, sadece bir hak değil, aynı zamanda bir sorumluluktur."</blockquote>

      <h2>KVKK Kapsamında Temel Haklarınız</h2>
      <p><strong>KVKK'nın 11. maddesi</strong>, kişisel veri sahiplerine geniş kapsamlı haklar tanımaktadır. Bu haklar, veri sorumlusuna (şirket, kurum, platform) karşı ileri sürülebilir:</p>
      <ul>
        <li><strong>Bilgi edinme hakkı:</strong> Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenme amacını sorgulama hakkınız bulunmaktadır.</li>
        <li><strong>Düzeltme hakkı:</strong> Eksik veya yanlış işlenmiş kişisel verilerinizin <strong>düzeltilmesini talep edebilirsiniz</strong>.</li>
        <li><strong>Silme hakkı:</strong> İşlenme amacı ortadan kalkan kişisel verilerinizin <strong>silinmesini veya yok edilmesini</strong> isteyebilirsiniz.</li>
        <li><strong>İtiraz hakkı:</strong> Verilerinizin otomatik sistemlerle analiz edilmesi sonucu <strong>aleyhinize bir sonuç doğması</strong> halinde itiraz edebilirsiniz.</li>
        <li><strong>Tazminat hakkı:</strong> Kişisel verilerinizin <strong>hukuka aykırı işlenmesi</strong> nedeniyle uğradığınız zararın tazminini talep edebilirsiniz.</li>
      </ul>

      <div class="blog-callout">
        <div class="blog-callout-title">🛡️ Veri İhlali Durumunda Ne Yapmalısınız?</div>
        <p>Kişisel verilerinizin ihlal edildiğini öğrendiğinizde, önce <strong>veri sorumlusuna</strong> (ilgili şirket/platform) yazılı başvuruda bulunun. 30 gün içinde tatmin edici bir yanıt alamazsanız, <strong>Kişisel Verileri Koruma Kurulu'na</strong> (KVKK) şikayette bulunabilirsiniz. Kurul, veri sorumlusuna <strong>2 milyon TL'ye kadar</strong> idari para cezası verebilir.</p>
      </div>

      <h2>Dijital Platformlarda Kendinizi Nasıl Korursunuz?</h2>
      <p>Kişisel verilerinizi korumak için <strong>proaktif önlemler</strong> almanız büyük önem taşımaktadır:</p>
      <ul>
        <li><strong>Gizlilik ayarlarını kontrol edin:</strong> Her platformda gizlilik ve güvenlik ayarlarınızı düzenli olarak gözden geçirin.</li>
        <li><strong>Gereksiz veri paylaşımından kaçının:</strong> Sadece zorunlu bilgileri paylaşın; doğum tarihi, adres gibi hassas bilgileri gereksiz yere vermeyin.</li>
        <li><strong>Güçlü şifreler kullanın:</strong> Her platform için benzersiz ve karmaşık şifreler belirleyin; <strong>şifre yöneticisi</strong> kullanmayı düşünün.</li>
        <li><strong>İki faktörlü doğrulama:</strong> Mümkün olan her yerde <strong>2FA'yı aktif edin</strong>; SMS yerine authenticator uygulaması tercih edin.</li>
        <li><strong>Çerez ayarları:</strong> Web sitelerinin çerez politikalarını okuyun ve yalnızca <strong>zorunlu çerezleri</strong> kabul edin.</li>
      </ul>

      <div class="blog-highlight">
        <strong>📊 Güncel İstatistik:</strong> 2025 yılında KVKK'ya yapılan şikayet sayısı <strong>15.000'i aştı</strong>. En çok şikayet edilen sektörler sırasıyla telekomünikasyon, finans ve e-ticaret oldu. Kurul toplamda <strong>180 milyon TL</strong>'yi aşan idari para cezası uyguladı.
      </div>

      <h2>Şirketler İçin KVKK Uyum Rehberi</h2>
      <p>İşletmelerin KVKK'ya uyum sağlaması hem <strong>yasal zorunluluk</strong> hem de müşteri güvenini artıran stratejik bir adımdır:</p>
      <ul>
        <li><strong>Veri envanteri:</strong> İşlediğiniz tüm kişisel verileri kayıt altına alın ve <strong>VERBİS'e</strong> kayıt olun.</li>
        <li><strong>Aydınlatma metni:</strong> Veri sahiplerini, verilerinin işlenme amacı ve yöntemi hakkında <strong>açık ve anlaşılır bir dille</strong> bilgilendirin.</li>
        <li><strong>Açık rıza mekanizması:</strong> Veri işleme için gerekli durumlarda <strong>açık ve özgür</strong> rıza alın.</li>
        <li><strong>Veri güvenliği:</strong> Teknik ve idari tedbirlerle kişisel verilerin <strong>yetkisiz erişime karşı</strong> korunmasını sağlayın.</li>
      </ul>

      <p>Kişisel verilerin korunması, dijital çağın <strong>en temel insan haklarından biridir</strong>. Hem bireyler hem de işletmeler, KVKK'nın sağladığı çerçeveyi iyi anlayarak haklarını ve yükümlülüklerini eksiksiz yerine getirmelidir. Hukuki destek almak, olası ihlallerin ve <strong>ağır yaptırımların önüne geçmenin</strong> en etkili yoludur.</p>
    `
  },
  "6": {
    id: 6,
    title: "Miras Hukuku: Vasiyet ve Mirasbırakma Rehberi",
    excerpt: "Miras işlemlerinde dikkat edilmesi gereken noktalar ve vasiyet düzenleme süreci hakkında kapsamlı rehber.",
    category: "Miras Hukuku",
    author: "Av. Hasan Kır",
    authorTitle: "Miras Hukuku Uzmanı",
    date: "3 Mart 2026",
    readTime: "10 dk",
    image: inheritanceLawImage,
    secondaryImage: familyLawImage,
    content: `
      <h2>Miras Hukuku: Kapsamlı Bir Rehber</h2>
      <p>Miras hukuku, bir kişinin <strong>ölümü veya gaipliği halinde</strong> mal varlığının kimlere, ne oranda ve nasıl intikal edeceğini düzenleyen hukuk dalıdır. <strong>Türk Medeni Kanunu'nun 495-682. maddeleri</strong> arasında kapsamlı bir şekilde düzenlenen bu alan, hem duygusal hem de hukuki açıdan karmaşık konuları içermektedir. Doğru planlama yapılmadığında, miras paylaşımı aile içinde <strong>derin anlaşmazlıklara</strong> ve yıllarca süren davalara neden olabilir. Bu nedenle miras planlaması, erken yapılması gereken ve ihmal edilmemesi gereken önemli bir hukuki adımdır.</p>

      <blockquote>"Miras planlaması, sevdiklerinize bırakabileceğiniz en değerli miras, huzur ve güvencedir. Bugünden attığınız adımlar, yarın ailenizdeki anlaşmazlıkları önler."</blockquote>

      <h2>Yasal Mirasçılık: Zümre Sistemi</h2>
      <p>Türk hukukunda yasal mirasçılar, <strong>zümre (derece) sistemi</strong>ne göre belirlenir. Bu sistem, miras bırakanın kan hısımlarını belirli gruplara ayırarak miras paylarını adil bir şekilde dağıtır:</p>

      <h3>1. Zümre: Alt Soy</h3>
      <p>Miras bırakanın <strong>çocukları</strong> birinci zümreyi oluşturur. Çocuklar eşit paylarla miras alır. Ölen çocuğun yerine onun alt soyu (torunlar) geçer; buna <strong>"halefiyet ilkesi"</strong> denir.</p>

      <h3>2. Zümre: Ana ve Baba</h3>
      <p>Birinci zümrede mirasçı yoksa, miras bırakanın <strong>anne ve babası</strong> ikinci zümre olarak mirasçı olur. Onlardan önce ölenin yerine kardeşler, kardeşlerin çocukları (yeğenler) geçer.</p>

      <h3>3. Zümre: Büyükanne ve Büyükbaba</h3>
      <p>İlk iki zümrede hiç mirasçı kalmamışsa, <strong>büyükanne ve büyükbabalar</strong> üçüncü zümre olarak mirasçı olur.</p>

      <div class="blog-callout">
        <div class="blog-callout-title">💍 Sağ Kalan Eşin Miras Payı</div>
        <p>Sağ kalan eş, hangi zümre ile birlikte mirasçı olduğuna göre farklı oranlarda pay alır: <strong>1. zümre ile</strong> birlikte miras payı <strong>1/4</strong>, <strong>2. zümre ile</strong> birlikte <strong>1/2</strong>, <strong>3. zümre ile</strong> birlikte veya mirasçı yoksa <strong>3/4</strong> oranındadır. Ayrıca eş, eşlerden birinin ölümü halinde <strong>aile konutunda yaşamaya devam etme hakkına</strong> sahiptir.</p>
      </div>

      <hr>

      <h2>Vasiyet Türleri</h2>
      <p>Miras bırakan, <strong>kanuni miras paylaşımından farklı</strong> bir düzenleme yapmak istiyorsa vasiyet düzenleyebilir. Türk hukukunda üç vasiyet türü bulunmaktadır:</p>

      <h3>1. El Yazılı Vasiyetname</h3>
      <p>Miras bırakanın <strong>kendi el yazısıyla</strong>, baştan sona yazması, tarih atması ve imzalaması zorunludur. Bilgisayar veya daktilo ile yazılan vasiyetnameler <strong>geçersizdir</strong>. En erişilebilir vasiyet türüdür ancak kaybolma ve itiraz riski taşır.</p>

      <h3>2. Resmi Vasiyetname</h3>
      <p><strong>Noter veya sulh hakimi</strong> huzurunda, iki tanığın katılımıyla düzenlenir. En güvenilir vasiyet türüdür; noter arşivinde saklanır ve <strong>sahtecilik riski minimumdur</strong>.</p>

      <h3>3. Sözlü Vasiyetname</h3>
      <p>Yalnızca <strong>olağanüstü durumlarda</strong> (savaş, doğal afet, ölüm tehlikesi) geçerlidir. İki tanık huzurunda sözlü olarak yapılır. Tanıklar, vasiyeti yazarak <strong>1 ay içinde</strong> mahkemeye sunmak zorundadır. Bu vasiyet türü son derece istisnai koşullar için tasarlanmıştır.</p>

      <h2>Saklı Pay (Mahfuz Hisse)</h2>
      <p>Miras bırakan, vasiyetname ile bile olsa bazı mirasçıların <strong>saklı paylarına dokunamaz</strong>. Bu kural, yakın aile bireylerinin korunmasını amaçlar:</p>

      <div class="blog-stat-row">
        <div class="blog-stat"><div class="stat-value">1/2</div><div class="stat-label">Alt Soy Saklı Payı</div></div>
        <div class="blog-stat"><div class="stat-value">1/4</div><div class="stat-label">Anne-Baba Saklı Payı</div></div>
        <div class="blog-stat"><div class="stat-value">3/4</div><div class="stat-label">Eş Saklı Payı (Tek başına)</div></div>
      </div>

      <ul>
        <li><strong>Alt soy:</strong> Yasal miras payının <strong>1/2'si</strong> saklı paydır.</li>
        <li><strong>Anne ve baba:</strong> Yasal miras payının <strong>1/4'ü</strong> saklı paydır.</li>
        <li><strong>Sağ kalan eş:</strong> Hangi zümre ile mirasçı olduğuna bağlı olarak payının <strong>tamamı veya 3/4'ü</strong> saklıdır.</li>
      </ul>
      <p>Saklı payın ihlali halinde, ilgili mirasçılar <strong>tenkis davası</strong> açarak saklı paylarının iadesini talep edebilir. Bu davanın zamanaşımı süresi <strong>1 yıldır</strong>.</p>

      <div class="blog-highlight">
        <strong>📌 Miras Reddi:</strong> Mirasçılar, <strong>3 ay içinde</strong> mirası reddedebilir. Bu süre, mirasçılık sıfatının öğrenildiği tarihten itibaren başlar. Miras bırakanın borçları mal varlığını aşıyorsa, mirasın reddi mali açıdan akıllıca bir karar olabilir.
      </div>

      <p>Miras planlaması, sevdikleriniz için yapabileceğiniz <strong>en anlamlı ve en sorumlu</strong> hazırlıklardan biridir. Doğru hukuki adımlarla, mal varlığınızın istediğiniz şekilde ve <strong>sorunsuz bir biçimde</strong> intikal etmesini sağlayabilirsiniz. Bir miras hukuku avukatına danışarak, hem kendi haklarınızı hem de ailenizin geleceğini güvence altına alabilirsiniz.</p>
    `
  }
};

// Map of secondary images by post id
const secondaryImages: Record<string, string> = {};
Object.entries(blogPosts).forEach(([key, post]) => {
  if (post.secondaryImage) {
    secondaryImages[key] = post.secondaryImage;
  }
});

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const post = blogPosts[id as string] || extraBlogPostDetails[id as string];

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Blog yazısı bulunamadı</h1>
          <Button onClick={() => navigate('/blog')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Blog'a Dön
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  // Split content to inject mid-article images
  const contentParts = post.content.split('<hr>');
  const postImages = post.images || (post.secondaryImage ? [post.secondaryImage] : []);
  const hasImages = postImages.length > 0 && contentParts.length > 1;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative h-[450px] md:h-[500px] overflow-hidden"
      >
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Button
                variant="outline"
                size="sm"
                className="mb-4 border-border/50 text-foreground hover:bg-muted"
                onClick={() => navigate('/blog')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Blog'a Dön
              </Button>
              <Badge className="mb-4 ml-3 bg-primary text-primary-foreground border-0">
                {post.category}
              </Badge>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 leading-tight max-w-4xl">
                {post.title}
              </h1>
              <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed">
                {post.excerpt}
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Article Content */}
      <article className="py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Author Card & Meta */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-12 pb-8 border-b border-border"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <User className="w-6 h-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{post.author}</p>
                <p className="text-sm text-muted-foreground">{post.authorTitle}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {post.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {post.readTime} okuma
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                {post.category}
              </span>
            </div>
          </motion.div>

          {/* Article Body */}
          {hasMultipleParts && secondaryImg ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="blog-article prose prose-lg max-w-none
                  prose-headings:text-foreground prose-headings:font-bold
                  prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-5 prose-h2:border-b prose-h2:border-border/30 prose-h2:pb-3
                  prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                  prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-2
                  prose-p:text-muted-foreground prose-p:leading-[1.85] prose-p:mb-5 prose-p:text-[1.05rem]
                  prose-li:text-muted-foreground prose-li:leading-[1.75]
                  prose-strong:text-foreground prose-strong:font-semibold
                  prose-ul:my-5 prose-ol:my-5
                  prose-li:my-1.5
                  prose-blockquote:not-italic"
                dangerouslySetInnerHTML={{ __html: contentParts[0] }}
              />

              {/* Mid-article image break */}
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="my-10 rounded-2xl overflow-hidden relative"
              >
                <img
                  src={secondaryImg}
                  alt="İlgili görsel"
                  className="w-full h-[300px] md:h-[360px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="blog-article prose prose-lg max-w-none
                  prose-headings:text-foreground prose-headings:font-bold
                  prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-5 prose-h2:border-b prose-h2:border-border/30 prose-h2:pb-3
                  prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                  prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-2
                  prose-p:text-muted-foreground prose-p:leading-[1.85] prose-p:mb-5 prose-p:text-[1.05rem]
                  prose-li:text-muted-foreground prose-li:leading-[1.75]
                  prose-strong:text-foreground prose-strong:font-semibold
                  prose-ul:my-5 prose-ol:my-5
                  prose-li:my-1.5
                  prose-blockquote:not-italic"
                dangerouslySetInnerHTML={{ __html: contentParts.slice(1).join('<hr>') }}
              />
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="blog-article prose prose-lg max-w-none
                prose-headings:text-foreground prose-headings:font-bold
                prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-5 prose-h2:border-b prose-h2:border-border/30 prose-h2:pb-3
                prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-2
                prose-p:text-muted-foreground prose-p:leading-[1.85] prose-p:mb-5 prose-p:text-[1.05rem]
                prose-li:text-muted-foreground prose-li:leading-[1.75]
                prose-strong:text-foreground prose-strong:font-semibold
                prose-ul:my-5 prose-ol:my-5
                prose-li:my-1.5
                prose-blockquote:not-italic"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          )}

          {/* Share & Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <Button
              variant="outline"
              onClick={() => navigate('/blog')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tüm Blog Yazılarına Dön
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
              }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Paylaş
            </Button>
          </motion.div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogPost;

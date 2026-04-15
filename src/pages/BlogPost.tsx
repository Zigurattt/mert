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

interface BlogPostData {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  content: string;
}

const blogPosts: Record<string, BlogPostData> = {
  "7": {
    id: 7,
    title: "2026'da Yapay Zeka Hukuk Sektörünü Nasıl Dönüştürüyor?",
    excerpt: "Yapay zeka destekli sözleşme analizi, dava tahmini ve hukuki araştırma araçlarının avukatlık mesleğine etkisini ve gelecekte bizi nelerin beklediğini inceliyoruz.",
    category: "Hukuk Teknolojisi",
    author: "Av. Mehmet Yılmaz",
    date: "10 Nisan 2026",
    readTime: "12 dk",
    image: aiLegalTechImage,
    content: `
      <h2>Yapay Zeka: Hukuk Sektöründe Sessiz Devrim</h2>
      <p>2026 yılı itibarıyla yapay zeka, hukuk sektöründe artık deneysel bir teknoloji olmaktan çıkıp günlük iş akışlarının ayrılmaz parçası haline geldi. Türkiye'deki hukuk büroları da bu dönüşüme hızla ayak uyduruyor. Peki bu dönüşüm tam olarak neyi kapsıyor ve avukatlar için ne anlama geliyor?</p>

      <h3>1. Sözleşme Analizi ve Hata Tespiti</h3>
      <p>Yapay zeka destekli sözleşme analiz araçları, yüzlerce sayfalık belgeleri saniyeler içinde tarayarak potansiyel riskleri, eksik maddeleri ve uyumsuz klauzları tespit edebiliyor. Türkiye özelinde bu araçlar:</p>
      <ul>
        <li><strong>Türk Borçlar Kanunu uyumu:</strong> Sözleşme maddelerinin TBK'ya uygunluğunu kontrol eder</li>
        <li><strong>Emsal kararlarla karşılaştırma:</strong> Yargıtay içtihatlarıyla çelişen hükümleri vurgular</li>
        <li><strong>Risk skorlaması:</strong> Her maddeyi düşük, orta ve yüksek risk olarak sınıflandırır</li>
        <li><strong>Alternatif öneri:</strong> Riskli maddeler için hukuken güvenli alternatifler sunar</li>
      </ul>
      <p>Bir avukatın 3-4 saatte inceleyeceği sözleşmeyi, AI 2 dakikada analiz edebiliyor. Ancak burada kritik nokta, AI'nin avukatın yerini almadığı — ona zaman kazandırdığıdır.</p>

      <h3>2. Dava Tahmini ve Karar Analizi</h3>
      <p>Makine öğrenmesi algoritmaları, Yargıtay ve Bölge Adliye Mahkemesi kararlarından oluşan dev veri setlerini analiz ederek dava sonuçlarını tahmin edebiliyor. Bu teknoloji şu alanlarda kullanılıyor:</p>
      <ul>
        <li><strong>Başarı olasılığı:</strong> Davanın kazanılma şansını yüzdesel olarak belirler</li>
        <li><strong>Tazminat tahmini:</strong> Benzer davalardaki tazminat miktarlarını analiz eder</li>
        <li><strong>Süre tahmini:</strong> Davanın ne kadar süreceğine dair öngörü sunar</li>
        <li><strong>Strateji önerisi:</strong> Hangi argümanların daha etkili olduğunu gösterir</li>
      </ul>
      <p>Elbette her dava kendine özgüdür ve AI tahminleri kesin sonuç değil, yol gösterici niteliğindedir. Deneyimli bir avukatın değerlendirmesi her zaman ön plandadır.</p>

      <h3>3. Hukuki Araştırma Otomasyonu</h3>
      <p>Geleneksel hukuki araştırma, saatlerce içtihat, mevzuat ve doktrin taraması gerektirir. AI destekli araştırma araçları bu süreci köklü şekilde değiştiriyor:</p>
      <ul>
        <li>Doğal dilde soru sorarak ilgili mevzuatı bulma</li>
        <li>Benzer davaları otomatik listeleme ve karşılaştırma</li>
        <li>Kanun değişikliklerini anlık takip etme</li>
        <li>Akademik makaleleri analiz etme ve özetleme</li>
      </ul>

      <h3>4. Etik ve Hukuki Sınırlar</h3>
      <p>AI kullanımının hukuki ve etik boyutları da tartışılıyor. Türkiye Barolar Birliği'nin 2025 yılında yayınladığı rehber ilkeler çerçevesinde:</p>
      <ul>
        <li>AI çıktıları "hukuki danışmanlık" olarak sunulamaz</li>
        <li>Avukat, AI'nin ürettiği her çıktıyı doğrulamakla yükümlüdür</li>
        <li>Müvekkil verilerinin AI araçlarıyla paylaşılması açık rıza gerektirir</li>
        <li>AI kararları şeffaf ve açıklanabilir olmalıdır</li>
      </ul>

      <h3>5. Gelecekte Bizi Neler Bekliyor?</h3>
      <p>2027 ve sonrası için beklenen gelişmeler:</p>
      <ul>
        <li><strong>Çok dilli analiz:</strong> Türkçe-İngilizce arası otomatik hukuki çeviri</li>
        <li><strong>Sesli asistan:</strong> Duruşma sırasında anlık içtihat önerileri</li>
        <li><strong>Blockchain entegrasyonu:</strong> Akıllı sözleşmelerin otomatik yürütülmesi</li>
        <li><strong>Sanal duruşmalar:</strong> AI destekli online yargılama süreçleri</li>
      </ul>

      <p>Sonuç olarak, yapay zeka hukuk mesleğini yok etmiyor — onu dönüştürüyor. Bu dönüşüme hazırlıklı olan avukatlar, geleceğin hukuk dünyasında öne çıkacak. Önemli olan teknolojiyi bir rakip değil, güçlü bir yardımcı olarak görmek.</p>
    `
  },
  "8": {
    id: 8,
    title: "Siber Suçlarda Hukuki Süreç ve Mağdur Hakları",
    excerpt: "Siber dolandırıcılık, kimlik hırsızlığı ve veri ihlali durumlarında başvurulacak hukuki yollar ve dijital delil toplama süreçleri hakkında kapsamlı rehber.",
    category: "Bilişim Hukuku",
    author: "Av. Zeynep Acar",
    date: "5 Nisan 2026",
    readTime: "9 dk",
    image: cyberLawImage,
    content: `
      <h2>Siber Suçlar: Dijital Çağın Karanlık Yüzü</h2>
      <p>Dijitalleşme hayatımızı kolaylaştırırken, beraberinde yeni suç türlerini de getirdi. Türkiye'de siber suçlar her yıl artış gösteriyor; 2025 yılında Emniyet Genel Müdürlüğü Siber Suçlarla Mücadele Daire Başkanlığı'na yapılan başvurular bir önceki yıla göre %35 arttı.</p>

      <h3>Siber Suç Türleri ve Tanımları</h3>
      <p>Türk Ceza Kanunu kapsamında siber suçlar şu kategorilerde değerlendirilir:</p>

      <h4>a) Bilişim Sistemlerine Girme (TCK m.243)</h4>
      <p>Bir bilişim sisteminin bütününe ya da bir kısmına, hukuka aykırı olarak girmek veya orada kalmaya devam etmek suçtur. Cezası 1 yıldan 3 yıla kadar hapis cezasıdır. Eğer bu fiil nedeniyle sistemdeki veriler yok olur veya değişirse, ceza 6 aydan 2 yıla kadar artırılır.</p>

      <h4>b) Bilişim Sistemini Engelleme, Bozma, Erişilmez Kılma (TCK m.244)</h4>
      <p>Sistemin işleyişini engellemek, bozmak veya verileri yok etmek 1 yıldan 5 yıla kadar hapis cezasını gerektirir. Bankacılık sistemlerine yönelik saldırılarda ceza yarı oranında artırılır.</p>

      <h4>c) Banka ve Kredi Kartı Dolandırıcılığı (TCK m.245)</h4>
      <p>Başkasına ait banka veya kredi kartını kullanmak, sahte kart üretmek veya satmak 3 yıldan 7 yıla kadar hapis cezası ile cezalandırılır. Örgütlü işlendiğinde ceza iki katına kadar artırılır.</p>

      <h4>d) Kişisel Verilerin Ele Geçirilmesi (TCK m.136)</h4>
      <p>Kişisel verileri hukuka aykırı olarak ele geçirmek, yaymak veya başkasına vermek 2 yıldan 4 yıla kadar hapis cezasını gerektirir.</p>

      <h3>Mağdur Olduğunuzda Yapmanız Gerekenler</h3>
      <ol>
        <li><strong>Delilleri koruyun:</strong> Ekran görüntüleri, e-postalar, mesajlar ve işlem kayıtlarını saklayın. Dijital deliller kolayca silinebilir, bu yüzden anında kayıt altına alın.</li>
        <li><strong>Savcılığa başvurun:</strong> En yakın Cumhuriyet Başsavcılığı'na suç duyurusunda bulunun. Siber suçlarda zaman aşımı süresi 8 yıldır.</li>
        <li><strong>Siber suçlar birimine bildirin:</strong> Emniyet Genel Müdürlüğü Siber Suçlarla Mücadele Daire Başkanlığı'na www.egm.gov.tr üzerinden veya 155 polis imdat hattından ihbarda bulunabilirsiniz.</li>
        <li><strong>Bankanızı bilgilendirin:</strong> Finansal dolandırıcılık durumunda derhal bankanızı arayarak hesaplarınızı geçici olarak dondurun.</li>
        <li><strong>KVKK'ya başvurun:</strong> Kişisel verileriniz ihlal edildiyse, Kişisel Verileri Koruma Kurumu'na şikayette bulunun.</li>
      </ol>

      <h3>Dijital Delil Toplama Süreci</h3>
      <p>Dijital delillerin mahkemede geçerli olabilmesi için belirli standartlara uygun toplanması gerekir:</p>
      <ul>
        <li><strong>Bütünlük:</strong> Delilin değiştirilmediğini kanıtlayan hash değerleri alınmalı</li>
        <li><strong>Zincirleme:</strong> Delilin kimden kime, ne zaman geçtiği belgelenmelidir (chain of custody)</li>
        <li><strong>Uzmanlık:</strong> Dijital deliller, bilirkişi tarafından incelenmelidir</li>
        <li><strong>Yasal yetki:</strong> Delil toplama işlemi mahkeme kararı veya savcılık talimatıyla yapılmalıdır</li>
      </ul>

      <h3>Korunma Yöntemleri</h3>
      <ul>
        <li>Güçlü ve benzersiz şifreler kullanın, şifre yöneticisi tercih edin</li>
        <li>İki faktörlü kimlik doğrulamayı mutlaka aktif edin</li>
        <li>Şüpheli e-posta ve bağlantılara tıklamayın</li>
        <li>Kişisel bilgilerinizi sosyal medyada paylaşırken dikkatli olun</li>
        <li>Düzenli olarak kredi raporunuzu kontrol edin</li>
        <li>Güvenilir antivirüs yazılımı kullanın ve güncel tutun</li>
      </ul>

      <p>Siber suçlarla mücadele, hem bireysel farkındalık hem de güçlü hukuki mekanizmalar gerektirir. Mağdur olduğunuzda panik yapmadan, yukarıdaki adımları takip ederek haklarınızı koruyabilirsiniz. Uzman bir bilişim hukuku avukatına danışmanız, sürecin sağlıklı yürütülmesi açısından büyük önem taşır.</p>
    `
  },
  "9": {
    id: 9,
    title: "Arabuluculuk ile Uyuşmazlık Çözümü: Avantajları ve Süreci",
    excerpt: "Mahkemeye gitmeden uyuşmazlıkları çözmenin en etkili yolu olan arabuluculuk sürecinin aşamaları, maliyetleri ve başarı oranları.",
    category: "Arabuluculuk",
    author: "Av. Hasan Kır",
    date: "1 Nisan 2026",
    readTime: "7 dk",
    image: mediationImage,
    content: `
      <h2>Arabuluculuk: Mahkemeye Alternatif Barışçıl Çözüm</h2>
      <p>Türkiye'de yargı sistemindeki yoğunluk ve davaların uzun sürmesi, alternatif uyuşmazlık çözüm yöntemlerini öne çıkardı. Arabuluculuk, tarafların gönüllü olarak bir araya gelerek, bağımsız bir üçüncü kişinin yardımıyla uyuşmazlıklarını çözdüğü etkili bir yöntemdir.</p>

      <h3>Arabuluculuk Nedir?</h3>
      <p>6325 sayılı Hukuk Uyuşmazlıklarında Arabuluculuk Kanunu'na göre arabuluculuk; sistematik teknikler uygulayarak, görüşmek ve müzakerelerde bulunmak amacıyla tarafları bir araya getiren, onların birbirlerini anlamalarını ve bu suretle çözümlerini kendilerinin üretmesini sağlamak için aralarında iletişim sürecinin kurulmasını gerçekleştiren, tarafların çözüm üretemediklerinin ortaya çıkması hâlinde çözüm önerisinde de bulunabilen, uzmanlık eğitimi almış olan tarafsız ve bağımsız bir üçüncü kişinin katılımıyla yürütülen uyuşmazlık çözüm yöntemidir.</p>

      <h3>Zorunlu ve İhtiyari Arabuluculuk</h3>
      <h4>Zorunlu Arabuluculuk (Dava Şartı)</h4>
      <p>Aşağıdaki uyuşmazlıklarda, dava açmadan önce arabuluculuğa başvurmak zorunludur:</p>
      <ul>
        <li><strong>İş hukuku:</strong> İşe iade, kıdem tazminatı, ihbar tazminatı, fazla mesai alacakları</li>
        <li><strong>Ticaret hukuku:</strong> Ticari davalarda konusu bir miktar para olan alacak ve tazminat talepleri</li>
        <li><strong>Tüketici hukuku:</strong> Tüketici mahkemelerinin görev alanına giren uyuşmazlıklar</li>
        <li><strong>Kira hukuku:</strong> Kira ilişkisinden kaynaklanan uyuşmazlıklar (tahliye hariç)</li>
      </ul>

      <h4>İhtiyari Arabuluculuk</h4>
      <p>Tarafların üzerinde serbestçe tasarruf edebilecekleri tüm özel hukuk uyuşmazlıklarında, taraflar isterlerse arabuluculuğa başvurabilir.</p>

      <h3>Arabuluculuk Süreci Nasıl İşler?</h3>
      <ol>
        <li><strong>Başvuru:</strong> Taraflardan biri adliyelerdeki arabuluculuk bürosuna başvurur veya listeden arabulucu seçer.</li>
        <li><strong>Arabulucu atanması:</strong> Adliye arabuluculuk bürosu, listeden sırayla arabulucu atar veya taraflar birlikte seçer.</li>
        <li><strong>İlk oturum:</strong> Arabulucu, tarafları bilgilendirir; sürecin kurallarını açıklar. Taraflar avukatlarıyla katılabilir.</li>
        <li><strong>Müzakere oturumları:</strong> Taraflar, arabulucunun kolaylaştırıcılığında müzakere eder. Ortalama 2-3 oturum yeterlidir.</li>
        <li><strong>Anlaşma veya anlaşamama:</strong> Taraflar anlaşırsa tutanak düzenlenir; anlaşamazlarsa dava yoluna başvurabilirler.</li>
      </ol>

      <h3>Süreler</h3>
      <ul>
        <li>İş uyuşmazlıklarında: Arabulucu, yapılan başvuruyu görevlendirildiği tarihten itibaren <strong>3 hafta</strong> içinde sonuçlandırır. Bu süre zorunlu hâllerde arabulucu tarafından en fazla 1 hafta uzatılabilir.</li>
        <li>Ticari uyuşmazlıklarda: <strong>6 hafta</strong>, en fazla 2 hafta uzatılabilir.</li>
        <li>Tüketici uyuşmazlıklarında: <strong>3 hafta</strong>, en fazla 1 hafta uzatılabilir.</li>
      </ul>

      <h3>Arabuluculuğun Avantajları</h3>
      <ul>
        <li><strong>Hız:</strong> Davalar yıllarca sürerken, arabuluculuk birkaç hafta içinde sonuçlanır</li>
        <li><strong>Düşük maliyet:</strong> Mahkeme harç ve masraflarından tasarruf sağlanır</li>
        <li><strong>Gizlilik:</strong> Süreç tamamen gizlidir; tarafların itibarı korunur</li>
        <li><strong>Esneklik:</strong> Taraflar kendi çözümlerini üretir; mahkeme kararı gibi katı değildir</li>
        <li><strong>İlişki koruma:</strong> Özellikle ticari ilişkilerde, taraflar arası bağ korunur</li>
        <li><strong>İcra edilebilirlik:</strong> Anlaşma belgesi, mahkeme kararı niteliğinde olup doğrudan icraya konulabilir</li>
      </ul>

      <h3>Başarı Oranları</h3>
      <p>Adalet Bakanlığı 2025 yılı verilerine göre:</p>
      <ul>
        <li>İş uyuşmazlıklarında anlaşma oranı: <strong>%65</strong></li>
        <li>Ticari uyuşmazlıklarda anlaşma oranı: <strong>%55</strong></li>
        <li>Tüketici uyuşmazlıklarında anlaşma oranı: <strong>%60</strong></li>
      </ul>

      <p>Arabuluculuk, Türk yargı sisteminin yükünü hafifletirken vatandaşlara hızlı, ekonomik ve barışçıl bir çözüm yolu sunuyor. Uyuşmazlığınızın niteliğine göre arabuluculuk yolunu değerlendirmeniz, size hem zaman hem de maliyet açısından büyük avantaj sağlayabilir.</p>
    `
  },
  "10": {
    id: 10,
    title: "Dijital Sözleşmelerin Hukuki Geçerliliği",
    excerpt: "E-imza ile imzalanan sözleşmelerin yasal durumu, elektronik ticaret sözleşmelerinde dikkat edilmesi gerekenler ve ispat yükü konuları.",
    category: "Sözleşme Hukuku",
    author: "Av. Ali Yılmaz",
    date: "28 Mart 2026",
    readTime: "8 dk",
    image: digitalContractImage,
    content: `
      <h2>Dijital Sözleşmeler: Hukuki Çerçeve</h2>
      <p>Dijitalleşmenin hızlanmasıyla birlikte sözleşmelerin elektronik ortamda yapılması günlük hayatın bir parçası oldu. Peki dijital sözleşmeler ne kadar geçerli? E-imza ile ıslak imza arasında hukuki fark var mı? Bu yazıda tüm bu soruları yanıtlıyoruz.</p>

      <h3>Elektronik İmza Türleri</h3>
      <p>5070 sayılı Elektronik İmza Kanunu çerçevesinde üç tür elektronik imza tanınır:</p>

      <h4>1. Basit Elektronik İmza</h4>
      <p>E-posta adresiniz, kullanıcı adı-şifre kombinasyonunuz veya "Kabul Ediyorum" butonuna tıklamanız basit elektronik imza sayılır. Hukuki geçerliliği sınırlıdır; ispat aracı olarak kullanılabilir ancak ıslak imza yerine geçmez.</p>

      <h4>2. Güvenli Elektronik İmza (Nitelikli E-İmza)</h4>
      <p>Elektronik Sertifika Hizmet Sağlayıcıları (ESHS) tarafından verilen nitelikli sertifikaya dayanan güvenli elektronik imza, 5070 sayılı Kanun'a göre <strong>ıslak imza ile aynı hukuki değere sahiptir</strong>. Bu imza:</p>
      <ul>
        <li>Münhasıran imza sahibine aittir</li>
        <li>İmza sahibinin kimliğini doğrular</li>
        <li>İmzalanan verinin değiştirilmediğini garanti eder</li>
        <li>Nitelikli elektronik sertifikaya dayanır</li>
      </ul>

      <h4>3. E-Devlet İmzası (Mobil İmza)</h4>
      <p>Mobil operatörler aracılığıyla kullanılan mobil imza da güvenli elektronik imza niteliğindedir ve ıslak imza ile eşdeğerdir.</p>

      <h3>Dijital Sözleşmelerde Geçerlilik Şartları</h3>
      <ul>
        <li><strong>Tarafların ehliyeti:</strong> Sözleşme yapan kişilerin fiil ehliyetine sahip olması</li>
        <li><strong>İrade beyanı:</strong> Tarafların sözleşme yapmaya yönelik açık iradelerinin bulunması</li>
        <li><strong>Şekil şartı:</strong> Kanunun özel şekil şartı aradığı sözleşmelerde (taşınmaz satışı, kefalet vb.) dijital sözleşme yeterli olmayabilir</li>
        <li><strong>Hukuka uygunluk:</strong> Sözleşmenin konusu ve amacı hukuka, ahlaka ve kişilik haklarına aykırı olmamalı</li>
      </ul>

      <h3>E-Ticaret Sözleşmeleri</h3>
      <p>6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun kapsamında, e-ticaret sözleşmelerinde şu hususlara dikkat edilmelidir:</p>
      <ul>
        <li><strong>Ön bilgilendirme:</strong> Tüketiciye sözleşme öncesinde ürün/hizmet, fiyat ve cayma hakkı bilgileri verilmelidir</li>
        <li><strong>Cayma hakkı:</strong> Mesafeli satış sözleşmelerinde tüketici, 14 gün içinde cayma hakkına sahiptir</li>
        <li><strong>Onay mekanizması:</strong> Tüketicinin sözleşmeyi onayladığına dair açık bir irade beyanı alınmalıdır</li>
        <li><strong>Saklama yükümlülüğü:</strong> E-ticaret sözleşmeleri en az 3 yıl saklanmalıdır</li>
      </ul>

      <h3>İspat Yükü ve Dijital Deliller</h3>
      <p>Dijital sözleşmelerde uyuşmazlık çıkması halinde ispat konusu kritik önem taşır:</p>
      <ul>
        <li>Güvenli elektronik imza ile imzalanmış belgeler, aksi ispatlanıncaya kadar geçerlidir (kesin delil)</li>
        <li>Basit elektronik imza ile yapılan sözleşmeler, takdiri delil niteliğindedir</li>
        <li>Sunucu logları, IP kayıtları ve zaman damgaları ispat aracı olarak kullanılabilir</li>
        <li>Ekran görüntüleri ve e-posta yazışmaları destekleyici delil olarak kabul edilir</li>
      </ul>

      <h3>Dikkat Edilmesi Gereken 5 Altın Kural</h3>
      <ol>
        <li>Önemli sözleşmelerde mutlaka güvenli elektronik imza kullanın</li>
        <li>Sözleşme metnini ve eklerini PDF formatında saklayın</li>
        <li>Karşı tarafın kimliğini doğrulama mekanizması kurun</li>
        <li>Sözleşme koşullarında uyuşmazlık çözüm yöntemini (arabuluculuk, tahkim) belirleyin</li>
        <li>KVKK uyumu kapsamında kişisel veri işleme aydınlatma metnini ekleyin</li>
      </ol>

      <p>Dijital sözleşmeler, doğru araçlar ve bilgiyle kullanıldığında tamamen geçerli ve güvenli bir yöntemdir. Özellikle ticari ilişkilerde hız ve verimlilik sağlarken, hukuki güvenliğinizden ödün vermemeniz için uzman bir avukattan destek almanızı öneririz.</p>
    `
  },
  "1": {
    id: 1,
    title: "Boşanma Davalarında Dikkat Edilmesi Gereken 10 Nokta",
    excerpt: "Boşanma süreci hem duygusal hem de hukuki açıdan zorlu bir süreçtir. Çocuk velayeti, mal paylaşımı ve nafaka gibi kritik konularda dikkat edilmesi gereken önemli noktalar.",
    category: "Aile Hukuku",
    author: "Av. Ayşe Demir",
    date: "15 Mart 2026",
    readTime: "8 dk",
    image: familyLawImage,
    content: `
      <h2>Boşanma Sürecinde Bilmeniz Gereken Her Şey</h2>
      <p>Boşanma, Türk Medeni Kanunu'nun 161-184. maddeleri arasında düzenlenen, evlilik birliğini sona erdiren hukuki süreçtir. Bu süreçte doğru adımları atmak, hem sizi hem de çocuklarınızı korumak açısından büyük önem taşır.</p>

      <h3>1. Boşanma Türünü Doğru Belirleyin</h3>
      <p>Türk hukukunda iki temel boşanma türü vardır:</p>
      <ul>
        <li><strong>Anlaşmalı boşanma (TMK m.166/3):</strong> Evlilik en az 1 yıl sürmüş olmalı, taraflar birlikte başvurmalı veya biri diğerinin davasını kabul etmeli, ve hakim tarafları bizzat dinlemelidir. En hızlı yol budur — genellikle tek celsede sonuçlanır.</li>
        <li><strong>Çekişmeli boşanma:</strong> Taraflar anlaşamazsa, özel veya genel boşanma sebeplerine dayanılarak dava açılır. Bu süreç 1-3 yıl sürebilir.</li>
      </ul>

      <h3>2. Çocuk Velayetini Planlayın</h3>
      <p>Velayet konusu, boşanma davalarının en hassas boyutudur. Hakim, çocuğun üstün yararını esas alır:</p>
      <ul>
        <li>0-3 yaş arası çocuklarda genellikle anneye velayet verilir</li>
        <li>Büyük çocukların görüşü de alınır</li>
        <li>Kişisel ilişki (görüşme) düzenlemesi yapılır</li>
        <li>Velayet, değişen koşullara göre değiştirilebilir</li>
      </ul>

      <h3>3. Nafaka Türlerini Bilin</h3>
      <ul>
        <li><strong>Tedbir nafakası:</strong> Dava süresince geçimini sağlayamayacak olan eşe ödenir</li>
        <li><strong>İştirak nafakası:</strong> Velayeti almayan eşin çocuk için ödediği nafaka</li>
        <li><strong>Yoksulluk nafakası:</strong> Boşanma yüzünden yoksulluğa düşecek eşe süresiz olarak ödenir (TMK m.175)</li>
      </ul>

      <h3>4. Mal Paylaşımı Rejimini Anlayın</h3>
      <p>01.01.2002 tarihinden sonra evlenenler için edinilmiş mallara katılma rejimi geçerlidir. Bu rejimde:</p>
      <ul>
        <li>Evlilik süresince edinilen mallar eşit bölüşülür</li>
        <li>Evlilik öncesi edinilen mallar kişisel mal sayılır</li>
        <li>Miras veya bağış yoluyla edinilen mallar kişisel maldır</li>
        <li>Kişisel malların geliri de edinilmiş mal sayılır</li>
      </ul>

      <h3>5. Delilleri Önceden Hazırlayın</h3>
      <p>Çekişmeli boşanma davalarında deliller kritiktir:</p>
      <ul>
        <li>Tanık beyanları</li>
        <li>Mesaj ve e-posta yazışmaları</li>
        <li>Banka hesap hareketleri</li>
        <li>Sosyal medya paylaşımları (dikkatli kullanılmalı)</li>
        <li>Fotoğraf ve video kayıtları (hukuka uygun elde edilmiş olmalı)</li>
      </ul>

      <h3>6. Aile Konutu Şerhine Dikkat Edin</h3>
      <p>Aile konutu, TMK m.194 ile özel koruma altındadır. Eşlerden biri diğerinin rızası olmadan aile konutunu satamaz, devredemez veya üzerindeki hakları sınırlayamaz.</p>

      <h3>7. Duygusal Kararlardan Kaçının</h3>
      <p>Boşanma sürecinde öfke ve intikam duyguları karar mekanizmalarınızı olumsuz etkileyebilir. Bir uzman avukatla çalışmak, objektif değerlendirme yapmanızı sağlar.</p>

      <h3>8. Arabuluculuğu Değerlendirin</h3>
      <p>Boşanma davalarında arabuluculuk zorunlu değildir ancak özellikle mal paylaşımı ve velayet düzenlemelerinde tarafların uzlaşmasını kolaylaştırabilir.</p>

      <h3>9. Mali Durumunuzu Koruyun</h3>
      <p>Boşanma sürecinde ortak hesaplardan büyük çekimler yapmayın, kredi kartı limitlerini kontrol edin ve tüm mali hareketlerinizi belgeleyin.</p>

      <h3>10. Çocuklarınızı Süreçten Uzak Tutun</h3>
      <p>Çocukları taraf haline getirmekten kaçının. Onların psikolojik sağlığı her şeyden önemlidir. Gerekirse bir çocuk psikoloğundan destek alın.</p>

      <p>Boşanma süreci zor olabilir ama doğru planlama ve uzman desteğiyle haklarınızı en iyi şekilde koruyabilirsiniz. Her durumun kendine özgü olduğunu unutmayın; kendi koşullarınıza uygun hukuki danışmanlık almak için deneyimli bir aile hukuku avukatına başvurmanızı tavsiye ederiz.</p>
    `
  },
  "2": {
    id: 2,
    title: "İş Kazalarında Tazminat Hakları ve Başvuru Süreci",
    excerpt: "İş kazası geçiren çalışanların hangi haklara sahip olduğu ve tazminat başvuru sürecinin nasıl işlediği hakkında bilmeniz gereken her şey.",
    category: "İş Hukuku",
    author: "Av. Mehmet Kaya",
    date: "12 Mart 2026",
    readTime: "6 dk",
    image: laborLawImage,
    content: `
      <h2>İş Kazası ve Hukuki Haklarınız</h2>
      <p>5510 sayılı Sosyal Sigortalar ve Genel Sağlık Sigortası Kanunu'nun 13. maddesine göre iş kazası; sigortalının işyerinde bulunduğu sırada, işveren tarafından yürütülmekte olan iş nedeniyle, görevli olarak başka bir yere gönderilmesi yüzünden, emziren kadın sigortalının çocuğuna süt vermek için ayrılan zamanlarda veya sigortalıların işverence sağlanan bir taşıtla işe gidip gelmeleri sırasında meydana gelen ve sigortalıyı hemen veya sonradan bedenen ya da ruhen engelli hâle getiren olaydır.</p>

      <h3>İş Kazası Sonrası Yapılması Gerekenler</h3>
      <ol>
        <li><strong>Acil tıbbi müdahale:</strong> Öncelik her zaman sağlıktır. İşveren derhal sağlık hizmeti sağlamakla yükümlüdür.</li>
        <li><strong>Kaza bildirimi:</strong> İşveren, kazayı 3 iş günü içinde SGK'ya bildirmek zorundadır. Bildirmezse idari para cezası uygulanır.</li>
        <li><strong>Tutanak düzenleme:</strong> Olay yerinde tanıklar huzurunda kaza tutanağı düzenlenmeli ve imzalanmalıdır.</li>
        <li><strong>İş müfettişi incelemesi:</strong> Ciddi kazalarda Çalışma ve Sosyal Güvenlik Bakanlığı iş müfettişleri inceleme yapar.</li>
        <li><strong>Delil toplama:</strong> Kamera kayıtları, tanık ifadeleri, tıbbi raporlar ve iş güvenliği belgeleri toplanmalıdır.</li>
      </ol>

      <h3>Talep Edilebilecek Tazminat Kalemleri</h3>
      <h4>1. Maddi Tazminat</h4>
      <ul>
        <li><strong>Tedavi giderleri:</strong> SGK tarafından karşılanmayan sağlık harcamaları</li>
        <li><strong>Kazanç kaybı:</strong> Çalışılamayan süredeki gelir kaybı</li>
        <li><strong>Sürekli iş göremezlik:</strong> Kalıcı sakatlık durumunda ömür boyu kazanç kaybı hesaplanır</li>
        <li><strong>Bakıcı giderleri:</strong> Bakıma muhtaç hale gelme durumunda</li>
      </ul>

      <h4>2. Manevi Tazminat</h4>
      <p>İş kazası sonucu yaşanan acı, elem ve ıstırap nedeniyle talep edilir. Miktar, hakimin takdirine bırakılmıştır. Yargıtay içtihatlarına göre; kazanın ağırlığı, işverenin kusuru, işçinin yaşı ve durumu gibi faktörler değerlendirilir.</p>

      <h4>3. Destekten Yoksun Kalma Tazminatı</h4>
      <p>İş kazası sonucu ölüm halinde, ölenin desteğinden yoksun kalan aile bireyleri bu tazminatı talep edebilir.</p>

      <h3>Kusur Oranı ve Hesaplama</h3>
      <p>Tazminat miktarı belirlenirken kusur oranı kritik rol oynar:</p>
      <ul>
        <li><strong>İşveren kusuru:</strong> İş güvenliği önlemlerini almamak, eğitim vermemek, uygun ekipman sağlamamak</li>
        <li><strong>İşçi kusuru:</strong> Güvenlik kurallarına uymamak, koruyucu ekipman kullanmamak</li>
        <li><strong>Üçüncü kişi kusuru:</strong> Taşeron firmalar, ekipman üreticileri</li>
        <li><strong>Kaçınılmazlık:</strong> Deprem, sel gibi mücbir sebepler</li>
      </ul>

      <h3>Zamanaşımı Süreleri</h3>
      <ul>
        <li>İş kazasından doğan tazminat davaları için zamanaşımı süresi <strong>10 yıldır</strong></li>
        <li>Süre, kazanın meydana geldiği tarihten itibaren başlar</li>
        <li>Meslek hastalıklarında süre, hastalığın öğrenildiği tarihten başlar</li>
      </ul>

      <h3>SGK Hakları</h3>
      <ul>
        <li><strong>Geçici iş göremezlik ödeneği:</strong> İstirahat süresince günlük kazancın 2/3'ü ödenir</li>
        <li><strong>Sürekli iş göremezlik geliri:</strong> %10 ve üzeri iş gücü kaybında bağlanır</li>
        <li><strong>Ölüm geliri:</strong> Hak sahiplerine aylık bağlanır</li>
        <li><strong>Cenaze yardımı:</strong> SGK tarafından ödenir</li>
      </ul>

      <p>İş kazası geçiren her çalışanın hukuki hakları vardır. Sürecin doğru yönetilmesi ve hak kaybı yaşanmaması için mutlaka deneyimli bir iş hukuku avukatına başvurmanızı öneririz. Unutmayın, zamanaşımı süreleri işlemektedir.</p>
    `
  },
  "3": {
    id: 3,
    title: "Gayrimenkul Alım Satımında Hukuki Riskler",
    excerpt: "Ev alırken karşılaşabileceğiniz hukuki sorunlar ve bunlardan nasıl korunabileceğiniz konusunda uzman tavsiyeleri.",
    category: "Gayrimenkul Hukuku",
    author: "Av. Fatma Öz",
    date: "10 Mart 2026",
    readTime: "7 dk",
    image: realEstateLawImage,
    content: `
      <h2>Gayrimenkul Alırken Dikkat Etmeniz Gerekenler</h2>
      <p>Ev veya arsa almak, çoğu insanın hayatında yapacağı en büyük finansal yatırımdır. Ancak bu süreçte dikkat edilmesi gereken pek çok hukuki detay bulunuyor. Yanlış adımlar, yıllar süren davalara ve ciddi maddi kayıplara yol açabilir.</p>

      <h3>Tapu Sicili İncelemesi</h3>
      <p>Gayrimenkul almadan önce mutlaka tapu sicilini inceleyin. Şu hususlara bakın:</p>
      <ul>
        <li><strong>Mülkiyet durumu:</strong> Satıcı gerçekten malik mi? Hisseli tapu mu, müstakil tapu mu?</li>
        <li><strong>Takyidatlar:</strong> İpotek, haciz, şerh, intifa hakkı var mı?</li>
        <li><strong>İmar durumu:</strong> Arsa ise imar planında ne olarak görünüyor?</li>
        <li><strong>Beyanlar:</strong> Aile konutu şerhi, kat irtifakı durumu</li>
      </ul>

      <h3>En Sık Karşılaşılan Riskler</h3>

      <h4>1. Sahte Vekaletname ile Satış</h4>
      <p>Dolandırıcılar, sahte vekaletname düzenleyerek başkalarının gayrimenkullerini satabilir. Korunma yolu: Vekaletnameyi veren noterin doğrulamasını yapın, e-Devlet üzerinden tapu bilgilerini kontrol edin.</p>

      <h4>2. Hisseli Tapu Sorunu</h4>
      <p>Birden fazla kişiye ait taşınmazlarda, tüm hissedarların onayı olmadan satış yapılamaz. Yapılırsa diğer hissedarların şufa (önalım) hakkı bulunur — 3 ay içinde aynı bedelle satın alabilirler.</p>

      <h4>3. İmar Sorunları</h4>
      <ul>
        <li>Kaçak yapı riski: İskan (yapı kullanma izni) belgesi olmayan binalar</li>
        <li>İmar planı değişikliği: Gelecekte yapılacak plan değişiklikleri mülkünüzü etkileyebilir</li>
        <li>Sit alanı: Doğal veya tarihi sit alanlarında inşaat kısıtlamaları</li>
      </ul>

      <h4>4. Deprem Riski ve Yapı Güvenliği</h4>
      <p>Türkiye'nin deprem kuşağında olması nedeniyle yapı güvenliği kritik önem taşır:</p>
      <ul>
        <li>Yapı denetim raporu talep edin</li>
        <li>Binanın deprem yönetmeliğine uygunluğunu kontrol edin</li>
        <li>Zemin etüdü raporunu inceleyin</li>
        <li>DASK (Doğal Afet Sigortası) poliçesini kontrol edin</li>
      </ul>

      <h3>Sözleşme Aşamasında Dikkat Edilecekler</h3>
      <ul>
        <li><strong>Ön sözleşme (gayrimenkul satış vaadi):</strong> Noter huzurunda düzenlenmeli, tapu siciline şerh edilmelidir</li>
        <li><strong>Kaparo/kapora:</strong> Yazılı belge ile ve koşulları net şekilde belirleyerek verin</li>
        <li><strong>Ödeme planı:</strong> Taksitli satışlarda tüm koşullar sözleşmede yer almalı</li>
        <li><strong>Teslim tarihi:</strong> Net tarih belirlenip gecikme cezası konulmalı</li>
      </ul>

      <h3>Tapu Devri Süreci</h3>
      <ol>
        <li>Tapu müdürlüğüne randevu alın (randevu.tkgm.gov.tr)</li>
        <li>Gerekli belgeleri hazırlayın: kimlik, fotoğraf, DASK poliçesi, belediye rayiç değer belgesi</li>
        <li>Tapu harcını yatırın (satış bedelinin alıcı ve satıcı için ayrı ayrı %2'si)</li>
        <li>Devir işlemini tapu müdürü huzurunda gerçekleştirin</li>
      </ol>

      <h3>Vergisel Yükümlülükler</h3>
      <ul>
        <li><strong>Tapu harcı:</strong> Alıcı ve satıcı ayrı ayrı %2 öder</li>
        <li><strong>Emlak vergisi:</strong> Her yıl belediyeye ödenir</li>
        <li><strong>Değer artış kazancı:</strong> 5 yıl içinde satılan gayrimenkulde gelir vergisi doğabilir</li>
        <li><strong>KDV:</strong> İlk satışlarda (inşaat firmasından) KDV uygulanır (%1, %10 veya %20)</li>
      </ul>

      <p>Gayrimenkul alım satımı ciddi bir hukuki süreçtir. Yukarıdaki riskleri minimize etmek ve haklarınızı korumak için mutlaka bir gayrimenkul hukuku avukatından profesyonel destek alın. Bu yatırımınızı güvence altına almanın en akıllı yoludur.</p>
    `
  },
  "4": {
    id: 4,
    title: "Şirket Kurarken Bilinmesi Gereken Hukuki Düzenlemeler",
    excerpt: "Yeni bir şirket kurmak isteyenler için güncel mevzuat ve dikkat edilmesi gereken hukuki noktalar.",
    category: "Şirketler Hukuku",
    author: "Av. Ali Yılmaz",
    date: "8 Mart 2026",
    readTime: "9 dk",
    image: corporateLawImage,
    content: `
      <h2>Türkiye'de Şirket Kuruluş Rehberi</h2>
      <p>Girişimcilik ekosistemi hızla büyüyen Türkiye'de, şirket kurmak artık çok daha kolay. Ancak doğru şirket türünü seçmek, ana sözleşmeyi hazırlamak ve yasal yükümlülükleri bilmek, geleceğiniz için hayati önem taşır.</p>

      <h3>Şirket Türleri ve Karşılaştırması</h3>

      <h4>1. Şahıs İşletmesi</h4>
      <ul>
        <li>Tek kişiyle kurulabilir, sermaye şartı yoktur</li>
        <li>Kuruluş maliyeti düşüktür</li>
        <li>İşletme sahibi tüm borçlardan şahsen sorumludur (sınırsız sorumluluk)</li>
        <li>Vergilendirme: Gelir vergisi (%15-40 arası artan oranlı)</li>
        <li>Küçük ölçekli işletmeler için uygundur</li>
      </ul>

      <h4>2. Limited Şirket (Ltd. Şti.)</h4>
      <ul>
        <li>En az 1, en fazla 50 ortakla kurulabilir</li>
        <li>Asgari sermaye: <strong>10.000 TL</strong> (2024 güncellemesi ile)</li>
        <li>Ortaklar, koydukları sermaye ile sınırlı sorumludur</li>
        <li>Vergilendirme: Kurumlar vergisi (%25)</li>
        <li>KOBİ'ler ve orta ölçekli işletmeler için idealdir</li>
      </ul>

      <h4>3. Anonim Şirket (A.Ş.)</h4>
      <ul>
        <li>En az 1 ortakla kurulabilir</li>
        <li>Asgari sermaye: <strong>50.000 TL</strong> (kayıtlı sermaye sistemini kabul edenlerde 100.000 TL)</li>
        <li>Hisse senedi çıkarabilir, halka açılabilir</li>
        <li>Yönetim kurulu zorunludur</li>
        <li>Büyük ölçekli işletmeler, yatırımcı çekmeyi planlayan şirketler için uygundur</li>
      </ul>

      <h3>Kuruluş Aşamaları</h3>
      <ol>
        <li><strong>Ana sözleşme hazırlama:</strong> Şirketin unvanı, merkezi, amacı, sermayesi, ortakların payları ve yönetim yapısını belirleyin</li>
        <li><strong>MERSİS başvurusu:</strong> mersis.gtb.gov.tr üzerinden online başvuru yapın</li>
        <li><strong>Potansiyel vergi numarası alın:</strong> İnteraktif Vergi Dairesi'nden</li>
        <li><strong>Sermaye blokajı:</strong> Şirket sermayesinin %25'ini bankaya yatırın (kalan 24 ay içinde tamamlanır)</li>
        <li><strong>Ticaret Sicili tescili:</strong> İlgili Ticaret Sicil Müdürlüğü'ne başvurun</li>
        <li><strong>Vergi dairesi kaydı:</strong> İşe başlama bildirimi yapın</li>
        <li><strong>SGK kaydı:</strong> Çalışan istihdam edecekseniz işyeri bildirgesi verin</li>
        <li><strong>İmza sirküleri:</strong> Noterde düzenlettirin</li>
      </ol>

      <h3>Ana Sözleşmede Olması Gerekenler</h3>
      <ul>
        <li>Şirketin ticaret unvanı ve merkezi</li>
        <li>İşletme konusu (geniş tutulması tavsiye edilir)</li>
        <li>Sermaye miktarı ve ortakların payları</li>
        <li>Müdür/yönetim kurulu bilgileri</li>
        <li>Kar dağıtımı ve tasfiye esasları</li>
        <li>Genel kurul toplantı usulü</li>
        <li>Pay devri şartları</li>
      </ul>

      <h3>Dikkat Edilmesi Gereken Hukuki Noktalar</h3>
      <ul>
        <li><strong>Ticaret unvanı:</strong> Daha önce tescil edilmemiş, ayırt edici bir unvan seçin</li>
        <li><strong>Ortaklık sözleşmesi:</strong> Ortaklar arası ilişkileri düzenleyen ayrı bir sözleşme hazırlayın</li>
        <li><strong>Rekabet yasağı:</strong> Ortaklar ve yöneticiler için rekabet yasağı düzenlemesi yapın</li>
        <li><strong>Fikri mülkiyet:</strong> Marka tescilini en baştan yapın (TÜRKPATENT)</li>
        <li><strong>KVKK uyumu:</strong> Kişisel veri işleme süreçlerinizi baştan planlayın</li>
        <li><strong>Yabancı ortak:</strong> Yabancı ortaklarda ek izin ve prosedürler gerekebilir</li>
      </ul>

      <h3>Vergisel Yükümlülükler</h3>
      <ul>
        <li>Kurumlar vergisi: %25 (2024 oranı)</li>
        <li>KDV beyannamesi: Aylık</li>
        <li>Muhtasar beyanname: Aylık (personel, serbest meslek stopajı)</li>
        <li>Geçici vergi: 3 ayda bir</li>
        <li>Yıllık kurumlar vergisi beyannamesi: Nisan ayı</li>
        <li>Defter tutma: E-defter zorunluluğu</li>
      </ul>

      <p>Şirket kurmak heyecan verici bir süreçtir, ancak hukuki altyapının doğru kurulması gelecekteki sorunları önler. Profesyonel bir hukuki danışmanlık ile yola çıkmanız, yatırımınızı güvence altına alır ve sizi sürprizlerden korur.</p>
    `
  },
  "5": {
    id: 5,
    title: "Dijital Platformlarda Kişisel Verilerin Korunması",
    excerpt: "KVKK kapsamında dijital platformlarda kişisel verilerinizi nasıl koruyabileceğiniz ve haklarınız nelerdir?",
    category: "Bilişim Hukuku",
    author: "Av. Zeynep Acar",
    date: "5 Mart 2026",
    readTime: "5 dk",
    image: dataProtectionLawImage,
    content: `
      <h2>KVKK ve Dijital Haklarınız</h2>
      <p>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK), 7 Nisan 2016 tarihinde yürürlüğe girerek Türkiye'de kişisel verilerin korunması alanında yeni bir dönem başlattı. Dijital platformların hayatımızın merkezine yerleştiği günümüzde, bu kanunun ne anlama geldiğini ve haklarımızı bilmek her zamankinden daha önemli.</p>

      <h3>Kişisel Veri Nedir?</h3>
      <p>Kimliği belirli veya belirlenebilir gerçek kişiye ilişkin her türlü bilgi kişisel veridir. Örnekler:</p>
      <ul>
        <li>Ad, soyad, TC kimlik numarası</li>
        <li>Telefon numarası, e-posta adresi</li>
        <li>IP adresi, çerez bilgileri</li>
        <li>Konum verileri</li>
        <li>Alışveriş geçmişi, arama geçmişi</li>
        <li>Sağlık verileri, biyometrik veriler (özel nitelikli)</li>
      </ul>

      <h3>Dijital Platformlarda Verileriniz Nasıl İşleniyor?</h3>
      <p>Sosyal medya, e-ticaret siteleri ve mobil uygulamalar verilerinizi şu amaçlarla işler:</p>
      <ul>
        <li><strong>Profil oluşturma:</strong> İlgi alanlarınıza göre reklam hedefleme</li>
        <li><strong>Analitik:</strong> Kullanıcı davranışlarını analiz etme</li>
        <li><strong>Kişiselleştirme:</strong> İçerik ve ürün önerileri sunma</li>
        <li><strong>Üçüncü taraflarla paylaşım:</strong> Reklam ağları ve iş ortaklarına veri aktarımı</li>
      </ul>

      <h3>KVKK Kapsamında Haklarınız</h3>
      <p>KVKK'nın 11. maddesi kapsamında şu haklara sahipsiniz:</p>
      <ol>
        <li><strong>Bilgi edinme hakkı:</strong> Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
        <li><strong>İşleme amacını öğrenme:</strong> Verilerinizin hangi amaçla işlendiğini sorgulama</li>
        <li><strong>Üçüncü kişileri bilme:</strong> Verilerinizin kimlere aktarıldığını öğrenme</li>
        <li><strong>Düzeltme hakkı:</strong> Eksik veya yanlış verilerin düzeltilmesini isteme</li>
        <li><strong>Silme hakkı:</strong> İşlenmesini gerektiren sebepler ortadan kalktığında verilerinizin silinmesini talep etme</li>
        <li><strong>İtiraz hakkı:</strong> İşlenen verilerin aleyhinize sonuç doğurması halinde itiraz etme</li>
        <li><strong>Tazminat hakkı:</strong> Hukuka aykırı veri işleme nedeniyle uğradığınız zararın giderilmesini talep etme</li>
      </ol>

      <h3>Haklarınızı Nasıl Kullanırsınız?</h3>
      <ol>
        <li><strong>Veri sorumlusuna başvuru:</strong> İlgili platforma yazılı olarak veya güvenli elektronik imza ile başvurun</li>
        <li><strong>30 gün bekleme:</strong> Veri sorumlusu başvurunuza 30 gün içinde yanıt vermek zorundadır</li>
        <li><strong>KVKK'ya şikayet:</strong> Yanıt alamazsanız veya yanıt yetersizse, Kişisel Verileri Koruma Kurulu'na şikayette bulunun</li>
        <li><strong>Yargı yolu:</strong> Gerekli hallerde dava açma hakkınız saklıdır</li>
      </ol>

      <h3>Kendinizi Korumak İçin 7 Pratik Adım</h3>
      <ol>
        <li>Uygulamalara verdiğiniz izinleri düzenli olarak gözden geçirin</li>
        <li>Gizlilik ayarlarınızı sıkılaştırın — özellikle sosyal medyada</li>
        <li>Çerez tercihlerinde "Sadece zorunlu çerezler" seçeneğini kullanın</li>
        <li>Kullanmadığınız uygulamaları silin ve hesaplarınızı kapatın</li>
        <li>Güçlü şifreler kullanın ve iki faktörlü doğrulamayı aktif edin</li>
        <li>Ücretsiz Wi-Fi ağlarında kişisel bilgilerinizi paylaşmaktan kaçının</li>
        <li>Gizlilik politikalarını en azından veri paylaşımı bölümlerini okuyun</li>
      </ol>

      <p>Dijital dünyada kişisel verileriniz sizin dijital kimliğinizdir. KVKK size güçlü haklar tanıyor — bu hakları bilmek ve kullanmak, dijital güvenliğinizin temelidir.</p>
    `
  },
  "6": {
    id: 6,
    title: "Miras Hukuku: Vasiyet ve Mirasbırakma Rehberi",
    excerpt: "Miras işlemlerinde dikkat edilmesi gereken noktalar ve vasiyet düzenleme süreci hakkında kapsamlı rehber.",
    category: "Miras Hukuku",
    author: "Av. Hasan Kır",
    date: "3 Mart 2026",
    readTime: "10 dk",
    image: inheritanceLawImage,
    content: `
      <h2>Miras Hukuku: Haklarınızı Bilin, Geleceği Planlayın</h2>
      <p>Miras hukuku, kişinin ölümü veya gaipliği halinde mal varlığının kimlere, hangi oranlarda ve nasıl intikal edeceğini düzenler. Türk Medeni Kanunu'nun 495-682. maddeleri arasında ayrıntılı olarak ele alınan bu alan, aile içi ilişkileri doğrudan etkileyen hassas bir hukuk dalıdır.</p>

      <h3>Yasal Mirasçılar ve Payları</h3>
      <p>TMK'ya göre yasal mirasçılar zümre (derece) sistemine göre belirlenir:</p>

      <h4>1. Zümre: Alt Soy (Çocuklar)</h4>
      <ul>
        <li>Miras bırakanın çocukları eşit pay alır</li>
        <li>Önceden ölen çocuğun payı, kendi alt soyuna geçer</li>
        <li>Evlat edinilen çocuk, öz çocuk gibi mirasçıdır</li>
      </ul>

      <h4>2. Zümre: Ana-Baba ve Onların Alt Soyu</h4>
      <ul>
        <li>Miras bırakanın çocuğu yoksa, anne ve baba eşit pay alır</li>
        <li>Anne veya baba ölmüşse, payları kardeşlere geçer</li>
      </ul>

      <h4>3. Zümre: Büyükanne-Büyükbaba</h4>
      <ul>
        <li>1. ve 2. zümrede mirasçı yoksa devreye girer</li>
      </ul>

      <h4>Sağ Kalan Eşin Payı</h4>
      <ul>
        <li>1. zümre ile birlikte: Mirasın <strong>1/4'ü</strong></li>
        <li>2. zümre ile birlikte: Mirasın <strong>1/2'si</strong></li>
        <li>3. zümre ile birlikte: Mirasın <strong>3/4'ü</strong></li>
        <li>Hiçbir zümre yoksa: Mirasın <strong>tamamı</strong></li>
      </ul>

      <h3>Vasiyet Türleri</h3>

      <h4>1. Resmi Vasiyetname (TMK m.532-537)</h4>
      <p>Noter veya sulh hakimi huzurunda, iki tanıkla düzenlenir. En güvenli yöntemdir:</p>
      <ul>
        <li>Vasiyetçi iradesini resmi memura bildirir</li>
        <li>Memur vasiyetnameyi yazar</li>
        <li>Vasiyetçi imzalar, tanıklar onaylar</li>
      </ul>

      <h4>2. El Yazılı Vasiyetname (TMK m.538)</h4>
      <ul>
        <li>Vasiyetçinin kendi el yazısıyla yazması zorunludur</li>
        <li>Tarih ve imza bulunmalıdır</li>
        <li>Bilgisayarla yazılan vasiyetname geçersizdir</li>
        <li>Saklanma yeri konusunda güvenilir birine bilgi verilmeli</li>
      </ul>

      <h4>3. Sözlü Vasiyetname (TMK m.539-541)</h4>
      <p>Olağanüstü durumlarda (yakın ölüm tehlikesi, savaş, doğal afet vb.) iki tanık huzurunda sözlü olarak yapılır. Son çare yöntemidir.</p>

      <h3>Saklı Pay (Mahfuz Hisse)</h3>
      <p>Kanun, bazı mirasçıların paylarını koruma altına alır. Miras bırakan, bu payları ihlal edemez:</p>
      <ul>
        <li><strong>Alt soy (çocuklar):</strong> Yasal miras payının <strong>1/2'si</strong></li>
        <li><strong>Anne-baba:</strong> Yasal miras payının <strong>1/4'ü</strong></li>
        <li><strong>Sağ kalan eş:</strong> Hangi zümreyle birlikte olursa olsun yasal miras payının <strong>tamamı</strong></li>
      </ul>

      <h3>Mirasın Reddi</h3>
      <p>Miras bırakanın borçları varlıklarından fazlaysa, mirasçılar mirası reddedebilir:</p>
      <ul>
        <li><strong>Gerçek ret:</strong> Ölümden itibaren 3 ay içinde sulh mahkemesine başvurulur</li>
        <li><strong>Hükmi ret:</strong> Miras bırakanın borca batık olduğu açıkça belliyse, miras reddedilmiş sayılır</li>
        <li>Red hakkı kullanılmazsa mirasçı, borçlar dahil tüm mirası kabul etmiş sayılır</li>
      </ul>

      <h3>Miras Vergisi</h3>
      <ul>
        <li>Miras yoluyla intikal eden mallar veraset ve intikal vergisine tabidir</li>
        <li>Vergi oranı: %1 ile %30 arasında (miras payına göre artan oranlı)</li>
        <li>Eş ve çocuklar için istisna tutarı: 2026 yılı için <strong>1.649.706 TL</strong></li>
        <li>Beyanname süresi: Ölümden itibaren 4 ay</li>
      </ul>

      <h3>Tavsiyeler</h3>
      <ul>
        <li>Mal varlığınızı düzenli olarak belgelendirin</li>
        <li>Vasiyet düzenlemeyi ertelemeyin; resmi vasiyetname tercih edin</li>
        <li>Saklı pay kurallarını göz önünde bulundurun</li>
        <li>Aile içi anlaşmazlıkları önlemek için tüm mirasçıları bilgilendirin</li>
        <li>Karmaşık durumlarda mutlaka miras hukuku uzmanına danışın</li>
      </ul>

      <p>Miras planlaması, sevdikleriniz için yapabileceğiniz en anlamlı hazırlıktır. Doğru hukuki adımlarla, mal varlığınızın istediğiniz şekilde ve sorunsuz bir biçimde intikal etmesini sağlayabilirsiniz.</p>
    `
  }
};

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const post = blogPosts[id as string];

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

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative h-[420px] overflow-hidden"
      >
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 flex items-end">
          <div className="container mx-auto px-4 pb-10">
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
              <p className="text-lg text-muted-foreground max-w-3xl">
                {post.excerpt}
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Article Content */}
      <article className="py-12 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Article Meta */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="flex flex-wrap items-center gap-6 mb-10 pb-8 border-b border-border"
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="w-4 h-4" />
              <span className="font-medium">{post.author}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{post.date}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{post.readTime}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="w-4 h-4" />
              <span>{post.category}</span>
            </div>
          </motion.div>

          {/* Article Body */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="prose prose-lg max-w-none
              prose-headings:text-foreground prose-headings:font-bold
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
              prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-2
              prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-4
              prose-li:text-muted-foreground
              prose-strong:text-foreground
              prose-ul:my-4 prose-ol:my-4
              prose-li:my-1"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Share & Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-14 pt-8 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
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

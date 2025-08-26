import { useParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowLeft, Clock } from "lucide-react";
import familyLawImage from "@/assets/family-law-blog.jpg";
import laborLawImage from "@/assets/labor-law-blog.jpg";
import realEstateLawImage from "@/assets/real-estate-law-blog.jpg";
import corporateLawImage from "@/assets/corporate-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const blogPosts = {
    "1": {
      id: 1,
      title: "Yapay Zeka Destekli Sözleşme Analizi Nasıl Çalışır?",
      excerpt: "Yapay zeka modellerinin, bir sözleşmedeki riskli maddeleri saniyeler içinde nasıl tespit ettiğini ve bunun avukatlara sağladığı avantajları inceliyoruz.",
      category: "Bilişim Hukuku",
      author: "Av. Zeynep Acar",
      date: "15 Ocak 2024",
      readTime: "5 dk okuma",
      image: dataProtectionLawImage,
      content: `
        <h2>Yapay Zeka ve Hukuk Dünyasında Devrim</h2>
        <p>Günümüzde yapay zeka teknolojileri, hukuk sektöründe köklü değişikliklere yol açıyor. Özellikle sözleşme analizi alanında, AI destekli çözümler avukatlara büyük avantajlar sağlıyor.</p>
        
        <h3>Sözleşme Analizinde AI'nin Rolü</h3>
        <p>Geleneksel sözleşme inceleme süreçleri, deneyimli avukatların saatlerce belge üzerinde çalışmasını gerektiriyordu. Yapay zeka teknolojileri sayesinde:</p>
        <ul>
          <li>Riskli maddelerin otomatik tespiti</li>
          <li>Eksik klauzların belirlenmesi</li>
          <li>Standart dışı ifadelerin vurgulanması</li>
          <li>Benzer sözleşmelerle karşılaştırma</li>
        </ul>
        
        <h3>Teknik Süreç</h3>
        <p>AI destekli sözleşme analizi şu aşamalardan oluşur:</p>
        <ol>
          <li><strong>Doküman Yükleme:</strong> PDF, Word veya diğer formatlardan sözleşme yüklenir</li>
          <li><strong>OCR ve Metin Tanıma:</strong> Görsel belgeler metne dönüştürülür</li>
          <li><strong>Doğal Dil İşleme:</strong> Türkçe hukuki terimler analiz edilir</li>
          <li><strong>Risk Analizi:</strong> Machine learning algoritmaları risk seviyelerini belirler</li>
          <li><strong>Rapor Oluşturma:</strong> Detaylı analiz raporu hazırlanır</li>
        </ol>
        
        <h3>Avukatlara Sağladığı Avantajlar</h3>
        <p>Bu teknoloji avukatlara şu faydaları sunar:</p>
        <ul>
          <li><strong>Zaman Tasarrufu:</strong> %80'e varan süre kazancı</li>
          <li><strong>Hata Minimizasyonu:</strong> İnsan kaynaklı gözden kaçırmalar önlenir</li>
          <li><strong>Standartlaşma:</strong> Tutarlı analiz kriterleri</li>
          <li><strong>Maliyet Azaltımı:</strong> Operasyonel giderlerde düşüş</li>
        </ul>
        
        <h3>Gelecek Vizyonu</h3>
        <p>Yapay zeka destekli hukuk araçları geleceğin hukuk büroları için vazgeçilmez olacak. Bu teknolojileri benimseyen hukuk büroları, rekabet avantajı elde edecek ve müvekkillerine daha kaliteli hizmet sunabilecekler.</p>
        
        <p>Sonuç olarak, AI destekli sözleşme analizi sadece bir trend değil, hukuk sektörünün dijital dönüşümünün en önemli ayaklarından biri. Avukatların bu teknolojileri öğrenmesi ve entegre etmesi, profesyonel gelişimleri açısından kritik önem taşıyor.</p>
      `
    },
    "2": {
      id: 2,
      title: "Avukatlar için Veri Güvenliğinin Önemi",
      excerpt: "Müvekkil bilgilerinin gizliliği her şeyden önemlidir. Bulut tabanlı hukuk yazılımlarında veri güvenliğini sağlamanın yollarını keşfedin.",
      category: "Bilişim Hukuku",
      author: "Av. Mehmet Kaya",
      date: "12 Ocak 2024",
      readTime: "7 dk okuma",
      image: familyLawImage,
      content: `
        <h2>Dijital Çağda Müvekkil Mahremiyeti</h2>
        <p>Hukuk büroları, müvekkillerinin en hassas bilgilerini saklayan kurumlar. Dijitalleşme ile birlikte bu bilgilerin korunması daha da kritik hale geldi.</p>
        
        <h3>Veri Güvenliği Riskleri</h3>
        <p>Modern hukuk büroları şu güvenlik risklerle karşı karşıya:</p>
        <ul>
          <li>Siber saldırılar ve fidye yazılımları</li>
          <li>Yetkisiz erişim girişimleri</li>
          <li>Veri sızıntıları</li>
          <li>İç tehditler</li>
          <li>Bulut hizmetlerindeki güvenlik açıkları</li>
        </ul>
        
        <h3>KVKK Uyumluluk</h3>
        <p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında hukuk büroları:</p>
        <ol>
          <li><strong>Veri Sorumlusu:</strong> Müvekkil verilerinin korunmasından sorumlu</li>
          <li><strong>Teknik Önlemler:</strong> Şifreleme, erişim kontrolü gerekli</li>
          <li><strong>İdari Önlemler:</strong> Personel eğitimi ve prosedürler</li>
          <li><strong>Veri İhlali Bildirimi:</strong> 72 saat içinde Kurul'a bildirim</li>
        </ol>
        
        <h3>Bulut Güvenliği Best Practices</h3>
        <p>Bulut tabanlı hukuk yazılımları kullanırken dikkat edilmesi gerekenler:</p>
        <ul>
          <li><strong>End-to-End Şifreleme:</strong> Veriler transit ve rest halinde şifrelenmeli</li>
          <li><strong>Multi-Factor Authentication:</strong> İki faktörlü kimlik doğrulama</li>
          <li><strong>Access Control:</strong> Rol bazlı erişim yetkilendirmesi</li>
          <li><strong>Regular Backups:</strong> Düzenli yedekleme ve kurtarma testleri</li>
          <li><strong>Compliance Certification:</strong> ISO 27001, SOC 2 sertifikaları</li>
        </ul>
        
        <h3>Güvenlik Politikaları</h3>
        <p>Her hukuk bürosu şu politikaları oluşturmalı:</p>
        <ul>
          <li>Veri klasifikasyonu ve işleme prosedürleri</li>
          <li>Personel eğitim programları</li>
          <li>Olay müdahale planları</li>
          <li>Düzenli güvenlik denetimleri</li>
          <li>Üçüncü taraf risk değerlendirmeleri</li>
        </ul>
        
        <h3>Teknolojik Çözümler</h3>
        <p>Modern güvenlik araçları:</p>
        <ul>
          <li><strong>VPN:</strong> Güvenli uzaktan erişim</li>
          <li><strong>DLP:</strong> Veri kaybını önleme sistemleri</li>
          <li><strong>SIEM:</strong> Güvenlik olay yönetimi</li>
          <li><strong>Endpoint Protection:</strong> Uç nokta güvenliği</li>
        </ul>
        
        <p>Sonuç olarak, veri güvenliği sadece teknik bir konu değil, aynı zamanda mesleki etik ve yasal sorumluluk. Avukatların bu konuda bilinçli olması ve gerekli yatırımları yapması, hem müvekkil güvenini korumak hem de yasal yükümlülükleri yerine getirmek açısından şart.</p>
      `
    },
    "3": {
      id: 3,
      title: "Geleceğin Hukuk Bürosu: Dijital Dönüşüm Rehberi",
      excerpt: "Küçük veya büyük fark etmeksizin tüm hukuk büroları için dijitalleşme adımları. Nereden başlamalı, hangi araçları kullanmalı?",
      category: "Hukuk Teknolojisi",
      author: "Av. Ali Yılmaz",
      date: "8 Ocak 2024",
      readTime: "10 dk okuma",
      image: inheritanceLawImage,
      content: `
        <h2>Dijital Dönüşümün Kaçınılmazlığı</h2>
        <p>COVID-19 pandemisi, hukuk sektöründe dijital dönüşümü hızlandırdı. Artık dijitalleşme bir lüks değil, rekabet edebilmek için zorunluluk.</p>
        
        <h3>Dijital Dönüşümün Faydaları</h3>
        <p>Modern hukuk büroları dijitalleşme ile şu avantajları elde ediyor:</p>
        <ul>
          <li><strong>Operasyonel Verimlilik:</strong> %40-60 süre tasarrufu</li>
          <li><strong>Maliyet Azaltımı:</strong> Kağıt, arşiv, insan kaynağı giderlerinde düşüş</li>
          <li><strong>Müvekkil Memnuniyeti:</strong> 7/24 erişim ve şeffaflık</li>
          <li><strong>Rekabet Avantajı:</strong> Hızlı ve kaliteli hizmet</li>
          <li><strong>Uzaktan Çalışma:</strong> Pandemi sonrası hibrit model</li>
        </ul>
        
        <h3>Dönüşüm Roadmap'i</h3>
        
        <h4>1. Durum Analizi (1-2 Hafta)</h4>
        <ul>
          <li>Mevcut süreçlerin analizi</li>
          <li>Personel beceri değerlendirmesi</li>
          <li>Teknoloji altyapısı durumu</li>
          <li>Bütçe ve kaynak planlaması</li>
        </ul>
        
        <h4>2. Temel Araçlar (1-3 Ay)</h4>
        <ul>
          <li><strong>Dava Takip Sistemi:</strong> Manuel dosya takibini dijitalleştirme</li>
          <li><strong>CRM:</strong> Müvekkil ilişkileri yönetimi</li>
          <li><strong>Belge Yönetimi:</strong> Dijital arşiv sistemi</li>
          <li><strong>E-imza:</strong> Yasal geçerliliği olan dijital imza</li>
        </ul>
        
        <h4>3. İleri Teknolojiler (3-6 Ay)</h4>
        <ul>
          <li><strong>AI Destekli Araçlar:</strong> Sözleşme analizi, içtihat arama</li>
          <li><strong>Automation:</strong> Rutin işlerin otomatikleştirilmesi</li>
          <li><strong>Mobile Apps:</strong> Mobil erişim imkanları</li>
          <li><strong>Client Portal:</strong> Müvekkil self-servis platformu</li>
        </ul>
        
        <h4>4. Entegrasyon ve Optimizasyon (6-12 Ay)</h4>
        <ul>
          <li>Sistemler arası entegrasyon</li>
          <li>İş akışı optimizasyonu</li>
          <li>Personel eğitimi ve adaptasyon</li>
          <li>Performans ölçümü ve iyileştirme</li>
        </ul>
        
        <h3>Teknoloji Seçimi Kriterleri</h3>
        <p>Doğru teknoloji seçimi için dikkat edilmesi gerekenler:</p>
        <ul>
          <li><strong>Türkiye Uyumluluğu:</strong> Türk hukuku ve dili desteği</li>
          <li><strong>Güvenlik:</strong> KVKK uyumluluğu ve veri güvenliği</li>
          <li><strong>Kullanım Kolaylığı:</strong> Personelin hızla adapte olabileceği arayüz</li>
          <li><strong>Ölçeklenebilirlik:</strong> Büro büyüdükçe genişleyebilme</li>
          <li><strong>Entegrasyon:</strong> Mevcut sistemlerle uyumluluk</li>
          <li><strong>Destek:</strong> 7/24 teknik destek ve eğitim</li>
        </ul>
        
        <h3>Değişim Yönetimi</h3>
        <p>Dijital dönüşümde en büyük engel insan faktörü. Başarılı değişim için:</p>
        <ul>
          <li><strong>Liderlik:</strong> Üst yönetimin tam desteği</li>
          <li><strong>İletişim:</strong> Açık ve şeffaf bilgilendirme</li>
          <li><strong>Eğitim:</strong> Comprehensive training programları</li>
          <li><strong>Gradual Implementation:</strong> Aşamalı geçiş</li>
          <li><strong>Feedback Loop:</strong> Sürekli geri bildirim ve iyileştirme</li>
        </ul>
        
        <h3>ROI Hesaplama</h3>
        <p>Dijital dönüşümün geri dönüş süresi genellikle 12-18 ay. Faydalar:</p>
        <ul>
          <li>Personel verimliliğinde %30-50 artış</li>
          <li>Kağıt ve arşiv maliyetlerinde %70-80 azalış</li>
          <li>Müvekkil memnuniyetinde %25-40 artış</li>
          <li>Hata oranlarında %60-70 azalış</li>
        </ul>
        
        <h3>Gelecek Trendleri</h3>
        <p>Hukuk teknolojisinde gelecek trendleri:</p>
        <ul>
          <li><strong>Legal AI:</strong> Yapay zeka destekli hukuki analizler</li>
          <li><strong>Blockchain:</strong> Akıllı sözleşmeler ve notarial hizmetler</li>
          <li><strong>Virtual Courts:</strong> Online duruşma sistemleri</li>
          <li><strong>Predictive Analytics:</strong> Dava sonuç tahminleri</li>
        </ul>
        
        <p>Sonuç olarak, dijital dönüşüm sadece teknik bir upgrade değil, iş yapma şeklinin köklü değişimi. Bu dönüşüme erken başlayan hukuk büroları, geleceğin kazananları olacaklar.</p>
      `
    }
  };

  const post = blogPosts[id as keyof typeof blogPosts];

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
      <div className="relative h-96 overflow-hidden">
        <img 
          src={post.image} 
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <Button 
              variant="outline" 
              size="sm" 
              className="mb-4 bg-white/10 border-white/20 text-white hover:bg-white/20"
              onClick={() => navigate('/blog')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Blog'a Dön
            </Button>
            <Badge variant="secondary" className="mb-4">
              {post.category}
            </Badge>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              {post.title}
            </h1>
            <p className="text-lg text-white/90 max-w-3xl mb-6">
              {post.excerpt}
            </p>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <article className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Article Meta */}
          <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b border-border">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <User className="w-4 h-4" />
              <span>{post.author}</span>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>{post.date}</span>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{post.readTime}</span>
            </div>
          </div>

          {/* Article Body */}
          <div 
            className="prose prose-lg max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
          
          {/* Navigation */}
          <div className="mt-12 pt-8 border-t border-border">
            <Button 
              variant="outline" 
              onClick={() => navigate('/blog')}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tüm Blog Yazılarına Dön
            </Button>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogPost;
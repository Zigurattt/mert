import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";
import FeatureCard from "@/components/FeatureCard";
import { FAQ } from "@/components/ui/faq-tabs";
import { Search, Shield, Star, Clock, Users, MessageSquare, CheckCircle, Award, Percent, BarChart3 } from "lucide-react";

const Home = () => {
  const popularSearches = [
    "Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku"
  ];

  const services = [
    "Dava Analizi", "Sözleşme Karşılaştırıcı", "Uyumluluk Denetimi"
  ];

  const features = [
    {
      icon: Search,
      title: "Objektif Avukat Arama",
      description: "Avukatları sadece uzmanlık alanı, şehir ve deneyim gibi somut kriterlere göre arayın. Reklam veya yanıltıcı sıralama olmadan, ihtiyacınıza en uygun profesyonel bulun."
    },
    {
      icon: Shield,
      title: "Güvenli Ödeme Sistemi (Escrow)",
      description: "Hizmet bedeli, iş tamamlanana kadar platformun güvenli hesabında tutulur. Hizmet onayınızla birlikte avukata aktarılır, ödemeli güvence altına alınır."
    },
    {
      icon: MessageSquare,
      title: "Platform İçi Güvenli İletişim",
      description: "Müvekkil neden platformı dışına çıkmasın? Çünkü: Kayıt & görüşme tutanakları eklenebilir (özellikle dolandırıcılık olursa). Fatura & makbuz sistemi platformdan çıkarsa bunları alamaz. Memnuniyet garantisi (puanlama, iade politikası) sadece platform içidir."
    },
    {
      icon: Percent,
      title: "Şeffaf Komisyon Oranı",
      description: "Gizli ücretler yok. Platform, tamamlanan her işlem üzerinden %15'lik standart ve şeffaf bir hizmet bedeli alır. Her şey en başından net."
    },
    {
      icon: Star,
      title: "Nesnel & Reklam Yasaklarına Uyumlu",
      description: "Tüm bilgiler nesnel ve doğrulanmış veriler üzerinden sunulur. Kullanıcılar, avukatların sıralamasını veya profillerini manipüle edemez; reklam yasağına tamamen uyulur. Platform, güvenli ödeme (escrow) ve platform içi iletişim ile hem avukat hem de müvekkil için güvence sağlar."
    },
    {
      icon: BarChart3,
      title: "Serbest Piyasada Fiyatlandırma",
      description: "Avukatlar, hizmet bedellerini serbest piyasa koşullarında kendileri belirler. Bu, rekabeti artırarak size en uygun fiyat ve kalite dengesini bulma imkanı tanır."
    },
  ];

  const faqCategories = {
    "platform": "Platform",
    "lawyers": "Avukatlar",
    "payment": "Ödeme",
    "legal": "Hukuki Süreç"
  };

  const faqData = {
    "platform": [
      {
        question: "Avukatımdan platformu nasıl çalışır?",
        answer: "Avukatımdan, müvekkiller ile baro sicilli avukatları güvenli bir şekilde buluşturan dijital bir platformdur. Şehir, uzmanlık alanı ve deneyim gibi kriterlere göre avukat arayabilir, güvenli ödeme sistemi ile hizmet alabilirsiniz."
      },
      {
        question: "Platformda kayıtlı avukatların güvenilirliği nasıl sağlanıyor?",
        answer: "Tüm avukatlarımız baro sicilli ve doğrulanmış profesyonellerdir. Kimlik ve mesleki belgeler titizlikle kontrol edilir. Ayrıca müvekkil değerlendirmeleri ve platform içi güvenli iletişim sistemi ile şeffaflık sağlanır."
      },
      {
        question: "Platform ücretsiz mi kullanılıyor?",
        answer: "Platform kullanımı ücretsizdir. Sadece avukat hizmetini aldığınızda, tamamlanan işlem üzerinden %15 standart hizmet bedeli alınır. Gizli ücret bulunmamaktadır."
      },
      {
        question: "Avukat arama kriterleri nelerdir?",
        answer: "Şehir, uzmanlık alanı, deneyim yılı, müvekkil değerlendirmeleri ve uygunluk durumu gibi objektif kriterlere göre arama yapabilirsiniz. Reklam veya yanıltıcı sıralama bulunmaz."
      }
    ],
    "lawyers": [
      {
        question: "Avukatımdan'a nasıl avukat olarak katılabilirim?",
        answer: "Baro sicilli avukatlar, kimlik ve mesleki belgelerini yükleyerek başvuru yapabilir. Belgeler doğrulandıktan sonra profil oluşturarak hizmet vermeye başlayabilirsiniz."
      },
      {
        question: "Avukat olarak nasıl fiyat belirleyebilirim?",
        answer: "Hizmet bedellerinizi serbest piyasa koşullarında kendiniz belirlersiniz. Bu rekabeti artırır ve müvekkillere en uygun fiyat-kalite dengesini bulma imkanı tanır."
      },
      {
        question: "Müvekkillerle iletişim nasıl sağlanır?",
        answer: "Tüm iletişim platform içinde güvenli mesajlaşma sistemi ile gerçekleşir. Görüşme tutanakları kaydedilebilir ve fatura-makbuz sistemi platform üzerinden yönetilir."
      },
      {
        question: "Avukat olarak hangi destek hizmetlerinden yararlanabilirim?",
        answer: "Dijital dava takibi, otomatik fatura sistemi, müvekkil yönetimi, randevu sistemi ve 7/24 teknik destek hizmetlerinden yararlanabilirsiniz."
      }
    ],
    "payment": [
      {
        question: "Güvenli ödeme sistemi (Escrow) nasıl çalışır?",
        answer: "Hizmet bedeli, iş tamamlanana kadar platformun güvenli hesabında tutulur. Hizmet onayınızla birlikte avukata aktarılır. Bu sistem hem müvekkil hem de avukat için güvence sağlar."
      },
      {
        question: "Hangi ödeme yöntemlerini kullanabilirim?",
        answer: "Kredi kartı, banka kartı, havale/EFT ve dijital cüzdan seçenekleri mevcuttur. Tüm ödemeler 256-bit SSL şifreleme ile korunur."
      },
      {
        question: "Ödeme iade politikası nedir?",
        answer: "Hizmet alınmadan önce ödemenizi iade edebilirsiniz. Hizmet başladıktan sonra iade koşulları, hizmet türü ve ilerleme durumuna göre değerlendirilir."
      },
      {
        question: "Fatura ve makbuz nasıl alınır?",
        answer: "Tüm işlemler için otomatik olarak e-fatura ve e-makbuz düzenlenir. Belgelerinizi hesabınızdan kolayca indirebilirsiniz."
      }
    ],
    "legal": [
      {
        question: "Hukuki sorunumda hangi avukat türüne ihtiyacım var?",
        answer: "Sorunuzun türüne göre (boşanma, ceza, iş hukuku, gayrimenkul vb.) ilgili uzmanlık alanındaki avukatları filtreleyebilirsiniz. Platform, en uygun avukatı bulmanıza yardımcı olur."
      },
      {
        question: "Online danışmanlık güvenli mi?",
        answer: "Evet, tüm online görüşmeler end-to-end şifreleme ile korunur. Görüşme kayıtları güvenli sunucularda saklanır ve sadece taraflar erişebilir."
      },
      {
        question: "Acil hukuki durumlar için hizmet var mı?",
        answer: "7/24 acil hukuki destek hizmeti mevcuttur. Acil durumlar için özel müdahale protokolü ve anında avukat bağlantısı sağlanır."
      },
      {
        question: "Dava süreci nasıl takip edilir?",
        answer: "Dijital dava takibi sistemi ile davanızın her aşamasını real-time olarak takip edebilirsiniz. Otomatik bildirimler ve durum güncellemeleri alırsınız."
      }
    ]
  };


  return (
    <div className="relative">
      <div className="relative">
        {/* Animated Hero Section */}
        <section className="relative">
          <AnimatedHero />
        </section>

        {/* Search Form Section - Seamless transition */}
        <section className="relative py-4 px-4 -mt-16">
          <div className="max-w-6xl mx-auto">
            <SearchForm />
          </div>
        </section>

        {/* Legal Stats Section */}
        <section className="relative py-12 px-4">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl mx-auto">
              <div className="text-center">
                <p className="text-white text-lg font-medium">Baro Sicilli Avukatlar</p>
              </div>
              <div className="text-center">
                <p className="text-white text-lg font-medium">Ödemeniz İki Taraf Onaylayana Kadar Güvende</p>
              </div>
              <div className="text-center">
                <p className="text-white text-lg font-medium">Fiyatlar Önceden Belli, Ek Masraf Yok</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section - Flowing background */}
        <section className="relative py-12 px-4 bg-gradient-to-b from-transparent via-background/5 to-transparent">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Platform Özelliklerimiz
              </h2>
              <p className="text-lg text-[#93C5FD] max-w-3xl mx-auto leading-relaxed">
                Avukatımdan platformu, hukuki ihtiyaçlarınızı karşılamak için tasarlanmış 
                gelişmiş özelliklerle donatılmıştır.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <FeatureCard
                  key={feature.title}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  delay={index * 100}
                />
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <FAQ 
          title="Sıkça Sorulan Sorular"
          subtitle="Merak Ettikleriniz"
          categories={faqCategories}
          faqData={faqData}
          className="mx-4"
        />

        {/* Platform Tabs Section - Enhanced gradients */}
        <PlatformTabs />

        {/* Pricing Section - Seamless flow */}
        <PricingSection />

        {/* About Section - Seamless flow */}
        <AboutSection />

        {/* Blog Section - Seamless flow */}
        <BlogSection />
      </div>
    </div>
  );
};

export default Home;
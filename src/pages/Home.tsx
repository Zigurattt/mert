
import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";
import FeatureCard from "@/components/FeatureCard";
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

  return (
    <div className="relative min-h-screen">
      {/* Animated Hero Section - No background changes */}
      <section className="relative">
        <AnimatedHero />
      </section>

      {/* Search Form Section - Seamless integration */}
      <section className="relative py-8 px-4 -mt-16">
        <div className="max-w-6xl mx-auto">
          <SearchForm />
        </div>
      </section>

      {/* Legal Stats Section - Smooth gradient continuation */}
      <section className="relative py-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl mx-auto">
            <div className="text-center">
              <p className="text-white text-lg font-medium">Sistemdeki tüm avukatlarımız, baro sicil kayıtlarıyla doğrulanır</p>
            </div>
            <div className="text-center">
              <p className="text-white text-lg font-medium">Ödemeniz, her iki taraf onaylayana kadar tamamen güvende.</p>
            </div>
            <div className="text-center">
              <p className="text-white text-lg font-medium">Fiyatlar baştan belli, sürpriz ek masraf yok</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Unified background */}
      <section className="relative py-20 px-4">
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

      {/* Platform Tabs Section - Seamless flow */}
      <section className="relative">
        <PlatformTabs />
      </section>

      {/* Pricing Section - Unified with background */}
      <section id="pricing" className="relative">
        <PricingSection />
      </section>

      {/* About Section - Consistent background */}
      <section className="relative">
        <AboutSection />
      </section>

      {/* Blog Section - Final seamless section */}
      <section className="relative">
        <BlogSection />
      </section>
    </div>
  );
};

export default Home;

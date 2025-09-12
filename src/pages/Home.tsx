
import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";
import MagicBento from "@/components/ui/magic-bento";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import BlurText from "@/components/ui/blur-text";

const Home = () => {
  const popularSearches = [
    "Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku"
  ];

  const services = [
    "Dava Analizi", "Sözleşme Karşılaştırıcı", "Uyumluluk Denetimi"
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

      {/* Case Listing Call-to-Action Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center max-w-7xl mx-auto">
            <div className="mb-12">
              <Link to="/auth">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-legal-gold to-yellow-500 hover:from-yellow-500 hover:to-legal-gold text-black font-semibold px-10 py-5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 text-lg"
                >
                  <Plus className="mr-2 h-6 w-6" />
                  Dava İlanı Oluştur
                </Button>
              </Link>
            </div>
            <div className="max-w-6xl mx-auto px-4">
              <BlurText
                text="Davanızı ilan edin, bütçenizi belirleyin, uzman avukatlardan teklifler alın"
                delay={100}
                animateBy="words"
                direction="top"
                className="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-relaxed tracking-wide text-center"
                stepDuration={0.4}
                highlightWords={['davanızı', 'bütçenizi', 'uzman', 'teklifler']}
              />
            </div>
            <div className="mt-8 text-center">
              <p className="text-xl md:text-2xl text-legal-gold/90 font-medium leading-relaxed">
                <span className="text-yellow-400">Şeffaf fiyatlandırma</span> • <span className="text-yellow-400">Uzman avukatlar</span> • <span className="text-yellow-400">Güvenli ödeme</span>
              </p>
            </div>
          </div>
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

      {/* Features Section - Magic Bento Grid */}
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
          
          <MagicBento 
            textAutoHide={true}
            enableStars={true}
            enableSpotlight={true}
            enableBorderGlow={true}
            enableTilt={false}
            enableMagnetism={true}
            clickEffect={true}
            spotlightRadius={300}
            particleCount={8}
            glowColor="132, 0, 255"
          />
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

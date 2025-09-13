
import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";
import MagicBento from "@/components/ui/magic-bento";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import BlurText from "@/components/ui/blur-text";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const popularSearches = [
    { name: "Boşanma Avukatı", specialization: "Boşanma Hukuku" },
    { name: "Ceza Avukatı", specialization: "Ceza Hukuku" },
    { name: "İcra Avukatı", specialization: "İcra Hukuku" },
    { name: "Bilişim Hukuku", specialization: "Bilişim Hukuku" }
  ];

  const services = [
    { name: "Avukat Arama", path: "/avukat-ara" },
    { name: "Dava İlanı", path: "caseListing" },
    { name: "Kişileştirilmiş Görüşmeler", path: "/musvekkil-dashboard?tab=meetings" },
    { name: "Escrow Ödeme", path: "/musvekkil-dashboard?tab=payments" }
  ];

  const handleCaseListingClick = () => {
    if (!user) {
      navigate("/auth");
    } else {
      navigate("/musvekkil-dashboard?tab=caseListing");
    }
  };

  const handleSpecializationClick = (specialization: string) => {
    navigate(`/avukat-ara?specialization=${encodeURIComponent(specialization)}`);
  };

  const handleServiceClick = (path: string) => {
    if (path === "caseListing") {
      handleCaseListingClick();
    } else if (path.includes("musvekkil-dashboard")) {
      if (!user) {
        navigate("/auth");
      } else {
        navigate(path);
      }
    } else {
      navigate(path);
    }
  };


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
            <div className="max-w-6xl mx-auto px-4 mb-12">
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
            <div className="mb-12">
              <InteractiveHoverButton 
                text="Dava İlanı Oluştur"
                onClick={handleCaseListingClick}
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

      {/* Popular Specializations Section */}
      <section className="relative py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Popüler Uzmanlık Alanları
            </h2>
            <p className="text-lg text-[#93C5FD] max-w-3xl mx-auto">
              En çok aranan uzmanlık alanlarından birini seçin ve uzman avukatları keşfedin
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {popularSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => handleSpecializationClick(search.specialization)}
                className="bg-white/10 hover:bg-white/20 border border-white/20 hover:border-primary/50 rounded-lg p-4 text-white hover:text-primary transition-all duration-300 backdrop-blur-sm"
              >
                <span className="font-medium">{search.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="relative py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Hizmetlerimiz
            </h2>
            <p className="text-lg text-[#93C5FD] max-w-3xl mx-auto">
              Hukuki süreçlerinizi kolaylaştıran dijital araçlarımız
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {services.map((service, index) => (
              <button
                key={index}
                onClick={() => handleServiceClick(service.path)}
                className="bg-gradient-to-br from-primary/20 to-purple-600/20 hover:from-primary/30 hover:to-purple-600/30 border border-primary/30 hover:border-primary/50 rounded-xl p-6 text-white transition-all duration-300 backdrop-blur-sm group"
              >
                <div className="text-center">
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {service.name}
                  </h3>
                  <p className="text-white/80 text-sm">
                    {service.name === "Avukat Arama" && "Size uygun uzman avukatları keşfedin ve randevu alın"}
                    {service.name === "Dava İlanı" && "Davanızı ilan edin, bütçenizi belirleyin, teklifler alın"}
                    {service.name === "Kişileştirilmiş Görüşmeler" && "Avukatınızla güvenli video görüşmeler yapın"}
                    {service.name === "Escrow Ödeme" && "Ödemeniz iki taraf tarafından onaylanınca aktarılır"}
                  </p>
                </div>
              </button>
            ))}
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

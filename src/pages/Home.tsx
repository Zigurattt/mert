import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { HowItWorks } from "@/components/ui/how-it-works";
import { TextRevealByWord } from "@/components/ui/text-reveal";
import { TextColor } from "@/components/ui/text-color";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleCaseListingClick = () => {
    if (!user) {
      navigate("/auth");
    } else {
      navigate("/musvekkil-dashboard?tab=caseListing");
    }
  };

  return (
    <MeshGradientBackground>
      <div className="relative min-h-screen">
        {/* Hero Section */}
        <section className="relative">
          <AnimatedHero />
        </section>

        {/* Search Form Section */}
        <section className="relative py-8 px-4 -mt-16">
          <div className="max-w-6xl mx-auto">
            <SearchForm />
          </div>
        </section>

        {/* Case Listing CTA with Text Reveal */}
        <section className="relative">
          <TextRevealByWord 
            text="Davanızı ilan edin. Bütçenizi belirleyin, uzman avukatlardan teklifler alın. Şeffaf fiyatlandırma, güvenli ödeme sistemi ile haklarınızı koruyun."
            className="h-[150vh]"
          />
        </section>

        {/* Case Process Steps */}
        <section className="relative py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <TextColor words={["İlan Et.", "Değerlendir.", "Yönet."]} />
            <div className="text-center mt-8">
              <Button 
                onClick={handleCaseListingClick}
                size="lg"
                className="bg-foreground text-background hover:bg-foreground/90 font-medium"
              >
                <Plus className="w-4 h-4 mr-2" />
                Dava İlanı Oluştur
              </Button>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="relative py-16 px-4 border-y border-border">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <p className="text-muted-foreground text-sm">Baro sicil kayıtlarıyla doğrulanmış avukatlar</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-sm">Escrow sistemi ile güvenli ödeme</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-sm">Şeffaf fiyatlandırma, sürpriz masraf yok</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="relative">
          <HowItWorks />
        </section>

        {/* Platform Tabs */}
        <section className="relative">
          <PlatformTabs />
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="relative">
          <PricingSection />
        </section>

        {/* About Section */}
        <section className="relative">
          <AboutSection />
        </section>

        {/* Blog Section */}
        <section className="relative">
          <BlogSection />
        </section>
      </div>
    </MeshGradientBackground>
  );
};

export default Home;

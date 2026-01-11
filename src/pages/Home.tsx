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
import AnimatedText from "@/components/ui/animated-text";
import { HowItWorks } from "@/components/ui/how-it-works";
import { useLanguage } from "@/contexts/LanguageContext";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const handleCaseListingClick = () => {
    if (!user) {
      navigate("/auth");
    } else {
      navigate("/musvekkil-dashboard?tab=caseListing");
    }
  };

  return (
    <MeshGradientBackground>
      <div className="relative min-h-screen pt-16">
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

        {/* Case Listing CTA */}
        <section className="relative py-20 px-4">
          <div className="container mx-auto text-center max-w-3xl">
            <AnimatedText 
              text={t('home.caseListing.title')}
              className="text-3xl md:text-4xl font-semibold text-foreground mb-6"
              animationType="letters"
              staggerDelay={0.05}
              duration={0.6}
            />
            <AnimatedText 
              text={t('home.caseListing.subtitle')}
              className="text-lg text-muted-foreground mb-8"
              animationType="words"
              staggerDelay={0.08}
              delay={0.3}
              duration={0.5}
            />
            <Button 
              onClick={handleCaseListingClick}
              size="lg"
              className="bg-foreground text-background hover:bg-foreground/90 font-medium"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t('home.caseListing.button')}
            </Button>
          </div>
        </section>

        {/* Stats Section */}
        <section className="relative py-16 px-4 border-y border-border">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <p className="text-muted-foreground text-sm">{t('home.stats.verified')}</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-sm">{t('home.stats.escrow')}</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-sm">{t('home.stats.transparent')}</p>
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

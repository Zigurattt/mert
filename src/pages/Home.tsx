import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PricingSection from "@/components/PricingSection";
import BlogSection from "@/components/BlogSection";
import AboutSection from "@/components/AboutSection";
import CaseListingHero from "@/components/CaseListingHero";
import { HowItWorks } from "@/components/ui/how-it-works";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import AnimatedText from "@/components/ui/animated-text";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageTour } from "@/components/PageTour";
import UrgentConsultationCTA from "@/components/UrgentConsultationCTA";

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
      <PageTour pageKey="homepage" />
      <div data-tour="homepage-welcome" className="relative min-h-screen pt-12 sm:pt-14 md:pt-16 pb-20 lg:pb-0 space-y-0">
        {/* Hero Section */}
        <section className="relative">
          <AnimatedHero />
        </section>

        {/* Search Form Section */}
        <section data-tour="homepage-search" className="relative py-4 sm:py-6 md:py-8 px-3 sm:px-4 -mt-8 sm:-mt-12 md:-mt-16">
          <div className="max-w-6xl mx-auto">
            <SearchForm />
          </div>
        </section>

        {/* Urgent/VIP Consultation CTA */}
        <UrgentConsultationCTA />

        {/* Case Listing CTA */}
        <section data-tour="homepage-case-cta" className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4">
          <div className="container mx-auto text-center max-w-3xl">
            <AnimatedText 
              text={t('home.caseListing.title')}
              className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground mb-4 sm:mb-6 px-2"
              animationType="letters"
              staggerDelay={0.05}
              duration={0.6}
            />
            <AnimatedText 
              text={t('home.caseListing.subtitle')}
              className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 sm:mb-8 px-2"
              animationType="words"
              staggerDelay={0.08}
              delay={0.3}
              duration={0.5}
            />
            <Button 
              onClick={handleCaseListingClick}
              size="lg"
              className="bg-foreground text-background hover:bg-foreground/90 font-medium text-sm sm:text-base"
            >
              <Plus className="w-4 h-4 mr-2" />
              {t('home.caseListing.button')}
            </Button>
          </div>
        </section>

        {/* Stats Section */}
        <section className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4 border-y border-border/50">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <p className="text-muted-foreground text-xs sm:text-sm">{t('home.stats.verified')}</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-xs sm:text-sm">{t('home.stats.escrow')}</p>
              </div>
              <div className="text-center">
                <p className="text-muted-foreground text-xs sm:text-sm">{t('home.stats.transparent')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="relative">
          <AboutSection />
        </section>

        {/* How It Works Section */}
        <section className="relative">
          <HowItWorks />
        </section>

        {/* Case Listing Hero */}
        <section className="relative">
          <CaseListingHero />
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="relative">
          <PricingSection />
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

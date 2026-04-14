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
      <div className="relative min-h-screen pt-12 sm:pt-14 md:pt-16 pb-20 lg:pb-0">
        {/* Hero Section */}
        <section className="relative">
          <AnimatedHero />
        </section>

        {/* Search Form Section */}
        <section className="relative py-4 sm:py-6 md:py-8 px-3 sm:px-4 -mt-8 sm:-mt-12 md:-mt-16">
          <div className="max-w-6xl mx-auto">
            <SearchForm />
          </div>
        </section>

        {/* Case Listing Hero */}
        <section className="relative">
          <CaseListingHero />
        </section>

        {/* Urgent/VIP Consultation CTA */}
        <UrgentConsultationCTA />



        {/* About Section */}
        <section className="relative">
          <AboutSection />
        </section>

        {/* How It Works Section */}
        <section className="relative">
          <HowItWorks />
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

import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PricingSection from "@/components/PricingSection";
import BlogSection from "@/components/BlogSection";
import { HowItWorks } from "@/components/ui/how-it-works";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import PlatformShowcase from "@/components/PlatformShowcase";

const Home = () => {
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

        {/* Platform Showcase (Faz 8 — tek "danışmanlık talebi" anlatısı) */}
        <section className="relative">
          <PlatformShowcase />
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

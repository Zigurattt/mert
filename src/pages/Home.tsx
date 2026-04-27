import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PricingSection from "@/components/PricingSection";
import BlogSection from "@/components/BlogSection";
import { HowItWorks } from "@/components/ui/how-it-works";

import PlatformShowcase from "@/components/PlatformShowcase";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

const Home = () => {
  return (
    <div className="bg-background">
      <div className="relative min-h-screen pt-12 sm:pt-14 md:pt-16 pb-20 lg:pb-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 space-y-6 md:space-y-8">

          {/* Hero Section */}
          <section className="relative border border-foreground rounded-lg overflow-hidden bg-background">
            <AnimatedHero />
          </section>

          {/* Search Form Section */}
          <section className="relative border border-foreground rounded-lg overflow-hidden bg-background py-6 sm:py-8 md:py-10 px-3 sm:px-4">
            <div className="max-w-6xl mx-auto space-y-4">
              <SearchForm />
              {/* Ücretsiz Hukuki Yol Haritası CTA */}
              <div className="flex justify-center">
                <Link to="/hukuki-yol-haritasi">
                  <Button size="lg" variant="outline" className="gap-2 border-foreground hover:bg-foreground/5 shadow-md">
                    <Sparkles className="w-4 h-4 text-foreground" />
                    <span>Sorununuzu anlatın, ücretsiz yol haritası alın</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </section>

          {/* Platform Showcase */}
          <section className="relative border border-foreground rounded-lg overflow-hidden bg-background">
            <PlatformShowcase />
          </section>

          {/* How It Works Section */}
          <section className="relative border border-foreground rounded-lg overflow-hidden bg-background">
            <HowItWorks />
          </section>

          {/* Pricing Section */}
          <section id="pricing" className="relative border border-foreground rounded-lg overflow-hidden bg-background">
            <PricingSection />
          </section>

          {/* Blog Section */}
          <section className="relative border border-foreground rounded-lg overflow-hidden bg-background">
            <BlogSection />
          </section>

        </div>
      </div>
    </div>
  );
};

export default Home;

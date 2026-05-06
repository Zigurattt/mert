import SearchForm from "@/components/SearchForm";
import { AnimatedHero } from "@/components/ui/animated-hero";
import PricingSection from "@/components/PricingSection";
import BlogSection from "@/components/BlogSection";
import { HowItWorks } from "@/components/ui/how-it-works";

import InteractiveDemoShowcase from "@/components/home/InteractiveDemoShowcase";
import DocumentAutomationShowcase from "@/components/home/DocumentAutomationShowcase";
import PlatformShowcase from "@/components/PlatformShowcase";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

const Home = () => {
  return (
    <div className="bg-background">
      <div className="relative min-h-screen pt-12 sm:pt-14 md:pt-16 pb-20 lg:pb-0">
        {/* Hero Section */}
        <section className="relative">
          <AnimatedHero />
        </section>

        {/* Search Form Section */}
        <section className="relative py-4 sm:py-6 md:py-8 px-3 sm:px-4 -mt-8 sm:-mt-12 md:-mt-16">
          <div className="max-w-6xl mx-auto space-y-4">
            <SearchForm />
            {/* Ücretsiz Hukuki Yol Haritası CTA */}
            <div className="flex justify-center">
              <Link to="/hukuki-yol-haritasi">
                <Button size="lg" variant="outline" className="sm:px-8 px-[3px] gap-2 border-foreground/30 hover:border-foreground hover:bg-foreground/5 shadow-md">
                  <Sparkles className="w-4 h-4 text-foreground" />
                  <span>Sorununuzu anlatın, ücretsiz yol haritası alın</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Demo — Avukat / Müvekkil rol seçimli, tıklanabilir sidebar + açıklama pop-up'lı canlı önizleme */}
        <section className="relative">
          <InteractiveDemoShowcase />
        </section>

        {/* Otomatik Belge Üretim Sistemi vitrin */}
        <section className="relative">
          <DocumentAutomationShowcase />
        </section>

        {/* Elegant divider between Cinematic hero and Platform Showcase */}
        <div className="relative mx-auto max-w-5xl px-6 py-8 sm:py-12">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-bordo/30 to-transparent" />
        </div>

        {/* Platform Showcase — interactive role-based deep dive */}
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
    </div>
  );
};

export default Home;

import SearchForm from "@/components/SearchForm";
import { Button } from "@/components/ui/button";
import SplineBackground from "@/components/SplineBackground";
import HeroStats from "@/components/HeroStats";
import PlatformShowcase from "@/components/PlatformShowcase";
import TechStack from "@/components/TechStack";
import CTASection from "@/components/CTASection";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";

const Home = () => {
  const popularSearches = [
    "Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku"
  ];

  const services = [
    "Dava Analizi", "Sözleşme Karşılaştırıcı", "Uyumluluk Denetimi"
  ];


  return (
    <div className="min-h-screen bg-background relative">
      <SplineBackground />
      
      {/* Enhanced Hero Section */}
      <section className="relative pt-20 pb-16 px-4">
        <div className="container mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-full text-sm font-medium text-primary mb-8 backdrop-blur-sm">
            ✨ Türkiye'nin En Güvenilir Avukat Bulma Platformu
          </div>

          {/* Main Heading with enhanced styling */}
          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-8 leading-tight">
            <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
              Doğru Avukatı
            </span>
            <br />
            <span className="text-primary">Güvenle Bulun</span>
          </h1>

          {/* Enhanced Subtitle */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed">
            Yapay zeka destekli algoritma ile şehir, uzmanlık alanı ve deneyim yılına göre filtreleyip, 
            size en uygun hukuk profesyoneline <span className="text-primary font-semibold">milisaniyeler içinde</span> ulaşın.
          </p>

          {/* Search Form */}
          <SearchForm />

          {/* Popular Searches */}
          <div className="mt-8">
            <p className="text-sm text-muted-foreground mb-4">
              <strong>Popüler Aramalar:</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {popularSearches.map((search) => (
                <Button
                  key={search}
                  variant="ghost"
                  size="sm"
                  className="text-primary hover:bg-primary/10 border border-primary/20 hover:scale-105 transition-all duration-200"
                >
                  {search}
                </Button>
              ))}
            </div>
          </div>

          {/* AI Services Banner with enhanced styling */}
          <div className="mt-16 p-6 bg-gradient-to-r from-secondary/50 to-accent/30 rounded-2xl backdrop-blur-sm border border-border/50">
            <p className="text-sm text-muted-foreground mb-4">
              <span className="inline-flex items-center">
                🤖 <strong className="ml-2 text-foreground">Avukatlarımız İçin Yapay Zeka Araçlarımız:</strong>
              </span>
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {services.map((service) => (
                <span
                  key={service}
                  className="inline-flex items-center px-4 py-2 bg-background/80 text-foreground rounded-full text-sm font-medium border border-border/50 hover:scale-105 transition-all duration-200"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Hero Stats */}
      <HeroStats />

      {/* Platform Showcase */}
      <PlatformShowcase />

      {/* Tech Stack */}
      <TechStack />

      {/* Platform Features (moved down) */}
      <PlatformTabs />

      {/* CTA Section */}
      <CTASection />

      {/* Pricing Section */}
      <PricingSection />

      {/* About Section */}
      <AboutSection />

      {/* Blog Section */}
      <BlogSection />
    </div>
  );
};

export default Home;
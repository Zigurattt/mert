import SearchForm from "@/components/SearchForm";
import { Button } from "@/components/ui/button";
import SplineBackground from "@/components/SplineBackground";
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
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4">
        <div className="container mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-sm font-medium text-primary mb-8">
            Türkiye'nin Avukat Bulma Platformu
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Doğru Avukatı Güvenle Bulun
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Şehir, uzmanlık alanı ve deneyim yılına göre filtreleyip, size en uygun hukuk 
            profesyoneline kolayca ulaşın. Şeffaf, objektif ve güvenli.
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
                  className="text-primary hover:bg-primary/10 border border-primary/20"
                >
                  {search}
                </Button>
              ))}
            </div>
          </div>

          {/* AI Services Banner */}
          <div className="mt-12">
            <p className="text-sm text-muted-foreground mb-4">
              <span className="inline-flex items-center">
                🤖 <strong className="ml-2">Avukatlarımız İçin Yapay Zeka Araçlarımız:</strong>
              </span>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {services.map((service) => (
                <span
                  key={service}
                  className="inline-flex items-center px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Platform Tabs Section */}
      <PlatformTabs />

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
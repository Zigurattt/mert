import SearchForm from "@/components/SearchForm";
import { Button } from "@/components/ui/button";
import SplineBackground from "@/components/SplineBackground";
import LawyerCard from "@/components/LawyerCard";
import PlatformTabs from "@/components/PlatformTabs";
import PricingSection from "@/components/PricingSection";
import AboutSection from "@/components/AboutSection";
import BlogSection from "@/components/BlogSection";
import { Filter } from "lucide-react";

const Home = () => {
  const popularSearches = [
    "Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku"
  ];

  const services = [
    "Dava Analizi", "Sözleşme Karşılaştırıcı", "Uyumluluk Denetimi"
  ];

  const sampleLawyers = [
    {
      name: "Av. Ayşe Yılmaz",
      experience: "12 Yıl Deneyim",
      location: "İstanbul",
      status: "available" as const,
      barAssociation: "İstanbul Barosu",
      university: "İstanbul Üniversitesi Hukuk Fakültesi",
      completedCases: 152,
      specializations: ["Aile Hukuku", "Miras Hukuku"],
      price: "2000 TL",
      consultationType: "Online Görüşme",
      profileImage: "/lovable-uploads/4fa14f14-280e-4ce1-990a-58d0e26e49db.png"
    },
    {
      name: "Av. Mehmet Kaya",
      experience: "8 Yıl Deneyim",
      location: "Ankara",
      status: "busy" as const,
      barAssociation: "Ankara Barosu",
      university: "Ankara Üniversitesi Hukuk Fakültesi",
      completedCases: 89,
      specializations: ["Ceza Hukuku", "Bilişim Hukuku"],
      price: "1200 TL",
      consultationType: "Yalnızca Ofiste",
      profileImage: "/lovable-uploads/117bb82a-1897-4b15-ac02-4655efbc8007.png"
    },
    {
      name: "Av. Fatma Demir",
      experience: "15 Yıl Deneyim",
      location: "İzmir",
      status: "available" as const,
      barAssociation: "İzmir Barosu",
      university: "Dokuz Eylül Üniversitesi Hukuk Fakültesi",
      completedCases: 210,
      specializations: ["Ticaret Hukuku", "Şirketler Hukuku"],
      price: "3000 TL",
      consultationType: "Online Görüşme",
      profileImage: "/lovable-uploads/3d595b29-6f7d-4c01-b924-da7b798bd2a1.png"
    }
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

      {/* Lawyer Search Results Section */}
      <section className="py-16 px-4 bg-background">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Avukat Arama Sonuçları
            </h2>
            <p className="text-lg text-muted-foreground">
              Kriterlerinize uygun hukuk profesyonellerini keşfedin.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 justify-center mb-8">
            <div className="flex items-center gap-4">
              <select className="px-4 py-2 border border-border rounded-lg bg-background">
                <option>Uzmanlık Alanı - Tümü</option>
              </select>
              <select className="px-4 py-2 border border-border rounded-lg bg-background">
                <option>Şehir - Tümü</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Tüm Filtreler
              </Button>
              <Button className="bg-primary text-primary-foreground">
                <Filter className="w-4 h-4 mr-2" />
                Filtrele
              </Button>
            </div>
          </div>

          {/* Lawyer Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sampleLawyers.map((lawyer) => (
              <LawyerCard key={lawyer.name} {...lawyer} />
            ))}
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
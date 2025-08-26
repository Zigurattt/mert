import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeatureCard from "@/components/FeatureCard";
import { Search, Shield, Star, Clock, Users, MessageSquare, CheckCircle, Award } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: Search,
      title: "Akıllı Arama",
      description: "Uzmanlık alanı, konum ve deneyim yılına göre filtreleme ile size en uygun avukatı bulun."
    },
    {
      icon: Shield,
      title: "Güvenli Platform",
      description: "Tüm avukatlarımız kimlik doğrulaması ve baro kaydı kontrolünden geçer."
    },
    {
      icon: Star,
      title: "Değerlendirme Sistemi",
      description: "Gerçek müvekkil yorumları ve puanlamalarıyla şeffaf değerlendirme sistemi."
    },
    {
      icon: Clock,
      title: "7/24 Destek",
      description: "Hukuki acil durumlarınız için 7 gün 24 saat destek hizmeti."
    },
    {
      icon: Users,
      title: "Uzman Avukatlar",
      description: "Her alanda uzmanlaşmış binlerce avukat arasından seçim yapın."
    },
    {
      icon: MessageSquare,
      title: "Anlık İletişim",
      description: "Avukatlarla anlık mesajlaşma ve görüntülü görüşme imkanı."
    },
    {
      icon: CheckCircle,
      title: "Doğrulanmış Profiller",
      description: "Tüm avukat profillerinde diploma, sertifika ve deneyim doğrulaması."
    },
    {
      icon: Award,
      title: "Kalite Garantisi",
      description: "Memnuniyet garantili hizmet. Memnun kalmazsanız ücret iadesi."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Platform Özelliklerimiz
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Avukatımdan platformu, hukuki ihtiyaçlarınızı karşılamak için tasarlanmış 
            gelişmiş özelliklerle donatılmıştır.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={index * 100}
              />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Features;
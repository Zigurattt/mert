import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeatureCard from "@/components/FeatureCard";
import { Search, Shield, Star, MessageSquare, Percent, BarChart3 } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: Search,
      title: "Objektif Avukat Arama",
      description: "Avukatları sadece uzmanlık alanı, şehir ve deneyim gibi somut kriterlere göre arayın. Reklam veya yanıltıcı sıralama olmadan, ihtiyacınıza en uygun profesyonel bulun."
    },
    {
      icon: Shield,
      title: "Güvenli Ödeme Sistemi (Escrow)",
      description: "Hizmet bedeli, iş tamamlanana kadar platformun güvenli hesabında tutulur. Hizmet onayınızla birlikte avukata aktarılır, ödemeli güvence altına alınır."
    },
    {
      icon: MessageSquare,
      title: "Platform İçi Güvenli İletişim",
      description: "Müvekkil neden platformı dışına çıkmasın? Çünkü: Kayıt & görüşme tutanakları eklenebilir (özellikle dolandırıcılık olursa). Fatura & makbuz sistemi platformdan çıkarsa bunları alamaz. Memnuniyet garantisi (puanlama, iade politikası) sadece platform içidir."
    },
    {
      icon: Percent,
      title: "Şeffaf Komisyon Oranı",
      description: "Gizli ücretler yok. Platform, tamamlanan her işlem üzerinden %15'lik standart ve şeffaf bir hizmet bedeli alır. Her şey en başından net."
    },
    {
      icon: Star,
      title: "Nesnel & Reklam Yasaklarına Uyumlu",
      description: "Tüm bilgiler nesnel ve doğrulanmış veriler üzerinden sunulur. Kullanıcılar, avukatların sıralamasını veya profillerini manipüle edemez; reklam yasağına tamamen uyulur. Platform, güvenli ödeme (escrow) ve platform içi iletişim ile hem avukat hem de müvekkil için güvence sağlar."
    },
    {
      icon: BarChart3,
      title: "Serbest Piyasada Fiyatlandırma",
      description: "Avukatlar, hizmet bedellerini serbest piyasa koşullarında kendileri belirler. Bu, rekabeti artırarak size en uygun fiyat ve kalite dengesini bulma imkanı tanır."
    },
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
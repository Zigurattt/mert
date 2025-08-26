import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PricingPlans = () => {
  const plans = [
    {
      name: "Temel",
      price: "9.990",
      originalPrice: "11.988",
      period: "/yıl",
      savings: "2 Ay Ücretsiz!",
      description: "Platforma yeni başlayanlar için ideal başlangıç.",
      features: [
        "Profil oluşturma ve yayınlama",
        "Doğrulanmış avukat rozeti",
        "Maks. 3 hizmet listeleme",
        "Toplam 10.000 TL'ye kadar hizmet bedeli",
        "Platform içi temel mesajlaşma"
      ],
      buttonText: "Temel Planı Seç",
      popular: false
    },
    {
      name: "Profesyonel",
      price: "49.990",
      originalPrice: "59.988",
      period: "/yıl",
      savings: "Yıllık -10.000 TL tasarruf edin!",
      description: "Büyüyen bürolar ve daha fazla müvekkile ulaşmak isteyenler için.",
      features: [
        "Temel Paketteki her şey",
        "Maks. 10 hizmet listeleme",
        "Toplam 65.000 TL'ye kadar hizmet bedeli",
        "Dosya paylaşımı ve görüntülü görüşme",
        "Doküman Oluşturucu'ya erişim",
        "Emsal Karar Arama'ya erişim"
      ],
      buttonText: "Profesyonel Planı Seç",
      popular: true
    },
    {
      name: "Premium",
      price: "99.990",
      originalPrice: "119.988",
      period: "/yıl",
      savings: "Yıllık -20.000 TL tasarruf edin!",
      description: "Tüm özelliklere sınırsız erişim ve maksimum görünürlük.",
      features: [
        "Profesyonel Paketteki her şey",
        "Sınırsız hizmet listeleme",
        "Hizmet bedeli limiti yok",
        "Yapay Zeka Asistanı'na tam erişim",
        "Sözleşme Karşılaştırıcı'ya erişim",
        "Öncelikli destek"
      ],
      buttonText: "Premium Planı Seç",
      popular: false
    },
    {
      name: "Kurumsal",
      price: "Özel",
      description: "Büyük hukuk büroları ve özel ihtiyaçları olan ekipler için.",
      features: [
        "Premium paketteki her şey",
        "Çoklu kullanıcı ve ekip yönetimi",
        "Özelleştirilmiş entegrasyonlar (API)",
        "Detaylı raporlama ve analiz",
        "Özel müşteri temsilcisi"
      ],
      buttonText: "Bize Ulaşın",
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center space-x-4 mb-6">
            <Badge variant="outline" className="text-sm">Aylık</Badge>
            <Badge className="bg-primary text-primary-foreground text-sm">
              Yıllık
              <span className="ml-1 bg-red-500 text-white px-1 rounded text-xs">
                Tasarruf Edin
              </span>
            </Badge>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Abonelik Paketleri
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Size en uygun paketi seçin ve hemen avukatlık hizmetlerinizi sunmaya başlayın.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <Card key={plan.name} className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-3 py-1">
                    En Popüler
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-sm min-h-[40px]">
                  {plan.description}
                </CardDescription>
                
                <div className="mt-4">
                  {plan.price !== "Özel" ? (
                    <>
                      <div className="text-3xl font-bold text-foreground">
                        {plan.price}₺
                        <span className="text-base font-normal text-muted-foreground">
                          {plan.period}
                        </span>
                      </div>
                      {plan.originalPrice && (
                        <div className="text-sm text-muted-foreground line-through">
                          {plan.originalPrice}₺
                        </div>
                      )}
                      {plan.savings && (
                        <div className="text-sm font-medium text-primary mt-1">
                          {plan.savings}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-3xl font-bold text-foreground">Özel</div>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  className={`w-full ${
                    plan.popular 
                      ? 'bg-primary hover:bg-primary/90' 
                      : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                  }`}
                >
                  {plan.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="text-center mt-12">
          <h2 className="text-2xl font-bold text-foreground mb-4">Avukatımdan</h2>
          <p className="text-muted-foreground mb-4">
            İhtiyacınız olan doğru avukatı bulmanın en güvenilir ve 
            kolay yolu.
          </p>
          <p className="text-sm text-muted-foreground">
            <strong>Hakkımızda:</strong> İhtiyacınız olan doğru avukatı bulmanın en güvenilir ve kolay yolu.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PricingPlans;
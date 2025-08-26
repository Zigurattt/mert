import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const PricingSection = () => {
  const plans = [
    {
      name: "Temel",
      description: "Platforma yeni başlayanlar için ideal başlangıç.",
      price: "9.990₺",
      period: "/yıl",
      originalPrice: "11.988₺",
      discount: "2 Ay Ücretsiz!",
      features: [
        "Profil oluşturma ve yayınlama",
        "Doğrulanmış avukat rozeti",
        "Maks. 3 hizmet listeleme",
        "Toplam 10.000 TL'ye kadar hizmet bedeli",
        "Platform içi temel mesajlaşma"
      ],
      buttonText: "Temel Planı Seç",
      buttonVariant: "outline" as const
    },
    {
      name: "Profesyonel",
      description: "Büyüyen bürolar ve daha fazla müvekkile ulaşmak isteyenler için.",
      price: "49.990₺",
      period: "/yıl",
      originalPrice: "59.988₺",
      discount: "Yıllık -10.000 TL tasarruf edin!",
      isPopular: true,
      features: [
        "Temel Paketteki her şey",
        "Maks. 10 hizmet listeleme",
        "Toplam 65.000 TL'ye kadar hizmet bedeli",
        "Dosya paylaşımı ve görüntülü görüşme",
        "Doküman Oluşturucu'ya erişim",
        "Emsal Karar Arama'ya erişim"
      ],
      buttonText: "Profesyonel Planı Seç",
      buttonVariant: "default" as const
    },
    {
      name: "Premium",
      description: "Tüm özelliklere sınırsız erişim ve maksimum görünürlük.",
      price: "99.990₺",
      period: "/yıl",
      originalPrice: "119.988₺",
      discount: "Yıllık -20.000 TL tasarruf edin!",
      features: [
        "Profesyonel Paketteki her şey",
        "Sınırsız hizmet listeleme",
        "Hizmet bedeli limiti yok",
        "Yapay Zeka Asistanı'na tam erişim",
        "Sözleşme Karşılaştırıcı'ya erişim",
        "Öncelikli destek"
      ],
      buttonText: "Premium Planı Seç",
      buttonVariant: "outline" as const
    },
    {
      name: "Kurumsal",
      description: "Büyük hukuk büroları ve özel ihtiyaçları olan ekipler için.",
      price: "Özel",
      period: "",
      features: [
        "Premium paketteki her şey",
        "Çoklu kullanıcı ve ekip yönetimi",
        "Özelleştirilmiş entegrasyonlar (API)",
        "Detaylı raporlama ve analiz",
        "Özel müşteri temsilcisi"
      ],
      buttonText: "Bize Ulaşın",
      buttonVariant: "outline" as const
    }
  ];

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Button variant="ghost" size="sm">Aylık</Button>
            <Button variant="default" size="sm" className="relative">
              Yıllık
              <Badge className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground px-2 py-1 text-xs">
                Tasarruf Edin
              </Badge>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <Card 
              key={plan.name} 
              className={`relative ${plan.isPopular ? 'border-primary shadow-lg scale-105' : ''}`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">En Popüler</Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                
                <div className="mt-4">
                  <div className="text-3xl font-bold">{plan.price}</div>
                  {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
                  {plan.originalPrice && (
                    <div className="text-sm text-muted-foreground line-through">
                      {plan.originalPrice}
                    </div>
                  )}
                  {plan.discount && (
                    <div className="text-sm font-medium text-primary mt-2">
                      {plan.discount}
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className="w-full" 
                  variant={plan.buttonVariant}
                >
                  {plan.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
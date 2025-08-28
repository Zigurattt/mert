import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const PricingSection = () => {
  const [isYearly, setIsYearly] = useState(true);

  const monthlyPlans = [
    {
      name: "Temel",
      description: "Platforma yeni başlayanlar için ideal başlangıç.",
      price: "999₺",
      period: "/ay",
      originalPrice: undefined,
      discount: undefined,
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
      price: "2.999₺",
      period: "/ay",
      originalPrice: undefined,
      discount: undefined,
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
      price: "4.999₺",
      period: "/ay",
      originalPrice: undefined,
      discount: undefined,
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
      originalPrice: undefined,
      discount: undefined,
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

  const yearlyPlans = [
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
      price: "29.990₺",
      period: "/yıl",
      originalPrice: "35.988₺",
      discount: undefined,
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
      price: "49.990₺",
      period: "/yıl",
      originalPrice: "59.988₺",
      discount: undefined,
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

  const currentPlans = isYearly ? yearlyPlans : monthlyPlans;

  return (
    <section id="pricing" className="relative py-12 px-4 bg-gradient-to-b from-transparent via-background/5 to-transparent">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Button 
              variant={!isYearly ? "legal" : "outline"} 
              size="sm"
              onClick={() => setIsYearly(false)}
              className="transition-all duration-300 bg-white/20 backdrop-blur-sm border-legal-gold/30 text-white hover:bg-legal-gold/20"
            >
              Aylık
            </Button>
            <div className="relative">
              <Button 
                variant={isYearly ? "legal" : "outline"} 
                size="sm"
                onClick={() => setIsYearly(true)}
                className="transition-all duration-300 bg-white/20 backdrop-blur-sm border-legal-gold/30 text-white hover:bg-legal-gold/20"
              >
                Yıllık
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentPlans.map((plan, index) => (
            <Card 
              key={plan.name} 
              className={`relative transition-all duration-500 hover:scale-105 bg-white/10 backdrop-blur-md border-legal-gold/30 text-white ${
                plan.isPopular ? 'border-legal-gold shadow-2xl scale-105 bg-white/15' : ''
              }`}
              style={{
                animationDelay: `${index * 0.1}s`,
                animation: 'fade-in 0.6s ease-out forwards'
              }}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-legal-gold text-legal-dark animate-bounce font-bold">En Popüler</Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-xl text-white">{plan.name}</CardTitle>
                <p className="text-sm text-white/70">{plan.description}</p>
                
                <div className="mt-4">
                  <div 
                    className="text-3xl font-bold transition-all duration-500 transform text-legal-gold"
                    key={`${plan.price}-${isYearly}`}
                    style={{
                      animation: 'slide-in 0.5s ease-out forwards'
                    }}
                  >
                    {plan.price}
                  </div>
                  {plan.period && (
                    <span className="text-white/70 transition-opacity duration-300">
                      {plan.period}
                    </span>
                  )}
                  {plan.originalPrice && (
                    <div 
                      className="text-sm text-white/60 line-through transition-all duration-300"
                      style={{
                        animation: 'fade-in 0.8s ease-out forwards'
                      }}
                    >
                      {plan.originalPrice}
                    </div>
                  )}
                  {plan.discount && (
                    <div 
                      className="text-sm font-medium text-legal-gold mt-2 transition-all duration-500"
                      style={{
                        animation: 'slide-up 0.7s ease-out forwards'
                      }}
                    >
                      {plan.discount}
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, featureIndex) => (
                    <li 
                      key={featureIndex} 
                      className="flex items-start gap-2 text-sm transition-all duration-300 hover:text-legal-gold text-white/90"
                      style={{
                        animationDelay: `${(index * 0.1) + (featureIndex * 0.05)}s`,
                        animation: 'slide-in-left 0.4s ease-out forwards'
                      }}
                    >
                      <Check className="w-4 h-4 text-legal-gold mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  className="w-full transition-all duration-300 hover:scale-105 hover:shadow-lg" 
                  variant={plan.buttonVariant}
                >
                  {plan.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        `
      }} />
    </section>
  );
};

export default PricingSection;
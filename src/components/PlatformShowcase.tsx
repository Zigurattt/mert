import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Calendar, MessageCircle, Users, BarChart3, FileText, Video } from "lucide-react";

const PlatformShowcase = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const features = [
    {
      title: "Avukat Dashboard",
      description: "Randevularınızı yönetin, müvekkillerinizle iletişim kurun",
      image: "/lovable-uploads/117bb82a-1897-4b15-ac02-4655efbc8007.png",
      icon: BarChart3,
      category: "Avukatlar İçin",
      highlights: ["Randevu Yönetimi", "Müvekkil İletişimi", "Gelir Analizi"]
    },
    {
      title: "Müvekkil Paneli",
      description: "Avukatınızla kolayca iletişim kurun ve süreçleri takip edin",
      image: "/lovable-uploads/3d595b29-6f7d-4c01-b924-da7b798bd2a1.png",
      icon: Users,
      category: "Müvekkiller İçin",
      highlights: ["Dava Takibi", "Mesajlaşma", "Belge Paylaşımı"]
    },
    {
      title: "Video Görüşme",
      description: "Güvenli video konferans ile online danışmanlık",
      image: "/lovable-uploads/4fa14f14-280e-4ce1-990a-58d0e26e49db.png",
      icon: Video,
      category: "Tüm Kullanıcılar",
      highlights: ["HD Video", "Ekran Paylaşımı", "Kayıt Özelliği"]
    }
  ];

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % features.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + features.length) % features.length);
  };

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 text-sm font-medium">
            Platform Özellikleri
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Sistemi Tanıyın
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Hem avukatlar hem de müvekkiller için tasarlanmış modern, kullanıcı dostu arayüzler ile hukuki süreçlerinizi dijitalleştirin.
          </p>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-background to-muted/50 p-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Content */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <Badge variant="outline" className="text-sm">
                    {features[activeSlide].category}
                  </Badge>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                      {(() => {
                        const IconComponent = features[activeSlide].icon;
                        return <IconComponent className="w-6 h-6 text-primary" />;
                      })()}
                    </div>
                    <h3 className="text-3xl font-bold text-foreground">
                      {features[activeSlide].title}
                    </h3>
                  </div>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {features[activeSlide].description}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                    Öne Çıkan Özellikler
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    {features[activeSlide].highlights.map((highlight, index) => (
                      <div key={highlight} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span className="text-muted-foreground">{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center space-x-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={prevSlide}
                    className="w-10 h-10 rounded-full"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="flex space-x-2">
                    {features.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setActiveSlide(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                          index === activeSlide 
                            ? 'bg-primary scale-125' 
                            : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                        }`}
                      />
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={nextSlide}
                    className="w-10 h-10 rounded-full"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Image */}
              <div className="relative">
                <div className="relative overflow-hidden rounded-xl shadow-2xl">
                  <img
                    src={features[activeSlide].image}
                    alt={features[activeSlide].title}
                    className="w-full h-auto transition-all duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent"></div>
                </div>
                
                {/* Floating elements */}
                <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-full animate-bounce opacity-80"></div>
                <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-gradient-to-br from-accent to-secondary rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformShowcase;
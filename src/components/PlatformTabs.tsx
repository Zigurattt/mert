import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ExpandingCards, CardItem } from "@/components/ui/expanding-cards";
import { 
  Calendar, 
  Users, 
  FileText, 
  MessageSquare, 
  Scale, 
  CreditCard, 
  Search, 
  Star,
  Shield,
  Clock
} from "lucide-react";
import realisticPaymentImage from "@/assets/realistic-payment-tracking.jpg";

const PlatformTabs = () => {
  const lawyerFeatures: CardItem[] = [
    {
      id: "appointment-management",
      title: "Randevu Yönetimi",
      description: "Müşteri randevularınızı kolayca planlayın, düzenleyin ve takip edin. Otomatik hatırlatmalar ve takvim entegrasyonu ile hiç randevu kaçırmayın.",
      imgSrc: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&w=1200",
      icon: <Calendar size={24} />,
      linkHref: "#",
    },
    {
      id: "client-management",
      title: "Müvekkil Yönetimi",
      description: "Tüm müvekkillerinizin bilgilerini güvenli bir şekilde saklayın. Dava geçmişi, belgeler ve iletişim kayıtlarına tek yerden erişin.",
      imgSrc: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=1200",
      icon: <Users size={24} />,
      linkHref: "#",
    },
    {
      id: "document-management",
      title: "Belge Yönetimi",
      description: "Dava dosyalarınızı dijital ortamda organize edin. Belgelerinizi kategorize edin, arayın ve güvenli şekilde paylaşın.",
      imgSrc: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200",
      icon: <FileText size={24} />,
      linkHref: "#",
    },
    {
      id: "secure-communication",
      title: "Güvenli İletişim",
      description: "Müvekkillerinizle platform üzerinden güvenli mesajlaşma. Tüm iletişim kayıtları saklanır ve yasal süreçlerde kullanılabilir.",
      imgSrc: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&w=1200",
      icon: <MessageSquare size={24} />,
      linkHref: "#",
    },
    {
      id: "payment-tracking",
      title: "Ödeme Takibi",
      description: "Escrow sistemi ile güvenli ödemeler. Hizmet tamamlanana kadar ödeme güvende tutulur, şeffaf ücret yapısı.",
      imgSrc: realisticPaymentImage,
      icon: <CreditCard size={24} />,
      linkHref: "#",
    },
    {
      id: "dava-ilani",
      title: "Dava İlanı",
      description: "Davanızı ilan edin, bütçenizi belirleyin ve uzman avukatlardan teklifler alın. Şeffaf süreç, güvenli ödeme.",
      imgSrc: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200",
      icon: <Scale size={24} />,
      linkHref: "#",
    },
    {
      id: "kisilestirilmis-gorusmeler",
      title: "Kişileştirilmiş Görüşmeler",
      description: "Avukatınızla güvenli video görüşmeler yapın. Kayıtlı oturumlar ve yasal süreçte kullanılabilir belgeler.",
      imgSrc: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&w=1200",
      icon: <MessageSquare size={24} />,
      linkHref: "#",
    }
  ];

  const clientFeatures: CardItem[] = [
    {
      id: "lawyer-search",
      title: "Avukat Arama",
      description: "Uzmanlık alanı, konum ve deneyime göre en uygun avukatı bulun. Objektif kriterlerle sıralanan sonuçlar, reklam karışıklığı yok.",
      imgSrc: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200",
      icon: <Search size={24} />,
      linkHref: "#",
    },
    {
      id: "rating-system",
      title: "Değerlendirme Sistemi",
      description: "Geçmiş müvekkillerin objektif değerlendirmelerini inceleyin. Şeffaf puanlama sistemi ile doğru avukatı seçin.",
      imgSrc: "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200",
      icon: <Star size={24} />,
      linkHref: "#",
    },
    {
      id: "secure-payment",
      title: "Escrow Ödeme",
      description: "Escrow sistemi ile ödemeniz güvende. Ödemeniz iki taraf tarafından onaylanınca aktarılır, memnuniyet garantisi.",
      imgSrc: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200",
      icon: <Shield size={24} />,
      linkHref: "#",
    },
    {
      id: "case-tracking",
      title: "Dava Takibi",
      description: "Davanızın ilerleyişini anlık olarak takip edin. Belgeler, duruşma tarihleri ve gelişmeler hakkında bilgi alın.",
      imgSrc: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200",
      icon: <Scale size={24} />,
      linkHref: "#",
    },
    {
      id: "kisilestirilmis-gorusmeler",
      title: "Kişileştirilmiş Görüşmeler",
      description: "Avukatınızla güvenli video görüşmeler yapın. Kayıtlı oturumlar ve hukuki süreçte kullanılabilir belgeler.",
      imgSrc: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200",
      icon: <Clock size={24} />,
      linkHref: "#",
    }
  ];

  return (
    <section className="relative py-12 px-4 bg-gradient-to-br from-legal-gold/5 via-trust-blue/5 to-legal-gold/5 backdrop-blur-sm">
      {/* Enhanced gradient overlay for intense transitions */}
      <div className="absolute inset-0 bg-gradient-to-r from-legal-gold/10 via-transparent via-trust-blue/10 to-legal-gold/10 opacity-50"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-transparent"></div>
      
      <div className="relative container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Platformumuz Her İki Taraf İçin Tasarlandı
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Avukatımdan, hem hukuk profesyonelleri hem de müvekkiller için şeffaf, güvenli ve verimli bir dijital deneyim sunar.
          </p>
        </div>

        <Tabs defaultValue="lawyers" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-white/10 backdrop-blur-md border-legal-gold/30">
            <TabsTrigger value="lawyers">Avukatlarımız İçin</TabsTrigger>
            <TabsTrigger value="clients">Müvekkilerimiz İçin</TabsTrigger>
          </TabsList>
          
          <TabsContent value="lawyers" className="space-y-6">
            <div className="flex w-full flex-col items-center justify-center space-y-8">
              <ExpandingCards items={lawyerFeatures} defaultActiveIndex={0} />
            </div>
          </TabsContent>
          
          <TabsContent value="clients" className="space-y-6">
            <div className="flex w-full flex-col items-center justify-center space-y-8">
              <ExpandingCards items={clientFeatures} defaultActiveIndex={0} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default PlatformTabs;
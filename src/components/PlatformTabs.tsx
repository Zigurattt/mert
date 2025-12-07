import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      description: "Müşteri randevularınızı kolayca planlayın, düzenleyin ve takip edin.",
      imgSrc: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&w=1200",
      icon: <Calendar size={24} />,
      linkHref: "#",
    },
    {
      id: "client-management",
      title: "Müvekkil Yönetimi",
      description: "Tüm müvekkillerinizin bilgilerini güvenli bir şekilde saklayın.",
      imgSrc: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=1200",
      icon: <Users size={24} />,
      linkHref: "#",
    },
    {
      id: "document-management",
      title: "Belge Yönetimi",
      description: "Dava dosyalarınızı dijital ortamda organize edin.",
      imgSrc: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200",
      icon: <FileText size={24} />,
      linkHref: "#",
    },
    {
      id: "secure-communication",
      title: "Güvenli İletişim",
      description: "Müvekkillerinizle platform üzerinden güvenli mesajlaşma.",
      imgSrc: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&w=1200",
      icon: <MessageSquare size={24} />,
      linkHref: "#",
    },
    {
      id: "payment-tracking",
      title: "Ödeme Takibi",
      description: "Escrow sistemi ile güvenli ödemeler.",
      imgSrc: realisticPaymentImage,
      icon: <CreditCard size={24} />,
      linkHref: "#",
    },
    {
      id: "dava-ilani",
      title: "Dava İlanı",
      description: "Davanızı ilan edin, bütçenizi belirleyin.",
      imgSrc: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200",
      icon: <Scale size={24} />,
      linkHref: "#",
    },
  ];

  const clientFeatures: CardItem[] = [
    {
      id: "lawyer-search",
      title: "Avukat Arama",
      description: "Uzmanlık alanı, konum ve deneyime göre en uygun avukatı bulun.",
      imgSrc: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200",
      icon: <Search size={24} />,
      linkHref: "#",
    },
    {
      id: "rating-system",
      title: "Değerlendirme Sistemi",
      description: "Geçmiş müvekkillerin objektif değerlendirmelerini inceleyin.",
      imgSrc: "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200",
      icon: <Star size={24} />,
      linkHref: "#",
    },
    {
      id: "secure-payment",
      title: "Escrow Ödeme",
      description: "Escrow sistemi ile ödemeniz güvende.",
      imgSrc: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200",
      icon: <Shield size={24} />,
      linkHref: "#",
    },
    {
      id: "case-tracking",
      title: "Dava Takibi",
      description: "Davanızın ilerleyişini anlık olarak takip edin.",
      imgSrc: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200",
      icon: <Scale size={24} />,
      linkHref: "#",
    },
    {
      id: "kisilestirilmis-gorusmeler",
      title: "Kişileştirilmiş Görüşmeler",
      description: "Avukatınızla güvenli video görüşmeler yapın.",
      imgSrc: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200",
      icon: <Clock size={24} />,
      linkHref: "#",
    }
  ];

  return (
    <section className="relative py-20 px-4 bg-card/50">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
            Platformumuz Her İki Taraf İçin Tasarlandı
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Avukatımdan, hem hukuk profesyonelleri hem de müvekkiller için şeffaf, güvenli ve verimli bir dijital deneyim sunar.
          </p>
        </div>

        <Tabs defaultValue="lawyers" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-secondary border border-border">
            <TabsTrigger value="lawyers" className="data-[state=active]:bg-background">Avukatlarımız İçin</TabsTrigger>
            <TabsTrigger value="clients" className="data-[state=active]:bg-background">Müvekkilerimiz İçin</TabsTrigger>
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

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
import { useLanguage } from "@/contexts/LanguageContext";

const PlatformTabs = () => {
  const { t } = useLanguage();

  const lawyerFeatures: CardItem[] = [
    {
      id: "appointment-management",
      title: t('platform.appointmentManagement'),
      description: t('platform.appointmentManagement.desc'),
      imgSrc: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?auto=format&fit=crop&w=1200",
      icon: <Calendar size={24} />,
      linkHref: "#",
    },
    {
      id: "client-management",
      title: t('platform.clientManagement'),
      description: t('platform.clientManagement.desc'),
      imgSrc: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=1200",
      icon: <Users size={24} />,
      linkHref: "#",
    },
    {
      id: "document-management",
      title: t('platform.documentManagement'),
      description: t('platform.documentManagement.desc'),
      imgSrc: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200",
      icon: <FileText size={24} />,
      linkHref: "#",
    },
    {
      id: "secure-communication",
      title: t('platform.secureCommunication'),
      description: t('platform.secureCommunication.desc'),
      imgSrc: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?auto=format&fit=crop&w=1200",
      icon: <MessageSquare size={24} />,
      linkHref: "#",
    },
    {
      id: "payment-tracking",
      title: t('platform.paymentTracking'),
      description: t('platform.paymentTracking.desc'),
      imgSrc: realisticPaymentImage,
      icon: <CreditCard size={24} />,
      linkHref: "#",
    },
    {
      id: "dava-ilani",
      title: t('platform.caseListingFeature'),
      description: t('platform.caseListingFeature.desc'),
      imgSrc: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200",
      icon: <Scale size={24} />,
      linkHref: "#",
    },
  ];

  const clientFeatures: CardItem[] = [
    {
      id: "lawyer-search",
      title: t('platform.lawyerSearch'),
      description: t('platform.lawyerSearch.desc'),
      imgSrc: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200",
      icon: <Search size={24} />,
      linkHref: "#",
    },
    {
      id: "rating-system",
      title: t('platform.ratingSystem'),
      description: t('platform.ratingSystem.desc'),
      imgSrc: "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200",
      icon: <Star size={24} />,
      linkHref: "#",
    },
    {
      id: "secure-payment",
      title: t('platform.securePayment'),
      description: t('platform.securePayment.desc'),
      imgSrc: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200",
      icon: <Shield size={24} />,
      linkHref: "#",
    },
    {
      id: "case-tracking",
      title: t('platform.caseTracking'),
      description: t('platform.caseTracking.desc'),
      imgSrc: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200",
      icon: <Scale size={24} />,
      linkHref: "#",
    },
    {
      id: "kisilestirilmis-gorusmeler",
      title: t('platform.personalizedMeetings'),
      description: t('platform.personalizedMeetings.desc'),
      imgSrc: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200",
      icon: <Clock size={24} />,
      linkHref: "#",
    }
  ];

  return (
    <section className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4 bg-card/50">
      <div className="container mx-auto">
        <div className="text-center mb-6 sm:mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground mb-2 sm:mb-4 px-2">
            {t('platform.title')}
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            {t('platform.subtitle')}
          </p>
        </div>

        <Tabs defaultValue="lawyers" className="w-full">
          <TabsList className="grid w-full max-w-xs sm:max-w-md mx-auto grid-cols-2 mb-6 sm:mb-8 bg-secondary border border-border">
            <TabsTrigger value="lawyers" className="data-[state=active]:bg-background text-xs sm:text-sm">{t('platform.forLawyers')}</TabsTrigger>
            <TabsTrigger value="clients" className="data-[state=active]:bg-background text-xs sm:text-sm">{t('platform.forClients')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="lawyers" className="space-y-4 sm:space-y-6">
            <div className="flex w-full flex-col items-center justify-center space-y-4 sm:space-y-8">
              <ExpandingCards items={lawyerFeatures} defaultActiveIndex={0} />
            </div>
          </TabsContent>
          
          <TabsContent value="clients" className="space-y-4 sm:space-y-6">
            <div className="flex w-full flex-col items-center justify-center space-y-4 sm:space-y-8">
              <ExpandingCards items={clientFeatures} defaultActiveIndex={0} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default PlatformTabs;

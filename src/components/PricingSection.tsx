import { Pricing } from "@/components/ui/pricing";
import { useLanguage } from "@/contexts/LanguageContext";

const PricingSection = () => {
  const { t } = useLanguage();

  const pricingPlans = [
    {
      name: t('pricing.basic'),
      price: "999",
      yearlyPrice: "799",
      period: t('pricing.month'),
      features: [
        "Profil oluşturma ve yayınlama",
        "Doğrulanmış avukat rozeti",
        "Maks. 3 hizmet listeleme",
        "Toplam 10.000 TL'ye kadar hizmet bedeli",
        "Platform içi temel mesajlaşma"
      ],
      description: t('pricing.basicDesc'),
      buttonText: t('pricing.selectBasic'),
      href: "/pricing",
      isPopular: false,
    },
    {
      name: t('pricing.professional'),
      price: "2999",
      yearlyPrice: "2399",
      period: t('pricing.month'),
      features: [
        "Temel Paketteki her şey",
        "Maks. 10 hizmet listeleme",
        "Toplam 65.000 TL'ye kadar hizmet bedeli",
        "Dosya paylaşımı ve görüntülü görüşme",
        "Doküman Oluşturucu'ya erişim",
        "Emsal Karar Arama'ya erişim",
        "Öncelikli müşteri desteği"
      ],
      description: t('pricing.professionalDesc'),
      buttonText: t('pricing.selectProfessional'),
      href: "/pricing",
      isPopular: true,
    },
    {
      name: t('pricing.premium'),
      price: "4999",
      yearlyPrice: "3999",
      period: t('pricing.month'),
      features: [
        "Profesyonel Paketteki her şey",
        "Sınırsız hizmet listeleme",
        "Hizmet bedeli limiti yok",
        "Yapay Zeka Asistanı'na tam erişim",
        "Sözleşme Karşılaştırıcı'ya erişim",
        "Öncelikli destek ve danışmanlık"
      ],
      description: t('pricing.premiumDesc'),
      buttonText: t('pricing.selectPremium'),
      href: "/pricing",
      isPopular: false,
    },
  ];

  return (
    <section id="pricing" className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4">
      <Pricing 
        plans={pricingPlans}
        title={t('pricing.title')}
        description={t('pricing.subtitle')}
      />
    </section>
  );
};

export default PricingSection;

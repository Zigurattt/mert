import { Pricing } from "@/components/ui/pricing";

const PricingSection = () => {
  const pricingPlans = [
    {
      name: "Temel",
      price: "999",
      yearlyPrice: "799",
      period: "ay",
      features: [
        "Profil oluşturma ve yayınlama",
        "Doğrulanmış avukat rozeti",
        "Maks. 3 hizmet listeleme",
        "Toplam 10.000 TL'ye kadar hizmet bedeli",
        "Platform içi temel mesajlaşma"
      ],
      description: "Platforma yeni başlayanlar için ideal başlangıç.",
      buttonText: "Temel Planı Seç",
      href: "/pricing",
      isPopular: false,
    },
    {
      name: "Profesyonel",
      price: "2999",
      yearlyPrice: "2399",
      period: "ay",
      features: [
        "Temel Paketteki her şey",
        "Maks. 10 hizmet listeleme",
        "Toplam 65.000 TL'ye kadar hizmet bedeli",
        "Dosya paylaşımı ve görüntülü görüşme",
        "Doküman Oluşturucu'ya erişim",
        "Emsal Karar Arama'ya erişim",
        "Öncelikli müşteri desteği"
      ],
      description: "Büyüyen bürolar ve daha fazla müvekkile ulaşmak isteyenler için.",
      buttonText: "Profesyonel Planı Seç",
      href: "/pricing",
      isPopular: true,
    },
    {
      name: "Premium",
      price: "4999",
      yearlyPrice: "3999",
      period: "ay",
      features: [
        "Profesyonel Paketteki her şey",
        "Sınırsız hizmet listeleme",
        "Hizmet bedeli limiti yok",
        "Yapay Zeka Asistanı'na tam erişim",
        "Sözleşme Karşılaştırıcı'ya erişim",
        "Öncelikli destek ve danışmanlık"
      ],
      description: "Tüm özelliklere sınırsız erişim ve maksimum görünürlük.",
      buttonText: "Premium Planı Seç",
      href: "/pricing",
      isPopular: false,
    },
  ];

  return (
    <section id="pricing" className="relative py-20 bg-gradient-to-b from-transparent via-background/10 to-transparent">
      <Pricing 
        plans={pricingPlans}
        title="Şeffaf ve Adil Fiyatlandırma"
        description="İhtiyacınıza en uygun paketi seçin ve hemen başlayın.\nTüm paketlerde %15 platform komisyonu dahildir."
      />
    </section>
  );
};

export default PricingSection;
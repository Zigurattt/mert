import { Pricing } from "@/components/ui/pricing";
import { useLanguage } from "@/contexts/LanguageContext";

const PricingSection = () => {
  const { t } = useLanguage();

  const pricingPlans = [
    {
      name: "Stajyer / Başlangıç",
      price: "0",
      yearlyPrice: "0",
      period: "ay",
      features: [
        "Profil oluşturma ve yayınlama",
        "Doğrulanmış avukat rozeti",
        "Maks. 3 aktif müvekkil dosyası",
        "500 MB şifreli dosya alanı",
        "Platform içi temel mesajlaşma",
        "Müvekkil buluşturma listesinde yer alma"
      ],
      description: "Sisteme ücretsiz girin, platformun kalitesini bizzat görün.",
      buttonText: "Ücretsiz Başla",
      href: "/auth",
      isPopular: false,
    },
    {
      name: "Profesyonel Avukat",
      price: "1490",
      yearlyPrice: "1250",
      period: "ay",
      features: [
        "Sınırsız aktif müvekkil dosyası",
        "50 GB ultra güvenli şifreli alan",
        "İyzico / PayTR ile taksitli ödeme alma",
        "Müvekkil buluşturma algoritmasında öncelik",
        "Gelişmiş dava takvimi ve hatırlatıcılar",
        "Doküman Oluşturucu & Emsal Karar Arama",
        "Öncelikli müşteri desteği"
      ],
      description: "Platformun değerini görür görmez geçeceğiniz, ana gelir paketimiz.",
      buttonText: "Profesyonel Başla",
      href: "/auth",
      isPopular: true,
    },
    {
      name: "Kurumsal Büro",
      price: "4990",
      yearlyPrice: "4190",
      period: "ay",
      features: [
        "Aynı anda 5 avukat hesabı",
        "Sekreter hesabı (kısıtlı yetki)",
        "200 GB şifreli ortak dosya alanı",
        "Çoklu kullanıcı yönetim paneli",
        "Detaylı gelir / gider raporlaması",
        "API entegrasyonu desteği",
        "Özel müşteri temsilcisi"
      ],
      description: "Büyük hukuk büroları için çok kullanıcılı tam güç.",
      buttonText: "Büronuzu Büyütün",
      href: "/auth",
      isPopular: false,
    },
  ];

  return (
    <section id="pricing" className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4">
      <Pricing
        plans={pricingPlans}
        title="Avukat Abonelik Paketleri"
        description="Platforma ücretsiz girin. Değerini görünce yükseltin.&#10;Müvekkil ödemelerinden komisyon kesilmez — avukatın cebinden 1 kuruş çıkmaz."
      />
    </section>
  );
};

export default PricingSection;

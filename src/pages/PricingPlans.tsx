import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Shield, TrendingUp, Building2, Sparkles, Info } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const TRANSACTION_FEE_RATE = 0.12; // %12

const plans = [
  {
    name: "Stajyer / Başlangıç",
    icon: <Sparkles className="w-5 h-5" />,
    price: null,
    priceLabel: "Ücretsiz",
    yearlyLabel: null,
    savings: null,
    description: "Platforma ücretsiz girin, kaliteyi bizzat görün.",
    features: [
      "Profil oluşturma ve yayınlama",
      "Doğrulanmış avukat rozeti",
      "Maks. 3 aktif müvekkil dosyası",
      "500 MB şifreli dosya alanı",
      "Platform içi temel mesajlaşma",
      "Müvekkil buluşturma listesinde yer alma"
    ],
    excluded: [
      "Taksitli ödeme alma (kısıtlı)",
    ],
    buttonText: "Hemen Üye Ol",
    popular: false,
    color: "border-border",
  },
  {
    name: "Profesyonel Avukat",
    icon: <TrendingUp className="w-5 h-5" />,
    price: 1490,
    priceLabel: "1.490 ₺",
    yearlyLabel: "Yıllık alımda aylık 1.250 ₺",
    savings: "Yılda 2.880 ₺ tasarruf",
    description: "Platformun değerini görür görmez geçeceğiniz ana paket.",
    features: [
      "Sınırsız aktif müvekkil dosyası",
      "50 GB ultra güvenli şifreli dosya alanı",
      "İyzico / PayTR ile taksitli ödeme alma",
      "Müvekkil buluşturma algoritmasında öncelik",
      "Gelişmiş dava takvimi ve hatırlatıcılar",
      "Doküman Oluşturucu & Emsal Karar Arama",
      "Öncelikli müşteri desteği",
    ],
    excluded: [],
    buttonText: "Profesyonel Başla",
    popular: true,
    color: "border-primary",
  },
  {
    name: "Kurumsal Büro",
    icon: <Building2 className="w-5 h-5" />,
    price: 4990,
    priceLabel: "4.990 ₺",
    yearlyLabel: "Yıllık alımda aylık 4.190 ₺",
    savings: "Yılda 9.600 ₺ tasarruf",
    description: "Büyük hukuk büroları için çok kullanıcılı tam güç.",
    features: [
      "Aynı anda 5 avukat hesabı",
      "Sekreter hesabı (kısıtlı yetki — sadece randevu görür)",
      "200 GB şifreli ortak dosya alanı",
      "Çoklu kullanıcı yönetim paneli",
      "Detaylı gelir / gider raporlaması",
      "API entegrasyonu desteği",
      "Özel müşteri temsilcisi",
    ],
    excluded: [],
    buttonText: "Büronuzu Büyütün",
    popular: false,
    color: "border-border",
  },
];

// Transaction fee explainer
const TransactionFeeExplainer = () => (
  <div className="max-w-3xl mx-auto mb-14 p-6 rounded-2xl border border-primary/20 bg-primary/5">
    <div className="flex items-start gap-4">
      <div className="p-2 bg-primary/10 rounded-full mt-0.5">
        <Shield className="w-6 h-6 text-primary" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-foreground mb-1">
          Avukatın Cebinden 1 Kuruş Çıkmaz
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Müvekkil ödeme ekranında hizmet bedeline{" "}
          <strong className="text-foreground">%12 "Güvenli Ödeme ve Dijital Dosya Hizmet Bedeli"</strong>{" "}
          eklenir. Bu bedel; taksitli ödeme altyapısını, AES-256 şifreli dosya güvenliğini,
          emanet sistemini ve 7/24 müvekkil desteğini karşılar.
          <br />
          Avukat belirlediği tutarı <strong className="text-foreground">eksiksiz</strong> alır.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="p-3 bg-background rounded-lg border text-center">
            <p className="text-muted-foreground text-xs">Avukat belirler</p>
            <p className="text-xl font-bold text-foreground mt-1">10.000 ₺</p>
          </div>
          <div className="p-3 bg-background rounded-lg border text-center">
            <p className="text-muted-foreground text-xs">Müvekkil öder</p>
            <p className="text-xl font-bold text-primary mt-1">11.200 ₺</p>
            <p className="text-[10px] text-muted-foreground">(%12 hizmet bedeli dahil)</p>
          </div>
          <div className="p-3 bg-background rounded-lg border text-center">
            <p className="text-muted-foreground text-xs">Avukat alır</p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400 mt-1">10.000 ₺</p>
            <p className="text-[10px] text-muted-foreground">(net, eksiksiz)</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const PricingPlans = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 text-sm px-4 py-1">
            Freemium Model
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Avukat Abonelik Paketleri
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Ücretsiz başlayın, platformun gücünü görünce yükseltin.
          </p>
        </div>

        {/* Transaction fee explainer */}
        <TransactionFeeExplainer />

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`relative flex flex-col ${
                plan.popular
                  ? "border-primary border-2 shadow-xl shadow-primary/10"
                  : plan.color
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1 text-sm">
                    ⭐ En Popüler
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pt-8">
                <div className="flex justify-center mb-2">
                  <div className={`p-2 rounded-full ${plan.popular ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {plan.icon}
                  </div>
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription className="text-sm min-h-[36px]">
                  {plan.description}
                </CardDescription>

                <div className="mt-4">
                  <div className="text-3xl font-bold text-foreground">
                    {plan.priceLabel}
                    {plan.price && (
                      <span className="text-base font-normal text-muted-foreground"> / ay</span>
                    )}
                  </div>
                  {plan.yearlyLabel && (
                    <p className="text-sm text-primary mt-1 font-medium">{plan.yearlyLabel}</p>
                  )}
                  {plan.savings && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      {plan.savings}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex flex-col flex-1">
                <ul className="space-y-3 mb-6 flex-1">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                  {plan.excluded.map((item, index) => (
                    <li key={`ex-${index}`} className="flex items-start gap-2 text-sm opacity-50">
                      <span className="w-4 h-4 mt-0.5 flex-shrink-0 text-center text-xs">✕</span>
                      <span className="text-muted-foreground line-through">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full ${
                    plan.popular
                      ? "bg-primary hover:bg-primary/90 text-primary-foreground"
                      : "bg-secondary hover:bg-secondary/80 text-secondary-foreground"
                  }`}
                  size="lg"
                >
                  {plan.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ note */}
        <div className="max-w-2xl mx-auto mt-12 p-5 rounded-xl border bg-muted/30 flex items-start gap-3">
          <Info className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <p className="text-sm text-muted-foreground">
            Tüm paketlerde yıllık ödeme seçeneği mevcuttur. Kurumsal paket için ihtiyacınıza özel
            teklif almak üzere bize ulaşın. Paket geçişleri ay sonunda otomatik gerçekleşir, ek ücret alınmaz.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PricingPlans;

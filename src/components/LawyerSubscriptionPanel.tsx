import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Zap, Crown, Building2, Lock, Star, ArrowUpCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface LawyerSubscriptionPanelProps {
  lawyerId: string;
}

const PLANS = [
  {
    id: "free",
    name: "Stajyer / Başlangıç",
    price: 0,
    icon: <Star className="h-5 w-5" />,
    color: "border-border",
    features: [
      "3 aktif müvekkil dosyası",
      "500 MB şifreli dosya alanı",
      "Temel mesajlaşma",
      "Avukat profil sayfası",
    ],
    locked: [],
    badge: null,
  },
  {
    id: "pro",
    name: "Profesyonel Avukat",
    price: 1490,
    icon: <Zap className="h-5 w-5 text-primary" />,
    color: "border-primary border-2",
    features: [
      "Sınırsız müvekkil dosyası",
      "50 GB ultra güvenli şifreli alan",
      "İyzico / PayTR taksitli ödeme alma",
      "Öncelikli müvekkil buluşturma",
      "Gelişmiş dava takvimi",
      "Doküman Oluşturucu & Emsal Arama",
      "Öncelikli destek",
    ],
    locked: [],
    badge: "En Popüler",
  },
  {
    id: "enterprise",
    name: "Kurumsal Büro",
    price: 4990,
    icon: <Building2 className="h-5 w-5" />,
    color: "border-border",
    features: [
      "5 avukat hesabı",
      "Sekreter hesabı (kısıtlı yetki)",
      "200 GB ortak alan",
      "Çoklu kullanıcı yönetimi",
      "API entegrasyonu",
      "Özel müşteri temsilcisi",
    ],
    locked: [],
    badge: null,
  },
];

const LawyerSubscriptionPanel = ({ lawyerId }: LawyerSubscriptionPanelProps) => {
  const { toast } = useToast();
  const [currentPlan, setCurrentPlan] = useState<string>("free");
  const [status, setStatus] = useState<string>("active");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubscription();
  }, [lawyerId]);

  const fetchSubscription = async () => {
    try {
      const { data } = await supabase
        .from("lawyer_subscriptions" as any)
        .select("*")
        .eq("lawyer_id", lawyerId)
        .maybeSingle() as { data: any };

      if (data) {
        setCurrentPlan(data.plan);
        setStatus(data.status);
        setExpiresAt(data.expires_at);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = (planId: string) => {
    // TODO: Trigger İyzico/PayTR recurring payment
    toast({
      title: "Yakında Aktif!",
      description: `${planId === "pro" ? "Pro" : "Kurumsal"} paket entegrasyonu tamamlanıyor. Ödeme altyapısı (İyzico/PayTR) bağlantısı yakında aktif olacak.`,
    });
  };

  if (loading) {
    return <div className="animate-pulse h-96 bg-muted rounded-xl" />;
  }

  return (
    <div className="space-y-6">
      {/* Current plan banner */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              {currentPlan === "free" ? <Star className="h-5 w-5 text-primary" /> :
               currentPlan === "pro" ? <Zap className="h-5 w-5 text-primary" /> :
               <Crown className="h-5 w-5 text-primary" />}
            </div>
            <div>
              <p className="font-semibold text-foreground">
                Mevcut Plan: {PLANS.find(p => p.id === currentPlan)?.name || "Ücretsiz"}
              </p>
              <p className="text-xs text-muted-foreground">
                Durum: <span className="text-primary font-medium">{status === "active" ? "Aktif" : status}</span>
                {expiresAt && ` · ${new Date(expiresAt).toLocaleDateString("tr-TR")} tarihine kadar`}
              </p>
            </div>
          </div>
          <Badge className={currentPlan === "free" ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}>
            {currentPlan === "free" ? "Ücretsiz" : currentPlan === "pro" ? "Pro" : "Kurumsal"}
          </Badge>
        </CardContent>
      </Card>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrentPlan = plan.id === currentPlan;
          return (
            <Card key={plan.id} className={`relative flex flex-col ${plan.color} ${isCurrentPlan ? "opacity-75" : ""}`}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground text-xs px-3">⭐ {plan.badge}</Badge>
                </div>
              )}
              <CardHeader className="pt-7 pb-3 text-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 ${plan.id === "pro" ? "bg-primary/10" : "bg-muted"}`}>
                  {plan.icon}
                </div>
                <CardTitle className="text-base">{plan.name}</CardTitle>
                <CardDescription>
                  {plan.price === 0 ? (
                    <span className="text-2xl font-bold text-foreground">Ücretsiz</span>
                  ) : (
                    <span className="text-2xl font-bold text-foreground">
                      {plan.price.toLocaleString("tr-TR")} ₺
                      <span className="text-sm font-normal text-muted-foreground">/ay</span>
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col flex-1 pt-0">
                <ul className="space-y-2 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  {isCurrentPlan ? (
                    <Button disabled className="w-full" variant="outline">
                      <CheckCircle className="h-4 w-4 mr-2" /> Mevcut Plan
                    </Button>
                  ) : plan.id === "free" ? (
                    <Button disabled className="w-full" variant="ghost">Başlangıç Planı</Button>
                  ) : (
                    <Button
                      className={`w-full gap-2 ${plan.id === "pro" ? "bg-primary hover:bg-primary/90 text-primary-foreground" : ""}`}
                      variant={plan.id === "pro" ? "default" : "outline"}
                      onClick={() => handleUpgrade(plan.id)}
                    >
                      <ArrowUpCircle className="h-4 w-4" />
                      {plan.id === "pro" ? "Pro Pakete Geç" : "Kurumsal Pakete Geç"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Security note */}
      <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg border">
        <Lock className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
        <p className="text-xs text-muted-foreground">
          Abonelik ödemeleri İyzico veya PayTR güvenli ödeme altyapısı üzerinden işlenir.
          Kredi kartı bilgileriniz platformumuzda saklanmaz. İstediğiniz zaman iptal edebilirsiniz.
        </p>
      </div>
    </div>
  );
};

export default LawyerSubscriptionPanel;

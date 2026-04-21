import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle,
  Zap,
  Building2,
  Lock,
  Star,
  ArrowUpCircle,
  Receipt,
  AlertCircle,
  Clock,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast as sonnerToast } from "sonner";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { formatTRY } from "@/lib/marketplace/feeCalculator";
import SubscriptionCheckoutDialog from "./SubscriptionCheckoutDialog";

interface LawyerSubscriptionPanelProps {
  lawyerId: string;
}

interface Invoice {
  id: string;
  amount: number;
  status: string;
  billing_period_start: string | null;
  billing_period_end: string | null;
  error_message: string | null;
  created_at: string;
}

const PLANS = [
  {
    id: "free",
    name: "Stajyer / Başlangıç",
    price: 0,
    icon: Star,
    features: [
      "3 aktif müvekkil dosyası",
      "500 MB şifreli dosya alanı",
      "Temel mesajlaşma",
      "Avukat profil sayfası",
    ],
    badge: null,
    highlight: false,
  },
  {
    id: "pro",
    name: "Profesyonel Avukat",
    price: 1490,
    icon: Zap,
    features: [
      "Sınırsız müvekkil dosyası",
      "50 GB ultra güvenli şifreli alan",
      "İyzico / PayTR taksitli ödeme alma",
      "Gelişmiş AI özetleme araçları",
      "Gelişmiş dava takvimi & hatırlatıcılar",
      "Doküman Oluşturucu & Emsal Arama",
      "Öncelikli teknik destek",
    ],
    badge: "En Popüler",
    highlight: true,
  },
  {
    id: "enterprise",
    name: "Kurumsal Büro",
    price: 4990,
    icon: Building2,
    features: [
      "5 avukat hesabı",
      "Sekreter hesabı (kısıtlı yetki)",
      "200 GB ortak alan",
      "Çoklu kullanıcı yönetimi",
      "API entegrasyonu",
      "Özel müşteri temsilcisi",
    ],
    badge: null,
    highlight: false,
  },
] as const;

const INVOICE_STATUS: Record<string, { label: string; icon: typeof CheckCircle; iconClassName: string; badgeClassName: string }> = {
  paid: {
    label: "Ödendi",
    icon: CheckCircle,
    iconClassName: "text-primary",
    badgeClassName: "bg-primary/10 text-primary border-primary/20",
  },
  pending: {
    label: "Bekliyor",
    icon: Clock,
    iconClassName: "text-muted-foreground",
    badgeClassName: "bg-muted text-muted-foreground border-border",
  },
  failed: {
    label: "Başarısız",
    icon: AlertCircle,
    iconClassName: "text-destructive",
    badgeClassName: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

const LawyerSubscriptionPanel = ({ lawyerId }: LawyerSubscriptionPanelProps) => {
  const [currentPlan, setCurrentPlan] = useState<string>("free");
  const [status, setStatus] = useState<string>("active");
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ id: "pro" | "enterprise"; name: string; price: number } | null>(null);

  useEffect(() => {
    void fetchData();
  }, [lawyerId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sub = params.get("subscription");

    if (sub === "success") {
      sonnerToast.success("✅ Aboneliğiniz Aktif!", {
        description: "Profesyonel pakete geçişiniz tamamlandı.",
      });
      void fetchData();
    } else if (sub === "failed") {
      const reason = params.get("reason") ?? "Bilinmeyen hata";
      sonnerToast.error("Ödeme Başarısız", {
        description: `Detay: ${reason}. Lütfen tekrar deneyin.`,
      });
    }

    if (sub) {
      params.delete("subscription");
      params.delete("reason");
      const newUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
      window.history.replaceState({}, "", newUrl);
    }
  }, []);

  const fetchData = async () => {
    try {
      const [subRes, invRes] = await Promise.all([
        (supabase
          .from("lawyer_subscriptions" as any)
          .select("plan_type, status, current_period_end")
          .eq("lawyer_id", lawyerId)
          .maybeSingle() as unknown) as Promise<{ data: any; error: any }>,
        (supabase
          .from("subscription_invoices" as any)
          .select("id, amount, status, billing_period_start, billing_period_end, error_message, created_at")
          .eq("lawyer_id", lawyerId)
          .order("created_at", { ascending: false })
          .limit(10) as unknown) as Promise<{ data: any; error: any }>,
      ]);

      if (subRes.error) throw subRes.error;
      if (invRes.error) throw invRes.error;

      if (subRes.data) {
        setCurrentPlan(subRes.data.plan_type ?? "free");
        setStatus(subRes.data.status ?? "active");
        setExpiresAt(subRes.data.current_period_end ?? null);
      } else {
        setCurrentPlan("free");
        setStatus("active");
        setExpiresAt(null);
      }

      setInvoices(invRes.data ?? []);
    } catch (error) {
      console.error("Subscription panel fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = (planId: string) => {
    const plan = PLANS.find((item) => item.id === planId);
    if (!plan || (planId !== "pro" && planId !== "enterprise")) return;

    setSelectedPlan({ id: planId, name: plan.name, price: plan.price });
    setCheckoutOpen(true);
  };

  if (loading) return <div className="animate-pulse h-96 rounded-xl bg-muted" />;

  const currentPlanDef = PLANS.find((plan) => plan.id === currentPlan) ?? PLANS[0];
  const CurrentIcon = currentPlanDef.icon;

  return (
    <div className="space-y-8">
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/10 p-2.5">
              <CurrentIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">Mevcut Plan: {currentPlanDef.name}</p>
              <p className="text-xs text-muted-foreground">
                Durum: <span className="font-medium text-primary">{status === "active" ? "Aktif" : status}</span>
                {expiresAt && ` · ${format(new Date(expiresAt), "d MMMM yyyy", { locale: tr })} tarihine kadar`}
              </p>
            </div>
          </div>
          <Badge className={currentPlan === "free" ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}>
            {currentPlan === "free" ? "Ücretsiz" : currentPlan === "pro" ? "Pro" : "Kurumsal"}
          </Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isActive = plan.id === currentPlan;
          const PlanIcon = plan.icon;

          return (
            <Card key={plan.id} className={`relative flex flex-col ${plan.highlight ? "border-2 border-primary" : ""} ${isActive ? "opacity-80" : ""}`}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary px-3 text-xs text-primary-foreground">⭐ {plan.badge}</Badge>
                </div>
              )}

              <CardHeader className="pb-3 pt-8 text-center">
                <div className={`mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full ${plan.highlight ? "bg-primary/10" : "bg-muted"}`}>
                  <PlanIcon className={`h-5 w-5 ${plan.highlight ? "text-primary" : "text-muted-foreground"}`} />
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

              <CardContent className="flex flex-1 flex-col pt-0">
                <ul className="flex-1 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5">
                  {isActive ? (
                    <Button disabled className="w-full" variant="outline">
                      <CheckCircle className="mr-2 h-4 w-4" /> Mevcut Plan
                    </Button>
                  ) : plan.id === "free" ? (
                    <Button disabled className="w-full" variant="ghost">Başlangıç Planı</Button>
                  ) : (
                    <Button className="w-full gap-2" variant={plan.highlight ? "default" : "outline"} onClick={() => handleUpgrade(plan.id)}>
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

      {invoices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Receipt className="h-4 w-4 text-primary" />
              Abonelik Fatura Geçmişi
            </CardTitle>
            <CardDescription>Son 10 fatura kaydı</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {invoices.map((inv, i) => {
              const invoiceStatus = INVOICE_STATUS[inv.status] ?? INVOICE_STATUS.pending;
              const InvIcon = invoiceStatus.icon;

              return (
                <div key={inv.id}>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <InvIcon className={`h-4 w-4 ${invoiceStatus.iconClassName}`} />
                      <div>
                        <p className="text-sm font-medium">
                          {formatTRY(inv.amount)}
                          <span className="ml-2 text-xs text-muted-foreground">İyzico 3D Secure</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {inv.billing_period_start && inv.billing_period_end
                            ? `${format(new Date(inv.billing_period_start), "d MMM yyyy", { locale: tr })} – ${format(new Date(inv.billing_period_end), "d MMM yyyy", { locale: tr })}`
                            : format(new Date(inv.created_at), "d MMMM yyyy", { locale: tr })}
                        </p>
                        {inv.error_message && (
                          <p className="mt-0.5 text-xs text-destructive">{inv.error_message}</p>
                        )}
                      </div>
                    </div>
                    <Badge className={invoiceStatus.badgeClassName}>{invoiceStatus.label}</Badge>
                  </div>
                  {i < invoices.length - 1 && <Separator />}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="flex items-start gap-2 rounded-lg border bg-muted/50 p-3">
        <Lock className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">
          Abonelik ödemeleri İyzico 3D Secure güvenli ödeme altyapısı üzerinden işlenir.
          Kart bilgileriniz platformumuzda saklanmaz. İstediğiniz zaman iptal edebilirsiniz.
        </p>
      </div>

      {selectedPlan && (
        <SubscriptionCheckoutDialog
          open={checkoutOpen}
          onOpenChange={setCheckoutOpen}
          planId={selectedPlan.id}
          planName={selectedPlan.name}
          monthlyPrice={selectedPlan.price}
        />
      )}
    </div>
  );
};

export default LawyerSubscriptionPanel;

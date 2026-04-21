import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle, Zap, Crown, Building2, Lock, Star, ArrowUpCircle,
  Receipt, AlertCircle, Clock,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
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
  payment_method: string | null;
  invoice_period_start: string | null;
  invoice_period_end: string | null;
  paid_at: string | null;
  failure_reason: string | null;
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
];

const INVOICE_STATUS: Record<string, { label: string; icon: typeof CheckCircle; color: string }> = {
  paid:    { label: "Ödendi",   icon: CheckCircle, color: "text-green-600" },
  pending: { label: "Bekliyor", icon: Clock,        color: "text-amber-600" },
  failed:  { label: "Başarısız",icon: AlertCircle,  color: "text-destructive" },
};

const LawyerSubscriptionPanel = ({ lawyerId }: LawyerSubscriptionPanelProps) => {
  const { toast } = useToast();
  const [currentPlan, setCurrentPlan] = useState<string>("free");
  const [status, setStatus]           = useState<string>("active");
  const [expiresAt, setExpiresAt]     = useState<string | null>(null);
  const [invoices, setInvoices]       = useState<Invoice[]>([]);
  const [loading, setLoading]         = useState(true);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ id: "pro" | "enterprise"; name: string; price: number } | null>(null);

  useEffect(() => { fetchData(); }, [lawyerId]);

  // URL param: callback'ten dönüş
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sub = params.get("subscription");
    if (sub === "success") {
      sonnerToast.success("✅ Aboneliğiniz Aktif!", {
        description: "Profesyonel pakete geçişiniz tamamlandı.",
      });
      fetchData();
      params.delete("subscription");
      params.delete("reason");
      const newUrl = window.location.pathname + (params.toString() ? `?${params}` : "");
      window.history.replaceState({}, "", newUrl);
    } else if (sub === "failed") {
      const reason = params.get("reason") ?? "Bilinmeyen hata";
      sonnerToast.error("Ödeme Başarısız", {
        description: `Detay: ${reason}. Lütfen tekrar deneyin.`,
      });
      params.delete("subscription");
      params.delete("reason");
      const newUrl = window.location.pathname + (params.toString() ? `?${params}` : "");
      window.history.replaceState({}, "", newUrl);
    }
  }, []);

  const fetchData = async () => {
    try {
      const [subRes, invRes] = await Promise.all([
        (supabase
          .from("lawyer_subscriptions" as any)
          .select("plan, status, expires_at")
          .eq("lawyer_id", lawyerId)
          .maybeSingle() as unknown) as Promise<{ data: any; error: any }>,
        (supabase
          .from("subscription_invoices" as any)
          .select("id, amount, status, payment_method, invoice_period_start, invoice_period_end, paid_at, failure_reason, created_at")
          .eq("lawyer_id", lawyerId)
          .order("created_at", { ascending: false })
          .limit(10) as unknown) as Promise<{ data: any; error: any }>,
      ]);

      if (subRes.data) {
        setCurrentPlan(subRes.data.plan);
        setStatus(subRes.data.status);
        setExpiresAt(subRes.data.expires_at);
      }
      if (invRes.data) setInvoices(invRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = (planId: string) => {
    const plan = PLANS.find(p => p.id === planId);
    if (!plan || (planId !== "pro" && planId !== "enterprise")) return;
    setSelectedPlan({ id: planId, name: plan.name, price: plan.price });
    setCheckoutOpen(true);
  };

  if (loading) return <div className="animate-pulse h-96 bg-muted rounded-xl" />;

  const currentPlanDef = PLANS.find(p => p.id === currentPlan) ?? PLANS[0];
  const CurrentIcon = currentPlanDef.icon;

  return (
    <div className="space-y-8">
      {/* Current plan banner */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-full">
              <CurrentIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">Mevcut Plan: {currentPlanDef.name}</p>
              <p className="text-xs text-muted-foreground">
                Durum: <span className="text-primary font-medium">{status === "active" ? "Aktif" : status}</span>
                {expiresAt && ` · ${format(new Date(expiresAt), "d MMMM yyyy", { locale: tr })} tarihine kadar`}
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
          const isActive = plan.id === currentPlan;
          const PlanIcon = plan.icon;
          return (
            <Card key={plan.id} className={`relative flex flex-col ${plan.highlight ? "border-primary border-2" : ""} ${isActive ? "opacity-80" : ""}`}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground text-xs px-3">⭐ {plan.badge}</Badge>
                </div>
              )}
              <CardHeader className="pt-8 pb-3 text-center">
                <div className={`w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-2 ${plan.highlight ? "bg-primary/10" : "bg-muted"}`}>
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
              <CardContent className="flex flex-col flex-1 pt-0">
                <ul className="space-y-2 flex-1">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  {isActive ? (
                    <Button disabled className="w-full" variant="outline">
                      <CheckCircle className="h-4 w-4 mr-2" /> Mevcut Plan
                    </Button>
                  ) : plan.id === "free" ? (
                    <Button disabled className="w-full" variant="ghost">Başlangıç Planı</Button>
                  ) : (
                    <Button
                      className="w-full gap-2"
                      variant={plan.highlight ? "default" : "outline"}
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

      {/* Invoice history */}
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
              const si = INVOICE_STATUS[inv.status] ?? INVOICE_STATUS.pending;
              const InvIcon = si.icon;
              return (
                <div key={inv.id}>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <InvIcon className={`h-4 w-4 ${si.color}`} />
                      <div>
                        <p className="text-sm font-medium">
                          {formatTRY(inv.amount)}
                          <span className="text-xs text-muted-foreground ml-2">
                            {inv.payment_method === "credit_card" ? "Kredi Kartı" : "EFT/Havale"}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {inv.invoice_period_start && inv.invoice_period_end
                            ? `${format(new Date(inv.invoice_period_start), "d MMM yyyy", { locale: tr })} – ${format(new Date(inv.invoice_period_end), "d MMM yyyy", { locale: tr })}`
                            : format(new Date(inv.created_at), "d MMMM yyyy", { locale: tr })}
                        </p>
                        {inv.failure_reason && (
                          <p className="text-xs text-destructive mt-0.5">{inv.failure_reason}</p>
                        )}
                      </div>
                    </div>
                    <Badge className={`${
                      inv.status === "paid"    ? "bg-green-500/20 text-green-700 border-0" :
                      inv.status === "failed"  ? "bg-destructive/20 text-destructive border-0" :
                      "bg-amber-500/20 text-amber-700 border-0"
                    } text-xs`}>
                      {si.label}
                    </Badge>
                  </div>
                  {i < invoices.length - 1 && <Separator />}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Security note */}
      <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg border">
        <Lock className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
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

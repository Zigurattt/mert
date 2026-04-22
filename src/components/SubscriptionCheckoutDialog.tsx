import { useEffect, useRef, useState } from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import {
  Loader2, Lock, ShieldCheck, Sparkles, CreditCard, FlaskConical, ArrowLeft,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SubscriptionCheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: "pro" | "enterprise";
  planName: string;
  monthlyPrice: number;
}

const SubscriptionCheckoutDialog = ({
  open, onOpenChange, planId, planName, monthlyPrice,
}: SubscriptionCheckoutDialogProps) => {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [autoRenew, setAutoRenew] = useState(true);
  const [loading, setLoading] = useState(false);
  const [checkoutHtml, setCheckoutHtml] = useState<string | null>(null);
  const [paymentPageUrl, setPaymentPageUrl] = useState<string | null>(null);
  const checkoutRef = useRef<HTMLDivElement>(null);

  const yearlyPrice = monthlyPrice * 10;
  const total = billingPeriod === "yearly" ? yearlyPrice : monthlyPrice;
  const monthlyEquivalent = billingPeriod === "yearly" ? yearlyPrice / 12 : monthlyPrice;

  // Reset checkout state when dialog closes
  useEffect(() => {
    if (!open) {
      setCheckoutHtml(null);
      setPaymentPageUrl(null);
    }
  }, [open]);

  // Inject Iyzico checkout form HTML + execute its scripts
  useEffect(() => {
    if (!checkoutHtml || !checkoutRef.current) return;

    const container = checkoutRef.current;
    container.innerHTML = checkoutHtml;

    // Manually execute <script> tags (innerHTML doesn't run them)
    const scripts = container.querySelectorAll("script");
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) =>
        newScript.setAttribute(attr.name, attr.value),
      );
      newScript.text = oldScript.text;
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    });
  }, [checkoutHtml]);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("iyzico-subscription-checkout", {
        body: {
          plan_id: planId,
          billing_period: billingPeriod,
          auto_renew: autoRenew,
        },
      });

      if (error) throw error;
      if (data?.ok === false) {
        const stage = data?.diagnostics?.error_stage ? ` (${data.diagnostics.error_stage})` : "";
        throw new Error(`${data.error ?? "Ödeme başlatılamadı."}${stage}`);
      }

      const payload = data?.data ?? data;

      // Prefer embedded checkout form (more reliable than redirect)
      if (payload?.checkout_form_content) {
        setCheckoutHtml(payload.checkout_form_content);
        setPaymentPageUrl(payload.payment_page_url ?? null);
      } else if (payload?.payment_page_url) {
        // Fallback: open hosted page in new tab
        setPaymentPageUrl(payload.payment_page_url);
        window.open(payload.payment_page_url, "_blank", "noopener");
        toast.success("Ödeme sayfası açıldı");
      } else {
        throw new Error("Ödeme formu alınamadı.");
      }
    } catch (err: any) {
      console.error("Subscription checkout error:", err);
      toast.error("Ödeme başlatılamadı", {
        description: err.message ?? "Lütfen tekrar deneyin.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Embedded checkout view ───────────────────────────────────────────
  if (checkoutHtml) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="p-4 border-b">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCheckoutHtml(null)}
                className="gap-1"
              >
                <ArrowLeft className="h-4 w-4" /> Geri
              </Button>
              <DialogTitle className="flex items-center gap-2 text-base">
                <Lock className="h-4 w-4 text-primary" />
                Güvenli Ödeme · {total.toLocaleString("tr-TR")} ₺
              </DialogTitle>
              <div className="w-16" />
            </div>
            <DialogDescription className="sr-only">
              İyzico 3D Secure ödeme formu
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-y-auto max-h-[calc(90vh-80px)] p-4">
            {paymentPageUrl && (
              <div className="mb-3 text-center text-xs text-muted-foreground">
                Form yüklenmiyor mu?{" "}
                <a
                  href={paymentPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Yeni sekmede aç
                </a>
              </div>
            )}
            <div ref={checkoutRef} id="iyzipay-checkout-form" className="responsive" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ── Plan selection view ──────────────────────────────────────────────
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {planName} Aboneliği
          </DialogTitle>
          <DialogDescription>
            Faturalama dönemini seçin ve güvenli İyzico ödeme sayfasına geçin.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 border border-warning/30">
          <FlaskConical className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
          <div className="text-xs">
            <p className="font-semibold text-warning-foreground">Sandbox Test Modu</p>
            <p className="text-muted-foreground mt-1">
              Test kartı: <code className="font-mono">5528 7900 0000 0008</code> · 12/30 · 123
              <br />Gerçek ödeme yapılmaz.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Faturalama Dönemi</p>
          <div className="grid grid-cols-2 gap-2">
            <Card
              className={`p-3 cursor-pointer transition-all ${
                billingPeriod === "monthly" ? "border-primary border-2" : "hover:border-primary/50"
              }`}
              onClick={() => setBillingPeriod("monthly")}
            >
              <p className="text-xs text-muted-foreground">Aylık</p>
              <p className="text-lg font-bold">{monthlyPrice.toLocaleString("tr-TR")} ₺</p>
              <p className="text-[10px] text-muted-foreground">/ ay</p>
            </Card>
            <Card
              className={`p-3 cursor-pointer transition-all relative ${
                billingPeriod === "yearly" ? "border-primary border-2" : "hover:border-primary/50"
              }`}
              onClick={() => setBillingPeriod("yearly")}
            >
              <Badge className="absolute -top-2 right-1 bg-success text-success-foreground text-[10px] px-1.5">
                %16 İndirim
              </Badge>
              <p className="text-xs text-muted-foreground">Yıllık</p>
              <p className="text-lg font-bold">{yearlyPrice.toLocaleString("tr-TR")} ₺</p>
              <p className="text-[10px] text-muted-foreground">/ yıl</p>
            </Card>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <div>
            <p className="text-sm font-medium">Otomatik Yenileme</p>
            <p className="text-xs text-muted-foreground">
              Dönem sonunda otomatik tahsil edilir
            </p>
          </div>
          <Switch checked={autoRenew} onCheckedChange={setAutoRenew} />
        </div>

        <Separator />

        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{planName} ({billingPeriod === "yearly" ? "Yıllık" : "Aylık"})</span>
            <span>{total.toLocaleString("tr-TR")} ₺</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>KDV dahildir</span>
            <span>~{monthlyEquivalent.toLocaleString("tr-TR", { maximumFractionDigits: 0 })} ₺/ay</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between text-base font-bold">
            <span>Toplam</span>
            <span className="text-primary">{total.toLocaleString("tr-TR")} ₺</span>
          </div>
        </div>

        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <Lock className="h-3 w-3 mt-0.5 flex-shrink-0" />
          <span>
            Ödemeler İyzico 3D Secure altyapısı ile işlenir. Kart bilgileri platformumuzda saklanmaz.
          </span>
        </div>

        <Button onClick={handleCheckout} disabled={loading} size="lg" className="w-full">
          {loading ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Hazırlanıyor...</>
          ) : (
            <><CreditCard className="h-4 w-4 mr-2" /> Öde ve Aktive Et — {total.toLocaleString("tr-TR")} ₺</>
          )}
        </Button>

        <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground">
          <ShieldCheck className="h-3 w-3" />
          <span>İyzico ile güvenli ödeme · PCI-DSS sertifikalı</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionCheckoutDialog;

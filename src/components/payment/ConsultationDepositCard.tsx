import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  UserCheck,
  Info,
  ShieldCheck,
  ArrowRight,
  Loader2,
  FlaskConical,
  Scale,
  Sparkles,
  FileText,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  applicationId: string;
  consultationFee: number;
  lawyerName: string;
  caseTitle: string;
  lawyerId?: string;
  onPaid?: () => void;
}

interface FeeBreakdown {
  consultation_amount: number;
  platform_fee: number;
  bank_fee: number;
  grand_total: number;
}

const REQUEST_STEPS = [
  { id: 1, label: "Talep İletildi", icon: FileText, desc: "Avukat dosyanızı inceledi" },
  { id: 2, label: "Bedel Onayı", icon: CreditCard, desc: "Şu an buradasınız" },
  { id: 3, label: "Ön Görüşme", icon: MessageCircle, desc: "Avukatla strateji görüşmesi" },
  { id: 4, label: "Mahsup / Karar", icon: ShieldCheck, desc: "Anlaşma → bedel düşülür" },
];

const ConsultationDepositCard = ({
  applicationId,
  consultationFee,
  lawyerName,
  caseTitle,
  lawyerId,
  onPaid,
}: Props) => {
  const { toast } = useToast();
  const [breakdown, setBreakdown] = useState<FeeBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [isSandbox, setIsSandbox] = useState(false);
  const [aautMinRate, setAautMinRate] = useState<number>(4000);
  const [lawyerOwnRate, setLawyerOwnRate] = useState<number>(0);

  useEffect(() => {
    const calc = async () => {
      const { data, error } = await supabase.rpc("calculate_consultation_total", {
        p_consultation_amount: consultationFee,
      });
      if (!error && data && data.length > 0) {
        setBreakdown({
          consultation_amount: Number(data[0].consultation_amount),
          platform_fee: Number(data[0].platform_fee),
          bank_fee: Number(data[0].bank_fee),
          grand_total: Number(data[0].grand_total),
        });
      }
    };
    calc();
  }, [consultationFee]);

  // AAÜT minimum + Avukatın kendi danışmanlık ücretini paralel çek (şeffaflık için)
  useEffect(() => {
    (async () => {
      const aautRes = await supabase
        .from("aaut_consultation_rates")
        .select("amount")
        .eq("rate_type", "oral_consultation")
        .maybeSingle();
      if (aautRes.data?.amount) setAautMinRate(Number(aautRes.data.amount));

      if (lawyerId) {
        const lawyerRes = await supabase
          .from("lawyers")
          .select("price")
          .eq("id", lawyerId)
          .maybeSingle();
        if (lawyerRes.data?.price) setLawyerOwnRate(Number(lawyerRes.data.price));
      }
    })();
  }, [lawyerId]);

  const usingLawyerRate = lawyerOwnRate > aautMinRate;
  const effectiveRate = Math.max(lawyerOwnRate, aautMinRate);

  const handlePay = async () => {
    if (!agreed) {
      toast({
        title: "Onay Gerekli",
        description: "Lütfen mahsup koşullarını onaylayın.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "consultation-deposit-checkout",
        { body: { case_application_id: applicationId } },
      );
      if (error) throw error;
      if (data?.is_sandbox) setIsSandbox(true);
      if (data?.checkout_form_content) {
        const w = window.open("", "_blank", "width=480,height=700");
        if (w) {
          w.document.write(data.checkout_form_content);
          w.document.close();
        } else {
          toast({
            title: "Pop-up Engellendi",
            description: "Lütfen pop-up engelini kaldırıp tekrar deneyin.",
            variant: "destructive",
          });
        }
        onPaid?.();
      } else if (data?.payment_page_url) {
        window.open(data.payment_page_url, "_blank");
        onPaid?.();
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Ödeme Başlatılamadı",
        description: err.message ?? "Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-primary/30 animate-fade-in overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCheck className="h-5 w-5 text-primary" />
          Şimdi Ödenecek: Ön Görüşme Bedeli
          <div className="ml-auto flex gap-1">
            {isSandbox && (
              <Badge variant="secondary" className="text-[10px] gap-1">
                <FlaskConical className="h-3 w-3" /> Test
              </Badge>
            )}
            <Badge variant="outline" className="border-primary text-primary">
              Anlaşırsanız Düşülür
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Süreç Animasyonu — Müvekkilin neredesin? */}
        <div className="rounded-lg bg-muted/30 border border-border/50 p-3">
          <div className="flex items-center gap-1.5 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-foreground">Talep Akışınız</span>
          </div>
          <div className="relative flex items-start justify-between gap-1">
            {REQUEST_STEPS.map((s, idx) => {
              const isActive = s.id === 2;
              const isDone = s.id < 2;
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.12, duration: 0.4 }}
                  className="flex flex-col items-center text-center flex-1 relative z-10"
                >
                  <motion.div
                    animate={
                      isActive
                        ? { scale: [1, 1.1, 1], boxShadow: ["0 0 0 0 hsl(var(--primary)/0.4)", "0 0 0 8px hsl(var(--primary)/0)", "0 0 0 0 hsl(var(--primary)/0)"] }
                        : {}
                    }
                    transition={{ duration: 1.8, repeat: isActive ? Infinity : 0 }}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                      isDone
                        ? "bg-primary border-primary text-primary-foreground"
                        : isActive
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-background border-border text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </motion.div>
                  <span
                    className={`mt-1.5 text-[10px] font-medium leading-tight ${
                      isActive ? "text-primary" : isDone ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {s.label}
                  </span>
                  <span className="text-[9px] text-muted-foreground leading-tight mt-0.5 hidden sm:block">
                    {s.desc}
                  </span>
                </motion.div>
              );
            })}
            {/* Connector line */}
            <div className="absolute top-4 left-[12%] right-[12%] h-px bg-gradient-to-r from-primary via-border to-border -z-0" />
          </div>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm leading-relaxed">
            <strong>{lawyerName}</strong>, "{caseTitle}" talebiniz için yalnızca bir{" "}
            <strong>ön görüşme</strong> bedeli istiyor. Asıl dava ücreti bu görüşmeden sonra{" "}
            <strong>birlikte</strong> belirlenir.
          </AlertDescription>
        </Alert>

        {/* AAÜT vs Avukat Tarifesi şeffaflık kartı */}
        <div className="grid grid-cols-2 gap-2">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={`rounded-lg border p-3 ${
              !usingLawyerRate
                ? "border-primary/40 bg-primary/5"
                : "border-border bg-muted/20"
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Scale className="h-3.5 w-3.5 text-primary" />
              <span className="text-[11px] font-semibold">AAÜT Asgari (2026)</span>
            </div>
            <div className="text-lg font-bold tabular-nums">
              {aautMinRate.toLocaleString("tr-TR")} ₺
            </div>
            <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
              Yasal alt sınır
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className={`rounded-lg border p-3 ${
              usingLawyerRate
                ? "border-primary/40 bg-primary/5"
                : "border-border bg-muted/20"
            }`}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <UserCheck className="h-3.5 w-3.5 text-primary" />
              <span className="text-[11px] font-semibold">Avukat Tarifesi</span>
            </div>
            <div className="text-lg font-bold tabular-nums">
              {lawyerOwnRate > 0 ? `${lawyerOwnRate.toLocaleString("tr-TR")} ₺` : "—"}
            </div>
            <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
              {lawyerOwnRate > 0 ? "Avukatın belirlediği" : "Belirtilmemiş"}
            </p>
          </motion.div>
        </div>

        {/* Tek satır gerekçeli açıklama: hangi tarife uygulandı, neden? */}
        <div className="rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] leading-snug">
          <span className="font-semibold text-foreground">Uygulanan: </span>
          <span className="text-primary font-bold tabular-nums">
            {effectiveRate.toLocaleString("tr-TR")} ₺
          </span>{" "}
          <span className="text-muted-foreground">
            —{" "}
            {usingLawyerRate
              ? `Avukatın kendi tarifesi (${lawyerOwnRate.toLocaleString("tr-TR")} ₺) AAÜT asgari sınırının (${aautMinRate.toLocaleString("tr-TR")} ₺) üzerinde olduğu için avukat tarifesi uygulandı.`
              : lawyerOwnRate > 0
              ? `Avukat tarifesi (${lawyerOwnRate.toLocaleString("tr-TR")} ₺) AAÜT asgari sınırının (${aautMinRate.toLocaleString("tr-TR")} ₺) altında kaldığı için yasal alt sınır uygulandı.`
              : `Avukat ayrı bir tarife belirtmediği için AAÜT asgari sınırı (${aautMinRate.toLocaleString("tr-TR")} ₺) uygulandı.`}
          </span>
        </div>

        {breakdown && (
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-muted-foreground">Şimdi ödenecek</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-primary tabular-nums">
                  {breakdown.grand_total.toLocaleString("tr-TR")}
                </span>
                <span className="text-lg font-bold text-primary">₺</span>
              </div>
            </div>
            <div className="flex items-center justify-end -mt-2">
              <span
                className="text-[10px] font-bold text-primary px-1.5 py-0.5 rounded-sm bg-primary/15 border border-primary/25"
                title="TBB 2026 AAÜT — Sözlü Danışmanlık 1 saat asgari ücret = 4.000 ₺. Dava açılırsa aynı tutar toplam vekâlet ücretinden mahsup edilir."
              >
                TBB AAÜT · Sözlü Danışmanlık 1 saat = 4.000 ₺
              </span>
            </div>
            <Separator className="bg-primary/10" />
            <details className="text-xs text-muted-foreground">
              <summary className="cursor-pointer hover:text-foreground transition-colors">
                Tutar dökümünü göster
              </summary>
              <div className="mt-2 space-y-1.5 pl-2">
                <div className="flex justify-between">
                  <span>Avukat ön görüşme payı</span>
                  <span>{breakdown.consultation_amount.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between">
                  <span>Sistem işletim bedeli</span>
                  <span>{breakdown.platform_fee.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between">
                  <span>Banka / POS bedeli</span>
                  <span>{breakdown.bank_fee.toLocaleString("tr-TR")} ₺</span>
                </div>
              </div>
            </details>
            <p className="text-[10.5px] text-muted-foreground/80 italic leading-relaxed border-t border-primary/10 pt-2">
              <strong className="text-foreground">Mahsup:</strong> Dava
              açılması halinde, ödediğiniz danışmanlık ücreti{" "}
              <strong>aynı miktarda</strong> toplam vekâlet ücretinden düşülür
              (1136 sk. m.164).
            </p>
          </div>
        )}

        <div className="space-y-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
          <p className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Sonra Ne Olur?
          </p>
          <ul className="text-xs space-y-1 text-muted-foreground pl-6 list-disc">
            <li>
              <strong>Anlaşırsanız:</strong> Bu tutar, asıl dava ücretinden düşülür — iki kez
              ödemezsiniz.
            </li>
            <li>
              <strong>Anlaşmazsanız:</strong> Avukatın 1 saatlik emeği için tutulur; 48 saatlik
              itiraz hakkınız vardır.
            </li>
            <li>
              <strong>Avukat reddederse:</strong> Tamamı size iade edilir.
            </li>
          </ul>
        </div>

        <div className="flex items-start gap-2">
          <Checkbox
            id="consultAgree"
            checked={agreed}
            onCheckedChange={(c) => setAgreed(c as boolean)}
            className="mt-0.5"
          />
          <Label htmlFor="consultAgree" className="text-xs leading-relaxed cursor-pointer">
            Ön görüşme bedelinin emanet hesapta tutulduğunu, anlaşma sağlanırsa asıl ücretten
            düşüleceğini, anlaşma olmazsa 48 saatlik itiraz süresi sonunda avukata aktarılacağını
            okudum ve kabul ediyorum.
          </Label>
        </div>

        <Button
          onClick={handlePay}
          disabled={!agreed || loading || !breakdown}
          className="w-full gap-2"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Ödeme Başlatılıyor...
            </>
          ) : (
            <>
              Güvenli Ödeme ile Devam Et
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ConsultationDepositCard;

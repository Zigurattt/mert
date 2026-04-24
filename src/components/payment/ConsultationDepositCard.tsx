import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { UserCheck, Info, ShieldCheck, ArrowRight, Loader2, FlaskConical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  applicationId: string;
  consultationFee: number;
  lawyerName: string;
  caseTitle: string;
  onPaid?: () => void;
}

interface FeeBreakdown {
  consultation_amount: number;
  platform_fee: number;
  bank_fee: number;
  grand_total: number;
}

const ConsultationDepositCard = ({
  applicationId,
  consultationFee,
  lawyerName,
  caseTitle,
  onPaid,
}: Props) => {
  const { toast } = useToast();
  const [breakdown, setBreakdown] = useState<FeeBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [isSandbox, setIsSandbox] = useState(false);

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
        { body: { case_application_id: applicationId } }
      );
      if (error) throw error;
      if (data?.is_sandbox) setIsSandbox(true);
      if (data?.checkout_form_content) {
        // Open Iyzico checkout in new window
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
    <Card className="border-2 border-primary/30 animate-fade-in">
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
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm leading-relaxed">
            <strong>{lawyerName}</strong>, "{caseTitle}" talebiniz için yalnızca bir <strong>ön görüşme</strong> bedeli istiyor. Asıl dava ücreti bu görüşmeden sonra <strong>birlikte</strong> belirlenir.
          </AlertDescription>
        </Alert>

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
          </div>
        )}

        <div className="space-y-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
          <p className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Sonra Ne Olur?
          </p>
          <ul className="text-xs space-y-1 text-muted-foreground pl-6 list-disc">
            <li><strong>Anlaşırsanız:</strong> Bu tutar, asıl dava ücretinden düşülür — iki kez ödemezsiniz.</li>
            <li><strong>Anlaşmazsanız:</strong> Avukatın 1 saatlik emeği için tutulur; 48 saatlik itiraz hakkınız vardır.</li>
            <li><strong>Avukat reddederse:</strong> Tamamı size iade edilir.</li>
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
            Ön görüşme bedelinin emanet hesapta tutulduğunu, anlaşma sağlanırsa asıl ücretten düşüleceğini, anlaşma olmazsa 48 saatlik itiraz süresi sonunda avukata aktarılacağını okudum ve kabul ediyorum.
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

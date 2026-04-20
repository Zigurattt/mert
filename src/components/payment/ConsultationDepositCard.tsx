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
    <Card className="border-2 border-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCheck className="h-5 w-5 text-primary" />
          Ön Görüşme Bedeli
          <div className="ml-auto flex gap-1">
            {isSandbox && (
              <Badge variant="secondary" className="text-[10px] gap-1">
                <FlaskConical className="h-3 w-3" /> Test
              </Badge>
            )}
            <Badge variant="outline" className="border-primary text-primary">
              Mahsup Edilebilir
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm leading-relaxed">
            <strong>{lawyerName}</strong>, "{caseTitle}" talebiniz için bir ön analiz ve görüşme yapmak üzere bedel talep ediyor. <strong>Anlaşma sağlanırsa</strong> bu tutar toplam vekâlet ücretinizden düşülür.
          </AlertDescription>
        </Alert>

        {breakdown && (
          <div className="space-y-2 p-3 rounded-lg bg-muted/50">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Avukat Ön Görüşme Payı</span>
              <span className="font-medium">{breakdown.consultation_amount.toLocaleString("tr-TR")} TL</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Sistem İşletim Bedeli</span>
              <span className="font-medium">{breakdown.platform_fee.toLocaleString("tr-TR")} TL</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Banka/POS Bedeli</span>
              <span className="font-medium">{breakdown.bank_fee.toLocaleString("tr-TR")} TL</span>
            </div>
            <Separator />
            <div className="flex justify-between font-semibold">
              <span>Toplam Ödenecek</span>
              <span className="text-primary text-lg">{breakdown.grand_total.toLocaleString("tr-TR")} TL</span>
            </div>
          </div>
        )}

        <div className="space-y-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
          <p className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-green-600" />
            İki Senaryo, Tek Güvence:
          </p>
          <ul className="text-xs space-y-1 text-muted-foreground pl-6 list-disc">
            <li><strong>Anlaşma olursa:</strong> {breakdown?.consultation_amount.toLocaleString("tr-TR") ?? consultationFee.toLocaleString("tr-TR")} TL toplam vekâlet ücretinden mahsup edilir.</li>
            <li><strong>Anlaşma olmazsa:</strong> Avukat 1 saatlik emeğinin karşılığını hak eder; bedel emanet hesabımızda 48 saat tutulur, itiraz hakkınız vardır.</li>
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
            Ön görüşme bedelinin yukarıdaki koşullarda alındığını, anlaşma sağlanırsa toplam vekâlet ücretinden mahsup edileceğini, anlaşma olmazsa 48 saatlik itiraz süresi sonunda avukata serbest bırakılacağını okudum ve kabul ediyorum.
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

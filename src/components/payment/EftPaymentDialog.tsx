import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Copy, Check, Clock, Building, Hash, AlertCircle } from "lucide-react";

interface EftPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetType: "installment" | "case_listing_fee" | "urgent_consultation" | "payment_request";
  targetId: string;
  amount: number;
  description?: string;
  onPaymentInitiated?: (referenceCode: string) => void;
}

interface EftDetails {
  reference_code: string;
  amount: number;
  recipient: { recipient_name: string; iban: string; bank_name: string };
  expires_at: string;
  instructions: string;
}

const EftPaymentDialog = ({
  open,
  onOpenChange,
  targetType,
  targetId,
  amount,
  description,
  onPaymentInitiated,
}: EftPaymentDialogProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<EftDetails | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const initEft = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("iyzico-eft-init", {
        body: { target_type: targetType, target_id: targetId, amount, description },
      });
      if (error) throw error;
      setDetails(data as EftDetails);
      onPaymentInitiated?.(data.reference_code);
    } catch (err: any) {
      toast({
        title: "EFT başlatılamadı",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
    toast({ title: "Kopyalandı", description: text });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" /> EFT / FAST ile Öde
          </DialogTitle>
          <DialogDescription>
            Banka uygulamanızdan transfer yaparken{" "}
            <strong>açıklama alanına referans kodunu</strong> mutlaka yazın.
            Sistem ödemenizi otomatik olarak eşleştirecektir.
          </DialogDescription>
        </DialogHeader>

        {!details ? (
          <div className="space-y-4 py-4">
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Ödenecek Tutar</span>
                  <span className="font-bold text-primary">
                    {amount.toLocaleString("tr-TR")} ₺
                  </span>
                </div>
                {description && (
                  <p className="text-xs text-muted-foreground border-t pt-2">
                    {description}
                  </p>
                )}
              </CardContent>
            </Card>
            <Button onClick={initEft} disabled={loading} className="w-full">
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Hash className="w-4 h-4 mr-2" />
              )}
              EFT Referans Kodu Üret
            </Button>
          </div>
        ) : (
          <div className="space-y-3 py-2">
            <Card className="border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/10">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">REFERANS KODU</span>
                  <Badge className="bg-amber-500 text-white">48 saat geçerli</Badge>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <code className="text-2xl font-mono font-bold text-amber-700 dark:text-amber-400 tracking-wider">
                    {details.reference_code}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copy(details.reference_code, "ref")}
                  >
                    {copied === "ref" ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-2">
                  ⚠ Bu kodu EFT açıklama alanına yazmadan transfer yaparsanız
                  ödemeniz otomatik eşleşmez.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 space-y-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Alıcı Adı</p>
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{details.recipient.recipient_name}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copy(details.recipient.recipient_name, "name")}
                    >
                      {copied === "name" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">IBAN</p>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-sm">{details.recipient.iban}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copy(details.recipient.iban.replace(/\s/g, ""), "iban")}
                    >
                      {copied === "iban" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Banka</p>
                  <p className="font-medium">{details.recipient.bank_name}</p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-xs text-muted-foreground">Tutar</p>
                  <p className="text-2xl font-bold text-primary">
                    {details.amount.toLocaleString("tr-TR")} ₺
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="rounded-lg border border-blue-500/30 bg-blue-50/50 dark:bg-blue-950/20 p-3 text-xs text-blue-800 dark:text-blue-200 flex gap-2">
              <Clock className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Otomatik Eşleştirme</p>
                <p className="mt-1">
                  Transfer onaylandığı anda sistem ödemenizi otomatik tanır
                  (genelde 30 saniye - 5 dakika). Sayfayı kapatabilirsiniz.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <p>
                Mock/Test ortamı: Gerçek transfer beklenmeden admin panelinden
                webhook tetiklenebilir.
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EftPaymentDialog;

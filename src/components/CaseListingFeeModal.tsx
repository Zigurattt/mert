import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ShieldCheck,
  FileText,
  HelpCircle,
  ChevronDown,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { fetchCaseListingOpeningFee } from "@/lib/marketplace/aautLookup";
import { FEE_LABELS, formatTRY } from "@/lib/marketplace/feeCalculator";

interface CaseListingFeeModalProps {
  open: boolean;
  onClose: () => void;
  caseListingId: string | null;
  specialization: string;
  onPaid?: () => void;
}

const CaseListingFeeModal = ({
  open,
  onClose,
  caseListingId,
  specialization,
  onPaid,
}: CaseListingFeeModalProps) => {
  const { toast } = useToast();
  const [loadingFee, setLoadingFee] = useState(false);
  const [paying, setPaying] = useState(false);
  const [fee, setFee] = useState<{
    aautBaseFee: number;
    feeAmount: number;
    feeLabel: string;
  } | null>(null);
  const [showExplain, setShowExplain] = useState(false);

  useEffect(() => {
    if (open && specialization) {
      setLoadingFee(true);
      fetchCaseListingOpeningFee(specialization)
        .then(setFee)
        .catch(() => {
          toast({
            title: "Ücret hesaplanamadı",
            description: "Lütfen tekrar deneyin.",
            variant: "destructive",
          });
        })
        .finally(() => setLoadingFee(false));
    }
  }, [open, specialization, toast]);

  const handlePay = async () => {
    if (!caseListingId) return;
    setPaying(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "case-listing-opening-fee-checkout",
        { body: { case_listing_id: caseListingId } }
      );

      if (error) throw error;

      if (data?.payment_page_url) {
        window.location.href = data.payment_page_url;
        return;
      }

      if (data?.checkout_form_content) {
        const container = document.createElement("div");
        container.innerHTML = data.checkout_form_content;
        document.body.appendChild(container);
        container.querySelectorAll("script").forEach((s) => {
          const ns = document.createElement("script");
          ns.textContent = s.textContent;
          document.head.appendChild(ns);
        });
        return;
      }

      toast({
        title: "Ödeme başlatıldı",
        description: "Ödeme entegrasyonu test modunda.",
      });
      onPaid?.();
      onClose();
    } catch (err: any) {
      console.error("Case listing fee checkout error:", err);
      toast({
        title: "Ödeme Hatası",
        description: err.message ?? "İşlem başlatılamadı.",
        variant: "destructive",
      });
    } finally {
      setPaying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !paying && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Sistem Giriş Bedeli
          </DialogTitle>
          <DialogDescription>
            İlanınızın avukatlarımıza açılması için tek seferlik dijital arşivleme
            ve sistem giriş bedeli alınır.
          </DialogDescription>
        </DialogHeader>

        {loadingFee || !fee ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Fiyat kartı */}
            <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Uzmanlık Alanı</span>
                <Badge variant="secondary">{specialization}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  AAÜT 2025-2026 Maktu
                </span>
                <span>{formatTRY(fee.aautBaseFee)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Hesap Yöntemi</span>
                <span className="font-mono text-xs">AAÜT × %5 (min 500 ₺)</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-semibold">{fee.feeLabel}</span>
                <span className="text-2xl font-bold text-primary">
                  {formatTRY(fee.feeAmount)}
                </span>
              </div>
            </div>

            {/* Açıklama */}
            <Collapsible open={showExplain} onOpenChange={setShowExplain}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between"
                >
                  <span className="flex items-center gap-2 text-sm">
                    <HelpCircle className="h-4 w-4" />
                    Bu bedel nedir?
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showExplain ? "rotate-180" : ""
                    }`}
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 text-xs text-muted-foreground space-y-2 px-2">
                <p>
                  <FileText className="inline h-3 w-3 mr-1" />
                  Dosyanızın 2025-2026 AAÜT tarifesine göre objektif olarak
                  sınıflandırılması, dijital arşivlenmesi ve uzmanlık alanına
                  uygun avukat profillerine yönlendirilmesi için gereken{" "}
                  <strong>sistem operasyon bedelidir</strong>.
                </p>
                <p>
                  <ShieldCheck className="inline h-3 w-3 mr-1 text-emerald-600" />
                  Bu bedel <strong>vekâlet ücreti değildir</strong>; avukatınızla
                  anlaşacağınız hizmet bedeline dahil edilmez.
                </p>
                <p>
                  <CheckCircle2 className="inline h-3 w-3 mr-1 text-emerald-600" />
                  <strong>İade Garantisi:</strong> 48 saat içinde hiçbir avukat
                  ilanınıza teklif vermezse bu tutar otomatik olarak iade
                  edilir.
                </p>
              </CollapsibleContent>
            </Collapsible>

            {/* Uyarı */}
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-amber-800 dark:text-amber-200">
                Ödeme tamamlanana kadar ilanınız <strong>taslak</strong>{" "}
                durumunda kalır ve avukatlara gösterilmez.
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={paying}>
            Daha Sonra
          </Button>
          <Button onClick={handlePay} disabled={paying || loadingFee || !fee}>
            {paying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Yönlendiriliyor...
              </>
            ) : (
              <>
                <ShieldCheck className="mr-2 h-4 w-4" />
                {fee ? `${formatTRY(fee.feeAmount)} Öde ve Aktive Et` : "Öde"}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CaseListingFeeModal;

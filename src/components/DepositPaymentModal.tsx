import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard, Shield, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { calculateClientTotal, PLATFORM_FEE_LABEL } from "@/lib/security/transactionFee";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DepositPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceDetails: {
    lawyerName: string;
    lawyerId: string;
    serviceName: string;
    serviceType: "consultation" | "case";
    totalPrice: number;
    appointmentDate?: string;
    appointmentTime?: string;
    caseListingId?: string;
  };
  clientId: string;
  onPaymentComplete: (depositAmount: number) => void;
}

const DEPOSIT_AMOUNT = 1000;

const DepositPaymentModal = ({
  isOpen,
  onClose,
  serviceDetails,
  clientId,
  onPaymentComplete,
}: DepositPaymentModalProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);

  const isConsultation = serviceDetails.serviceType === "consultation";
  const lawyerAmount = isConsultation ? serviceDetails.totalPrice : DEPOSIT_AMOUNT;
  const remainingAmount = isConsultation ? 0 : Math.max(0, serviceDetails.totalPrice - DEPOSIT_AMOUNT);

  // %12 Güvenli Ödeme ve Dijital Dosya Hizmet Bedeli
  const fee = calculateClientTotal(lawyerAmount);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      const { error: paymentError } = await supabase
        .from("payment_transactions")
        .insert({
          client_id: clientId,
          amount: fee.clientTotal,
          transaction_type: "deposit",
          status: "completed",
          description: isConsultation
            ? `${serviceDetails.lawyerName} - Danışmanlık ücreti`
            : `${serviceDetails.lawyerName} - Dava hizmeti depozitosu`,
          metadata: {
            lawyer_id: serviceDetails.lawyerId,
            lawyer_name: serviceDetails.lawyerName,
            service_name: serviceDetails.serviceName,
            service_type: serviceDetails.serviceType,
            lawyer_amount: lawyerAmount,
            platform_fee: fee.platformFee,
            client_total: fee.clientTotal,
            total_price: serviceDetails.totalPrice,
            case_listing_id: serviceDetails.caseListingId,
          },
        });

      if (paymentError) throw paymentError;

      toast({
        title: "Ödeme Başarılı",
        description: isConsultation
          ? "Danışmanlık ücreti ödendi. Avukat onayı bekleniyor."
          : "Depozito ödendi. Avukat onayı bekleniyor.",
      });

      onPaymentComplete(lawyerAmount);
      onClose();
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Ödeme Hatası",
        description: "Ödeme işlemi sırasında bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            {isConsultation ? "Danışmanlık Ödemesi" : "Depozito Ödemesi"}
          </DialogTitle>
          <DialogDescription>
            {isConsultation
              ? "Danışmanlık hizmeti için ödeme yapın."
              : "Dava hizmeti için güvence depozitosu ödeyin."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Hizmet Bilgisi */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Avukat</span>
              <span className="font-medium">{serviceDetails.lawyerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Hizmet</span>
              <span className="font-medium">{serviceDetails.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Tür</span>
              <Badge variant={isConsultation ? "secondary" : "default"}>
                {isConsultation ? "Danışmanlık" : "Dava Hizmeti"}
              </Badge>
            </div>
            {serviceDetails.appointmentDate && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tarih</span>
                <span className="font-medium">{serviceDetails.appointmentDate}</span>
              </div>
            )}
            {serviceDetails.appointmentTime && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Saat</span>
                <span className="font-medium">{serviceDetails.appointmentTime}</span>
              </div>
            )}
          </div>

          {/* Ödeme Detayları — %12 hizmet bedeli dahil */}
          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Hizmet Ücreti (Avukata giden)</span>
              <span>{lawyerAmount.toLocaleString("tr-TR")} ₺</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <Shield className="h-3 w-3 text-primary" />
                {PLATFORM_FEE_LABEL}
                <span className="text-xs opacity-60">(%12)</span>
              </span>
              <span className="text-primary">+{fee.platformFee.toLocaleString("tr-TR")} ₺</span>
            </div>
            {!isConsultation && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Kalan Ödeme (Sonra)</span>
                <span>{remainingAmount.toLocaleString("tr-TR")} ₺</span>
              </div>
            )}
            <hr className="my-2" />
            <div className="flex justify-between font-bold">
              <span>Şimdi Ödenecek</span>
              <span className="text-primary text-lg">{fee.clientTotal.toLocaleString("tr-TR")} ₺</span>
            </div>
          </div>

          {/* Emanet Koruması */}
          <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-xs">
                <p className="font-medium text-primary">Emanet Koruması</p>
                <p className="text-muted-foreground mt-1">
                  {isConsultation
                    ? "Ödemeniz avukat randevuyu onaylayıncaya kadar güvende tutulur. Avukat reddeterse ödemeniz iade edilir."
                    : "Depozitonuz avukat zorunlu belgeleri yükleyip onaylatana kadar güvende tutulur."}
                </p>
              </div>
            </div>
          </div>

          {/* Dava Hizmeti Ek Bilgi */}
          {!isConsultation && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
                <div className="text-xs">
                  <p className="font-medium text-amber-600 dark:text-amber-400">Dava Hizmeti Süreci</p>
                  <ul className="text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                    <li>Avukat kabul ederse kalan ücreti ödemeniz gerekir</li>
                    <li>Avukat 5 gün içinde UYAP belgelerini yüklemek zorundadır</li>
                    <li>Belgeler onaylanmazsa tam iade yapılır</li>
                    <li>Avukat reddeterse depozito iade edilir</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* İptal / İade */}
          <div className="p-3 rounded-lg bg-muted/50 border">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p className="font-medium">İptal ve İade Koşulları:</p>
                <ul className="mt-1 space-y-1">
                  <li>• Avukat reddetirse: Tam iade</li>
                  <li>• Avukat belge yüklemezse (5 gün): Tam iade</li>
                  <li>• Müvekkil iptal ederse: Platform politikasına göre</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={processing}>
            İptal
          </Button>
          <Button onClick={handlePayment} disabled={processing}>
            {processing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                İşleniyor...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {fee.clientTotal.toLocaleString("tr-TR")} ₺ Öde
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DepositPaymentModal;

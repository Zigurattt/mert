import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard, Shield, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { calculateClientTotal, PLATFORM_FEE_LABEL, formatTRY } from "@/lib/security/transactionFee";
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
    serviceType: "consultation" | "case"; // danışmanlık vs dava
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
  onPaymentComplete
}: DepositPaymentModalProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);

  const isConsultation = serviceDetails.serviceType === "consultation";
  const depositAmount = isConsultation ? serviceDetails.totalPrice : DEPOSIT_AMOUNT;
  const remainingAmount = isConsultation ? 0 : Math.max(0, serviceDetails.totalPrice - DEPOSIT_AMOUNT);

  // Platform hizmet bedeli hesaplama (%12)
  const feeBreakdown = calculateClientTotal(depositAmount);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      const { error: paymentError } = await supabase
        .from("payment_transactions")
        .insert({
          client_id: clientId,
          amount: feeBreakdown.clientTotal,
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
            lawyer_amount: depositAmount,
            platform_fee: feeBreakdown.platformFee,
            client_total: feeBreakdown.clientTotal,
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

      onPaymentComplete(depositAmount);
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

          {/* Emanet Koruması Bilgisi */}
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-blue-500 mt-0.5" />
              <div className="text-xs">
                <p className="font-medium text-blue-600 dark:text-blue-400">Emanet Koruması</p>
                <p className="text-muted-foreground mt-1">
                  {isConsultation 
                    ? "Ödemeniz avukat randevuyu onaylayıncaya kadar güvende tutulur. Avukat reddeterse ödemeniz iade edilir."
                    : "Depozitonuz avukat zorunlu belgeleri (Vekalet Kaydı, Tensip Tutanağı, Taraf Bilgileri) yükleyip onaylatana kadar güvende tutulur."
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Dava Hizmeti İçin Ek Bilgi */}
          {!isConsultation && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
                <div className="text-xs">
                  <p className="font-medium text-amber-600 dark:text-amber-400">Dava Hizmeti Süreci</p>
                  <ul className="text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                    <li>Avukat kabul ederse kalan ücreti ({remainingAmount.toLocaleString("tr-TR")} TL) ödemeniz gerekir</li>
                    <li>Avukat 5 gün içinde UYAP belgelerini yüklemek zorundadır</li>
                    <li>Belgeler onaylanmazsa tam iade yapılır</li>
                    <li>Avukat reddeterse depozito iade edilir</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* İptal/İade Bilgisi */}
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
                {depositAmount.toLocaleString("tr-TR")} TL Öde
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DepositPaymentModal;

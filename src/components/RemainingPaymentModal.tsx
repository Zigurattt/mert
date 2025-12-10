import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard, Shield, FileText, CheckCircle, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RemainingPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentDetails: {
    id: string;
    lawyerName: string;
    serviceName: string;
    totalPrice: number;
    depositPaid: number;
    appointmentDate?: string;
  };
  clientId: string;
  onPaymentComplete: () => void;
}

const RemainingPaymentModal = ({
  isOpen,
  onClose,
  appointmentDetails,
  clientId,
  onPaymentComplete
}: RemainingPaymentModalProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);

  const remainingAmount = Math.max(0, appointmentDetails.totalPrice - appointmentDetails.depositPaid);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      // Create remaining payment transaction
      if (remainingAmount > 0) {
        const { error: paymentError } = await supabase
          .from("payment_transactions")
          .insert({
            client_id: clientId,
            appointment_id: appointmentDetails.id,
            amount: remainingAmount,
            transaction_type: "session_payment",
            status: "completed",
            description: `${appointmentDetails.lawyerName} - Kalan hizmet ücreti`,
            metadata: {
              total_price: appointmentDetails.totalPrice,
              deposit_paid: appointmentDetails.depositPaid,
              remaining_paid: remainingAmount
            }
          });

        if (paymentError) throw paymentError;
      }

      // Update appointment - payment complete, waiting for documents
      const { error: appointmentError } = await supabase
        .from("appointments")
        .update({ 
          payment_status: "paid",
          status: "confirmed"
        })
        .eq("id", appointmentDetails.id);

      if (appointmentError) throw appointmentError;

      // Send notification to lawyer about document upload requirement
      const { data: appointment } = await supabase
        .from("appointments")
        .select("lawyer_id, consultation_type")
        .eq("id", appointmentDetails.id)
        .single();

      if (appointment) {
        const { data: lawyer } = await supabase
          .from("lawyers")
          .select("user_id")
          .eq("id", appointment.lawyer_id)
          .single();

        if (lawyer && appointment.consultation_type !== "danismanlik") {
          // Create notification for lawyer to upload documents
          await supabase
            .from("notifications")
            .insert({
              user_id: lawyer.user_id,
              title: "Belge Yükleme Gerekli",
              message: "Müvekkil ödemeyi tamamladı. Lütfen 5 gün içinde zorunlu UYAP belgelerini yükleyin.",
              type: "document_required",
              related_id: appointmentDetails.id,
              related_type: "appointment"
            });
        }
      }

      toast({
        title: "Ödeme Başarılı",
        description: "Kalan tutar ödendi. Avukat belge yükleme sürecine başlayacak.",
      });

      onPaymentComplete();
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Kalan Ödeme
          </DialogTitle>
          <DialogDescription>
            Avukat hizmeti kabul etti. Kalan tutarı ödeyerek devam edin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Onay Bilgisi */}
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                Avukat talebinizi kabul etti!
              </span>
            </div>
          </div>

          {/* Hizmet Bilgisi */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Avukat</span>
              <span className="font-medium">{appointmentDetails.lawyerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Hizmet</span>
              <span className="font-medium">{appointmentDetails.serviceName}</span>
            </div>
            {appointmentDetails.appointmentDate && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Tarih</span>
                <span className="font-medium">{appointmentDetails.appointmentDate}</span>
              </div>
            )}
          </div>

          {/* Ödeme Detayları */}
          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Toplam Hizmet Ücreti</span>
              <span>{appointmentDetails.totalPrice.toLocaleString("tr-TR")} TL</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ödenen Depozito</span>
              <span className="text-green-600">
                -{appointmentDetails.depositPaid.toLocaleString("tr-TR")} TL
              </span>
            </div>
            <hr className="my-2" />
            <div className="flex justify-between font-bold">
              <span>Kalan Tutar</span>
              <span className="text-primary">{remainingAmount.toLocaleString("tr-TR")} TL</span>
            </div>
          </div>

          {/* Belge Bilgisi */}
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-amber-500 mt-0.5" />
              <div className="text-xs">
                <p className="font-medium text-amber-600 dark:text-amber-400">Sonraki Adım</p>
                <p className="text-muted-foreground mt-1">
                  Ödeme sonrası avukat 5 gün içinde zorunlu UYAP belgelerini yükleyecektir:
                </p>
                <ul className="text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>Vekalet Kaydı</li>
                  <li>Tensip Tutanağı / Dava Açma Belgesi</li>
                  <li>Taraf Bilgileri Sorgusu</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Emanet Koruması */}
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-blue-500 mt-0.5" />
              <div className="text-xs">
                <p className="font-medium text-blue-600 dark:text-blue-400">Emanet Koruması</p>
                <p className="text-muted-foreground mt-1">
                  Ödemeniz belgeler onaylanana kadar emanette tutulur. 
                  Avukat belgeleri yüklemezse tam iade yapılır.
                </p>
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
            ) : remainingAmount > 0 ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {remainingAmount.toLocaleString("tr-TR")} TL Öde
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Onayla
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RemainingPaymentModal;

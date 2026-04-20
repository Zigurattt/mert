import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { trackCriticalOperation } from "@/lib/sentry";
import { CreditCard, CheckCircle, Wallet, Video, AlertCircle, FlaskConical } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SessionPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    grand_total: number;
    lawyer_name: string;
    service_name?: string;
    meet_link?: string;
  };
  clientId: string;
  depositPaid: number;
  onPaymentComplete: () => void;
}

const SessionPaymentModal = ({
  isOpen,
  onClose,
  appointment,
  clientId,
  depositPaid,
  onPaymentComplete
}: SessionPaymentModalProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);
  const [isSandbox, setIsSandbox] = useState(false);

  const remainingAmount = Math.max(0, appointment.grand_total - depositPaid);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      await trackCriticalOperation(
        "session_payment",
        { appointment_id: appointment.id, lawyer: appointment.lawyer_name },
        async () => {
          const { data, error } = await supabase.functions.invoke("iyzico-checkout", {
            body: { installment_id: appointment.id },
          });

          if (error) throw error;
          if (data?.is_sandbox) setIsSandbox(true);

          if (data?.is_sandbox) setIsSandbox(true);

          if (data?.payment_page_url) {
            // İyzico ödeme sayfasına yönlendir
            window.location.href = data.payment_page_url;
          } else if (data?.checkout_form_content) {
            // Checkout formunu sayfaya enjekte et
            const container = document.createElement("div");
            container.innerHTML = data.checkout_form_content;
            document.body.appendChild(container);
            const scripts = container.querySelectorAll("script");
            scripts.forEach((s) => {
              const ns = document.createElement("script");
              ns.textContent = s.textContent;
              document.head.appendChild(ns);
            });
          } else {
            toast({
              title: "Ödeme Başlatıldı",
              description: "Ödeme entegrasyonu test modunda. Gerçek ortamda iyzico sayfası açılacak.",
            });
            onPaymentComplete();
            onClose();
          }
        }
      );
    } catch (error: any) {
      console.error('Payment error:', error);
      toast({
        title: "Ödeme Hatası",
        description: error.message ?? "Ödeme işlemi sırasında bir hata oluştu.",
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
            Seans Ödemesi
            {isSandbox && (
              <Badge variant="secondary" className="ml-auto text-[10px] gap-1">
                <FlaskConical className="h-3 w-3" /> Test Modu
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Toplantı linkinin aktif edilmesi için kalan tutarı ödemeniz gerekmektedir.
            {isSandbox && " (Test modunda gerçek ödeme alınmaz.)"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Avukat Bilgisi */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Avukat</span>
            <span className="font-medium">{appointment.lawyer_name}</span>
          </div>

          {/* Ödeme Detayları */}
          <div className="space-y-2 p-4 border rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Hizmet Ücreti</span>
              <span>{appointment.grand_total.toLocaleString('tr-TR')} TL</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ödenen Depozito</span>
              <span className="text-green-600">-{depositPaid.toLocaleString('tr-TR')} TL</span>
            </div>
            <hr className="my-2" />
            <div className="flex justify-between font-bold">
              <span>Kalan Tutar</span>
              <span className="text-primary">{remainingAmount.toLocaleString('tr-TR')} TL</span>
            </div>
          </div>

          {/* Bilgilendirme */}
          <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
            <Video className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-700 dark:text-blue-300">
              <p className="font-medium mb-1">Ödeme sonrası:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Video görüşme linkiniz aktif edilecek</li>
                <li>Güvenli mesajlaşma açılacak</li>
                <li>Randevunuz onaylanacak</li>
              </ul>
            </div>
          </div>

          {remainingAmount === 0 && (
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700 dark:text-green-300">
                Depozito tutarı hizmet ücretini karşılıyor. Ek ödeme gerekmez.
              </span>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={processing}>
            İptal
          </Button>
          <Button onClick={handlePayment} disabled={processing}>
            {processing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                İşleniyor...
              </>
            ) : (
              <>
                <Wallet className="h-4 w-4 mr-2" />
                {remainingAmount > 0 
                  ? `${remainingAmount.toLocaleString('tr-TR')} TL Öde` 
                  : 'Onayla ve Aktif Et'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SessionPaymentModal;

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CreditCard,
  Building2,
  Calendar,
  CheckCircle,
  AlertCircle,
  FileText,
  Shield,
  Copy,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface Installment {
  id: string;
  installment_number: number;
  amount: number;
  due_date: string;
  status: string;
}

interface BankDetails {
  bank_name: string;
  iban: string;
  account_holder: string;
}

interface PaymentPlan {
  id: string;
  total_amount: number;
  upfront_amount: number;
  installment_count: number;
  installment_amount: number;
  payment_method: string;
  bank_transfer_enabled: boolean;
  bank_details: BankDetails | null;
  notes: string | null;
  status: string;
}

interface ClientPaymentPlanViewProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  clientId: string;
  lawyerName: string;
  onPaymentComplete: () => void;
}

const ClientPaymentPlanView = ({
  isOpen,
  onClose,
  appointmentId,
  clientId,
  lawyerName,
  onPaymentComplete,
}: ClientPaymentPlanViewProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan | null>(null);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<"credit_card" | "bank_transfer">("credit_card");

  useEffect(() => {
    if (isOpen) {
      fetchPaymentPlan();
    }
  }, [isOpen, appointmentId]);

  const fetchPaymentPlan = async () => {
    setLoading(true);
    try {
      const { data: plan, error: planError } = await supabase
        .from("lawyer_payment_plans")
        .select("*")
        .eq("appointment_id", appointmentId)
        .single();

      if (planError) throw planError;
      setPaymentPlan({
        ...plan,
        bank_details: plan.bank_details as unknown as BankDetails | null,
      });

      // Set default payment method based on plan
      if (plan.payment_method === "bank_transfer") {
        setSelectedPaymentMethod("bank_transfer");
      } else if (plan.payment_method === "credit_card") {
        setSelectedPaymentMethod("credit_card");
      }

      // Fetch installments if any
      if (plan.installment_count > 0) {
        const { data: installmentData } = await supabase
          .from("installment_payments")
          .select("*")
          .eq("payment_plan_id", plan.id)
          .order("installment_number", { ascending: true });

        setInstallments(installmentData || []);
      }
    } catch (error) {
      console.error("Error fetching payment plan:", error);
      toast({
        title: "Hata",
        description: "Ödeme planı yüklenemedi.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Kopyalandı",
      description: "IBAN panoya kopyalandı.",
    });
  };

  const handleAcceptAndPay = async () => {
    if (!paymentPlan) return;

    setProcessing(true);
    try {
      // Update payment plan status
      await supabase
        .from("lawyer_payment_plans")
        .update({
          status: "accepted",
          client_accepted_at: new Date().toISOString(),
        })
        .eq("id", paymentPlan.id);

      if (selectedPaymentMethod === "credit_card") {
        // For credit card - process upfront payment directly
        await supabase.from("payment_transactions").insert({
          client_id: clientId,
          appointment_id: appointmentId,
          amount: paymentPlan.upfront_amount,
          transaction_type: "session_payment",
          status: "completed",
          description: `${lawyerName} - Peşinat ödemesi`,
          metadata: {
            payment_plan_id: paymentPlan.id,
            payment_type: "upfront",
            method: "credit_card",
          },
        });

        // Update appointment status
        await supabase
          .from("appointments")
          .update({
            workflow_status: paymentPlan.installment_count > 0 
              ? "installment_active" 
              : "awaiting_documents",
            payment_status: paymentPlan.installment_count > 0 ? "partial" : "paid",
          })
          .eq("id", appointmentId);

        toast({
          title: "Ödeme Başarılı",
          description: "Peşinat ödemesi tamamlandı.",
        });

        onPaymentComplete();
        onClose();
      } else {
        // For bank transfer - show instructions
        await supabase
          .from("appointments")
          .update({
            workflow_status: "awaiting_bank_transfer",
          })
          .eq("id", appointmentId);

        toast({
          title: "Plan Kabul Edildi",
          description: "Lütfen havale yapıp dekont yükleyin.",
        });

        onPaymentComplete();
        onClose();
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Hata",
        description: "İşlem sırasında bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!paymentPlan) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Ödeme planı bulunamadı.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Ödeme Planı
          </DialogTitle>
          <DialogDescription>
            Av. {lawyerName} tarafından belirlenen ödeme planı
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Payment Summary */}
          <div className="p-4 border rounded-lg space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Toplam Tutar</span>
              <span className="font-bold text-lg">
                {paymentPlan.total_amount.toLocaleString("tr-TR")} TL
              </span>
            </div>
            
            {paymentPlan.upfront_amount > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Peşinat</span>
                <span className="font-medium text-primary">
                  {paymentPlan.upfront_amount.toLocaleString("tr-TR")} TL
                </span>
              </div>
            )}

            {paymentPlan.installment_count > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Taksit</span>
                <span>
                  {paymentPlan.installment_count} x{" "}
                  {paymentPlan.installment_amount.toLocaleString("tr-TR", {
                    maximumFractionDigits: 2,
                  })}{" "}
                  TL
                </span>
              </div>
            )}
          </div>

          {/* Installment Schedule */}
          {installments.length > 0 && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Taksit Takvimi
              </Label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {installments.map((inst) => (
                  <div
                    key={inst.id}
                    className="flex items-center justify-between p-2 bg-muted/50 rounded-lg text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={inst.status === "paid" ? "default" : "outline"}>
                        {inst.installment_number}. Taksit
                      </Badge>
                      <span className="text-muted-foreground">
                        {format(new Date(inst.due_date), "d MMMM yyyy", { locale: tr })}
                      </span>
                    </div>
                    <span className="font-medium">
                      {inst.amount.toLocaleString("tr-TR")} TL
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Method Selection */}
          {paymentPlan.payment_method === "mixed" && (
            <div className="space-y-3">
              <Label>Ödeme Yöntemi Seçin</Label>
              <RadioGroup
                value={selectedPaymentMethod}
                onValueChange={(v) => setSelectedPaymentMethod(v as any)}
                className="grid gap-2"
              >
                <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                  <RadioGroupItem value="credit_card" id="cc" />
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="cc" className="cursor-pointer flex-1">
                    Kredi Kartı
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                  <RadioGroupItem value="bank_transfer" id="bt" />
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <Label htmlFor="bt" className="cursor-pointer flex-1">
                    Havale/EFT
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Bank Details */}
          {(paymentPlan.payment_method === "bank_transfer" ||
            (paymentPlan.payment_method === "mixed" && selectedPaymentMethod === "bank_transfer")) &&
            paymentPlan.bank_details && (
              <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800 space-y-3">
                <Label className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <Building2 className="h-4 w-4" />
                  Havale Bilgileri
                </Label>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Banka:</span>
                    <span className="ml-2 font-medium">{paymentPlan.bank_details.bank_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">IBAN:</span>
                    <code className="bg-muted px-2 py-1 rounded text-xs">
                      {paymentPlan.bank_details.iban}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => copyToClipboard(paymentPlan.bank_details!.iban)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Hesap Sahibi:</span>
                    <span className="ml-2 font-medium">{paymentPlan.bank_details.account_holder}</span>
                  </div>
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  ⚠️ Havale sonrası dekont yüklemeniz gerekmektedir.
                </p>
              </div>
            )}

          {/* Lawyer Notes */}
          {paymentPlan.notes && (
            <div className="p-3 bg-muted/50 rounded-lg">
              <Label className="text-xs text-muted-foreground">Avukat Notu:</Label>
              <p className="text-sm mt-1">{paymentPlan.notes}</p>
            </div>
          )}

          {/* Escrow Protection Notice */}
          <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-start gap-2">
              <Shield className="h-4 w-4 text-green-600 mt-0.5" />
              <div className="text-xs">
                <p className="font-medium text-green-700 dark:text-green-300">
                  Emanet Koruması
                </p>
                <p className="text-muted-foreground mt-1">
                  Ödemeleriniz belgeler onaylanana kadar güvende tutulur.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={processing}>
            Reddet
          </Button>
          <Button onClick={handleAcceptAndPay} disabled={processing}>
            {processing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                İşleniyor...
              </>
            ) : selectedPaymentMethod === "bank_transfer" ? (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Kabul Et (Havale Yapacağım)
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 mr-2" />
                {paymentPlan.upfront_amount.toLocaleString("tr-TR")} TL Öde
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClientPaymentPlanView;

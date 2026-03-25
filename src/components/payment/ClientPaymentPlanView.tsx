import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  CreditCard, Building2, Calendar, CheckCircle,
  AlertCircle, FileText, Shield, Copy, Info,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { formatTRY, INSTALLMENT_STATUS_LABELS } from "@/lib/marketplace/feeCalculator";

interface Installment {
  id: string;
  installment_number: number;
  grand_total: number;
  lawyer_net_amount: number;
  lawyer_platform_fee: number;
  client_platform_fee: number;
  bank_fee: number;
  payment_method: string;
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
  isOpen, onClose, appointmentId, clientId, lawyerName, onPaymentComplete,
}: ClientPaymentPlanViewProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan | null>(null);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<"credit_card" | "eft_havale">("credit_card");
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isOpen) fetchPaymentPlan();
  }, [isOpen, appointmentId]);

  const fetchPaymentPlan = async () => {
    setLoading(true);
    try {
      const { data: plan, error } = await supabase
        .from("lawyer_payment_plans")
        .select("*")
        .eq("appointment_id", appointmentId)
        .single();
      if (error) throw error;
      setPaymentPlan({ ...plan, bank_details: plan.bank_details as unknown as BankDetails | null });
      if (plan.payment_method === "eft_havale") setSelectedMethod("eft_havale");

      // Fetch new installment_payments with split-commission columns
      const { data: instData } = await supabase
        .from("installment_payments")
        .select("id, installment_number, grand_total, lawyer_net_amount, lawyer_platform_fee, client_platform_fee, bank_fee, payment_method, due_date, status")
        .eq("appointment_id", appointmentId)
        .order("installment_number", { ascending: true });
      setInstallments((instData || []) as Installment[]);
    } catch (e) {
      console.error(e);
      toast({ title: "Hata", description: "Ödeme planı yüklenemedi.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Kopyalandı", description: "IBAN panoya kopyalandı." });
  };

  const handleAcceptAndPay = async () => {
    if (!paymentPlan) return;
    setProcessing(true);
    try {
      await supabase
        .from("lawyer_payment_plans")
        .update({ status: "accepted", client_accepted_at: new Date().toISOString() })
        .eq("id", paymentPlan.id);

      if (selectedMethod === "credit_card") {
        await supabase.from("payment_transactions").insert({
          client_id: clientId,
          appointment_id: appointmentId,
          amount: paymentPlan.upfront_amount,
          transaction_type: "session_payment",
          status: "completed",
          description: `${lawyerName} - Peşinat ödemesi`,
          metadata: { payment_plan_id: paymentPlan.id, payment_type: "upfront", method: "credit_card" },
        });

        await supabase
          .from("appointments")
          .update({
            workflow_status: paymentPlan.installment_count > 0 ? "installment_active" : "awaiting_documents",
            payment_status: paymentPlan.installment_count > 0 ? "partial" : "paid",
          })
          .eq("id", appointmentId);

        toast({ title: "Ödeme Başarılı", description: "Peşinat ödemesi tamamlandı." });
      } else {
        await supabase
          .from("appointments")
          .update({ workflow_status: "awaiting_bank_transfer" })
          .eq("id", appointmentId);
        toast({ title: "Plan Kabul Edildi", description: "Lütfen havale yapıp dekont yükleyin." });
      }

      onPaymentComplete();
      onClose();
    } catch (e) {
      console.error(e);
      toast({ title: "Hata", description: "İşlem sırasında bir hata oluştu.", variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <div className="flex items-center justify-center py-12">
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
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Ödeme planı bulunamadı.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Use installment data if present, otherwise fall back to plan totals
  const firstInst = installments[0];
  const displayGrandTotal = firstInst?.grand_total ?? paymentPlan.upfront_amount;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Ödeme Planı
          </DialogTitle>
          <DialogDescription>Av. {lawyerName} tarafından belirlenen ödeme planı</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Summary card */}
          <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5 space-y-2 text-sm">
            <div className="flex justify-between font-bold text-base">
              <span>Toplam Ödeyeceğiniz</span>
              <span className="text-primary">{formatTRY(paymentPlan.total_amount)}</span>
            </div>
            {paymentPlan.installment_count > 1 && (
              <>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Taksit Sayısı</span>
                  <span className="font-medium">{paymentPlan.installment_count} taksit</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Her Taksit</span>
                  <span className="font-medium">{formatTRY(firstInst?.grand_total ?? paymentPlan.installment_amount)}</span>
                </div>
              </>
            )}
          </div>

          {/* Fee breakdown toggle */}
          {firstInst && (
            <button
              type="button"
              className="flex items-center gap-1.5 text-xs text-primary hover:underline"
              onClick={() => setShowDetails(v => !v)}
            >
              <Info className="h-3.5 w-3.5" />
              {showDetails ? "Ücret dökümünü gizle" : "Ücret dökümünü göster"}
            </button>
          )}

          {showDetails && firstInst && (
            <div className="p-3 border rounded-lg bg-muted/30 text-xs space-y-1.5">
              <p className="font-semibold text-sm mb-1">Komisyon Dökümü (taksit başına)</p>
              <FeeRow label="Avukat net tutarı" value={formatTRY(firstInst.lawyer_net_amount)} />
              <FeeRow label="Platform payı (avukattan %6)" value={formatTRY(firstInst.lawyer_platform_fee)} warn />
              <FeeRow label="Platform payı (sizden %6)" value={formatTRY(firstInst.client_platform_fee)} warn />
              {firstInst.payment_method === "credit_card" && (
                <FeeRow label="Banka/POS komisyonu (%2.5)" value={formatTRY(firstInst.bank_fee)} warn />
              )}
              <Separator />
              <FeeRow label="Sizin ödemeniz" value={formatTRY(firstInst.grand_total)} bold />
            </div>
          )}

          {/* Installment schedule */}
          {installments.length > 1 && (
            <div className="space-y-1.5">
              <Label className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" /> Taksit Takvimi
              </Label>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {installments.map((inst) => {
                  const si = INSTALLMENT_STATUS_LABELS[inst.status] ?? { label: inst.status, color: "bg-muted text-muted-foreground" };
                  return (
                    <div key={inst.id} className="flex items-center justify-between p-2 bg-muted/50 rounded text-xs">
                      <div className="flex items-center gap-2">
                        <Badge className={`${si.color} border-0 text-xs`}>{inst.installment_number}. Taksit</Badge>
                        <span className="text-muted-foreground">
                          {format(new Date(inst.due_date), "d MMM yyyy", { locale: tr })}
                        </span>
                      </div>
                      <span className="font-semibold">{formatTRY(inst.grand_total)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Payment method (mixed plan) */}
          {paymentPlan.payment_method === "mixed" && (
            <div className="space-y-2">
              <Label>Ödeme Yöntemi Seçin</Label>
              <RadioGroup value={selectedMethod} onValueChange={(v) => setSelectedMethod(v as any)} className="grid grid-cols-2 gap-2">
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${selectedMethod === "credit_card" ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                  <RadioGroupItem value="credit_card" /><CreditCard className="h-4 w-4" />
                  <span className="text-sm">Kredi Kartı</span>
                </label>
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${selectedMethod === "eft_havale" ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                  <RadioGroupItem value="eft_havale" /><Building2 className="h-4 w-4" />
                  <span className="text-sm">EFT / Havale</span>
                </label>
              </RadioGroup>
            </div>
          )}

          {/* Bank details */}
          {(paymentPlan.payment_method === "eft_havale" ||
            (paymentPlan.payment_method === "mixed" && selectedMethod === "eft_havale")) &&
            paymentPlan.bank_details && (
              <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800 space-y-2.5 text-sm">
                <Label className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <Building2 className="h-4 w-4" /> Havale Bilgileri
                </Label>
                <div className="space-y-1">
                  <div><span className="text-muted-foreground">Banka: </span><span className="font-medium">{paymentPlan.bank_details.bank_name}</span></div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">IBAN:</span>
                    <code className="bg-white dark:bg-muted px-2 py-0.5 rounded text-xs">{paymentPlan.bank_details.iban}</code>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(paymentPlan.bank_details!.iban)}>
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <div><span className="text-muted-foreground">Hesap Sahibi: </span><span className="font-medium">{paymentPlan.bank_details.account_holder}</span></div>
                </div>
                <p className="text-xs text-blue-600 dark:text-blue-400">⚠️ Havale sonrası dekont yüklemeniz gerekmektedir.</p>
              </div>
            )}

          {/* Lawyer notes */}
          {paymentPlan.notes && (
            <div className="p-3 bg-muted/50 rounded-lg text-sm">
              <span className="text-xs text-muted-foreground">Avukat Notu: </span>
              <p className="mt-0.5">{paymentPlan.notes}</p>
            </div>
          )}

          {/* Escrow notice */}
          <div className="flex gap-2 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
            <Shield className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-medium text-green-700 dark:text-green-300">Emanet Koruması</p>
              <p className="text-muted-foreground mt-0.5">Ödemeleriniz belgeler onaylanana kadar güvende tutulur.</p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={processing}>Reddet</Button>
          <Button onClick={handleAcceptAndPay} disabled={processing}>
            {processing ? (
              <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />İşleniyor...</>
            ) : selectedMethod === "eft_havale" ? (
              <><CheckCircle className="h-4 w-4 mr-2" />Kabul Et (Havale Yapacağım)</>
            ) : (
              <><CreditCard className="h-4 w-4 mr-2" />{formatTRY(displayGrandTotal)} Öde</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

function FeeRow({ label, value, warn, bold }: { label: string; value: string; warn?: boolean; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-semibold text-sm" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className={warn ? "text-amber-600" : bold ? "text-primary" : ""}>{value}</span>
    </div>
  );
}

export default ClientPaymentPlanView;

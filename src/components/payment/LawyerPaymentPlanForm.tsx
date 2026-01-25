import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  Calculator,
  Info,
  Plus,
  Minus,
} from "lucide-react";
import { addDays, format } from "date-fns";
import { tr } from "date-fns/locale";

interface LawyerPaymentPlanFormProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    clientName: string;
    serviceName: string;
    totalPrice: number;
  };
  lawyerId: string;
  onPlanCreated: () => void;
}

const LawyerPaymentPlanForm = ({
  isOpen,
  onClose,
  appointment,
  lawyerId,
  onPlanCreated,
}: LawyerPaymentPlanFormProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);

  // Payment plan state
  const [paymentMethod, setPaymentMethod] = useState<"credit_card" | "bank_transfer" | "mixed">("credit_card");
  const [upfrontAmount, setUpfrontAmount] = useState(appointment.totalPrice);
  const [installmentCount, setInstallmentCount] = useState(1);
  const [bankTransferEnabled, setBankTransferEnabled] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    bank_name: "",
    iban: "",
    account_holder: "",
  });
  const [notes, setNotes] = useState("");

  // Calculate installment amount
  const remainingAfterUpfront = Math.max(0, appointment.totalPrice - upfrontAmount);
  const installmentAmount = installmentCount > 0 ? remainingAfterUpfront / installmentCount : 0;

  // Generate installment schedule preview
  const getInstallmentSchedule = () => {
    if (installmentCount <= 0 || remainingAfterUpfront <= 0) return [];
    
    const schedule = [];
    const today = new Date();
    
    for (let i = 0; i < installmentCount; i++) {
      schedule.push({
        number: i + 1,
        dueDate: addDays(today, 30 * (i + 1)),
        amount: installmentAmount,
      });
    }
    
    return schedule;
  };

  const handleSubmit = async () => {
    if (upfrontAmount < 0 || upfrontAmount > appointment.totalPrice) {
      toast({
        title: "Hata",
        description: "Peşinat tutarı geçersiz.",
        variant: "destructive",
      });
      return;
    }

    if (bankTransferEnabled && (!bankDetails.bank_name || !bankDetails.iban)) {
      toast({
        title: "Hata",
        description: "Havale için banka bilgilerini giriniz.",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      // Get client_id from appointment
      const { data: appointmentData } = await supabase
        .from("appointments")
        .select("client_id")
        .eq("id", appointment.id)
        .single();

      if (!appointmentData) throw new Error("Randevu bulunamadı");

      // Create payment plan
      const { data: paymentPlan, error: planError } = await supabase
        .from("lawyer_payment_plans")
        .insert({
          appointment_id: appointment.id,
          lawyer_id: lawyerId,
          total_amount: appointment.totalPrice,
          upfront_amount: upfrontAmount,
          installment_count: remainingAfterUpfront > 0 ? installmentCount : 0,
          installment_amount: installmentAmount,
          payment_method: paymentMethod,
          bank_transfer_enabled: bankTransferEnabled,
          bank_details: bankTransferEnabled ? bankDetails : null,
          notes,
          status: "pending",
        })
        .select()
        .single();

      if (planError) throw planError;

      // Create installment records if needed
      if (remainingAfterUpfront > 0 && installmentCount > 0) {
        const installments = getInstallmentSchedule().map((inst) => ({
          payment_plan_id: paymentPlan.id,
          appointment_id: appointment.id,
          client_id: appointmentData.client_id,
          installment_number: inst.number,
          amount: inst.amount,
          due_date: format(inst.dueDate, "yyyy-MM-dd"),
          status: "pending",
        }));

        const { error: installmentError } = await supabase
          .from("installment_payments")
          .insert(installments);

        if (installmentError) throw installmentError;
      }

      // Update appointment workflow
      await supabase
        .from("appointments")
        .update({
          workflow_status: "awaiting_payment_plan_acceptance",
        })
        .eq("id", appointment.id);

      // Notify client
      const { data: client } = await supabase
        .from("clients")
        .select("user_id")
        .eq("id", appointmentData.client_id)
        .single();

      if (client) {
        await supabase.from("notifications").insert({
          user_id: client.user_id,
          title: "Ödeme Planı Oluşturuldu",
          message: `Avukatınız ödeme planı belirledi. Lütfen onaylayın.`,
          type: "payment_plan",
          related_id: appointment.id,
          related_type: "appointment",
        });
      }

      toast({
        title: "Ödeme Planı Oluşturuldu",
        description: "Müvekkile bildirim gönderildi.",
      });

      onPlanCreated();
      onClose();
    } catch (error) {
      console.error("Error creating payment plan:", error);
      toast({
        title: "Hata",
        description: "Ödeme planı oluşturulamadı.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Ödeme Planı Belirle
          </DialogTitle>
          <DialogDescription>
            {appointment.clientName} için ödeme koşullarını belirleyin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Service Info */}
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Hizmet</span>
              <span className="font-medium">{appointment.serviceName}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-muted-foreground">Toplam Tutar</span>
              <span className="font-bold text-primary">
                {appointment.totalPrice.toLocaleString("tr-TR")} TL
              </span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
            <Label>Ödeme Yöntemi</Label>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as any)}
              className="grid gap-2"
            >
              <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                <RadioGroupItem value="credit_card" id="credit_card" />
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="credit_card" className="cursor-pointer flex-1">
                  Sadece Kredi Kartı
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <Label htmlFor="bank_transfer" className="cursor-pointer flex-1">
                  Sadece Havale/EFT
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50">
                <RadioGroupItem value="mixed" id="mixed" />
                <div className="flex gap-1">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </div>
                <Label htmlFor="mixed" className="cursor-pointer flex-1">
                  Her İkisi (Müvekkil Seçer)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Bank Details (if bank transfer enabled) */}
          {(paymentMethod === "bank_transfer" || paymentMethod === "mixed") && (
            <div className="space-y-3 p-4 border rounded-lg bg-blue-50/50 dark:bg-blue-950/20">
              <Label className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Banka Bilgileri
              </Label>
              <Input
                placeholder="Banka Adı (örn: Ziraat Bankası)"
                value={bankDetails.bank_name}
                onChange={(e) =>
                  setBankDetails({ ...bankDetails, bank_name: e.target.value })
                }
              />
              <Input
                placeholder="IBAN (TR...)"
                value={bankDetails.iban}
                onChange={(e) =>
                  setBankDetails({ ...bankDetails, iban: e.target.value })
                }
              />
              <Input
                placeholder="Hesap Sahibi"
                value={bankDetails.account_holder}
                onChange={(e) =>
                  setBankDetails({ ...bankDetails, account_holder: e.target.value })
                }
              />
            </div>
          )}

          {/* Upfront Amount */}
          <div className="space-y-3">
            <Label>Peşinat Tutarı (TL)</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={0}
                max={appointment.totalPrice}
                value={upfrontAmount}
                onChange={(e) => setUpfrontAmount(Number(e.target.value))}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setUpfrontAmount(appointment.totalPrice)}
                title="Tamamını Peşin"
              >
                <span className="text-xs">100%</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setUpfrontAmount(Math.round(appointment.totalPrice / 2))}
                title="Yarısını Peşin"
              >
                <span className="text-xs">50%</span>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Müvekkil bu tutarı hemen ödeyecek.
            </p>
          </div>

          {/* Installment Count */}
          {remainingAfterUpfront > 0 && (
            <div className="space-y-3">
              <Label>Taksit Sayısı</Label>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setInstallmentCount(Math.max(1, installmentCount - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="text-xl font-bold w-12 text-center">
                  {installmentCount}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setInstallmentCount(Math.min(12, installmentCount + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Installment Preview */}
              <div className="p-3 bg-muted/50 rounded-lg space-y-2">
                <p className="text-sm font-medium">Taksit Planı:</p>
                {getInstallmentSchedule().map((inst) => (
                  <div key={inst.number} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {inst.number}. Taksit - {format(inst.dueDate, "d MMMM yyyy", { locale: tr })}
                    </span>
                    <span className="font-medium">
                      {inst.amount.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} TL
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5 space-y-2">
            <p className="font-medium flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              Ödeme Özeti
            </p>
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span>Peşinat:</span>
                <span className="font-medium">
                  {upfrontAmount.toLocaleString("tr-TR")} TL
                </span>
              </div>
              {remainingAfterUpfront > 0 && (
                <>
                  <div className="flex justify-between">
                    <span>Taksitli Tutar:</span>
                    <span className="font-medium">
                      {remainingAfterUpfront.toLocaleString("tr-TR")} TL
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taksit Sayısı:</span>
                    <span>{installmentCount} x {installmentAmount.toLocaleString("tr-TR", { maximumFractionDigits: 2 })} TL</span>
                  </div>
                </>
              )}
              <hr className="my-2" />
              <div className="flex justify-between font-bold">
                <span>Toplam:</span>
                <span className="text-primary">
                  {appointment.totalPrice.toLocaleString("tr-TR")} TL
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>Ek Notlar (Opsiyonel)</Label>
            <Textarea
              placeholder="Müvekkile iletmek istediğiniz notlar..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={processing}>
            İptal
          </Button>
          <Button onClick={handleSubmit} disabled={processing}>
            {processing ? "Oluşturuluyor..." : "Ödeme Planı Gönder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LawyerPaymentPlanForm;

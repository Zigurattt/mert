import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  CreditCard, Building2, Calculator, Info,
  Plus, Minus, AlertCircle,
} from "lucide-react";
import { addDays, format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  calculateInstallmentFees, splitIntoInstallments,
  formatTRY, type PaymentMethodType,
} from "@/lib/marketplace/feeCalculator";

interface LawyerPaymentPlanFormProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    clientName: string;
    serviceName: string;
    /** lawyer_net_amount from DB */
    totalPrice: number;
  };
  lawyerId: string;
  onPlanCreated: () => void;
}

const LawyerPaymentPlanForm = ({
  isOpen, onClose, appointment, lawyerId, onPlanCreated,
}: LawyerPaymentPlanFormProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("credit_card");
  const [installmentCount, setInstallmentCount] = useState(1);
  const [bankDetails, setBankDetails] = useState({ bank_name: "", iban: "", account_holder: "" });
  const [notes, setNotes] = useState("");

  // Real-time fee calculations
  const breakdown = useMemo(
    () => calculateInstallmentFees(appointment.totalPrice, paymentMethod),
    [appointment.totalPrice, paymentMethod]
  );

  const installmentBreakdowns = useMemo(
    () => splitIntoInstallments(appointment.totalPrice, installmentCount, paymentMethod),
    [appointment.totalPrice, installmentCount, paymentMethod]
  );

  const showBankFields = paymentMethod === "eft_havale";

  const handleSubmit = async () => {
    if (showBankFields && (!bankDetails.bank_name || !bankDetails.iban)) {
      toast({ title: "Hata", description: "Havale için banka bilgilerini giriniz.", variant: "destructive" });
      return;
    }

    setProcessing(true);
    try {
      const { data: apt } = await supabase
        .from("appointments")
        .select("client_id")
        .eq("id", appointment.id)
        .single();

      if (!apt) throw new Error("Randevu bulunamadı");

      // Create payment_plan record
      const { data: plan, error: planErr } = await supabase
        .from("payment_plans" as any)
        .insert({
          appointment_id: appointment.id,
          lawyer_id: lawyerId,
          client_id: apt.client_id,
          total_case_fee: appointment.totalPrice,
          status: "active",
        })
        .select()
        .single() as { data: any; error: any };

      if (planErr) throw planErr;

      // Also maintain legacy lawyer_payment_plans for negotiation flow
      const { data: legacyPlan, error: legacyErr } = await supabase
        .from("lawyer_payment_plans")
        .insert({
          appointment_id: appointment.id,
          lawyer_id: lawyerId,
          total_amount: breakdown.grandTotal,
          upfront_amount: installmentCount === 1 ? breakdown.grandTotal : installmentBreakdowns[0].grandTotal,
          installment_count: installmentCount,
          installment_amount: installmentCount > 1 ? installmentBreakdowns[0].grandTotal : 0,
          payment_method: paymentMethod,
          bank_transfer_enabled: showBankFields,
          bank_details: showBankFields ? bankDetails : null,
          notes,
          status: "pending",
        })
        .select()
        .single();

      if (legacyErr) throw legacyErr;

      // Insert installment_payments rows with auto fee-calc via DB trigger
      const today = new Date();
      const installments = installmentBreakdowns.map((b, i) => ({
        plan_id: plan.id,
        payment_plan_id: legacyPlan?.id ?? null,
        appointment_id: appointment.id,
        client_id: apt.client_id,
        installment_number: i + 1,
        payment_method: paymentMethod,
        lawyer_net_amount: b.lawyerNetAmount,
        // DB trigger auto-fills: lawyer_gross_amount, fees, grand_total
        amount: b.grandTotal,
        due_date: addDays(today, 30 * (i + 1)).toISOString(),
        status: "pending",
      }));

      const { error: instErr } = await supabase
        .from("installment_payments")
        .insert(installments);

      if (instErr) throw instErr;

      // Advance workflow
      await supabase
        .from("appointments")
        .update({ workflow_status: "awaiting_payment_plan_acceptance" })
        .eq("id", appointment.id);

      // Notify client
      const { data: client } = await supabase
        .from("clients").select("user_id").eq("id", apt.client_id).single();
      if (client) {
        await supabase.from("notifications").insert({
          user_id: client.user_id,
          title: "Ödeme Planı Oluşturuldu",
          message: "Avukatınız ödeme planı belirledi. Lütfen onaylayın.",
          type: "payment_plan",
          related_id: appointment.id,
          related_type: "appointment",
        });
      }

      toast({ title: "Ödeme Planı Gönderildi", description: "Müvekkile bildirim gönderildi." });
      onPlanCreated();
      onClose();
    } catch (e) {
      console.error(e);
      toast({ title: "Hata", description: "Ödeme planı oluşturulamadı.", variant: "destructive" });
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

        <div className="space-y-5 py-4">
          {/* Service info */}
          <div className="p-3 bg-muted/50 rounded-lg text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hizmet</span>
              <span className="font-medium">{appointment.serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Avukat Net Tutarı</span>
              <span className="font-bold text-primary">{formatTRY(appointment.totalPrice)}</span>
            </div>
          </div>

          {/* Payment method */}
          <div className="space-y-2">
            <Label>Ödeme Yöntemi</Label>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as PaymentMethodType)}
              className="grid grid-cols-2 gap-2"
            >
              <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${paymentMethod === "credit_card" ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                <RadioGroupItem value="credit_card" />
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Kredi Kartı</span>
              </label>
              <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${paymentMethod === "eft_havale" ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                <RadioGroupItem value="eft_havale" />
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">EFT / Havale</span>
              </label>
            </RadioGroup>
          </div>

          {/* Bank details */}
          {showBankFields && (
            <div className="space-y-2 p-4 border rounded-lg bg-blue-50/50 dark:bg-blue-950/20">
              <Label className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4" /> Banka Bilgileri
              </Label>
              <Input placeholder="Banka Adı" value={bankDetails.bank_name}
                onChange={e => setBankDetails(p => ({ ...p, bank_name: e.target.value }))} />
              <Input placeholder="IBAN (TR...)" value={bankDetails.iban}
                onChange={e => setBankDetails(p => ({ ...p, iban: e.target.value }))} />
              <Input placeholder="Hesap Sahibi" value={bankDetails.account_holder}
                onChange={e => setBankDetails(p => ({ ...p, account_holder: e.target.value }))} />
            </div>
          )}

          {/* Installment count */}
          <div className="space-y-2">
            <Label>Taksit Sayısı</Label>
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" size="icon"
                onClick={() => setInstallmentCount(c => Math.max(1, c - 1))}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="text-2xl font-bold w-10 text-center">{installmentCount}</span>
              <Button type="button" variant="outline" size="icon"
                onClick={() => setInstallmentCount(c => Math.min(12, c + 1))}>
                <Plus className="h-4 w-4" />
              </Button>
              {installmentCount > 1 && (
                <span className="text-xs text-muted-foreground ml-2">
                  Her taksit: {formatTRY(installmentBreakdowns[0]?.grandTotal ?? 0)} (müvekkil öder)
                </span>
              )}
            </div>
          </div>

          {/* Fee breakdown */}
          <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5 space-y-2 text-sm">
            <p className="font-semibold flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              Komisyon Dökümü ({installmentCount === 1 ? "Tek Ödeme" : `${installmentCount} Taksit`})
            </p>
            <Separator />
            <Row label="Avukat Net Tutarı (size girecek)" value={formatTRY(breakdown.lawyerNetAmount)} muted />
            <Row label="Avukat Brüt Tutarı" value={formatTRY(breakdown.lawyerGrossAmount)} />
            <Row label="Platform Payı (Avukat'tan %6)" value={`− ${formatTRY(breakdown.lawyerPlatformFee)}`} warn />
            <Separator />
            <Row label="Platform Payı (Müvekkil'den %6)" value={`+ ${formatTRY(breakdown.clientPlatformFee)}`} warn />
            {paymentMethod === "credit_card" && (
              <Row label="Banka/POS Komisyonu (%2.5)" value={`+ ${formatTRY(breakdown.bankFee)}`} warn />
            )}
            <Separator />
            <Row label="Müvekkil Ödeyecek (Toplam)" value={formatTRY(breakdown.grandTotal)} bold />
          </div>

          {/* Installment schedule preview (multi) */}
          {installmentCount > 1 && (
            <div className="space-y-1.5">
              <Label className="text-sm">Taksit Takvimi</Label>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {installmentBreakdowns.map((b, i) => (
                  <div key={i} className="flex justify-between text-xs p-2 bg-muted/50 rounded">
                    <span className="text-muted-foreground">
                      {i + 1}. Taksit · {format(addDays(new Date(), 30 * (i + 1)), "d MMM yyyy", { locale: tr })}
                    </span>
                    <span className="font-medium">{formatTRY(b.grandTotal)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EFT note */}
          {paymentMethod === "eft_havale" && (
            <div className="flex gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg text-xs text-amber-700 dark:text-amber-300">
              <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
              EFT ödemelerinde banka/POS komisyonu alınmaz. Müvekkil dekont yüklemesi gerekir, admin onayından sonra ödeme geçerli sayılır.
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label>Ek Notlar (Opsiyonel)</Label>
            <Textarea placeholder="Müvekkile iletmek istediğiniz notlar..." value={notes}
              onChange={e => setNotes(e.target.value)} rows={2} />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={processing}>İptal</Button>
          <Button onClick={handleSubmit} disabled={processing}>
            {processing ? "Oluşturuluyor..." : "Ödeme Planı Gönder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Small helper row component
function Row({ label, value, muted, warn, bold }: { label: string; value: string; muted?: boolean; warn?: boolean; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-bold text-base" : ""}`}>
      <span className={muted ? "text-muted-foreground" : ""}>{label}</span>
      <span className={warn ? "text-amber-600" : bold ? "text-primary" : "font-medium"}>{value}</span>
    </div>
  );
}

export default LawyerPaymentPlanForm;

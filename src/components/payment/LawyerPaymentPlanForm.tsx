import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  CreditCard, Building2, Calculator, Info,
  Plus, Trash2, ChevronDown, ChevronUp, CalendarIcon, ListChecks,
} from "lucide-react";
import { addDays, format } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import {
  calculateInstallmentFees,
  formatTRY,
  type PaymentMethodType,
  type InstallmentFeeBreakdown,
} from "@/lib/marketplace/feeCalculator";

/* ─── Types ──────────────────────────────────────────────── */
interface CaseStep {
  id: string;
  title: string;
  step_order: number;
  is_completed: boolean;
}

interface PaymentRow {
  id: string;
  paymentMethod: PaymentMethodType;
  lawyerNetAmount: string;
  dueDate: Date;
  linkedStepId: string | null;
  linkedStepTitle: string | null;
  expanded: boolean;
}

interface LawyerPaymentPlanFormProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    clientName: string;
    serviceName: string;
    totalPrice: number;
    caseFileId?: string; // optional: linked case file for step binding
  };
  lawyerId: string;
  onPlanCreated: () => void;
}

const INSTALLMENT_OPTIONS = [
  { value: 1, label: "Tek Çekim (Taksitsiz)" },
  { value: 2, label: "2 Taksit" },
  { value: 3, label: "3 Taksit" },
  { value: 6, label: "6 Taksit" },
  { value: 9, label: "9 Taksit" },
  { value: 12, label: "12 Taksit" },
];

/* ─── Fee calc (same for all methods) ───────────────────── */
function calcRow(row: PaymentRow): InstallmentFeeBreakdown | null {
  const net = parseFloat(row.lawyerNetAmount);
  if (!net || net <= 0) return null;
  return calculateInstallmentFees(net, row.paymentMethod);
}

/* ─── Sub-components ─────────────────────────────────────── */
function FeeRow({
  label, value, warn, bold, muted,
}: { label: string; value: string; warn?: boolean; bold?: boolean; muted?: boolean }) {
  return (
    <div className={`flex justify-between text-xs ${bold ? "font-bold text-sm" : ""}`}>
      <span className={muted ? "text-muted-foreground" : ""}>{label}</span>
      <span className={warn ? "text-amber-600 dark:text-amber-400" : bold ? "text-primary" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}

function PaymentRowCard({
  row,
  index,
  total,
  caseSteps,
  onChange,
  onRemove,
  onToggle,
}: {
  row: PaymentRow;
  index: number;
  total: number;
  caseSteps: CaseStep[];
  onChange: (id: string, patch: Partial<PaymentRow>) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  const breakdown = calcRow(row);
  const net = parseFloat(row.lawyerNetAmount) || 0;

  return (
    <div className="border rounded-xl overflow-hidden bg-card">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/40">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">
            {index + 1}
          </span>
          <span className="font-medium text-sm">
            {net > 0 ? `${formatTRY(net)} net` : "Yeni Parça"}
          </span>
          {row.linkedStepTitle && (
            <span className="text-xs text-muted-foreground truncate max-w-[140px]">
              · {row.linkedStepTitle}
            </span>
          )}
          {breakdown && (
            <span className="text-xs text-muted-foreground">
              → Müvekkil: {formatTRY(breakdown.grandTotal)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {total > 1 && (
            <Button
              type="button" variant="ghost" size="icon"
              className="h-7 w-7 text-destructive hover:text-destructive"
              onClick={() => onRemove(row.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            type="button" variant="ghost" size="icon"
            className="h-7 w-7"
            onClick={() => onToggle(row.id)}
          >
            {row.expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Body */}
      {row.expanded && (
        <div className="p-4 space-y-4">
          {/* Payment method */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Ödeme Yöntemi</Label>
            <RadioGroup
              value={row.paymentMethod}
              onValueChange={(v) => onChange(row.id, { paymentMethod: v as PaymentMethodType })}
              className="grid grid-cols-2 gap-2"
            >
              <label className={`flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-colors text-sm ${row.paymentMethod === "credit_card" ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                <RadioGroupItem value="credit_card" />
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Kredi Kartı</span>
              </label>
              <label className={`flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-colors text-sm ${row.paymentMethod === "eft_havale" ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}>
                <RadioGroupItem value="eft_havale" />
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">EFT / Havale</span>
              </label>
            </RadioGroup>
          </div>

          {/* Net amount */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              İstediğiniz Net Tutar (₺)
            </Label>
            <div className="relative">
              <Input
                type="number"
                min={0}
                placeholder="Örn: 10000"
                value={row.lawyerNetAmount}
                onChange={(e) => onChange(row.id, { lawyerNetAmount: e.target.value })}
                className="pr-6"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₺</span>
            </div>
          </div>

          {/* Due date picker */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Vade Tarihi</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !row.dueDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {row.dueDate ? format(row.dueDate, "d MMMM yyyy", { locale: tr }) : "Tarih seçin"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={row.dueDate}
                  onSelect={(d) => d && onChange(row.id, { dueDate: d })}
                  disabled={(date) => date < new Date()}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Linked case step */}
          {caseSteps.length > 0 && (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                <ListChecks className="h-3.5 w-3.5" />
                Bağlı Dava Aşaması (Opsiyonel)
              </Label>
              <Select
                value={row.linkedStepId ?? "none"}
                onValueChange={(v) => {
                  if (v === "none") {
                    onChange(row.id, { linkedStepId: null, linkedStepTitle: null });
                  } else {
                    const step = caseSteps.find((s) => s.id === v);
                    onChange(row.id, {
                      linkedStepId: v,
                      linkedStepTitle: step?.title ?? null,
                    });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aşama seçin..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Bağlı Değil —</SelectItem>
                  {caseSteps.map((step) => (
                    <SelectItem key={step.id} value={step.id}>
                      {step.step_order}. {step.title}
                      {step.is_completed && " ✓"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Aşama tamamlandığında bu taksit otomatik olarak "Ödeme Yapılabilir" durumuna geçer.
              </p>
            </div>
          )}

          {/* Live breakdown */}
          {breakdown && (
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/15 space-y-1.5">
              <p className="text-xs font-semibold flex items-center gap-1.5 text-primary mb-2">
                <Info className="h-3.5 w-3.5" /> Hizmet Bedeli Önizlemesi
              </p>

              <FeeRow
                label="Avukat Net (size girecek)"
                value={formatTRY(breakdown.lawyerNetAmount)}
                muted
              />
              <FeeRow
                label="Avukat Brüt (makbuz tutarı)"
                value={formatTRY(breakdown.lawyerGrossAmount)}
              />
              <FeeRow
                label="Platform Payı – Avukat (%6)"
                value={`− ${formatTRY(breakdown.lawyerPlatformFee)}`}
                warn={breakdown.lawyerPlatformFee > 0}
              />
              <Separator className="my-1" />
              <FeeRow
                label="Platform Payı – Müvekkil (%6)"
                value={breakdown.clientPlatformFee > 0 ? `+ ${formatTRY(breakdown.clientPlatformFee)}` : formatTRY(0)}
                warn={breakdown.clientPlatformFee > 0}
              />
              <FeeRow
                label="İşlem Ücreti (%2.5)"
                value={`+ ${formatTRY(breakdown.bankFee)}`}
                warn
              />
              <Separator className="my-1" />
              <FeeRow
                label="Müvekkil Ödeyecek"
                value={formatTRY(breakdown.grandTotal)}
                bold
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────── */
const LawyerPaymentPlanForm = ({
  isOpen, onClose, appointment, lawyerId, onPlanCreated,
}: LawyerPaymentPlanFormProps) => {
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);
  const [notes, setNotes] = useState("");
  const [maxInstallmentCount, setMaxInstallmentCount] = useState<number>(1);
  const [caseSteps, setCaseSteps] = useState<CaseStep[]>([]);

  // Fetch case steps if caseFileId is provided
  useEffect(() => {
    if (!isOpen) return;

    const fetchSteps = async () => {
      // Try to find case file for this appointment's client
      let caseFileId = appointment.caseFileId;

      if (!caseFileId) {
        // Try to find via appointment → client → case file
        const { data: apt } = await supabase
          .from("appointments")
          .select("client_id")
          .eq("id", appointment.id)
          .single();

        if (apt) {
          const { data: caseFile } = await supabase
            .from("lawyer_case_files")
            .select("id")
            .eq("lawyer_id", lawyerId)
            .eq("client_id", apt.client_id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (caseFile) caseFileId = caseFile.id;
        }
      }

      if (caseFileId) {
        const { data: steps } = await supabase
          .from("case_file_steps")
          .select("id, title, step_order, is_completed")
          .eq("case_file_id", caseFileId)
          .order("step_order", { ascending: true });

        setCaseSteps((steps ?? []) as CaseStep[]);
      }
    };

    fetchSteps();
  }, [isOpen, appointment.id, appointment.caseFileId, lawyerId]);

  const makeRow = (): PaymentRow => ({
    id: crypto.randomUUID(),
    paymentMethod: "credit_card",
    lawyerNetAmount: "",
    dueDate: addDays(new Date(), 30),
    linkedStepId: null,
    linkedStepTitle: null,
    expanded: true,
  });

  const [rows, setRows] = useState<PaymentRow[]>([makeRow()]);

  const updateRow = useCallback((id: string, patch: Partial<PaymentRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const toggleRow = useCallback((id: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, expanded: !r.expanded } : r)));
  }, []);

  const addRow = () =>
    setRows((prev) => [...prev, makeRow()]);

  /* ─── Totals ── */
  const totals = rows.reduce(
    (acc, row) => {
      const b = calcRow(row);
      if (!b) return acc;
      return {
        lawyerNet: acc.lawyerNet + b.lawyerNetAmount,
        clientTotal: acc.clientTotal + b.grandTotal,
      };
    },
    { lawyerNet: 0, clientTotal: 0 }
  );

  /* ─── Submit ── */
  const handleSubmit = async () => {
    const validRows = rows.filter((r) => parseFloat(r.lawyerNetAmount) > 0);
    if (validRows.length === 0) {
      toast({ title: "Hata", description: "En az bir geçerli ödeme parçası ekleyin.", variant: "destructive" });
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

      // Create payment_plan
      const { data: plan, error: planErr } = await supabase
        .from("payment_plans" as any)
        .insert({
          appointment_id: appointment.id,
          lawyer_id: lawyerId,
          client_id: apt.client_id,
          total_case_fee: totals.lawyerNet,
          status: "active",
        })
        .select()
        .single() as { data: any; error: any };
      if (planErr) throw planErr;

      // Legacy lawyer_payment_plans
      const { data: legacyPlan, error: legacyErr } = await supabase
        .from("lawyer_payment_plans")
        .insert({
          appointment_id: appointment.id,
          lawyer_id: lawyerId,
          total_amount: totals.clientTotal,
          upfront_amount: calcRow(validRows[0])?.grandTotal ?? 0,
          installment_count: validRows.length,
          installment_amount: validRows.length > 1 ? (calcRow(validRows[1])?.grandTotal ?? 0) : 0,
          payment_method: validRows[0].paymentMethod,
          bank_transfer_enabled: validRows.some((r) => r.paymentMethod === "eft_havale"),
          max_installment_count: maxInstallmentCount,
          notes,
          status: "pending",
        })
        .select()
        .single();
      if (legacyErr) throw legacyErr;

      // Insert installment_payments with custom due dates + linked steps
      const installments = validRows.map((row, i) => {
        const b = calcRow(row)!;
        return {
          plan_id: plan.id,
          payment_plan_id: legacyPlan?.id ?? null,
          appointment_id: appointment.id,
          client_id: apt.client_id,
          installment_number: i + 1,
          payment_method: row.paymentMethod,
          lawyer_net_amount: b.lawyerNetAmount,
          amount: b.grandTotal,
          due_date: row.dueDate.toISOString(),
          linked_step_id: row.linkedStepId,
          linked_step_title: row.linkedStepTitle,
          status: "pending",
        };
      });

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
          message: `Avukatınız ${validRows.length} parçalı ödeme planı belirledi. Lütfen onaylayın.`,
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
      <DialogContent className="sm:max-w-xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Parçalı Ödeme Planı
          </DialogTitle>
          <DialogDescription>
            {appointment.clientName} — her parça için yöntem, tutar ve vade belirleyin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Service info */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg text-sm">
            <span className="text-muted-foreground">{appointment.serviceName}</span>
            <span className="font-medium text-primary">{formatTRY(appointment.totalPrice)} önerilen</span>
          </div>

          {/* Rows */}
          <div className="space-y-3">
            {rows.map((row, i) => (
              <PaymentRowCard
                key={row.id}
                row={row}
                index={i}
                total={rows.length}
                caseSteps={caseSteps}
                onChange={updateRow}
                onRemove={removeRow}
                onToggle={toggleRow}
              />
            ))}
          </div>

          {/* Add row */}
          <Button
            type="button"
            variant="outline"
            className="w-full border-dashed gap-2"
            onClick={addRow}
          >
            <Plus className="h-4 w-4" />
            Yeni Parça Ekle
          </Button>

          {/* Summary */}
          {totals.clientTotal > 0 && (
            <div className="p-3 rounded-lg border-2 border-primary/20 bg-primary/5 space-y-1.5">
              <p className="text-xs font-semibold text-primary uppercase tracking-wide">
                Genel Özet ({rows.filter((r) => parseFloat(r.lawyerNetAmount) > 0).length} Parça)
              </p>
              <FeeRow label="Toplam Avukat Net" value={formatTRY(totals.lawyerNet)} muted />
              <FeeRow label="Müvekkilin Ödeyeceği Toplam" value={formatTRY(totals.clientTotal)} bold />
            </div>
          )}

          {/* CC Installment count */}
          {rows.some((r) => r.paymentMethod === "credit_card") && (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                Kredi Kartı Maksimum Taksit Sayısı
              </Label>
              <Select
                value={String(maxInstallmentCount)}
                onValueChange={(v) => setMaxInstallmentCount(Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INSTALLMENT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Müvekkil bu sayıya kadar taksit seçebilir. Banka oranları iyzico üzerinden sunulur.
              </p>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Ek Notlar (Opsiyonel)</Label>
            <Textarea
              placeholder="Müvekkile iletmek istediğiniz notlar..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={processing}>İptal</Button>
          <Button onClick={handleSubmit} disabled={processing}>
            {processing ? "Oluşturuluyor..." : "Planı Gönder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LawyerPaymentPlanForm;

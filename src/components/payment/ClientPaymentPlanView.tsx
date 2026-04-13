import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  CreditCard, Building2, Calendar, CheckCircle,
  AlertCircle, FileText, Shield, Copy, Loader2,
  Lock, Receipt, Landmark,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { formatTRY, INSTALLMENT_STATUS_LABELS } from "@/lib/marketplace/feeCalculator";
import { Label } from "@/components/ui/label";

/* ─── Types ──────────────────────────────────────────────────────── */
interface Installment {
  id: string;
  installment_number: number;
  grand_total: number;
  lawyer_net_amount: number;
  lawyer_gross_amount: number;
  lawyer_platform_fee: number;
  client_platform_fee: number;
  subtotal: number;
  bank_fee: number;
  payment_method: string;
  due_date: string;
  status: string;
  linked_step_id: string | null;
  linked_step_title: string | null;
}

interface BankDetails {
  bank_name: string;
  iban: string;
  account_holder: string;
}

interface PaymentPlan {
  id: string;
  total_amount: number;
  installment_count: number;
  payment_method: string;
  bank_details: BankDetails | null;
  notes: string | null;
  status: string;
  max_installment_count: number;
}

interface ClientPaymentPlanViewProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  clientId: string;
  lawyerName: string;
  onPaymentComplete: () => void;
}

/* ─── Helper rows ─────────────────────────────────────────────────── */
function InvoiceRow({
  label, value, warn, bold, muted, sub,
}: {
  label: string; value: string;
  warn?: boolean; bold?: boolean; muted?: boolean; sub?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between ${sub ? "pl-3" : ""} ${bold ? "font-bold" : "text-sm"}`}>
      <span className={muted || sub ? "text-muted-foreground" : ""}>{label}</span>
      <span className={warn ? "text-amber-600 dark:text-amber-400" : bold ? "text-primary text-base" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}

/* ─── CC Invoice card ────────────────────────────────────────────── */
function CreditCardInstallmentCard({
  inst,
  onPay,
  paying,
  maxInstallmentCount,
}: {
  inst: Installment;
  onPay: (id: string, installmentCount: number) => void;
  paying: boolean;
  maxInstallmentCount: number;
}) {
  const [selectedCount, setSelectedCount] = useState(1);
  const isPayable = inst.status === "pending" || inst.status === "payable";
  const isPaid = !isPayable;
  const isLockedByStep = inst.status === "pending" && inst.linked_step_id != null;
  const statusInfo = INSTALLMENT_STATUS_LABELS[inst.status] ?? { label: inst.status, color: "bg-muted text-muted-foreground" };

  const availableCounts = [1, 2, 3, 6, 9, 12].filter((c) => c <= maxInstallmentCount);
  const monthlyAmount = selectedCount > 1 ? inst.grand_total / selectedCount : inst.grand_total;

  return (
    <div className={`border rounded-xl overflow-hidden ${isPaid ? "opacity-70" : "border-primary/20"}`}>
      {/* Card header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-muted/40">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">
              {inst.installment_number}. Taksit · Kredi Kartı
            </span>
            {inst.linked_step_title && (
              <span className="text-xs text-muted-foreground">
                {inst.linked_step_title} Aşaması İçin
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {format(new Date(inst.due_date), "d MMM yyyy", { locale: tr })}
          </span>
          <Badge className={`${statusInfo.color} border-0 text-xs`}>{statusInfo.label}</Badge>
        </div>
      </div>

      {/* Invoice breakdown */}
      <div className="px-4 py-3 space-y-2">
        <InvoiceRow
          label="Hukuki Danışmanlık Ücreti"
          value={formatTRY(inst.lawyer_gross_amount || inst.lawyer_net_amount)}
        />
        <InvoiceRow
          label="Platform Güvenli İşlem Bedeli (%6)"
          value={formatTRY(inst.client_platform_fee)}
          warn
          sub
        />
        <Separator className="my-1" />
        <InvoiceRow
          label="Ara Toplam"
          value={formatTRY(inst.subtotal || (inst.lawyer_gross_amount + inst.client_platform_fee))}
        />
        <InvoiceRow
          label="İşlem Ücreti (%2.5)"
          value={formatTRY(inst.bank_fee)}
          warn
          sub
        />
        <Separator className="my-1" />
        <InvoiceRow
          label="Genel Toplam"
          value={formatTRY(inst.grand_total)}
          bold
        />
      </div>

      {/* Installment selection */}
      {!isPaid && maxInstallmentCount > 1 && (
        <div className="px-4 pb-3 space-y-2">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-1">
            <Landmark className="h-3.5 w-3.5" />
            Taksit Seçeneği
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {availableCounts.map((count) => {
              const monthly = inst.grand_total / count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setSelectedCount(count)}
                  className={`p-2 rounded-lg border text-center transition-all ${
                    selectedCount === count
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <p className="text-xs font-bold">{count === 1 ? "Tek Çekim" : `${count} Taksit`}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {count === 1 ? formatTRY(inst.grand_total) : `${formatTRY(Math.ceil(monthly * 100) / 100)} /ay`}
                  </p>
                </button>
              );
            })}
          </div>
          {selectedCount > 1 && (
            <p className="text-xs text-muted-foreground text-center">
              {selectedCount} × {formatTRY(Math.ceil(monthlyAmount * 100) / 100)} = {formatTRY(inst.grand_total)}
            </p>
          )}
        </div>
      )}

      {/* Pay button or locked message */}
      {!isPaid && isLockedByStep && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <Lock className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <div className="text-xs text-amber-700 dark:text-amber-300">
              <p className="font-medium">Aşama Tamamlanmadı</p>
              <p className="mt-0.5">
                "{inst.linked_step_title}" aşaması tamamlandığında bu ödeme aktif olacak.
              </p>
            </div>
          </div>
        </div>
      )}
      {!isPaid && !isLockedByStep && (
        <div className="px-4 pb-4">
          <Button
            className="w-full gap-2"
            onClick={() => onPay(inst.id, selectedCount)}
            disabled={paying}
          >
            {paying ? (
              <><Loader2 className="h-4 w-4 animate-spin" />İşleniyor...</>
            ) : (
              <><Lock className="h-4 w-4" />
                {selectedCount > 1
                  ? `${selectedCount} Taksitle Güvenli Öde — ${formatTRY(inst.grand_total)}`
                  : `Kredi Kartı İle Güvenli Öde — ${formatTRY(inst.grand_total)}`
                }
              </>
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-1.5 flex items-center justify-center gap-1">
            <Shield className="h-3 w-3" />
            Ödemeniz iyzico güvencesiyle şifrelenir
          </p>
        </div>
      )}
    </div>
  );
}

/* ─── EFT card ───────────────────────────────────────────────────── */
function EftInstallmentCard({
  inst,
  bankDetails,
  onConfirm,
  confirming,
}: {
  inst: Installment;
  bankDetails: BankDetails | null;
  onConfirm: (id: string) => void;
  confirming: boolean;
}) {
  const { toast } = useToast();
  const isPayable = inst.status === "pending" || inst.status === "payable";
  const isPaid = !isPayable;
  const isLockedByStep = inst.status === "pending" && inst.linked_step_id != null;
  const statusInfo = INSTALLMENT_STATUS_LABELS[inst.status] ?? { label: inst.status, color: "bg-muted text-muted-foreground" };

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Kopyalandı", description: "IBAN panoya kopyalandı." });
  };

  return (
    <div className={`border rounded-xl overflow-hidden ${isPaid ? "opacity-70" : "border-blue-300 dark:border-blue-700"}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm text-blue-700 dark:text-blue-300">
              {inst.installment_number}. Taksit · EFT / Havale
            </span>
            {inst.linked_step_title && (
              <span className="text-xs text-muted-foreground">
                {inst.linked_step_title} Aşaması İçin
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {format(new Date(inst.due_date), "d MMM yyyy", { locale: tr })}
          </span>
          <Badge className={`${statusInfo.color} border-0 text-xs`}>{statusInfo.label}</Badge>
        </div>
      </div>

      {/* Amount breakdown */}
      <div className="px-4 py-3 space-y-2">
        <InvoiceRow
          label="Hukuki Danışmanlık Ücreti"
          value={formatTRY(inst.lawyer_gross_amount || inst.lawyer_net_amount)}
        />
        <InvoiceRow
          label="Platform Güvenli İşlem Bedeli (%6)"
          value={formatTRY(inst.client_platform_fee)}
          warn
          sub
        />
        <Separator className="my-1" />
        <InvoiceRow
          label="Ara Toplam"
          value={formatTRY(inst.subtotal || (inst.lawyer_gross_amount + inst.client_platform_fee))}
        />
        <InvoiceRow
          label="İşlem Ücreti (%2.5)"
          value={formatTRY(inst.bank_fee)}
          warn
          sub
        />
        <Separator className="my-1" />
        <InvoiceRow
          label="Genel Toplam"
          value={formatTRY(inst.grand_total)}
          bold
        />

        {/* Bank details */}
        {bankDetails ? (
          <div className="p-3 border border-blue-200 dark:border-blue-800 rounded-lg bg-blue-50/50 dark:bg-blue-950/20 space-y-2 text-sm">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
              Havale Yapılacak Hesap
            </p>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Banka</span>
              <span className="font-medium">{bankDetails.bank_name}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">IBAN</span>
              <div className="flex items-center gap-1.5">
                <code className="bg-background border px-2 py-0.5 rounded text-xs tracking-wider">
                  {bankDetails.iban}
                </code>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copy(bankDetails.iban)}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hesap Sahibi</span>
              <span className="font-medium">{bankDetails.account_holder}</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">Avukat banka bilgisi girilmemiş.</p>
        )}
      </div>

      {/* Confirm button or locked message */}
      {!isPaid && isLockedByStep && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
            <Lock className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <div className="text-xs text-amber-700 dark:text-amber-300">
              <p className="font-medium">Aşama Tamamlanmadı</p>
              <p className="mt-0.5">
                "{inst.linked_step_title}" aşaması tamamlandığında bu ödeme aktif olacak.
              </p>
            </div>
          </div>
        </div>
      )}
      {!isPaid && !isLockedByStep && (
        <div className="px-4 pb-4">
          <Button
            variant="outline"
            className="w-full gap-2 border-blue-400 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40"
            onClick={() => onConfirm(inst.id)}
            disabled={confirming}
          >
            {confirming ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Kaydediliyor...</>
            ) : (
              <><CheckCircle className="h-4 w-4" />Ödemeyi Gönderdim</>
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-1.5">
            Dekontunuzu yüklemeniz gerekecek, admin onaylayacak.
          </p>
        </div>
      )}
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────── */
const ClientPaymentPlanView = ({
  isOpen, onClose, appointmentId, clientId, lawyerName, onPaymentComplete,
}: ClientPaymentPlanViewProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan | null>(null);
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) fetchData();
  }, [isOpen, appointmentId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [{ data: plan }, { data: instData }] = await Promise.all([
        supabase
          .from("lawyer_payment_plans")
          .select("id, total_amount, installment_count, payment_method, bank_details, notes, status, max_installment_count")
          .eq("appointment_id", appointmentId)
          .single(),
        supabase
          .from("installment_payments")
          .select("id, installment_number, grand_total, lawyer_net_amount, lawyer_gross_amount, lawyer_platform_fee, client_platform_fee, subtotal, bank_fee, payment_method, due_date, status, linked_step_id, linked_step_title")
          .eq("appointment_id", appointmentId)
          .order("installment_number", { ascending: true }),
      ]);

      if (plan) setPaymentPlan({ ...plan, max_installment_count: (plan as any).max_installment_count ?? 1, bank_details: plan.bank_details as unknown as BankDetails | null });
      setInstallments((instData || []) as Installment[]);
    } catch (e) {
      console.error(e);
      toast({ title: "Hata", description: "Ödeme planı yüklenemedi.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  /* ── CC secure pay: sends installment_id + selected cc installment count ── */
  const handleCCPay = useCallback(async (installmentId: string, installmentCount: number = 1) => {
    setProcessingId(installmentId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Oturum bulunamadı");

      // Accept plan first if not yet accepted
      if (paymentPlan && paymentPlan.status === "pending") {
        await supabase
          .from("lawyer_payment_plans")
          .update({ status: "accepted", client_accepted_at: new Date().toISOString() } as any)
          .eq("id", paymentPlan.id);
      }

      // Save selected installment count
      await supabase
        .from("installment_payments")
        .update({ selected_installment_count: installmentCount } as any)
        .eq("id", installmentId);

      // SECURITY: Only send installment_id + installment count — amounts fetched/validated on backend
      const { data, error } = await supabase.functions.invoke("iyzico-initialize-checkout", {
        body: { installment_id: installmentId, cc_installment_count: installmentCount },
      });

      if (error) throw error;

      if (data?.checkout_form_content) {
        // Iyzico checkout form: inject into page
        const container = document.createElement("div");
        container.innerHTML = data.checkout_form_content;
        document.body.appendChild(container);
        const scripts = container.querySelectorAll("script");
        scripts.forEach((s) => {
          const ns = document.createElement("script");
          ns.textContent = s.textContent;
          document.head.appendChild(ns);
        });
      } else if (data?.redirect_url) {
        window.location.href = data.redirect_url;
      } else {
        // Demo/test mode fallback
        toast({
          title: "Ödeme Başlatıldı",
          description: "iyzico entegrasyonu test modunda. Gerçek ödeme sayfası burada açılacak.",
        });
        await supabase.from("appointments").update({ workflow_status: "installment_active" }).eq("id", appointmentId);
        onPaymentComplete();
        onClose();
      }
    } catch (e: any) {
      console.error(e);
      toast({ title: "Ödeme Hatası", description: e.message ?? "İşlem başlatılamadı.", variant: "destructive" });
    } finally {
      setProcessingId(null);
    }
  }, [paymentPlan, appointmentId, onPaymentComplete, onClose, toast]);

  /* ── EFT confirm ── */
  const handleEftConfirm = useCallback(async (installmentId: string) => {
    setProcessingId(installmentId);
    try {
      if (paymentPlan && paymentPlan.status === "pending") {
        await supabase
          .from("lawyer_payment_plans")
          .update({ status: "accepted", client_accepted_at: new Date().toISOString() } as any)
          .eq("id", paymentPlan.id);
      }

      await supabase
        .from("installment_payments")
        .update({ status: "eft_confirmed" } as any)
        .eq("id", installmentId);

      await supabase
        .from("appointments")
        .update({ workflow_status: "awaiting_bank_transfer" })
        .eq("id", appointmentId);

      toast({ title: "Kaydedildi", description: "Ödeme gönderildi olarak işaretlendi. Lütfen dekont yükleyin." });
      fetchData();
    } catch (e: any) {
      console.error(e);
      toast({ title: "Hata", description: e.message ?? "İşlem kaydedilemedi.", variant: "destructive" });
    } finally {
      setProcessingId(null);
    }
  }, [paymentPlan, appointmentId, toast]);

  /* ─── Loading / empty states ─── */
  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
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

  const totalClientPayable = installments.reduce((s, i) => s + i.grand_total, 0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-primary" />
            Ödeme Planı
          </DialogTitle>
          <DialogDescription>
            Av. {lawyerName} tarafından belirlendi — {installments.length} parça
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Overall summary */}
          <div className="flex items-center justify-between p-3 rounded-lg border-2 border-primary/20 bg-primary/5">
            <span className="text-sm text-muted-foreground">Toplam Ödeyeceğiniz</span>
            <span className="font-bold text-lg text-primary">{formatTRY(totalClientPayable)}</span>
          </div>

          {/* Per-installment cards */}
          <div className="space-y-3">
            {installments.map((inst) =>
              inst.payment_method === "credit_card" ? (
                <CreditCardInstallmentCard
                  key={inst.id}
                  inst={inst}
                  onPay={handleCCPay}
                  paying={processingId === inst.id}
                  maxInstallmentCount={paymentPlan?.max_installment_count ?? 1}
                />
              ) : (
                <EftInstallmentCard
                  key={inst.id}
                  inst={inst}
                  bankDetails={paymentPlan.bank_details}
                  onConfirm={handleEftConfirm}
                  confirming={processingId === inst.id}
                />
              )
            )}
          </div>

          {/* Lawyer notes */}
          {paymentPlan.notes && (
            <div className="p-3 bg-muted/50 rounded-lg text-sm">
              <span className="text-xs text-muted-foreground">Avukat Notu: </span>
              <p className="mt-0.5">{paymentPlan.notes}</p>
            </div>
          )}

          {/* Escrow trust badge */}
          <div className="flex gap-2 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
            <Shield className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs">
              <p className="font-medium text-green-700 dark:text-green-300">Emanet Koruması</p>
              <p className="text-muted-foreground mt-0.5">
                Ödemeleriniz belgeler onaylanana kadar güvende tutulur.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Kapat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClientPaymentPlanView;

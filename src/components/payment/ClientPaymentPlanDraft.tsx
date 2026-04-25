import { useMemo, useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Calculator,
  CreditCard,
  Wallet,
  Save,
  Send,
  Info,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import type {
  PlanRow,
  PaymentMethod,
  DownPaymentMode,
} from "./paymentPlanProposalTypes";
import { METHOD_LABEL } from "./paymentPlanProposalTypes";

interface ClientPaymentPlanDraftProps {
  isOpen: boolean;
  onClose: () => void;
  estimatedFee?: number;
  caseTitle?: string;
  applicationId?: string;
  caseListingId?: string;
  lawyerId?: string;
  /** Optional: existing draft id to update instead of insert */
  existingProposalId?: string;
  onSaved?: (id: string) => void;
  onProposalSent?: (id: string) => void;
}

interface ValidationErrors {
  total?: string;
  downPayment?: string;
  installments?: string;
  customEft?: string;
}

const ClientPaymentPlanDraft = ({
  isOpen,
  onClose,
  estimatedFee = 0,
  caseTitle = "",
  applicationId,
  caseListingId,
  lawyerId,
  existingProposalId,
  onSaved,
  onProposalSent,
}: ClientPaymentPlanDraftProps) => {
  const { toast } = useToast();
  const [total, setTotal] = useState<number>(estimatedFee || 0);
  const [downPaymentMode, setDownPaymentMode] = useState<DownPaymentMode>("percent");
  const [downPaymentValue, setDownPaymentValue] = useState<number>(20);
  const [installments, setInstallments] = useState<number>(3);
  const [method, setMethod] = useState<PaymentMethod>("mixed");
  const [customEft, setCustomEft] = useState<number>(0);
  const [clientNote, setClientNote] = useState<string>("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [sending, setSending] = useState(false);
  const [savedProposalId, setSavedProposalId] = useState<string | undefined>(existingProposalId);

  useEffect(() => {
    if (estimatedFee > 0) setTotal(estimatedFee);
  }, [estimatedFee]);

  useEffect(() => {
    setSavedProposalId(existingProposalId);
  }, [existingProposalId]);

  // ============== VALIDATION ==============
  const errors = useMemo<ValidationErrors>(() => {
    const e: ValidationErrors = {};
    if (total <= 0) {
      e.total = "Toplam tutar 0'dan büyük olmalı.";
    } else if (total > 5_000_000) {
      e.total = "Toplam tutar çok yüksek (üst sınır 5.000.000 ₺).";
    }
    if (downPaymentMode === "percent") {
      if (downPaymentValue < 0 || downPaymentValue > 100) {
        e.downPayment = "Peşinat oranı 0-100 arası olmalı.";
      }
    } else {
      if (downPaymentValue < 0) {
        e.downPayment = "Peşinat tutarı negatif olamaz.";
      } else if (downPaymentValue > total) {
        e.downPayment = "Peşinat tutarı toplam tutarı geçemez.";
      }
    }
    if (installments < 1 || installments > 24) {
      e.installments = "Taksit sayısı 1-24 arası olmalı.";
    }
    const dp =
      downPaymentMode === "percent"
        ? Math.round((total * downPaymentValue) / 100)
        : Math.min(downPaymentValue, total);
    const remaining = Math.max(total - dp, 0);
    if (customEft < 0) {
      e.customEft = "EFT tutarı negatif olamaz.";
    } else if (customEft > remaining) {
      e.customEft = `Serbest EFT tutarı kalan tutarı (${remaining.toLocaleString("tr-TR")} ₺) geçemez.`;
    }
    return e;
  }, [total, downPaymentMode, downPaymentValue, installments, customEft]);

  const hasErrors = Object.keys(errors).length > 0;

  // ============== CALCULATIONS ==============
  const downPayment = useMemo(() => {
    if (downPaymentMode === "percent") {
      return Math.round((total * downPaymentValue) / 100);
    }
    return Math.min(Math.max(downPaymentValue, 0), total);
  }, [downPaymentMode, downPaymentValue, total]);

  const remaining = Math.max(total - downPayment, 0);

  const plan = useMemo<PlanRow[]>(() => {
    if (total <= 0 || hasErrors) return [];
    const rows: PlanRow[] = [];
    const today = new Date();

    if (downPayment > 0) {
      rows.push({
        index: 0,
        dueDate: today.toLocaleDateString("tr-TR"),
        amount: downPayment,
        method: method === "eft" ? "eft" : "credit",
        note: "Peşinat",
      });
    }

    let leftover = remaining;
    let installmentsLeft = Math.max(installments, 1);

    if (customEft > 0 && customEft <= leftover) {
      const eftDate = new Date(today);
      eftDate.setMonth(eftDate.getMonth() + 1);
      rows.push({
        index: rows.length,
        dueDate: eftDate.toLocaleDateString("tr-TR"),
        amount: customEft,
        method: "eft",
        note: "Serbest EFT",
      });
      leftover -= customEft;
      installmentsLeft = Math.max(installments - 1, 1);
    }

    if (leftover > 0 && installmentsLeft > 0) {
      const per = Math.floor(leftover / installmentsLeft);
      const remainder = leftover - per * installmentsLeft;
      for (let i = 0; i < installmentsLeft; i++) {
        const due = new Date(today);
        due.setMonth(today.getMonth() + (rows.length === 0 ? i + 1 : i + 2));
        const amt = per + (i === installmentsLeft - 1 ? remainder : 0);
        const rowMethod: "credit" | "eft" =
          method === "eft"
            ? "eft"
            : method === "credit"
            ? "credit"
            : i % 2 === 0
            ? "credit"
            : "eft";
        rows.push({
          index: rows.length,
          dueDate: due.toLocaleDateString("tr-TR"),
          amount: amt,
          method: rowMethod,
          note: `${i + 1}. taksit`,
        });
      }
    }
    return rows;
  }, [total, downPayment, remaining, installments, customEft, method, hasErrors]);

  const fmt = (n: number) => n.toLocaleString("tr-TR");
  const planTotal = plan.reduce((s, r) => s + r.amount, 0);
  const eftTotal = plan.filter((r) => r.method === "eft").reduce((s, r) => s + r.amount, 0);
  const creditTotal = planTotal - eftTotal;

  // ============== PERSISTENCE ==============
  const buildPayload = useCallback(
    (status: "draft" | "proposed") => ({
      lawyer_id: lawyerId ?? null,
      application_id: applicationId ?? null,
      case_listing_id: caseListingId ?? null,
      case_title: caseTitle || null,
      status,
      total_amount: total,
      down_payment: downPayment,
      down_payment_mode: downPaymentMode,
      down_payment_value: downPaymentValue,
      installments,
      payment_method: method,
      custom_eft_amount: customEft,
      plan_rows: plan as unknown as object,
      client_note: clientNote || null,
      ...(status === "proposed" ? { proposed_at: new Date().toISOString() } : {}),
    }),
    [
      lawyerId,
      applicationId,
      caseListingId,
      caseTitle,
      total,
      downPayment,
      downPaymentMode,
      downPaymentValue,
      installments,
      method,
      customEft,
      plan,
      clientNote,
    ]
  );

  const persist = async (status: "draft" | "proposed"): Promise<string | null> => {
    // Get current client.id from auth.uid()
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      toast({ title: "Giriş gerekli", description: "Lütfen önce giriş yapın.", variant: "destructive" });
      return null;
    }
    const { data: clientRow, error: clientErr } = await supabase
      .from("clients")
      .select("id")
      .eq("user_id", auth.user.id)
      .maybeSingle();
    if (clientErr || !clientRow) {
      toast({ title: "Profil bulunamadı", description: "Müvekkil profili oluşturulmamış.", variant: "destructive" });
      return null;
    }

    const payload = { ...buildPayload(status), client_id: clientRow.id };

    if (savedProposalId) {
      const { error } = await supabase
        .from("payment_plan_proposals" as never)
        .update(payload as never)
        .eq("id", savedProposalId);
      if (error) {
        toast({ title: "Kaydedilemedi", description: error.message, variant: "destructive" });
        return null;
      }
      return savedProposalId;
    } else {
      const { data, error } = await supabase
        .from("payment_plan_proposals" as never)
        .insert(payload as never)
        .select("id")
        .single();
      if (error || !data) {
        toast({ title: "Kaydedilemedi", description: error?.message ?? "Bilinmeyen hata", variant: "destructive" });
        return null;
      }
      const newId = (data as { id: string }).id;
      setSavedProposalId(newId);
      return newId;
    }
  };

  const handleSaveDraft = async () => {
    if (hasErrors) {
      toast({ title: "Doğrulama hatası", description: "Lütfen önce alanlardaki hataları düzeltin.", variant: "destructive" });
      return;
    }
    setSavingDraft(true);
    try {
      const id = await persist("draft");
      if (id) {
        toast({ title: "Taslak kaydedildi", description: "Plan tasarınız hesabınıza kaydedildi." });
        onSaved?.(id);
      }
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSendProposal = async () => {
    if (hasErrors || plan.length === 0) {
      toast({ title: "Gönderilemedi", description: "Plan boş veya hatalar var.", variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      const id = await persist("proposed");
      if (id) {
        toast({
          title: "Öneri avukata iletildi",
          description: "Avukatınız öneriyi inceleyip yanıt verecek.",
        });
        onProposalSent?.(id);
        onClose();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Asıl Ücret İçin Ödeme Planı Taslağı
          </DialogTitle>
          <DialogDescription>
            Bu plan <strong>bağlayıcı değildir</strong> — yalnızca bir öneridir. Ön görüşme sonrasında
            avukatınızla birlikte netleştirilir.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {caseTitle && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Info className="h-4 w-4" />
              <span>
                İlgili talep: <strong className="text-foreground">{caseTitle}</strong>
              </span>
            </div>
          )}

          {/* Tahmini hizmet bedeli */}
          <div className="space-y-2">
            <Label htmlFor="total">Tahmini Hizmet Bedeli (₺)</Label>
            <Input
              id="total"
              type="number"
              min={0}
              value={total}
              onChange={(e) => setTotal(Math.max(Number(e.target.value), 0))}
              className={`text-lg font-semibold ${errors.total ? "border-destructive" : ""}`}
              aria-invalid={!!errors.total}
              aria-describedby={errors.total ? "err-total" : undefined}
            />
            {errors.total && (
              <p id="err-total" className="text-xs text-destructive flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> {errors.total}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Kesin ücret görüşme sonrasında belirlenir; bu yalnızca planlama içindir.
            </p>
          </div>

          {/* Peşinat */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label>Peşinat Tipi</Label>
              <Select
                value={downPaymentMode}
                onValueChange={(v) => setDownPaymentMode(v as DownPaymentMode)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Yüzde (%)</SelectItem>
                  <SelectItem value="amount">Tutar (₺)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Peşinat Değeri</Label>
              <Input
                type="number"
                min={0}
                value={downPaymentValue}
                onChange={(e) => setDownPaymentValue(Math.max(Number(e.target.value), 0))}
                className={errors.downPayment ? "border-destructive" : ""}
                aria-invalid={!!errors.downPayment}
              />
              {errors.downPayment && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> {errors.downPayment}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Taksit Sayısı</Label>
              <Select
                value={String(installments)}
                onValueChange={(v) => setInstallments(Number(v))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 6, 9, 12].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n} taksit
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.installments && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> {errors.installments}
                </p>
              )}
            </div>
          </div>

          {/* Yöntem ve serbest EFT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Ödeme Yöntemi</Label>
              <Select value={method} onValueChange={(v) => setMethod(v as PaymentMethod)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">Sadece Kredi Kartı</SelectItem>
                  <SelectItem value="eft">Sadece EFT / Havale</SelectItem>
                  <SelectItem value="mixed">Karma (Kart + EFT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customEft">İlk Ay İçin Serbest EFT Tutarı (opsiyonel)</Label>
              <Input
                id="customEft"
                type="number"
                min={0}
                value={customEft}
                onChange={(e) => setCustomEft(Math.max(Number(e.target.value), 0))}
                placeholder="Örn. 5000"
                className={errors.customEft ? "border-destructive" : ""}
                aria-invalid={!!errors.customEft}
              />
              {errors.customEft ? (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> {errors.customEft}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  İstediğiniz tutar EFT olarak işlenir, sistem geri kalanı kalan taksitlere dağıtır.
                </p>
              )}
            </div>
          </div>

          {/* EFT Simülasyon paneli */}
          {customEft > 0 && !errors.customEft && (
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Sparkles className="h-4 w-4" />
                EFT Otomatik Dağıtım Simülasyonu
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-muted-foreground">Serbest EFT</div>
                  <div className="font-bold text-foreground tabular-nums">{fmt(customEft)} ₺</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Kalan Taksit</div>
                  <div className="font-bold text-foreground tabular-nums">{fmt(Math.max(remaining - customEft, 0))} ₺</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Toplam Taksit Adedi</div>
                  <div className="font-bold text-foreground tabular-nums">{plan.length}</div>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Aşağıdaki tablo, girdiğiniz değerlere göre <strong>gerçek zamanlı</strong> güncellenir.
              </p>
            </div>
          )}

          <Separator />

          {/* Özet */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Toplam</div>
              <div className="text-lg font-bold tabular-nums">{fmt(total)} ₺</div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Peşinat</div>
              <div className="text-lg font-bold tabular-nums">{fmt(downPayment)} ₺</div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Kart Toplamı</div>
              <div className="text-lg font-bold tabular-nums">{fmt(creditTotal)} ₺</div>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">EFT Toplamı</div>
              <div className="text-lg font-bold tabular-nums">{fmt(eftTotal)} ₺</div>
            </div>
          </div>

          {/* Plan tablosu */}
          {plan.length > 0 ? (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Vade</TableHead>
                    <TableHead>Açıklama</TableHead>
                    <TableHead>Yöntem</TableHead>
                    <TableHead className="text-right">Tutar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plan.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                      <TableCell>{row.dueDate}</TableCell>
                      <TableCell className="text-muted-foreground">{row.note ?? "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="gap-1">
                          {row.method === "credit" ? (
                            <CreditCard className="h-3 w-3" />
                          ) : (
                            <Wallet className="h-3 w-3" />
                          )}
                          {METHOD_LABEL[row.method]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {fmt(row.amount)} ₺
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-t border-border text-sm">
                <span className="text-muted-foreground">Plan Tutarı</span>
                <span className="font-bold tabular-nums text-primary">{fmt(planTotal)} ₺</span>
              </div>
            </div>
          ) : (
            hasErrors && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Yukarıdaki alanlardaki hatalar düzeltilince plan tablosu görünecek.
                </AlertDescription>
              </Alert>
            )
          )}

          {/* Müvekkil notu */}
          <div className="space-y-2">
            <Label htmlFor="client-note">Avukata Not (opsiyonel)</Label>
            <Textarea
              id="client-note"
              value={clientNote}
              onChange={(e) => setClientNote(e.target.value)}
              placeholder="Plan hakkında eklemek istediğiniz açıklama..."
              maxLength={500}
              rows={2}
            />
            <p className="text-[11px] text-muted-foreground">{clientNote.length}/500</p>
          </div>

          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Bu taslak yalnızca planlama amacıyla oluşturulmuştur. <strong>Sadece kendim için kaydet</strong>
              {" "}seçeneği planınızı hesabınıza taslak olarak yazar; <strong>Avukata öneri olarak gönder</strong>
              {" "}seçeneği ise avukatınıza inceleme için iletir. Avukatın onayı olmadan plan yürürlüğe girmez.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={savingDraft || sending}>
            Kapat
          </Button>
          <Button
            variant="secondary"
            onClick={handleSaveDraft}
            disabled={savingDraft || sending || hasErrors}
            className="gap-2"
          >
            {savingDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Sadece Kendim İçin Kaydet
          </Button>
          <Button
            onClick={handleSendProposal}
            disabled={plan.length === 0 || sending || savingDraft || hasErrors}
            className="gap-2"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Avukata Öneri Olarak Gönder
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClientPaymentPlanDraft;

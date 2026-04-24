import { useMemo, useState, useEffect } from "react";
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
import { useToast } from "@/hooks/use-toast";
import {
  Calculator,
  CreditCard,
  Wallet,
  Save,
  Send,
  Info,
  Sparkles,
} from "lucide-react";

interface ClientPaymentPlanDraftProps {
  isOpen: boolean;
  onClose: () => void;
  estimatedFee?: number;
  caseTitle?: string;
  applicationId?: string;
  onProposalSend?: (plan: PlanRow[]) => void;
}

type PaymentMethod = "credit" | "eft" | "mixed";

export interface PlanRow {
  index: number;
  dueDate: string;
  amount: number;
  method: "credit" | "eft";
  note?: string;
}

const METHOD_LABEL: Record<"credit" | "eft", string> = {
  credit: "Kredi Kartı",
  eft: "EFT/Havale",
};

const ClientPaymentPlanDraft = ({
  isOpen,
  onClose,
  estimatedFee = 0,
  caseTitle = "",
  applicationId,
  onProposalSend,
}: ClientPaymentPlanDraftProps) => {
  const { toast } = useToast();
  const [total, setTotal] = useState<number>(estimatedFee || 0);
  const [downPaymentMode, setDownPaymentMode] = useState<"amount" | "percent">("percent");
  const [downPaymentValue, setDownPaymentValue] = useState<number>(20);
  const [installments, setInstallments] = useState<number>(3);
  const [method, setMethod] = useState<PaymentMethod>("mixed");
  const [customEft, setCustomEft] = useState<number>(0);

  useEffect(() => {
    if (estimatedFee > 0) setTotal(estimatedFee);
  }, [estimatedFee]);

  // Hesaplamalar
  const downPayment = useMemo(() => {
    if (downPaymentMode === "percent") {
      return Math.round((total * downPaymentValue) / 100);
    }
    return Math.min(downPaymentValue, total);
  }, [downPaymentMode, downPaymentValue, total]);

  const remaining = Math.max(total - downPayment, 0);

  const plan = useMemo<PlanRow[]>(() => {
    if (total <= 0) return [];
    const rows: PlanRow[] = [];
    const today = new Date();

    // Peşinat
    if (downPayment > 0) {
      rows.push({
        index: 0,
        dueDate: today.toLocaleDateString("tr-TR"),
        amount: downPayment,
        method: method === "eft" ? "eft" : "credit",
        note: "Peşinat",
      });
    }

    // Geri kalan, taksitlere bölünür
    let leftover = remaining;
    let installmentsLeft = Math.max(installments, 1);

    // Eğer "EFT serbest tutar" girildiyse: ilk taksit bu tutarda EFT, kalan kalan taksitlere dağıtılır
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

    // Kalan eşit taksit
    if (leftover > 0 && installmentsLeft > 0) {
      const per = Math.floor(leftover / installmentsLeft);
      const remainder = leftover - per * installmentsLeft;
      for (let i = 0; i < installmentsLeft; i++) {
        const due = new Date(today);
        due.setMonth(today.getMonth() + (rows.length === 0 ? i + 1 : i + 2));
        const amt = per + (i === installmentsLeft - 1 ? remainder : 0);
        const rowMethod: "credit" | "eft" =
          method === "eft" ? "eft" : method === "credit" ? "credit" : i % 2 === 0 ? "credit" : "eft";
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
  }, [total, downPayment, remaining, installments, customEft, method]);

  const fmt = (n: number) => n.toLocaleString("tr-TR");
  const planTotal = plan.reduce((s, r) => s + r.amount, 0);

  const handleSaveLocal = () => {
    try {
      const key = applicationId
        ? `avd:planDraft:${applicationId}`
        : "avd:planDraft:generic";
      localStorage.setItem(
        key,
        JSON.stringify({
          total,
          downPayment,
          installments,
          method,
          customEft,
          plan,
          savedAt: new Date().toISOString(),
        })
      );
      toast({
        title: "Taslak kaydedildi",
        description: "Bu plan yalnızca size özel olarak kaydedildi.",
      });
    } catch (e) {
      toast({
        title: "Kaydedilemedi",
        description: "Yerel depolama kullanılamıyor.",
        variant: "destructive",
      });
    }
  };

  const handleSendProposal = () => {
    onProposalSend?.(plan);
    toast({
      title: "Öneri hazırlandı",
      description: "Görüşmeden sonra avukatınıza onay için iletilecek.",
    });
    onClose();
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
              className="text-lg font-semibold"
            />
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
                onValueChange={(v) => setDownPaymentMode(v as "amount" | "percent")}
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
              />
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
              />
              <p className="text-xs text-muted-foreground">
                İstediğiniz tutar EFT olarak işlenir, sistem geri kalanı kalan taksitlere dağıtır.
              </p>
            </div>
          </div>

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
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Kalan</div>
              <div className="text-lg font-bold tabular-nums">{fmt(remaining)} ₺</div>
            </div>
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
              <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Plan Tutarı</div>
              <div className="text-lg font-bold tabular-nums text-primary">{fmt(planTotal)} ₺</div>
            </div>
          </div>

          {/* Plan tablosu */}
          {plan.length > 0 && (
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
            </div>
          )}

          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-start gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Bu taslak yalnızca planlama amacıyla oluşturulmuştur. Görüşmeden sonra avukatla
              birlikte revize edilebilir; nihai plan iki tarafın onayıyla yürürlüğe girer.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Kapat
          </Button>
          <Button variant="secondary" onClick={handleSaveLocal} className="gap-2">
            <Save className="h-4 w-4" />
            Sadece Kendim İçin Kaydet
          </Button>
          <Button onClick={handleSendProposal} disabled={plan.length === 0} className="gap-2">
            <Send className="h-4 w-4" />
            Avukata Öneri Olarak Hazırla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClientPaymentPlanDraft;

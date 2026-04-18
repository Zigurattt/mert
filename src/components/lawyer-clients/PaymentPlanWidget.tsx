import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  CreditCard,
  Banknote,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileDown,
} from "lucide-react";
import { format, parseISO, isPast } from "date-fns";
import { tr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type {
  PaymentPlanRow,
  InstallmentRow,
  ReceiptRow,
} from "@/hooks/useClientFullDetails";

interface Props {
  plan: PaymentPlanRow;
  installments: InstallmentRow[];
  receipts: ReceiptRow[];
  isDemo?: boolean;
}

const formatTRY = (n: number) =>
  Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

const STATUS_MAP: Record<
  string,
  { label: string; cls: string; icon: any }
> = {
  paid: {
    label: "Ödendi",
    cls: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
    icon: CheckCircle2,
  },
  pending: {
    label: "Bekliyor",
    cls: "bg-amber-500/15 text-amber-500 border-amber-500/30",
    icon: Clock,
  },
  payable: {
    label: "Ödemeye Hazır",
    cls: "bg-sky-500/15 text-sky-500 border-sky-500/30",
    icon: Clock,
  },
  overdue: {
    label: "Gecikmiş",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    icon: AlertTriangle,
  },
  cancelled: {
    label: "İptal",
    cls: "bg-muted text-muted-foreground border-border",
    icon: AlertTriangle,
  },
};

export const PaymentPlanWidget = ({
  plan,
  installments,
  receipts,
  isDemo,
}: Props) => {
  const items = installments
    .filter((i) => i.payment_plan_id === plan.id)
    .sort((a, b) => a.installment_number - b.installment_number);

  const paid = items.filter((i) => i.status === "paid");
  const total = items.length || plan.installment_count || 0;
  const paidCount = paid.length;
  const percent = total > 0 ? Math.round((paidCount / total) * 100) : 0;

  const totalPaid = paid.reduce(
    (s, i) => s + Number(i.grand_total ?? i.amount ?? 0),
    0,
  );
  const totalRemaining = items
    .filter((i) => i.status !== "paid" && i.status !== "cancelled")
    .reduce((s, i) => s + Number(i.grand_total ?? i.amount ?? 0), 0);

  const nextDue = items.find(
    (i) => i.status !== "paid" && i.status !== "cancelled",
  );

  const downloadReceipt = async (path: string, fileName: string) => {
    if (path.startsWith("demo://")) {
      toast.info("Demo modunda dekont indirilemez");
      return;
    }
    const { data, error } = await supabase.storage
      .from("bank-transfer-receipts")
      .download(path);
    if (error) {
      toast.error("Dekont indirilemedi");
      return;
    }
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="w-4 h-4 text-primary" />
            Ödeme Planı
            {isDemo && (
              <span className="text-[10px] text-amber-500 font-medium">
                (Demo)
              </span>
            )}
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {plan.payment_method === "bank_transfer"
              ? "EFT / Havale"
              : plan.payment_method === "credit_card"
                ? "Kredi Kartı"
                : "Karma"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Taksit ilerlemesi: <strong className="text-foreground">{paidCount}/{total}</strong>
            </span>
            <span className="font-semibold text-primary">{percent}%</span>
          </div>
          <Progress value={percent} className="h-2" />
        </div>

        {/* Totals */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 rounded-md bg-emerald-500/10">
            <p className="text-[10px] text-muted-foreground">Ödenen</p>
            <p className="text-sm font-bold text-emerald-500">{formatTRY(totalPaid)}</p>
          </div>
          <div className="p-2 rounded-md bg-amber-500/10">
            <p className="text-[10px] text-muted-foreground">Kalan</p>
            <p className="text-sm font-bold text-amber-500">{formatTRY(totalRemaining)}</p>
          </div>
          <div className="p-2 rounded-md bg-muted/50">
            <p className="text-[10px] text-muted-foreground">Sonraki Vade</p>
            <p className="text-sm font-bold text-foreground">
              {nextDue
                ? format(parseISO(nextDue.due_date), "d MMM", { locale: tr })
                : "—"}
            </p>
          </div>
        </div>

        {/* Installments table */}
        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          {items.map((i) => {
            const sm = STATUS_MAP[i.status] || STATUS_MAP.pending;
            const StatusIcon = sm.icon;
            const isOverdue =
              i.status !== "paid" &&
              i.status !== "cancelled" &&
              isPast(parseISO(i.due_date));
            const finalSm = isOverdue && i.status !== "paid" ? STATUS_MAP.overdue : sm;
            const FinalIcon = finalSm.icon;
            const receipt = receipts.find(
              (r) => r.installment_payment_id === i.id,
            );

            return (
              <div
                key={i.id}
                className="flex items-center justify-between gap-2 p-2 rounded-md border border-border/50 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-muted-foreground w-6 text-center">
                    #{i.installment_number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {formatTRY(i.grand_total ?? i.amount)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {format(parseISO(i.due_date), "d MMM yyyy", {
                        locale: tr,
                      })}
                      {i.payment_method === "bank_transfer" && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5">
                          <Banknote className="w-3 h-3" /> EFT
                        </span>
                      )}
                      {i.payment_method === "credit_card" && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5">
                          <CreditCard className="w-3 h-3" /> KK
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {receipt && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() =>
                        downloadReceipt(receipt.file_path, receipt.file_name)
                      }
                      title="Dekontu indir"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Badge variant="outline" className={`${finalSm.cls} text-[10px]`}>
                    <FinalIcon className="w-3 h-3 mr-1" />
                    {finalSm.label}
                  </Badge>
                </div>
              </div>
            );
          })}
          {items.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              Henüz taksit oluşturulmadı
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentPlanWidget;

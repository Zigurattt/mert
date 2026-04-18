import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Receipt, AlertCircle, Calendar, BellRing, FileText } from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface InstallmentLike {
  id: string;
  amount: number;
  grand_total?: number | null;
  due_date: string;
  status: string;
  paid_at?: string | null;
}

interface Props {
  installments: InstallmentLike[];
  onRemind?: (installmentId: string) => void;
  onIssueReceipt?: (installmentId: string) => void;
}

const fmt = (n: number) =>
  Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

export const FinancialTransparencyCard = ({
  installments,
  onRemind,
  onIssueReceipt,
}: Props) => {
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let collected = 0;
    let overdue = 0;
    let upcoming = 0;
    let nextDue: InstallmentLike | null = null;
    let firstOverdue: InstallmentLike | null = null;
    const overdueList: InstallmentLike[] = [];

    for (const i of installments) {
      const total = Number(i.grand_total ?? i.amount ?? 0);
      if (i.status === "paid") {
        collected += total;
      } else if (i.status === "cancelled") {
        // skip
      } else {
        const due = new Date(i.due_date);
        if (due < today) {
          overdue += total;
          overdueList.push(i);
          if (!firstOverdue || new Date(i.due_date) < new Date(firstOverdue.due_date))
            firstOverdue = i;
        } else {
          upcoming += total;
          if (!nextDue || new Date(i.due_date) < new Date(nextDue.due_date))
            nextDue = i;
        }
      }
    }
    return { collected, overdue, upcoming, nextDue, firstOverdue, overdueList };
  }, [installments]);

  const hasOverdue = stats.overdue > 0;

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Receipt className="w-4 h-4 text-primary" /> Finansal Şeffaflık
          {hasOverdue && (
            <Badge
              variant="outline"
              className="ml-auto text-[10px] border-destructive/40 text-destructive bg-destructive/10 animate-pulse"
            >
              <AlertCircle className="w-3 h-3 mr-1" /> Gecikmiş ödeme var
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50">
          {/* Tahsil Edilen */}
          <Row
            tone="success"
            label="Tahsil Edilen"
            amount={stats.collected}
            sub={
              stats.collected > 0
                ? `${installments.filter((i) => i.status === "paid").length} taksit ödendi`
                : "Henüz ödeme yapılmamış"
            }
            action={
              stats.collected > 0 && onIssueReceipt ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs"
                  onClick={() => {
                    const lastPaid = [...installments]
                      .filter((i) => i.status === "paid")
                      .sort(
                        (a, b) =>
                          new Date(b.paid_at || b.due_date).getTime() -
                          new Date(a.paid_at || a.due_date).getTime(),
                      )[0];
                    if (lastPaid) onIssueReceipt(lastPaid.id);
                  }}
                >
                  <FileText className="w-3 h-3 mr-1" /> Makbuz Kes
                </Button>
              ) : null
            }
          />
          {/* Geciken */}
          <Row
            tone="danger"
            label="Geciken Taksit"
            amount={stats.overdue}
            sub={
              stats.firstOverdue
                ? `Vade: ${format(parseISO(stats.firstOverdue.due_date), "d MMM yyyy", { locale: tr })}${stats.overdueList.length > 1 ? ` · +${stats.overdueList.length - 1} taksit` : ""}`
                : "Geciken taksit yok"
            }
            pulse={hasOverdue}
            action={
              hasOverdue && onRemind && stats.firstOverdue ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive/10"
                  onClick={() => onRemind(stats.firstOverdue!.id)}
                >
                  <BellRing className="w-3 h-3 mr-1" /> Nazikçe Hatırlat
                </Button>
              ) : null
            }
          />
          {/* Gelecek Ödeme */}
          <Row
            tone="info"
            label="Gelecek Ödeme"
            amount={stats.upcoming}
            sub={
              stats.nextDue
                ? `Vade: ${format(parseISO(stats.nextDue.due_date), "d MMM yyyy", { locale: tr })}`
                : "Planlı ödeme yok"
            }
            action={
              stats.nextDue ? (
                <Badge variant="outline" className="text-[10px]">
                  <Calendar className="w-3 h-3 mr-1" />
                  {format(parseISO(stats.nextDue.due_date), "d MMM", { locale: tr })}
                </Badge>
              ) : null
            }
          />
        </div>
      </CardContent>
    </Card>
  );
};

const Row = ({
  tone,
  label,
  amount,
  sub,
  action,
  pulse,
}: {
  tone: "success" | "danger" | "info";
  label: string;
  amount: number;
  sub: string;
  action?: React.ReactNode;
  pulse?: boolean;
}) => {
  const dotColor =
    tone === "success"
      ? "bg-emerald-500"
      : tone === "danger"
      ? "bg-destructive"
      : "bg-primary";
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span
        className={cn(
          "w-2.5 h-2.5 rounded-full shrink-0",
          dotColor,
          pulse && "animate-pulse",
        )}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <span className="text-sm font-bold text-foreground">{fmt(amount)}</span>
        </div>
        <p className="text-[11px] text-muted-foreground truncate">{sub}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export default FinancialTransparencyCard;

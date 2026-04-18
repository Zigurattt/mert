import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { format, parseISO, subMonths, startOfMonth } from "date-fns";
import { tr } from "date-fns/locale";
import { TrendingUp, Wallet, Trophy, BarChart3 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface Installment {
  id: string;
  status: string;
  paid_at?: string | null;
  due_date?: string | null;
  amount?: number;
  grand_total?: number;
  lawyer_net_amount?: number;
}

interface Props {
  installments: Installment[];
  isDemo?: boolean;
}

const formatTRY = (n: number) =>
  Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

const formatShort = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return `${n}`;
};

const monthKey = (d: Date) => format(d, "yyyy-MM");
const monthLabel = (d: Date) => format(d, "MMM yy", { locale: tr });

export const MonthlyPaymentChart = ({ installments, isDemo }: Props) => {
  const isMobile = useIsMobile();
  const [showCumulative, setShowCumulative] = useState(true);

  const { data, kpis } = useMemo(() => {
    const now = new Date();
    const months: { key: string; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = startOfMonth(subMonths(now, i));
      months.push({ key: monthKey(d), label: monthLabel(d) });
    }

    const paidByMonth = new Map<string, { amount: number; count: number; net: number }>();
    const expectedByMonth = new Map<string, { amount: number; count: number }>();

    installments.forEach((i) => {
      const amt = Number(i.grand_total ?? i.amount ?? 0);
      const net = Number(i.lawyer_net_amount ?? amt * 0.88);
      if (i.status === "paid" && i.paid_at) {
        const k = monthKey(parseISO(i.paid_at));
        const prev = paidByMonth.get(k) || { amount: 0, count: 0, net: 0 };
        paidByMonth.set(k, {
          amount: prev.amount + amt,
          count: prev.count + 1,
          net: prev.net + net,
        });
      } else if (
        ["pending", "payable", "overdue"].includes(i.status) &&
        i.due_date
      ) {
        const k = monthKey(parseISO(i.due_date));
        const prev = expectedByMonth.get(k) || { amount: 0, count: 0 };
        expectedByMonth.set(k, {
          amount: prev.amount + amt,
          count: prev.count + 1,
        });
      }
    });

    let cumulative = 0;
    const chartData = months.map((m) => {
      const p = paidByMonth.get(m.key) || { amount: 0, count: 0, net: 0 };
      const e = expectedByMonth.get(m.key) || { amount: 0, count: 0 };
      cumulative += p.amount;
      return {
        month: m.label,
        paid: p.amount,
        expected: e.amount,
        cumulative,
        paidCount: p.count,
        expectedCount: e.count,
        netLawyer: p.net,
      };
    });

    const totalPaid = chartData.reduce((s, c) => s + c.paid, 0);
    const monthsWithPayment = chartData.filter((c) => c.paid > 0).length || 1;
    const peak = chartData.reduce(
      (top, c) => (c.paid > top.paid ? c : top),
      chartData[0],
    );

    return {
      data: chartData,
      kpis: {
        totalCollected: totalPaid,
        average: totalPaid / monthsWithPayment,
        peakMonth: peak.month,
        peakAmount: peak.paid,
      },
    };
  }, [installments]);

  const hasAnyData = data.some((d) => d.paid > 0 || d.expected > 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const row = payload[0].payload;
    return (
      <div className="rounded-lg border border-border bg-card/95 backdrop-blur-md shadow-2xl p-3 min-w-[220px]">
        <p className="text-sm font-bold mb-2 text-foreground border-b border-border/50 pb-1.5">
          {label}
        </p>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Tahsil ({row.paidCount})
            </span>
            <strong className="text-emerald-500">{formatTRY(row.paid)}</strong>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
              Beklenen ({row.expectedCount})
            </span>
            <strong className="text-amber-500">{formatTRY(row.expected)}</strong>
          </div>
          <div className="border-t border-border/60 pt-1.5 mt-1.5 space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Net (escrow sonrası)</span>
              <strong>{formatTRY(row.netLawyer)}</strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Kümülatif</span>
              <strong className="text-primary">{formatTRY(row.cumulative)}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="w-4 h-4 text-primary" /> Aylık Ödeme Dağılımı
              {isDemo && (
                <span className="text-[10px] text-amber-500 font-medium">
                  (Demo)
                </span>
              )}
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Son 6 ay · Tahsil edilen vs beklenen · Kümülatif birikim
            </CardDescription>
          </div>
          {!isMobile && hasAnyData && (
            <Button
              size="sm"
              variant={showCumulative ? "default" : "outline"}
              className="h-7 text-xs"
              onClick={() => setShowCumulative((v) => !v)}
            >
              <TrendingUp className="w-3 h-3 mr-1" />
              Kümülatif
            </Button>
          )}
        </div>

        {/* KPI mini şerit */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="rounded-md bg-emerald-500/5 border border-emerald-500/20 px-2.5 py-2">
            <p className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
              <Wallet className="w-2.5 h-2.5" /> Toplam Tahsil
            </p>
            <p className="text-sm font-bold text-emerald-500">
              {formatTRY(kpis.totalCollected)}
            </p>
          </div>
          <div className="rounded-md bg-primary/5 border border-primary/20 px-2.5 py-2">
            <p className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
              <TrendingUp className="w-2.5 h-2.5" /> Aylık Ortalama
            </p>
            <p className="text-sm font-bold text-primary">
              {formatTRY(kpis.average)}
            </p>
          </div>
          <div className="rounded-md bg-amber-500/5 border border-amber-500/20 px-2.5 py-2">
            <p className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase tracking-wider">
              <Trophy className="w-2.5 h-2.5" /> Zirve
            </p>
            <p className="text-sm font-bold text-amber-500">
              {kpis.peakAmount > 0 ? `${formatShort(kpis.peakAmount)}₺` : "—"}
            </p>
            {kpis.peakAmount > 0 && (
              <p className="text-[9px] text-muted-foreground">{kpis.peakMonth}</p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {!hasAnyData ? (
          <div className="text-center py-10">
            <BarChart3 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">
              Henüz ödeme verisi yok
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={isMobile ? 220 : 280}>
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 8, bottom: 0, left: -10 }}
            >
              <defs>
                <linearGradient id="paidGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(142 76% 45%)" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="hsl(142 76% 45%)" stopOpacity={0.6} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(38 92% 55%)" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="hsl(38 92% 55%)" stopOpacity={0.5} />
                </linearGradient>
                <linearGradient id="cumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.12} vertical={false} />
              <XAxis
                dataKey="month"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${formatShort(v)}` : `${v}`)}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "hsl(var(--muted))", opacity: 0.25 }}
              />
              {showCumulative && (
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  name="Kümülatif"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  fill="url(#cumGrad)"
                  dot={{ r: 3, fill: "hsl(var(--primary))", strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: "hsl(var(--background))" }}
                />
              )}
              <Bar
                dataKey="paid"
                name="Tahsil edilen"
                fill="url(#paidGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
              <Bar
                dataKey="expected"
                name="Beklenen"
                fill="url(#expGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
        {hasAnyData && (
          <div className="flex items-center justify-center gap-4 mt-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              Tahsil
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
              Beklenen
            </span>
            {showCumulative && (
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary/60" />
                Kümülatif
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MonthlyPaymentChart;

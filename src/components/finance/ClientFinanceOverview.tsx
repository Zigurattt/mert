import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useTestMode } from "@/contexts/TestModeContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
} from "recharts";
import { format, parseISO, subMonths, startOfMonth } from "date-fns";
import { tr } from "date-fns/locale";
import { CreditCard, Banknote, BarChart3, Calendar, CheckCircle2, Clock } from "lucide-react";

interface Installment {
  id: string;
  appointment_id: string;
  installment_number: number;
  total_installments?: number | null;
  amount?: number | null;
  grand_total?: number | null;
  lawyer_net_amount?: number | null;
  status: string;
  payment_method?: string | null;
  due_date?: string | null;
  paid_at?: string | null;
}

const formatTRY = (n: number) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(n || 0);

const MOCK_INSTALLMENTS: Installment[] = [
  { id: "m1", appointment_id: "a1", installment_number: 1, total_installments: 4, amount: 3500, status: "paid",  payment_method: "credit_card", paid_at: subMonths(new Date(), 3).toISOString(), due_date: subMonths(new Date(), 3).toISOString() },
  { id: "m2", appointment_id: "a1", installment_number: 2, total_installments: 4, amount: 3500, status: "paid",  payment_method: "credit_card", paid_at: subMonths(new Date(), 2).toISOString(), due_date: subMonths(new Date(), 2).toISOString() },
  { id: "m3", appointment_id: "a1", installment_number: 3, total_installments: 4, amount: 3500, status: "paid",  payment_method: "eft",         paid_at: subMonths(new Date(), 1).toISOString(), due_date: subMonths(new Date(), 1).toISOString() },
  { id: "m4", appointment_id: "a1", installment_number: 4, total_installments: 4, amount: 3500, status: "pending", payment_method: "credit_card", due_date: new Date(Date.now() + 14 * 86400000).toISOString() },
];

const ClientFinanceOverview = () => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (isTestMode) {
      setInstallments(MOCK_INSTALLMENTS);
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const { data: client } = await supabase
          .from("clients")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!client) {
          setLoading(false);
          return;
        }
        // Get appointments → installments
        const { data: appts } = await supabase
          .from("appointments")
          .select("id")
          .eq("client_id", client.id);
        const apptIds = (appts || []).map((a) => a.id);
        if (apptIds.length === 0) {
          setInstallments([]);
          setLoading(false);
          return;
        }
        const { data: ins } = await supabase
          .from("installment_payments" as any)
          .select("id, appointment_id, installment_number, total_installments, amount, grand_total, lawyer_net_amount, status, payment_method, due_date, paid_at")
          .in("appointment_id", apptIds)
          .order("due_date", { ascending: true });
        setInstallments((ins as any) || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, isTestMode]);

  const amountOf = (i: Installment) =>
    Number(i.grand_total ?? i.amount ?? i.lawyer_net_amount ?? 0);

  // Group by appointment for active plans
  const planMap = new Map<string, Installment[]>();
  installments.forEach((i) => {
    if (!planMap.has(i.appointment_id)) planMap.set(i.appointment_id, []);
    planMap.get(i.appointment_id)!.push(i);
  });
  const activePlans = Array.from(planMap.entries())
    .map(([apptId, items]) => {
      const sorted = items.sort((a, b) => a.installment_number - b.installment_number);
      const paid = sorted.filter((i) => i.status === "paid").length;
      const total = sorted[0]?.total_installments || sorted.length;
      const totalAmount = sorted.reduce((s, i) => s + amountOf(i), 0);
      const paidAmount = sorted
        .filter((i) => i.status === "paid")
        .reduce((s, i) => s + amountOf(i), 0);
      const next = sorted.find((i) => i.status !== "paid");
      return { apptId, sorted, paid, total, totalAmount, paidAmount, next };
    })
    .filter((p) => p.paid < p.total);

  // Monthly chart (last 6 months, paid only)
  const months = Array.from({ length: 6 }).map((_, idx) => {
    const d = startOfMonth(subMonths(new Date(), 5 - idx));
    return { key: format(d, "yyyy-MM"), label: format(d, "MMM", { locale: tr }), date: d };
  });
  const chartData = months.map((m) => {
    const sum = installments
      .filter((i) => i.status === "paid" && i.paid_at && format(parseISO(i.paid_at), "yyyy-MM") === m.key)
      .reduce((s, i) => s + amountOf(i), 0);
    return { name: m.label, value: Math.round(sum) };
  });

  // Payment method breakdown
  const ccCount = installments.filter((i) => i.payment_method === "credit_card").length;
  const eftCount = installments.filter((i) => i.payment_method === "eft" || i.payment_method === "bank_transfer").length;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Active payment plans */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="w-5 h-5 text-primary" />
            Aktif Ödeme Planlarım {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}
          </CardTitle>
          <CardDescription>Devam eden taksitleriniz ve kalan ödemeleriniz</CardDescription>
        </CardHeader>
        <CardContent>
          {activePlans.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Aktif ödeme planınız bulunmuyor.
            </p>
          ) : (
            <div className="space-y-4">
              {activePlans.map((p) => {
                const remaining = p.total - p.paid;
                const pct = Math.round((p.paid / p.total) * 100);
                return (
                  <div key={p.apptId} className="border border-border rounded-lg p-4 space-y-3 bg-card">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {p.paid} / {p.total} taksit ödendi
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Kalan: {remaining} taksit
                        </Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Toplam</p>
                        <p className="text-sm font-semibold text-foreground">{formatTRY(p.totalAmount)}</p>
                      </div>
                    </div>
                    <Progress value={pct} className="h-2" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        Ödenen: {formatTRY(p.paidAmount)}
                      </span>
                      {p.next && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-500" />
                          Sıradaki: {p.next.due_date ? format(parseISO(p.next.due_date), "dd MMM yyyy", { locale: tr }) : "Tarih yok"}
                          {" — "}
                          {formatTRY(amountOf(p.next))}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly chart + payment methods */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="w-5 h-5 text-primary" />
              Aylık Ödemeler (Son 6 Ay)
            </CardTitle>
            <CardDescription>Ödenmiş taksitlerin aylık dağılımı</CardDescription>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <RTooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: any) => [formatTRY(Number(v)), "Tutar"]}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="w-5 h-5 text-primary" />
              Ödeme Yöntemleri
            </CardTitle>
            <CardDescription>Kullanılabilir kanallar</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">Kredi Kartı</p>
                  <p className="text-[11px] text-muted-foreground">Iyzico güvenli ödeme</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-[10px]">{ccCount} işlem</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <Banknote className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">EFT / Havale</p>
                  <p className="text-[11px] text-muted-foreground">Referans kodu ile</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-[10px]">{eftCount} işlem</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed pt-1">
              Tüm ödemelerde %2,5 banka/POS bedeli uygulanır. Komisyon alınmaz.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ClientFinanceOverview;

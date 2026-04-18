import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, CheckCircle, Clock, Calendar } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { tr } from "date-fns/locale";
import type { ClientFullKpis } from "@/hooks/useClientFullDetails";

interface Props {
  kpis: ClientFullKpis;
  isDemo?: boolean;
}

const formatTRY = (n: number) =>
  Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + " ₺";

export const ClientKPIBar = ({ kpis, isDemo }: Props) => {
  const next = kpis.nextAppointment;
  const daysUntil = next
    ? differenceInDays(parseISO(next.appointment_date), new Date())
    : null;

  const cards = [
    {
      label: "Aktif Dava",
      value: String(kpis.activeCases),
      icon: Briefcase,
      tone: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Toplam Ödenen",
      value: formatTRY(kpis.totalPaid),
      icon: CheckCircle,
      tone: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Bekleyen Ödeme",
      value: formatTRY(kpis.pendingPayment),
      icon: Clock,
      tone: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Sonraki Görüşme",
      value: next
        ? format(parseISO(next.appointment_date), "d MMM", { locale: tr })
        : "—",
      sub:
        daysUntil != null
          ? daysUntil === 0
            ? "Bugün"
            : daysUntil === 1
              ? "Yarın"
              : daysUntil > 0
                ? `${daysUntil} gün sonra`
                : `${Math.abs(daysUntil)} gün önce`
          : "Planlanmadı",
      icon: Calendar,
      tone: "text-sky-500",
      bg: "bg-sky-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.label} className="bg-card/60 backdrop-blur-sm border-border/60">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${c.bg}`}>
                  <Icon className={`w-5 h-5 ${c.tone}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs text-muted-foreground">{c.label}</p>
                    {isDemo && (
                      <span className="text-[10px] text-amber-500 font-medium">
                        (Demo)
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-bold text-foreground truncate">
                    {c.value}
                  </p>
                  {("sub" in c) && c.sub && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {c.sub}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ClientKPIBar;

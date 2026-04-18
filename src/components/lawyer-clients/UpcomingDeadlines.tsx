import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Clock,
  FileText,
  CreditCard,
  Gavel,
  CheckCircle2,
} from "lucide-react";
import { format, differenceInHours, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface Appointment {
  id: string;
  workflow_status: string | null;
  lawyer_response_deadline: string | null;
  document_upload_deadline: string | null;
  document_correction_deadline: string | null;
  remaining_payment_deadline: string | null;
}

interface Hearing {
  id: string;
  hearing_date: string;
  court_name?: string | null;
  hearing_type?: string | null;
}

interface Props {
  appointments: Appointment[];
  hearings: Hearing[];
}

interface DeadlineItem {
  id: string;
  type: "response" | "documents" | "correction" | "payment" | "hearing";
  label: string;
  date: string;
  hoursLeft: number;
  icon: React.ElementType;
}

const TYPE_META = {
  response: { label: "Müvekkile yanıt vermelisiniz", icon: Clock },
  documents: { label: "Belge yüklemeniz gerekiyor", icon: FileText },
  correction: { label: "Belge düzeltmeniz gerekiyor", icon: AlertTriangle },
  payment: { label: "Müvekkil kalan ödemeyi bekliyor", icon: CreditCard },
  hearing: { label: "Duruşma", icon: Gavel },
};

export const UpcomingDeadlines = ({ appointments, hearings }: Props) => {
  const items = useMemo(() => {
    const list: DeadlineItem[] = [];
    const now = Date.now();

    appointments.forEach((a) => {
      const checks: Array<[DeadlineItem["type"], string | null]> = [
        ["response", a.lawyer_response_deadline],
        ["documents", a.document_upload_deadline],
        ["correction", a.document_correction_deadline],
        ["payment", a.remaining_payment_deadline],
      ];
      checks.forEach(([type, date]) => {
        if (!date) return;
        const t = new Date(date).getTime();
        if (t < now) return; // skip past
        list.push({
          id: `${a.id}-${type}`,
          type,
          label: TYPE_META[type].label,
          date,
          hoursLeft: differenceInHours(new Date(date), new Date()),
          icon: TYPE_META[type].icon,
        });
      });
    });

    hearings.forEach((h) => {
      const t = new Date(h.hearing_date).getTime();
      if (t < now) return;
      list.push({
        id: `hearing-${h.id}`,
        type: "hearing",
        label: h.court_name
          ? `${h.court_name} — ${h.hearing_type === "kesif" ? "Keşif" : h.hearing_type === "mutalaa" ? "Mütalaa" : "Duruşma"}`
          : "Duruşma",
        date: h.hearing_date,
        hoursLeft: differenceInHours(new Date(h.hearing_date), new Date()),
        icon: Gavel,
      });
    });

    return list.sort((a, b) => a.hoursLeft - b.hoursLeft).slice(0, 6);
  }, [appointments, hearings]);

  const getUrgency = (h: number) => {
    if (h < 24)
      return {
        bg: "bg-destructive/10 border-destructive/40",
        text: "text-destructive",
        label: `${h}sa`,
      };
    if (h < 72)
      return {
        bg: "bg-amber-500/10 border-amber-500/40",
        text: "text-amber-500",
        label: `${Math.ceil(h / 24)}g`,
      };
    return {
      bg: "bg-card/40 border-border/40",
      text: "text-muted-foreground",
      label: `${Math.ceil(h / 24)}g`,
    };
  };

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Yapılacaklar & Hatırlatmalar
          {items.length > 0 && (
            <Badge variant="outline" className="ml-auto text-[10px]">
              {items.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-500/70 mb-2" />
            <p className="text-sm text-muted-foreground">
              Yaklaşan deadline yok — tüm işler güncel.
            </p>
          </div>
        ) : (
          items.map((item) => {
            const u = getUrgency(item.hoursLeft);
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 p-2.5 rounded-md border ${u.bg}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${u.text}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {format(parseISO(item.date), "d MMM yyyy HH:mm", {
                        locale: tr,
                      })}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={`shrink-0 ${u.text} border-current/40`}
                >
                  {u.label}
                </Badge>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};

export default UpcomingDeadlines;

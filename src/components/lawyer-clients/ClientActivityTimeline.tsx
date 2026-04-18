import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";
import type {
  AppointmentRow,
  InstallmentRow,
  CaseFileStepRow,
} from "@/hooks/useClientFullDetails";

interface Props {
  appointments: AppointmentRow[];
  installments: InstallmentRow[];
  steps: CaseFileStepRow[];
  isDemo?: boolean;
}

export const ClientActivityTimeline = ({
  appointments,
  installments,
  steps,
  isDemo,
}: Props) => {
  const events: TimelineItem[] = [];

  appointments.forEach((a) => {
    events.push({
      id: `apt-${a.id}`,
      title: `Randevu • ${a.consultation_type === "online" ? "Online" : "Yüz Yüze"}`,
      description: a.notes || `Durum: ${a.workflow_status || a.status || "—"}`,
      timestamp: a.created_at,
      status:
        a.workflow_status === "completed"
          ? "completed"
          : a.workflow_status === "cancelled"
            ? "error"
            : "active",
    });
  });

  installments
    .filter((i) => i.status === "paid" && i.paid_at)
    .forEach((i) => {
      events.push({
        id: `inst-${i.id}`,
        title: `${i.installment_number}. taksit ödendi`,
        description: `${Number(i.grand_total ?? i.amount).toLocaleString("tr-TR")} ₺ • ${
          i.payment_method === "bank_transfer" ? "EFT" : "Kredi Kartı"
        }`,
        timestamp: i.paid_at!,
        status: "completed",
      });
    });

  steps
    .filter((s) => s.is_completed && s.completed_at)
    .forEach((s) => {
      events.push({
        id: `step-${s.id}`,
        title: `Aşama tamamlandı: ${s.title}`,
        description: s.description || undefined,
        timestamp: s.completed_at!,
        status: "completed",
      });
    });

  events.sort(
    (a, b) =>
      new Date(b.timestamp as string).getTime() -
      new Date(a.timestamp as string).getTime(),
  );

  const top = events.slice(0, 10);

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="w-4 h-4 text-primary" />
          Son Aktiviteler
          {isDemo && (
            <span className="text-[10px] text-amber-500 font-medium">
              (Demo)
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {top.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Henüz aktivite bulunmuyor
          </p>
        ) : (
          <Timeline items={top} variant="compact" />
        )}
      </CardContent>
    </Card>
  );
};

export default ClientActivityTimeline;

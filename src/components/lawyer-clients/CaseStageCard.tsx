import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  AlertTriangle,
  CheckCircle,
  CheckCircle2,
  Circle,
  FileText,
} from "lucide-react";
import { format, parseISO, formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import type {
  AppointmentRow,
  CaseFileRow,
  CaseFileStepRow,
} from "@/hooks/useClientFullDetails";

interface Props {
  appointment: AppointmentRow;
  caseFile?: CaseFileRow;
  steps?: CaseFileStepRow[];
  isDemo?: boolean;
}

const WORKFLOW_STAGES: Record<
  string,
  { stage: number; total: number; label: string; next: string }
> = {
  deposit_pending: {
    stage: 1,
    total: 6,
    label: "Depozito Bekleniyor",
    next: "Müvekkilden depozito ödemesi bekleniyor",
  },
  awaiting_lawyer_response: {
    stage: 2,
    total: 6,
    label: "Yanıtınız Bekleniyor",
    next: "Randevuyu kabul edin veya reddedin",
  },
  awaiting_payment_plan: {
    stage: 3,
    total: 6,
    label: "Ödeme Planı Oluşturun",
    next: "Müvekkil için ödeme planı hazırlayın",
  },
  awaiting_payment_plan_acceptance: {
    stage: 3,
    total: 6,
    label: "Müvekkil Onayı Bekleniyor",
    next: "Müvekkil ödeme planını onaylayacak",
  },
  awaiting_payment_plan_revision: {
    stage: 3,
    total: 6,
    label: "Plan Düzeltme",
    next: "Müvekkil değişiklik talep etti — planı güncelleyin",
  },
  awaiting_remaining_payment: {
    stage: 4,
    total: 6,
    label: "Kalan Ödeme Bekleniyor",
    next: "Müvekkil kalan ödemeyi yapacak",
  },
  awaiting_documents: {
    stage: 5,
    total: 6,
    label: "Belge Yükleyin",
    next: "Zorunlu UYAP belgelerini yükleyin",
  },
  awaiting_admin_approval: {
    stage: 6,
    total: 6,
    label: "Admin Onayı Bekleniyor",
    next: "Belgeler yönetim incelemesinde",
  },
  awaiting_document_correction: {
    stage: 5,
    total: 6,
    label: "Belge Düzeltme",
    next: "Reddedilen belgeleri düzeltin",
  },
  completed: {
    stage: 6,
    total: 6,
    label: "Tamamlandı",
    next: "Süreç başarıyla tamamlandı",
  },
  cancelled: {
    stage: 0,
    total: 6,
    label: "İptal Edildi",
    next: "Süreç iptal edildi",
  },
};

export const CaseStageCard = ({
  appointment,
  caseFile,
  steps,
  isDemo,
}: Props) => {
  const ws = appointment.workflow_status || "";
  const info = WORKFLOW_STAGES[ws] || {
    stage: 0,
    total: 6,
    label: ws || "Bilinmiyor",
    next: "—",
  };
  const percent = info.total > 0 ? (info.stage / info.total) * 100 : 0;

  const deadline =
    appointment.lawyer_response_deadline ||
    appointment.document_upload_deadline ||
    appointment.document_correction_deadline ||
    appointment.remaining_payment_deadline;

  const fileSteps = steps && caseFile
    ? steps
        .filter((s) => s.case_file_id === caseFile.id)
        .sort((a, b) => a.step_order - b.step_order)
    : [];

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/60">
      <CardContent className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Badge variant="outline" className="text-xs">
              {appointment.consultation_type === "online" ||
              appointment.consultation_type === "video" ? (
                <Video className="w-3 h-3 mr-1" />
              ) : (
                <MapPin className="w-3 h-3 mr-1" />
              )}
              {caseFile?.case_type ||
                (appointment.consultation_type === "online"
                  ? "Online Danışmanlık"
                  : "Yüz Yüze Danışmanlık")}
            </Badge>
            {caseFile?.case_subtype && (
              <Badge variant="secondary" className="text-xs">
                {caseFile.case_subtype}
              </Badge>
            )}
            {isDemo && (
              <span className="text-[10px] text-amber-500 font-medium">
                (Demo)
              </span>
            )}
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            Aşama {info.stage}/{info.total}
          </span>
        </div>

        {/* Date + price */}
        <div className="flex items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-3 text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {format(parseISO(appointment.appointment_date), "d MMM yyyy", {
                locale: tr,
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {appointment.start_time?.slice(0, 5)} -{" "}
              {appointment.end_time?.slice(0, 5)}
            </span>
          </div>
          <span className="font-bold text-primary">
            {Number(
              appointment.grand_total ?? appointment.lawyer_net_amount,
            ).toLocaleString("tr-TR")}{" "}
            ₺
          </span>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{info.label}</span>
            <span className="text-xs text-muted-foreground">{Math.round(percent)}%</span>
          </div>
          <Progress value={percent} className="h-1.5" />
          <p className="text-xs text-muted-foreground">→ {info.next}</p>
        </div>

        {/* Deadline */}
        {deadline && ws !== "completed" && ws !== "cancelled" && (
          <div className="flex items-center gap-2 p-2 rounded-md bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <p className="text-xs text-amber-500 font-medium">
              Son tarih:{" "}
              {formatDistanceToNow(parseISO(deadline), {
                addSuffix: true,
                locale: tr,
              })}{" "}
              ({format(parseISO(deadline), "d MMM HH:mm", { locale: tr })})
            </p>
          </div>
        )}

        {/* Pizza tracker for case file steps */}
        {fileSteps.length > 0 && (
          <div className="pt-2 border-t border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                Dosya İlerlemesi ({caseFile?.file_number || "—"})
              </span>
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {fileSteps.map((s, idx) => (
                <div
                  key={s.id}
                  className="flex items-center gap-1"
                  title={s.title}
                >
                  {s.is_completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Circle className="w-4 h-4 text-muted-foreground/40" />
                  )}
                  {idx < fileSteps.length - 1 && (
                    <div
                      className={`h-px w-4 ${
                        s.is_completed ? "bg-emerald-500/40" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CaseStageCard;

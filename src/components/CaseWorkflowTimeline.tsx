import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  User, 
  FileText, 
  Shield, 
  CheckCircle, 
  Scale,
  AlertTriangle,
  XCircle
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

interface CaseWorkflowTimelineProps {
  appointmentId: string;
  userType?: "client" | "lawyer";
}

interface Appointment {
  id: string;
  workflow_status: string | null;
  deposit_paid_at: string | null;
  lawyer_response_deadline: string | null;
  remaining_payment_deadline: string | null;
  document_upload_deadline: string | null;
  document_correction_deadline: string | null;
  admin_approval_deadline: string | null;
  cancellation_reason: string | null;
  penalty_amount: number | null;
}

const WORKFLOW_STEP_CONFIG = {
  deposit: {
    title: "Depozito Ödeme",
    description: "1.000 TL depozito ödenmesi",
    icon: CreditCard,
  },
  lawyer_response: {
    title: "Avukat Onayı",
    description: "Avukatın davayı kabul etmesi",
    icon: User,
  },
  remaining_payment: {
    title: "Kalan Ödeme",
    description: "Kalan hizmet ücretinin ödenmesi",
    icon: CreditCard,
  },
  document_upload: {
    title: "Belge Yükleme",
    description: "Avukatın belgeleri yüklemesi",
    icon: FileText,
  },
  admin_approval: {
    title: "Admin Onayı",
    description: "Belgelerin doğrulanması",
    icon: Shield,
  },
  completed: {
    title: "Tamamlandı",
    description: "İş akışı başarıyla tamamlandı",
    icon: CheckCircle,
  },
};

const STATUS_TO_STEP_INDEX: Record<string, number> = {
  deposit_pending: 0,
  awaiting_lawyer_response: 1,
  awaiting_remaining_payment: 2,
  awaiting_documents: 3,
  awaiting_admin_approval: 4,
  awaiting_document_correction: 4,
  completed: 5,
  cancelled: -1,
};

export function CaseWorkflowTimeline({ appointmentId, userType = "client" }: CaseWorkflowTimelineProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [workflowHistory, setWorkflowHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [appointmentId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appointmentRes, historyRes] = await Promise.all([
        supabase
          .from("appointments")
          .select("id, workflow_status, deposit_paid_at, lawyer_response_deadline, remaining_payment_deadline, document_upload_deadline, document_correction_deadline, admin_approval_deadline, cancellation_reason, penalty_amount")
          .eq("id", appointmentId)
          .single(),
        supabase
          .from("appointment_workflow_history")
          .select("*")
          .eq("appointment_id", appointmentId)
          .order("created_at", { ascending: true }),
      ]);

      if (appointmentRes.data) setAppointment(appointmentRes.data);
      if (historyRes.data) setWorkflowHistory(historyRes.data);
    } catch (error) {
      console.error("Error fetching workflow data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-slate-700"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!appointment) {
    return null;
  }

  const workflowStatus = appointment.workflow_status || "deposit_pending";
  const currentStepIndex = STATUS_TO_STEP_INDEX[workflowStatus] ?? 0;
  const isCancelled = workflowStatus === "cancelled";

  const getStepTimestamp = (stepKey: string): Date | undefined => {
    const historyEntry = workflowHistory.find((h) => {
      if (stepKey === "deposit" && h.to_status === "awaiting_lawyer_response") return true;
      if (stepKey === "lawyer_response" && h.to_status === "awaiting_remaining_payment") return true;
      if (stepKey === "remaining_payment" && h.to_status === "awaiting_documents") return true;
      if (stepKey === "document_upload" && h.to_status === "awaiting_admin_approval") return true;
      if (stepKey === "admin_approval" && h.to_status === "completed") return true;
      if (stepKey === "completed" && h.to_status === "completed") return true;
      return false;
    });
    return historyEntry ? new Date(historyEntry.created_at) : undefined;
  };

  const getDeadlineForStep = (stepIndex: number): string | null => {
    switch (stepIndex) {
      case 1:
        return appointment.lawyer_response_deadline;
      case 2:
        return appointment.remaining_payment_deadline;
      case 3:
        return appointment.document_upload_deadline || appointment.document_correction_deadline;
      case 4:
        return appointment.admin_approval_deadline;
      default:
        return null;
    }
  };

  const steps = Object.entries(WORKFLOW_STEP_CONFIG).map(([key, config], index) => {
    const Icon = config.icon;
    let status: TimelineItem["status"] = "pending";
    
    if (isCancelled) {
      status = index <= currentStepIndex ? "error" : "pending";
    } else if (index < currentStepIndex) {
      status = "completed";
    } else if (index === currentStepIndex) {
      status = "active";
    }

    const timestamp = getStepTimestamp(key);
    const deadline = getDeadlineForStep(index);
    const isCurrentStep = index === currentStepIndex && !isCancelled;
    
    let content: React.ReactNode = null;
    if (isCurrentStep && deadline) {
      const deadlineDate = new Date(deadline);
      const now = new Date();
      const hoursRemaining = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
      const isExpired = hoursRemaining <= 0;
      const isUrgent = hoursRemaining < 24 && !isExpired;

      content = (
        <div className={`mt-2 p-2 rounded-md text-xs ${
          isExpired 
            ? "bg-destructive/10 border border-destructive/20 text-destructive" 
            : isUrgent 
              ? "bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400" 
              : "bg-slate-100 dark:bg-slate-800 text-muted-foreground"
        }`}>
          {isExpired ? (
            <div className="flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              <span>Süre doldu!</span>
            </div>
          ) : (
            <span>
              Kalan süre: {formatDistanceToNow(deadlineDate, { locale: tr })}
            </span>
          )}
        </div>
      );
    }

    return {
      id: key,
      title: config.title,
      description: config.description,
      status,
      timestamp,
      icon: <Icon className="h-3 w-3" />,
      content,
    } as TimelineItem;
  });

  const getStatusBadge = () => {
    const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      deposit_pending: { label: "Depozito Bekleniyor", variant: "outline" },
      awaiting_lawyer_response: { label: "Avukat Yanıtı Bekleniyor", variant: "secondary" },
      awaiting_remaining_payment: { label: "Ödeme Bekleniyor", variant: "secondary" },
      awaiting_documents: { label: "Belgeler Bekleniyor", variant: "secondary" },
      awaiting_admin_approval: { label: "Admin Onayı Bekleniyor", variant: "secondary" },
      awaiting_document_correction: { label: "Belge Düzeltme", variant: "destructive" },
      completed: { label: "Tamamlandı", variant: "default" },
      cancelled: { label: "İptal Edildi", variant: "destructive" },
    };

    const config = statusLabels[workflowStatus] || { label: workflowStatus, variant: "outline" as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const progress = isCancelled 
    ? 0 
    : Math.min(100, ((currentStepIndex) / (steps.length - 1)) * 100);

  return (
    <Card className="border-slate-200 dark:border-slate-700">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Scale className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            Dava İlerleyişi
          </CardTitle>
          {getStatusBadge()}
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>İlerleme</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-slate-700 dark:bg-slate-400 transition-all duration-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Cancellation Notice */}
        {isCancelled && appointment.cancellation_reason && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">İptal Sebebi</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{appointment.cancellation_reason}</p>
            {appointment.penalty_amount && appointment.penalty_amount > 0 && (
              <p className="text-xs text-destructive mt-1">
                Ceza: {appointment.penalty_amount.toLocaleString("tr-TR")} TL
              </p>
            )}
          </div>
        )}

        {/* Timeline */}
        <Timeline 
          items={steps} 
          variant="compact"
          showTimestamps={true}
          timestampPosition="bottom"
        />

        {/* Workflow History */}
        {workflowHistory.length > 0 && (
          <details className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground">
              İşlem Geçmişi ({workflowHistory.length})
            </summary>
            <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
              {workflowHistory.map((history) => (
                <div key={history.id} className="text-xs p-2 bg-slate-50 dark:bg-slate-800 rounded">
                  <div className="flex justify-between">
                    <span className="font-medium">{history.action}</span>
                    <span className="text-muted-foreground">
                      {format(new Date(history.created_at), "dd.MM HH:mm", { locale: tr })}
                    </span>
                  </div>
                  {history.reason && (
                    <p className="text-muted-foreground mt-1">{history.reason}</p>
                  )}
                </div>
              ))}
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
}

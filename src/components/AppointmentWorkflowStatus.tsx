import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle, Clock, AlertTriangle, XCircle, 
  CreditCard, FileText, Shield, User, Scale
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";

interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  status: "completed" | "current" | "pending" | "failed";
  deadline?: string;
  icon: React.ElementType;
}

interface AppointmentWorkflowStatusProps {
  appointmentId: string;
  workflowStatus: string;
  userType: "client" | "lawyer";
  onAction?: (action: string) => void;
}

const WORKFLOW_STEPS: Record<string, WorkflowStep[]> = {
  client: [
    { id: "deposit", title: "Depozito Ödeme", description: "1.000 TL depozito", icon: CreditCard, status: "pending" },
    { id: "lawyer_response", title: "Avukat Onayı", description: "48 saat içinde", icon: User, status: "pending" },
    { id: "remaining_payment", title: "Kalan Ödeme", description: "72 saat içinde", icon: CreditCard, status: "pending" },
    { id: "document_upload", title: "Belge Yükleme", description: "Avukat 5 gün içinde", icon: FileText, status: "pending" },
    { id: "admin_approval", title: "Admin Onayı", description: "Belge doğrulama", icon: Shield, status: "pending" },
    { id: "completed", title: "Tamamlandı", description: "Ödeme aktarıldı", icon: CheckCircle, status: "pending" },
  ],
  lawyer: [
    { id: "deposit", title: "Depozito", description: "Müvekkil ödedi", icon: CreditCard, status: "pending" },
    { id: "lawyer_response", title: "Kabul/Red", description: "48 saat içinde karar", icon: Scale, status: "pending" },
    { id: "remaining_payment", title: "Kalan Ödeme", description: "Müvekkil ödemesi", icon: CreditCard, status: "pending" },
    { id: "document_upload", title: "Belge Yükle", description: "5 gün içinde UYAP", icon: FileText, status: "pending" },
    { id: "admin_approval", title: "Admin Onayı", description: "Belge doğrulama", icon: Shield, status: "pending" },
    { id: "completed", title: "Ödeme Alındı", description: "Hesabınıza aktarıldı", icon: CheckCircle, status: "pending" },
  ],
};

const STATUS_MAP: Record<string, number> = {
  deposit_pending: 0,
  awaiting_lawyer_response: 1,
  awaiting_remaining_payment: 2,
  awaiting_documents: 3,
  awaiting_admin_approval: 4,
  awaiting_document_correction: 4,
  completed: 5,
  cancelled: -1,
};

const AppointmentWorkflowStatus = ({ 
  appointmentId, 
  workflowStatus, 
  userType,
  onAction 
}: AppointmentWorkflowStatusProps) => {
  const [workflowHistory, setWorkflowHistory] = useState<any[]>([]);
  const [appointment, setAppointment] = useState<any>(null);

  useEffect(() => {
    fetchWorkflowData();
  }, [appointmentId]);

  const fetchWorkflowData = async () => {
    const { data: historyData } = await supabase
      .from("appointment_workflow_history")
      .select("*")
      .eq("appointment_id", appointmentId)
      .order("created_at", { ascending: true });

    if (historyData) setWorkflowHistory(historyData);

    const { data: appointmentData } = await supabase
      .from("appointments")
      .select("*")
      .eq("id", appointmentId)
      .single();

    if (appointmentData) setAppointment(appointmentData);
  };

  const currentStepIndex = STATUS_MAP[workflowStatus] ?? 0;
  const steps = WORKFLOW_STEPS[userType].map((step, index) => ({
    ...step,
    status: workflowStatus === "cancelled" 
      ? "failed" as const
      : index < currentStepIndex 
        ? "completed" as const
        : index === currentStepIndex 
          ? "current" as const
          : "pending" as const,
  }));

  const progress = workflowStatus === "cancelled" 
    ? 0 
    : Math.min(100, ((currentStepIndex + 1) / steps.length) * 100);

  const getDeadlineInfo = () => {
    if (!appointment) return null;

    const deadlines: Record<string, { field: string; label: string }> = {
      awaiting_lawyer_response: { field: "lawyer_response_deadline", label: "Avukat yanıt süresi" },
      awaiting_remaining_payment: { field: "remaining_payment_deadline", label: "Ödeme süresi" },
      awaiting_documents: { field: "document_upload_deadline", label: "Belge yükleme süresi" },
      awaiting_document_correction: { field: "document_correction_deadline", label: "Düzeltme süresi" },
      awaiting_admin_approval: { field: "admin_approval_deadline", label: "Admin onay süresi" },
    };

    const deadlineConfig = deadlines[workflowStatus];
    if (!deadlineConfig) return null;

    const deadline = appointment[deadlineConfig.field];
    if (!deadline) return null;

    const deadlineDate = new Date(deadline);
    const now = new Date();
    const hoursRemaining = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    return {
      label: deadlineConfig.label,
      deadline: deadlineDate,
      hoursRemaining,
      isUrgent: hoursRemaining < 24,
      isExpired: hoursRemaining <= 0,
    };
  };

  const deadlineInfo = getDeadlineInfo();

  const getStatusBadge = () => {
    const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      deposit_pending: { label: "Depozito Bekleniyor", variant: "outline" },
      awaiting_lawyer_response: { label: "Avukat Yanıtı Bekleniyor", variant: "secondary" },
      awaiting_remaining_payment: { label: "Ödeme Bekleniyor", variant: "secondary" },
      awaiting_documents: { label: "Belgeler Bekleniyor", variant: "secondary" },
      awaiting_admin_approval: { label: "Admin Onayı Bekleniyor", variant: "secondary" },
      awaiting_document_correction: { label: "Belge Düzeltme Bekleniyor", variant: "destructive" },
      completed: { label: "Tamamlandı", variant: "default" },
      cancelled: { label: "İptal Edildi", variant: "destructive" },
    };

    const config = statusConfig[workflowStatus] || { label: workflowStatus, variant: "outline" as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">İş Akışı Durumu</CardTitle>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground text-right">
            {Math.round(progress)}% tamamlandı
          </p>
        </div>

        {/* Deadline Warning */}
        {deadlineInfo && !deadlineInfo.isExpired && (
          <div className={`p-3 rounded-lg ${deadlineInfo.isUrgent ? "bg-destructive/10 border border-destructive/20" : "bg-amber-500/10 border border-amber-500/20"}`}>
            <div className="flex items-center gap-2">
              <Clock className={`h-4 w-4 ${deadlineInfo.isUrgent ? "text-destructive" : "text-amber-500"}`} />
              <span className={`text-sm font-medium ${deadlineInfo.isUrgent ? "text-destructive" : "text-amber-600"}`}>
                {deadlineInfo.label}: {formatDistanceToNow(deadlineInfo.deadline, { addSuffix: true, locale: tr })}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Son tarih: {format(deadlineInfo.deadline, "dd MMM yyyy HH:mm", { locale: tr })}
            </p>
          </div>
        )}

        {/* Cancellation Info */}
        {workflowStatus === "cancelled" && appointment?.cancellation_reason && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-destructive" />
              <span className="text-sm font-medium text-destructive">İptal Sebebi</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{appointment.cancellation_reason}</p>
            {appointment.penalty_amount > 0 && (
              <p className="text-xs text-destructive mt-1">
                Ceza: {appointment.penalty_amount.toLocaleString("tr-TR")} TL
              </p>
            )}
          </div>
        )}

        {/* Steps */}
        <div className="space-y-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="flex items-center gap-3">
                <div className={`
                  flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                  ${step.status === "completed" ? "bg-green-500 text-white" : ""}
                  ${step.status === "current" ? "bg-primary text-primary-foreground animate-pulse" : ""}
                  ${step.status === "pending" ? "bg-muted text-muted-foreground" : ""}
                  ${step.status === "failed" ? "bg-destructive text-destructive-foreground" : ""}
                `}>
                  {step.status === "completed" ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : step.status === "failed" ? (
                    <XCircle className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${step.status === "pending" ? "text-muted-foreground" : ""}`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
                {step.status === "current" && (
                  <Badge variant="outline" className="text-xs">Şimdi</Badge>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Buttons based on current step */}
        {onAction && workflowStatus !== "cancelled" && workflowStatus !== "completed" && (
          <div className="pt-2 border-t">
            {workflowStatus === "deposit_pending" && userType === "client" && (
              <Button onClick={() => onAction("pay_deposit")} className="w-full">
                Depozito Öde (1.000 TL)
              </Button>
            )}
            {workflowStatus === "awaiting_lawyer_response" && userType === "lawyer" && (
              <div className="flex gap-2">
                <Button onClick={() => onAction("accept")} className="flex-1">
                  Kabul Et
                </Button>
                <Button onClick={() => onAction("reject")} variant="outline" className="flex-1">
                  Reddet
                </Button>
              </div>
            )}
            {workflowStatus === "awaiting_remaining_payment" && userType === "client" && (
              <Button onClick={() => onAction("pay_remaining")} className="w-full">
                Kalan Ödemeyi Yap
              </Button>
            )}
            {workflowStatus === "awaiting_documents" && userType === "lawyer" && (
              <Button onClick={() => onAction("upload_documents")} className="w-full">
                Belgeleri Yükle
              </Button>
            )}
            {workflowStatus === "awaiting_document_correction" && userType === "lawyer" && (
              <Button onClick={() => onAction("fix_documents")} variant="destructive" className="w-full">
                Belgeleri Düzelt
              </Button>
            )}
          </div>
        )}

        {/* Workflow History */}
        {workflowHistory.length > 0 && (
          <details className="pt-2 border-t">
            <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground">
              İşlem Geçmişi ({workflowHistory.length})
            </summary>
            <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
              {workflowHistory.map((history) => (
                <div key={history.id} className="text-xs p-2 bg-muted/50 rounded">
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
};

export default AppointmentWorkflowStatus;

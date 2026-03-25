import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { 
  CreditCard, 
  User, 
  FileText, 
  Shield, 
  CheckCircle, 
  Scale,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  ArrowRight,
  ClipboardList,
  ExternalLink
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import CasePartyInfoForm from "./CasePartyInfoForm";
import CasePartyInfoReview from "./CasePartyInfoReview";
import { useTestMode } from "@/contexts/TestModeContext";

interface CaseWorkflowTimelineProps {
  appointmentId: string;
  userType?: "client" | "lawyer";
  defaultOpen?: boolean;
  showHeader?: boolean;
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
  appointment_date: string;
  consultation_type: string;
  grand_total: number | null;
  lawyer_net_amount: number;
}

interface CasePartyInfoStatus {
  status: string;
}

interface WorkflowStep {
  key: string;
  title: string;
  description: string;
  helpText: string;
  successPath: string;
  failurePath: string;
  actionBy: "client" | "lawyer" | "admin";
  icon: React.ComponentType<{ className?: string }>;
  redirectPath?: {
    client?: string;
    lawyer?: string;
  };
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    key: "deposit",
    title: "1. Depozito Ödeme",
    description: "1.000 TL depozito ödenmesi",
    helpText: "Müvekkil 1.000 TL depozito öder. Ödeme yapılmazsa işlem başlamaz.",
    successPath: "Ödendi → Avukat Kararı",
    failurePath: "Ödenmedi → İşlem Başlamaz",
    actionBy: "client",
    icon: CreditCard,
    redirectPath: {
      client: "/musvekkil-dashboard?tab=payments",
    },
  },
  {
    key: "lawyer_response",
    title: "2. Avukat Kararı (48 saat)",
    description: "Avukatın davayı kabul veya reddetmesi",
    helpText: "Avukat 48 saat içinde davayı kabul veya reddeder. Kabul ederse kalan ödeme beklenir. Reddederse depozito iade edilir ve başka avukat aranır. 48 saat cevap yoksa otomatik red + depozito iadesi.",
    successPath: "Kabul → Kalan Ödeme",
    failurePath: "Red → Depozito İade + Başka Avukat | 48 saat Cevap Yok → Otomatik Red + Depozito İade",
    actionBy: "lawyer",
    icon: User,
    redirectPath: {
      lawyer: "/avukat-dashboard?tab=appointments",
    },
  },
  {
    key: "case_party_info",
    title: "3. Dava Bilgileri",
    description: "Taraf ve dava bilgilerinin girilmesi",
    helpText: "Müvekkil dava taraflarının bilgilerini girer. Avukat inceler ve onaylar. Onaylanmadan sonraki adımlara geçilemez.",
    successPath: "Onaylandı → Kalan Ödeme",
    failurePath: "Düzeltme İstendi → Müvekkil Düzeltir",
    actionBy: "client",
    icon: ClipboardList,
  },
  {
    key: "remaining_payment",
    title: "4. Kalan Ödeme (72 saat)",
    description: "Kalan hizmet ücretinin ödenmesi",
    helpText: "Müvekkil 72 saat içinde kalan tutarı öder. Ödeme yapılırsa avukat belge yükler. 72 saat içinde ödenmezse iptal + depozito %50 kesinti.",
    successPath: "Ödendi → Belge Yükleme",
    failurePath: "72 saat Ödenmedi → İptal + Depozito %50 Kesinti",
    actionBy: "client",
    icon: CreditCard,
    redirectPath: {
      client: "/musvekkil-dashboard?tab=payments",
    },
  },
  {
    key: "document_upload",
    title: "5. Belge Yükleme (5 gün)",
    description: "Avukatın belgeleri yüklemesi",
    helpText: "Avukat 5 gün içinde zorunlu belgeleri yükler. Yüklenirse admin onayına gider. 5 gün yüklenmezse iptal + müvekkile tam iade + avukata ceza.",
    successPath: "Yüklendi → Admin Onayı",
    failurePath: "5 gün Yüklenmedi → İptal + Tam İade + Avukat Ceza",
    actionBy: "lawyer",
    icon: FileText,
    redirectPath: {
      lawyer: "/avukat-dashboard?tab=documents",
    },
  },
  {
    key: "admin_approval",
    title: "6. Admin Onayı (3 gün)",
    description: "Belgelerin doğrulanması",
    helpText: "Admin 3 gün içinde belgeleri inceler. Onaylarsa işlem tamamlanır ve ödeme avukata aktarılır. Reddederse avukat 48 saat düzeltme yapar. Düzeltilmezse iptal + tam iade.",
    successPath: "Onay → ✓ Tamamlandı",
    failurePath: "Red → Avukat 48 saat Düzeltme | Düzeltilmedi → İptal + Tam İade",
    actionBy: "admin",
    icon: Shield,
    redirectPath: {
      lawyer: "/avukat-dashboard?tab=documents",
    },
  },
  {
    key: "completed",
    title: "✓ Tamamlandı",
    description: "İş akışı başarıyla tamamlandı",
    helpText: "Tüm adımlar tamamlandı. Ödeme avukata aktarıldı.",
    successPath: "",
    failurePath: "",
    actionBy: "admin",
    icon: CheckCircle,
  },
];

const STATUS_TO_STEP_INDEX: Record<string, number> = {
  deposit_pending: 0,
  awaiting_lawyer_response: 1,
  awaiting_case_party_info: 2,
  case_party_info_submitted: 2,
  case_party_info_approved: 2,
  awaiting_remaining_payment: 3,
  awaiting_documents: 4,
  awaiting_admin_approval: 5,
  awaiting_document_correction: 5,
  completed: 6,
  cancelled: -1,
};

type StepStatus = "completed" | "active" | "pending" | "error";

export function CaseWorkflowTimeline({ 
  appointmentId, 
  userType = "client",
  defaultOpen = true,
  showHeader = true
}: CaseWorkflowTimelineProps) {
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [workflowHistory, setWorkflowHistory] = useState<any[]>([]);
  const [casePartyInfo, setCasePartyInfo] = useState<CasePartyInfoStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showCasePartyPanel, setShowCasePartyPanel] = useState(false);

  useEffect(() => {
    fetchData();
  }, [appointmentId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appointmentRes, historyRes, partyInfoRes] = await Promise.all([
        supabase
          .from("appointments")
          .select("id, workflow_status, deposit_paid_at, lawyer_response_deadline, remaining_payment_deadline, document_upload_deadline, document_correction_deadline, admin_approval_deadline, cancellation_reason, penalty_amount, appointment_date, consultation_type, grand_total, lawyer_net_amount")
          .eq("id", appointmentId)
          .single(),
        supabase
          .from("appointment_workflow_history")
          .select("*")
          .eq("appointment_id", appointmentId)
          .order("created_at", { ascending: true }),
        supabase
          .from("case_party_info")
          .select("status")
          .eq("appointment_id", appointmentId)
          .maybeSingle(),
      ]);

      if (appointmentRes.data) setAppointment(appointmentRes.data);
      if (historyRes.data) setWorkflowHistory(historyRes.data);
      if (partyInfoRes.data) setCasePartyInfo(partyInfoRes.data);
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
  const isCompleted = workflowStatus === "completed";

  const getStepTimestamp = (stepKey: string): Date | undefined => {
    const historyEntry = workflowHistory.find((h) => {
      if (stepKey === "deposit" && h.to_status === "awaiting_lawyer_response") return true;
      if (stepKey === "lawyer_response" && (h.to_status === "awaiting_case_party_info" || h.to_status === "awaiting_remaining_payment")) return true;
      if (stepKey === "case_party_info" && casePartyInfo?.status === "approved") return true;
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
      case 3:
        return appointment.remaining_payment_deadline;
      case 4:
        return appointment.document_upload_deadline || appointment.document_correction_deadline;
      case 5:
        return appointment.admin_approval_deadline;
      default:
        return null;
    }
  };

  // Special handling for case_party_info step
  const getCasePartyInfoStepStatus = (): StepStatus => {
    if (isCancelled) return "error";
    if (!casePartyInfo) return currentStepIndex >= 2 ? "active" : "pending";
    if (casePartyInfo.status === "approved") return "completed";
    if (casePartyInfo.status === "correction_requested") return "error";
    if (casePartyInfo.status === "client_submitted" || casePartyInfo.status === "lawyer_reviewing") return "active";
    return "active";
  };

  const getStepStatus = (index: number): StepStatus => {
    // Special case for case_party_info step
    if (WORKFLOW_STEPS[index]?.key === "case_party_info") {
      return getCasePartyInfoStepStatus();
    }
    
    if (isCancelled) {
      return index <= currentStepIndex ? "error" : "pending";
    }
    
    // For steps after case_party_info, check if case_party_info is approved
    if (index > 2 && (!casePartyInfo || casePartyInfo.status !== "approved")) {
      return "pending";
    }
    
    if (index < currentStepIndex) {
      return "completed";
    } else if (index === currentStepIndex) {
      return "active";
    }
    return "pending";
  };

  const handleStepClick = (step: WorkflowStep, index: number) => {
    if (getStepStatus(index) !== "active") return;
    
    const redirectPath = step.redirectPath?.[userType];
    if (redirectPath) {
      navigate(redirectPath);
    }
  };

  const isMyTurn = (step: WorkflowStep, index: number): boolean => {
    if (getStepStatus(index) !== "active") return false;
    if (userType === "client" && step.actionBy === "client") return true;
    if (userType === "lawyer" && step.actionBy === "lawyer") return true;
    return false;
  };

  const getStatusBadge = () => {
    const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      deposit_pending: { label: "Depozito Bekleniyor", variant: "outline" },
      awaiting_lawyer_response: { label: "Avukat Yanıtı Bekleniyor", variant: "secondary" },
      awaiting_case_party_info: { label: "Dava Bilgileri Bekleniyor", variant: "secondary" },
      case_party_info_submitted: { label: "Dava Bilgileri İnceleniyor", variant: "secondary" },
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
    : Math.min(100, ((currentStepIndex) / (WORKFLOW_STEPS.length - 1)) * 100);

  const getStepIconColors = (status: StepStatus) => {
    switch (status) {
      case "completed":
        return "bg-slate-700 text-white border-slate-700";
      case "active":
        return "bg-slate-600 text-white border-slate-600 animate-pulse";
      case "error":
        return "bg-destructive text-destructive-foreground border-destructive";
      default:
        return "bg-muted text-muted-foreground border-muted-foreground/30";
    }
  };

  const getConnectorColor = (status: StepStatus) => {
    switch (status) {
      case "completed":
        return "bg-slate-700";
      case "active":
        return "bg-slate-500";
      case "error":
        return "bg-destructive";
      default:
        return "bg-muted-foreground/30";
    }
  };

  // Check if case party info step is accessible
  const canAccessCasePartyInfo = currentStepIndex >= 2 || casePartyInfo;

  return (
    <Card className="border-slate-200 dark:border-slate-700">
      {showHeader && (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <CardHeader className="pb-2 cursor-pointer hover:bg-muted/50 transition-colors rounded-t-lg">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Scale className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                  Dava İlerleyişi
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </CardTitle>
                <div className="flex items-center gap-2">
                  {canAccessCasePartyInfo && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCasePartyPanel(!showCasePartyPanel);
                      }}
                      className="text-xs"
                    >
                      <ClipboardList className="h-3 w-3 mr-1" />
                      Dava Bilgileri
                      {casePartyInfo?.status === "approved" && (
                        <CheckCircle className="h-3 w-3 ml-1 text-green-500" />
                      )}
                      {casePartyInfo?.status === "correction_requested" && (
                        <AlertTriangle className="h-3 w-3 ml-1 text-amber-500" />
                      )}
                    </Button>
                  )}
                  {getStatusBadge()}
                  {!isOpen && (
                    <span className="text-xs text-muted-foreground">
                      {Math.round(progress)}%
                    </span>
                  )}
                </div>
              </div>
              {isOpen && (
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
              )}
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="pt-0">
              <TimelineContent
                appointment={appointment}
                workflowStatus={workflowStatus}
                currentStepIndex={currentStepIndex}
                isCancelled={isCancelled}
                userType={userType}
                workflowHistory={workflowHistory}
                casePartyInfo={casePartyInfo}
                getStepStatus={getStepStatus}
                getStepTimestamp={getStepTimestamp}
                getDeadlineForStep={getDeadlineForStep}
                getStepIconColors={getStepIconColors}
                getConnectorColor={getConnectorColor}
                handleStepClick={handleStepClick}
                isMyTurn={isMyTurn}
                onShowCasePartyPanel={() => setShowCasePartyPanel(true)}
              />
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      )}
      
      {!showHeader && (
        <CardContent>
          <TimelineContent
            appointment={appointment}
            workflowStatus={workflowStatus}
            currentStepIndex={currentStepIndex}
            isCancelled={isCancelled}
            userType={userType}
            workflowHistory={workflowHistory}
            casePartyInfo={casePartyInfo}
            getStepStatus={getStepStatus}
            getStepTimestamp={getStepTimestamp}
            getDeadlineForStep={getDeadlineForStep}
            getStepIconColors={getStepIconColors}
            getConnectorColor={getConnectorColor}
            handleStepClick={handleStepClick}
            isMyTurn={isMyTurn}
            onShowCasePartyPanel={() => setShowCasePartyPanel(true)}
          />
        </CardContent>
      )}

      {/* Case Party Info Panel */}
      {showCasePartyPanel && (
        <CardContent className="border-t">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              Dava Bilgileri
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCasePartyPanel(false)}
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </div>
          <Separator className="mb-4" />
          {userType === "client" ? (
            <CasePartyInfoForm
              appointmentId={appointmentId}
              consultationType={appointment.consultation_type}
              onSubmitSuccess={fetchData}
            />
          ) : (
            <CasePartyInfoReview
              appointmentId={appointmentId}
              consultationType={appointment.consultation_type}
              onApprovalSuccess={fetchData}
            />
          )}
        </CardContent>
      )}
    </Card>
  );
}
          

interface TimelineContentProps {
  appointment: Appointment;
  workflowStatus: string;
  currentStepIndex: number;
  isCancelled: boolean;
  userType: "client" | "lawyer";
  workflowHistory: any[];
  casePartyInfo: CasePartyInfoStatus | null;
  getStepStatus: (index: number) => StepStatus;
  getStepTimestamp: (stepKey: string) => Date | undefined;
  getDeadlineForStep: (stepIndex: number) => string | null;
  getStepIconColors: (status: StepStatus) => string;
  getConnectorColor: (status: StepStatus) => string;
  handleStepClick: (step: WorkflowStep, index: number) => void;
  isMyTurn: (step: WorkflowStep, index: number) => boolean;
  onShowCasePartyPanel: () => void;
}

function TimelineContent({
  appointment,
  workflowStatus,
  currentStepIndex,
  isCancelled,
  userType,
  workflowHistory,
  casePartyInfo,
  getStepStatus,
  getStepTimestamp,
  getDeadlineForStep,
  getStepIconColors,
  getConnectorColor,
  handleStepClick,
  isMyTurn,
  onShowCasePartyPanel,
}: TimelineContentProps) {
  return (
    <div className="space-y-4">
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

      {/* Timeline Steps */}
      <TooltipProvider>
        <div className="relative space-y-0">
          {WORKFLOW_STEPS.map((step, index) => {
            const status = getStepStatus(index);
            const Icon = step.icon;
            const timestamp = getStepTimestamp(step.key);
            const deadline = getDeadlineForStep(index);
            const isCurrentStep = index === currentStepIndex && !isCancelled;
            const isClickable = status === "active" && step.redirectPath?.[userType];
            const myTurn = isMyTurn(step, index);

            return (
              <div key={step.key} className="relative">
                {/* Connector Line */}
                {index < WORKFLOW_STEPS.length - 1 && (
                  <div 
                    className={cn(
                      "absolute left-[15px] top-[32px] w-0.5 h-[calc(100%-8px)]",
                      getConnectorColor(status)
                    )}
                  />
                )}

                {/* Step Content */}
                <div 
                  className={cn(
                    "flex items-start gap-3 py-3 px-2 rounded-lg transition-all",
                    isClickable && "cursor-pointer hover:bg-muted/50",
                    myTurn && "bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600"
                  )}
                  onClick={() => isClickable && handleStepClick(step, index)}
                >
                  {/* Step Icon */}
                  <div className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                    getStepIconColors(status)
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Step Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className={cn(
                        "font-medium text-sm",
                        status === "pending" && "text-muted-foreground",
                        status === "completed" && "text-slate-700 dark:text-slate-300",
                        status === "active" && "text-slate-900 dark:text-slate-100",
                        status === "error" && "text-destructive"
                      )}>
                        {step.title}
                      </h4>
                      
                      {/* Help Icon with Tooltip */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs p-3" side="right">
                          <p className="text-sm mb-2">{step.helpText}</p>
                          {step.successPath && (
                            <div className="text-xs space-y-1">
                              <p className="text-green-600 dark:text-green-400">
                                ✓ {step.successPath}
                              </p>
                              {step.failurePath && (
                                <p className="text-red-600 dark:text-red-400">
                                  ✗ {step.failurePath}
                                </p>
                              )}
                            </div>
                          )}
                        </TooltipContent>
                      </Tooltip>

                      {/* My Turn Badge */}
                      {myTurn && (
                        <Badge variant="default" className="bg-slate-700 text-xs">
                          Sıra Sizde
                        </Badge>
                      )}

                      {/* Action By Badge */}
                      <span className={cn(
                        "text-xs px-1.5 py-0.5 rounded",
                        step.actionBy === "client" && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
                        step.actionBy === "lawyer" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
                        step.actionBy === "admin" && "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                      )}>
                        {step.actionBy === "client" ? "Müvekkil" : step.actionBy === "lawyer" ? "Avukat" : "Admin"}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground mt-0.5">
                      {step.description}
                    </p>

                    {/* Timestamp */}
                    {timestamp && status === "completed" && (
                      <p className="text-xs text-slate-500 mt-1">
                        ✓ {format(timestamp, "dd MMM yyyy HH:mm", { locale: tr })}
                      </p>
                    )}

                    {/* Deadline for Active Step */}
                    {isCurrentStep && deadline && (
                      <DeadlineDisplay deadline={deadline} />
                    )}

                    {/* Click to Action Hint */}
                    {isClickable && myTurn && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="p-0 h-auto text-xs text-slate-600 mt-1"
                      >
                        İşlem yapmak için tıklayın <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </TooltipProvider>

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
    </div>
  );
}

function DeadlineDisplay({ deadline }: { deadline: string }) {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const hoursRemaining = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);
  const isExpired = hoursRemaining <= 0;
  const isUrgent = hoursRemaining < 24 && !isExpired;

  return (
    <div className={cn(
      "mt-2 p-2 rounded-md text-xs flex items-center gap-1",
      isExpired 
        ? "bg-destructive/10 border border-destructive/20 text-destructive" 
        : isUrgent 
          ? "bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400" 
          : "bg-slate-100 dark:bg-slate-800 text-muted-foreground"
    )}>
      {isExpired ? (
        <>
          <AlertTriangle className="h-3 w-3" />
          <span>Süre doldu!</span>
        </>
      ) : (
        <>
          <Clock className="h-3 w-3" />
          <span>
            Kalan süre: {formatDistanceToNow(deadlineDate, { locale: tr })}
          </span>
        </>
      )}
    </div>
  );
}

// Component to display all case workflows with collapsible behavior
export function CaseWorkflowList({ 
  appointments,
  userType = "client"
}: { 
  appointments: Array<{
    id: string;
    workflow_status: string | null;
    appointment_date: string;
    status: string;
    lawyers?: { name: string; specialization: string };
    clients?: { name: string };
  }>;
  userType?: "client" | "lawyer";
}) {
  const { isTestMode } = useTestMode();
  // Sort: active first, then by date descending
  const sortedAppointments = [...appointments]
    .filter(apt => apt.workflow_status)
    .sort((a, b) => {
      const aActive = a.workflow_status !== "completed" && a.workflow_status !== "cancelled" && a.workflow_status !== "deposit_pending";
      const bActive = b.workflow_status !== "completed" && b.workflow_status !== "cancelled" && b.workflow_status !== "deposit_pending";
      
      if (aActive && !bActive) return -1;
      if (!aActive && bActive) return 1;
      
      return new Date(b.appointment_date).getTime() - new Date(a.appointment_date).getTime();
    });

  if (sortedAppointments.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Scale className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            Henüz dava iş akışı bulunmamaktadır
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {sortedAppointments.map((apt, index) => {
        const isActive = apt.workflow_status !== "completed" && 
                         apt.workflow_status !== "cancelled" && 
                         apt.workflow_status !== "deposit_pending";
        const isFirst = index === 0;
        
        return (
          <div key={apt.id} className="space-y-2">
            <div className="text-sm text-muted-foreground flex items-center gap-2 px-1">
              {userType === "client" && apt.lawyers && (
                <span className="font-medium text-foreground">Av. {apt.lawyers.name} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</span>
              )}
              {userType === "lawyer" && apt.clients && (
                <span className="font-medium text-foreground">{apt.clients.name} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</span>
              )}
              <span>•</span>
              <span>{format(new Date(apt.appointment_date), "dd MMM yyyy", { locale: tr })}</span>
              {isActive && (
                <Badge variant="outline" className="text-xs bg-slate-100">
                  Aktif
                </Badge>
              )}
            </div>
            <CaseWorkflowTimeline 
              appointmentId={apt.id} 
              userType={userType}
              defaultOpen={isActive || isFirst}
            />
          </div>
        );
      })}
    </div>
  );
}

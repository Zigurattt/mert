import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { CreditCard, Calendar, Clock, User, AlertTriangle, FileText, Star, ShieldAlert, CheckCircle2 } from "lucide-react";
import RemainingPaymentModal from "./RemainingPaymentModal";
import { PaymentPlanNegotiation } from "@/components/payment";
import { useToast } from "@/hooks/use-toast";
import { clientPaysRemaining } from "@/utils/workflowActions";
import { supabase } from "@/integrations/supabase/client";
import { useTestMode } from "@/contexts/TestModeContext";
import LawyerProfilePopup, { type LawyerProfileData } from "./LawyerProfilePopup";
import AppointmentRatingModal from "./AppointmentRatingModal";
import DisputeReportModal from "./DisputeReportModal";

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  workflow_status: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  consultation_type: string;
  lawyers?: {
    id?: string;
    name: string;
    specialization: string;
    experience?: number;
    location?: string;
    university?: string;
    barAssociation?: string;
    barRegistryNumber?: string;
    consultationType?: string;
    price?: number;
  };
}

interface ClientAppointmentWorkflowProps {
  appointments: Appointment[];
  clientId: string;
  onRefresh: () => void;
}

const DEPOSIT_AMOUNT = 1000;

// Workflow aşama numaraları
const WORKFLOW_STAGES: Record<string, { stage: number; total: number; stageLabel: string }> = {
  deposit_pending: { stage: 1, total: 6, stageLabel: "Aşama 1/6" },
  awaiting_lawyer_response: { stage: 2, total: 6, stageLabel: "Aşama 2/6" },
  awaiting_payment_plan: { stage: 3, total: 6, stageLabel: "Aşama 3/6" },
  awaiting_payment_plan_acceptance: { stage: 3, total: 6, stageLabel: "Aşama 3/6" },
  awaiting_payment_plan_revision: { stage: 3, total: 6, stageLabel: "Aşama 3/6" },
  awaiting_remaining_payment: { stage: 4, total: 6, stageLabel: "Aşama 4/6" },
  awaiting_documents: { stage: 5, total: 6, stageLabel: "Aşama 5/6" },
  awaiting_admin_approval: { stage: 6, total: 6, stageLabel: "Aşama 6/6" },
  awaiting_document_correction: { stage: 5, total: 6, stageLabel: "Aşama 5/6" },
  completed: { stage: 6, total: 6, stageLabel: "Tamamlandı" },
  cancelled: { stage: 0, total: 6, stageLabel: "İptal" },
};

const WORKFLOW_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  deposit_pending: { label: "Depozito Ödemeniz Bekleniyor", color: "bg-amber-500/20 text-amber-600" },
  awaiting_lawyer_response: { label: "Avukat Yanıtı Bekleniyor", color: "bg-blue-500/20 text-blue-600" },
  awaiting_payment_plan: { label: "Ödeme Planı Hazırlanıyor", color: "bg-purple-500/20 text-purple-600" },
  awaiting_payment_plan_acceptance: { label: "Ödeme Planını Onaylayın", color: "bg-indigo-500/20 text-indigo-600" },
  awaiting_payment_plan_revision: { label: "Avukat Planı Düzenliyor", color: "bg-orange-500/20 text-orange-600" },
  awaiting_remaining_payment: { label: "Kalan Ödemeyi Yapın", color: "bg-green-500/20 text-green-600" },
  awaiting_documents: { label: "Avukat Belge Yüklüyor", color: "bg-cyan-500/20 text-cyan-600" },
  awaiting_admin_approval: { label: "Admin Onayı Bekleniyor", color: "bg-gray-500/20 text-gray-600" },
  awaiting_document_correction: { label: "Belge Düzeltme Bekleniyor", color: "bg-red-500/20 text-red-600" },
  completed: { label: "Tamamlandı", color: "bg-green-500/20 text-green-600" },
  cancelled: { label: "İptal Edildi", color: "bg-gray-500/20 text-gray-600" },
};

const ClientAppointmentWorkflow = ({ 
  appointments, 
  clientId, 
  onRefresh 
}: ClientAppointmentWorkflowProps) => {
  const { toast } = useToast();
  const { isTestMode } = useTestMode();
  const [showRemainingPayment, setShowRemainingPayment] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  
  // Negotiation Modal
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [negotiationData, setNegotiationData] = useState<{
    appointmentId: string;
    paymentPlanId: string;
    lawyerName: string;
  } | null>(null);

  // Lawyer Profile Popup
  const [showLawyerProfile, setShowLawyerProfile] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerProfileData | null>(null);
  const [loadingLawyer, setLoadingLawyer] = useState(false);

  // Review & Dispute Modals
  const [showRating, setShowRating] = useState(false);
  const [showDispute, setShowDispute] = useState(false);
  const [ratingAppointment, setRatingAppointment] = useState<Appointment | null>(null);

  // All appointments — split into pending workflow vs completed/cancelled
  const activeWorkflowAppointments = appointments.filter(
    (apt) => apt.workflow_status &&
    apt.workflow_status !== "completed" &&
    apt.workflow_status !== "cancelled" &&
    apt.workflow_status !== "deposit_pending"
  );

  const completedAppointments = appointments.filter(
    (apt) => apt.status === "completed" || apt.workflow_status === "completed"
  );

  const handleLawyerClick = async (appointment: Appointment) => {
    if (isTestMode) {
      // Use the enriched demo data directly
      setSelectedLawyer({
        id: appointment.lawyers?.id,
        name: appointment.lawyers?.name || "Avukat",
        specialization: appointment.lawyers?.specialization || "",
        experience: appointment.lawyers?.experience,
        location: appointment.lawyers?.location,
        university: appointment.lawyers?.university,
        barAssociation: appointment.lawyers?.barAssociation,
        barRegistryNumber: appointment.lawyers?.barRegistryNumber,
        consultationType: appointment.lawyers?.consultationType,
        price: appointment.lawyers?.price,
      });
      setShowLawyerProfile(true);
      return;
    }

    // Fetch real lawyer data from database
    const lawyerId = appointment.lawyers?.id;
    if (!lawyerId) return;

    setLoadingLawyer(true);
    try {
      const { data } = await supabase
        .from("lawyers")
        .select("id, name, specialization, experience, location, university, bar_association, bar_registry_number, consultation_type, price")
        .eq("id", lawyerId)
        .single();

      if (data) {
        setSelectedLawyer({
          id: data.id,
          name: data.name,
          specialization: data.specialization,
          experience: data.experience,
          location: data.location,
          university: data.university,
          barAssociation: data.bar_association,
          barRegistryNumber: data.bar_registry_number || undefined,
          consultationType: data.consultation_type,
          price: data.price,
        });
        setShowLawyerProfile(true);
      }
    } catch (e) {
      console.error("Failed to fetch lawyer profile:", e);
    } finally {
      setLoadingLawyer(false);
    }
  };

  const handleWorkflowAction = async (appointmentId: string, action: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;

    if (action === "pay_remaining") {
      if (isTestMode) {
        toast({ title: "Demo Modu", description: "Bu demo modunda örnek bir ödeme ekranıdır. Gerçek işlem yapılmaz." });
        return;
      }
      setSelectedAppointment(appointment);
      setShowRemainingPayment(true);
    }
    
    if (action === "view_payment_plan" || action === "approve_payment_plan") {
      if (isTestMode) {
        toast({ title: "Demo Modu", description: "Bu demo modunda örnek bir ödeme planı ekranıdır. Gerçek işlem yapılmaz." });
        return;
      }
      const { data: paymentPlan } = await supabase
        .from("lawyer_payment_plans")
        .select("id")
        .eq("appointment_id", appointmentId)
        .single();
      
      if (paymentPlan) {
        setNegotiationData({
          appointmentId,
          paymentPlanId: paymentPlan.id,
          lawyerName: appointment.lawyers?.name || "Avukat",
        });
        setShowNegotiation(true);
      }
    }
  };

  const handleRemainingPaymentSuccess = async () => {
    if (!selectedAppointment) return;

    try {
      const remainingAmount = (selectedAppointment.grand_total ?? selectedAppointment.lawyer_net_amount) - DEPOSIT_AMOUNT;
      await clientPaysRemaining(selectedAppointment.id, clientId, remainingAmount);
      
      toast({
        title: "Ödeme Başarılı",
        description: "Kalan ödemeniz alındı. Avukat belgeleri yükledikten sonra hizmet tamamlanacak.",
      });
      
      setShowRemainingPayment(false);
      setSelectedAppointment(null);
      onRefresh();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Ödeme işlemi başarısız oldu.",
        variant: "destructive",
      });
    }
  };

  const getActionButton = (appointment: Appointment) => {
    const status = appointment.workflow_status;
    
    if (status === "awaiting_payment_plan_acceptance") {
      return (
        <Button 
          size="sm" 
          onClick={() => handleWorkflowAction(appointment.id, "approve_payment_plan")}
          className="w-full sm:w-auto"
        >
          <FileText className="h-4 w-4 mr-2" />
          Ödeme Planını Görüntüle & Onayla
        </Button>
      );
    }
    
    if (status === "awaiting_payment_plan_revision") {
      return (
        <Button 
          size="sm" 
          variant="outline"
          onClick={() => handleWorkflowAction(appointment.id, "view_payment_plan")}
          className="w-full sm:w-auto"
        >
          <Clock className="h-4 w-4 mr-2" />
          Avukat Düzenleme Yapıyor
        </Button>
      );
    }
    
    if (status === "awaiting_remaining_payment") {
      return (
        <Button 
          size="sm" 
          onClick={() => handleWorkflowAction(appointment.id, "pay_remaining")}
          className="w-full sm:w-auto"
        >
          <CreditCard className="h-4 w-4 mr-2" />
          Kalan Ödemeyi Yap
        </Button>
      );
    }
    
    return null;
  };

  if (activeWorkflowAppointments.length === 0 && completedAppointments.length === 0) {
    return null;
  }

  const AppointmentRow = ({ appointment, showActions }: { appointment: Appointment; showActions: boolean }) => {
    const statusInfo = WORKFLOW_STATUS_LABELS[appointment.workflow_status] || {
      label: appointment.workflow_status,
      color: "bg-gray-500/20 text-gray-600"
    };
    const stageInfo = WORKFLOW_STAGES[appointment.workflow_status];
    return (
      <div className="p-4 border rounded-lg space-y-4">
        <div className="flex items-start justify-between">
          <button
            type="button"
            onClick={() => handleLawyerClick(appointment)}
            className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity cursor-pointer"
            disabled={loadingLawyer}
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-muted text-muted-foreground">
                <User className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-medium hover:underline">
                {appointment.lawyers?.name || 'Avukat'}
                {isTestMode && <span className="text-xs font-normal text-amber-500 ml-1">(Demo)</span>}
              </h4>
              <p className="text-sm text-muted-foreground">{appointment.lawyers?.specialization}</p>
            </div>
          </button>
          <div className="text-right">
            <p className="font-bold text-primary">{(appointment.grand_total ?? appointment.lawyer_net_amount).toLocaleString('tr-TR')} ₺</p>
            <Badge variant="outline" className="text-xs">
              {appointment.consultation_type === 'online' ? 'Online' : 'Ofis'}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {format(parseISO(appointment.appointment_date), 'dd MMM yyyy', { locale: tr })}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {appointment.start_time.slice(0, 5)} - {appointment.end_time.slice(0, 5)}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            {appointment.workflow_status && (
              <Badge className={`${statusInfo.color} border-0`}>
                {statusInfo.label}
              </Badge>
            )}
            {stageInfo && (
              <span className="text-xs text-muted-foreground">{stageInfo.stageLabel}</span>
            )}
          </div>
          {showActions ? (
            getActionButton(appointment)
          ) : (
            /* Completed appointment actions */
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 border-amber-400/50 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                onClick={() => { setRatingAppointment(appointment); setShowRating(true); }}
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                Değerlendir
              </Button>
              {(appointment as any).payment_release_status === 'held' && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10"
                  onClick={() => { setSelectedAppointment(appointment); setShowDispute(true); }}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  İtiraz Et
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {activeWorkflowAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Bekleyen İşlemler
            </CardTitle>
            <CardDescription>Aşağıdaki randevular için işlem yapmanız gerekmektedir</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeWorkflowAppointments.map((appointment) => (
              <AppointmentRow key={appointment.id} appointment={appointment} showActions={true} />
            ))}
          </CardContent>
        </Card>
      )}

      {completedAppointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Tamamlanan Randevular
            </CardTitle>
            <CardDescription>Değerlendirme yapabilir veya ödeme itirazı oluşturabilirsiniz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {completedAppointments.map((appointment) => (
              <AppointmentRow key={appointment.id} appointment={appointment} showActions={false} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Lawyer Profile Popup */}
      {showLawyerProfile && selectedLawyer && (
        <LawyerProfilePopup
          isOpen={showLawyerProfile}
          onClose={() => {
            setShowLawyerProfile(false);
            setSelectedLawyer(null);
          }}
          lawyer={selectedLawyer}
          isDemo={isTestMode}
        />
      )}

      {/* Remaining Payment Modal */}
      {showRemainingPayment && selectedAppointment && (
        <RemainingPaymentModal
          isOpen={showRemainingPayment}
          onClose={() => {
            setShowRemainingPayment(false);
            setSelectedAppointment(null);
          }}
          appointmentDetails={{
            id: selectedAppointment.id,
            lawyerName: selectedAppointment.lawyers?.name || 'Avukat',
            serviceName: selectedAppointment.consultation_type === 'online' ? 'Online Danışmanlık' : 'Dava Hizmeti',
            totalPrice: selectedAppointment.grand_total ?? selectedAppointment.lawyer_net_amount,
            depositPaid: DEPOSIT_AMOUNT,
          }}
          clientId={clientId}
          onPaymentComplete={() => {
            setShowRemainingPayment(false);
            setSelectedAppointment(null);
            onRefresh();
          }}
        />
      )}

      {/* Payment Plan Negotiation Modal */}
      {showNegotiation && negotiationData && (
        <PaymentPlanNegotiation
          isOpen={showNegotiation}
          onClose={() => { setShowNegotiation(false); setNegotiationData(null); }}
          appointmentId={negotiationData.appointmentId}
          paymentPlanId={negotiationData.paymentPlanId}
          userType="client"
          otherPartyName={negotiationData.lawyerName}
          onStatusChange={onRefresh}
        />
      )}

      {/* Rating Modal */}
      {showRating && ratingAppointment && (
        <AppointmentRatingModal
          isOpen={showRating}
          onClose={() => { setShowRating(false); setRatingAppointment(null); }}
          appointment={{ id: ratingAppointment.id, lawyer_id: ratingAppointment.lawyers?.id || "", lawyers: { name: ratingAppointment.lawyers?.name } }}
          clientId={clientId}
          onSuccess={onRefresh}
        />
      )}

      {/* Dispute Modal */}
      {showDispute && selectedAppointment && (
        <DisputeReportModal
          isOpen={showDispute}
          onClose={() => { setShowDispute(false); setSelectedAppointment(null); }}
          appointment={{ id: selectedAppointment.id, lawyer_id: selectedAppointment.lawyers?.id || "", grand_total: selectedAppointment.grand_total, lawyer_net_amount: selectedAppointment.lawyer_net_amount, lawyers: { name: selectedAppointment.lawyers?.name } }}
          clientId={clientId}
          onSuccess={onRefresh}
        />
      )}
    </>
  );
};

export default ClientAppointmentWorkflow;

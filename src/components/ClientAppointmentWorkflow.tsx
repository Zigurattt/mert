import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { CreditCard, Calendar, Clock, User, AlertTriangle } from "lucide-react";
import AppointmentWorkflowStatus from "./AppointmentWorkflowStatus";
import RemainingPaymentModal from "./RemainingPaymentModal";
import { useToast } from "@/hooks/use-toast";
import { clientPaysRemaining } from "@/utils/workflowActions";

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  workflow_status: string;
  price: number;
  consultation_type: string;
  lawyers?: {
    name: string;
    specialization: string;
  };
}

interface ClientAppointmentWorkflowProps {
  appointments: Appointment[];
  clientId: string;
  onRefresh: () => void;
}

const DEPOSIT_AMOUNT = 1000;

const ClientAppointmentWorkflow = ({ 
  appointments, 
  clientId, 
  onRefresh 
}: ClientAppointmentWorkflowProps) => {
  const { toast } = useToast();
  const [showRemainingPayment, setShowRemainingPayment] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Filter appointments that need workflow attention
  const activeWorkflowAppointments = appointments.filter(
    (apt) => apt.workflow_status && 
    apt.workflow_status !== "completed" && 
    apt.workflow_status !== "cancelled" &&
    apt.workflow_status !== "deposit_pending"
  );

  const handleWorkflowAction = async (appointmentId: string, action: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;

    if (action === "pay_remaining") {
      setSelectedAppointment(appointment);
      setShowRemainingPayment(true);
    }
  };

  const handleRemainingPaymentSuccess = async () => {
    if (!selectedAppointment) return;

    try {
      const remainingAmount = selectedAppointment.price - DEPOSIT_AMOUNT;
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

  if (activeWorkflowAppointments.length === 0) {
    return null;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Bekleyen İşlemler
          </CardTitle>
          <CardDescription>
            Aşağıdaki randevular için işlem yapmanız gerekmektedir
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeWorkflowAppointments.map((appointment) => (
            <div key={appointment.id} className="p-4 border rounded-lg space-y-4">
              {/* Appointment Info */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${appointment.lawyers?.name}`} />
                    <AvatarFallback>{appointment.lawyers?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-medium">{appointment.lawyers?.name || 'Avukat'}</h4>
                    <p className="text-sm text-muted-foreground">{appointment.lawyers?.specialization}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{appointment.price.toLocaleString('tr-TR')} TL</p>
                  <Badge variant="outline" className="text-xs">
                    {appointment.consultation_type === 'online' ? 'Online' : 'Ofis'}
                  </Badge>
                </div>
              </div>

              {/* Date/Time Info */}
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

              {/* Workflow Status */}
              <AppointmentWorkflowStatus
                appointmentId={appointment.id}
                workflowStatus={appointment.workflow_status}
                userType="client"
                onAction={(action) => handleWorkflowAction(appointment.id, action)}
              />
            </div>
          ))}
        </CardContent>
      </Card>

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
            totalPrice: selectedAppointment.price,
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
    </>
  );
};

export default ClientAppointmentWorkflow;

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MessageSquare, 
  FileText, 
  Calendar, 
  Video,
  Lock,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { SecureMessaging } from "./SecureMessaging";
import { DemoSecureMessaging } from "./DemoSecureMessaging";
import { VideoCallModal } from "./VideoCallModal";

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  consultation_type: string;
  lawyer_id: string;
  client_id: string;
  meet_link: string | null;
  lawyers: {
    id: string;
    name: string;
    specialization: string;
    profile_image: string | null;
  } | null;
}

interface ClientMessagesPanelProps {
  clientId: string;
  clientName: string;
}

export const ClientMessagesPanel = ({ clientId, clientName }: ClientMessagesPanelProps) => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVideoCall, setShowVideoCall] = useState(false);

  useEffect(() => {
    if (isTestMode) {
      setAppointments(MOCK_CLIENT_APPOINTMENTS as unknown as Appointment[]);
      setLoading(false);
      return;
    }
    fetchAppointments();
  }, [clientId, isTestMode]);

  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          *,
          lawyers (
            id,
            name,
            specialization,
            profile_image
          )
        `)
        .eq("client_id", clientId)
        .order("appointment_date", { ascending: false });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      toast.error("Randevular yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500";
      case "confirmed": return "bg-blue-500";
      case "completed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Bekliyor";
      case "confirmed": return "Onaylandı";
      case "completed": return "Tamamlandı";
      case "cancelled": return "İptal";
      default: return "Bilinmiyor";
    }
  };

  const canAccessMessaging = (apt: Appointment) => {
    return apt.status === "confirmed" && apt.payment_status === "paid";
  };

  const canStartVideoCall = (apt: Appointment) => {
    return apt.status === "confirmed" && apt.payment_status === "paid" && apt.consultation_type === "online";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (selectedAppointment) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setSelectedAppointment(null)}>
            ← Geri
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={selectedAppointment.lawyers?.profile_image || `https://api.dicebear.com/7.x/initials/svg?seed=${selectedAppointment.lawyers?.name}`}
                />
                <AvatarFallback>
                  {selectedAppointment.lawyers?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold">{selectedAppointment.lawyers?.name} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</h3>
                <p className="text-sm text-muted-foreground">
                  {format(parseISO(selectedAppointment.appointment_date), "dd MMMM yyyy", { locale: tr })}
                </p>
              </div>
            </div>
          </div>
          {canStartVideoCall(selectedAppointment) && (
            <Button onClick={() => setShowVideoCall(true)} className="bg-green-600 hover:bg-green-700">
              <Video className="h-4 w-4 mr-2" />
              Video Görüşme Başlat
            </Button>
          )}
        </div>

        {isTestMode ? (
          <DemoSecureMessaging
            lawyerName={selectedAppointment.lawyers?.name || "Demo Avukat"}
            lawyerImage={selectedAppointment.lawyers?.profile_image}
            specialization={selectedAppointment.lawyers?.specialization}
          />
        ) : (
          <SecureMessaging appointmentId={selectedAppointment.id} />
        )}

        {showVideoCall && selectedAppointment.lawyers && (
          <VideoCallModal
            isOpen={showVideoCall}
            onClose={() => setShowVideoCall(false)}
            appointmentId={selectedAppointment.id}
            lawyerId={selectedAppointment.lawyer_id}
            clientId={clientId}
            displayName={clientName}
            userRole="client"
            appointmentDate={selectedAppointment.appointment_date}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mesajlar & Belgeler</h2>
        <p className="text-muted-foreground">
          Avukatlarınızla güvenli mesajlaşma ve belge paylaşımı
        </p>
      </div>

      {appointments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Henüz randevunuz bulunmamaktadır.<br />
              Mesajlaşmak için önce bir avukat ile randevu almanız gerekmektedir.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {appointments.map((apt) => (
            <Card
              key={apt.id}
              className={`transition-all duration-200 ${
                canAccessMessaging(apt)
                  ? "hover:shadow-md cursor-pointer hover:border-primary/50"
                  : "opacity-70"
              }`}
              onClick={() => canAccessMessaging(apt) && setSelectedAppointment(apt)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                    <AvatarImage
                      src={apt.lawyers?.profile_image || `https://api.dicebear.com/7.x/initials/svg?seed=${apt.lawyers?.name}`}
                    />
                    <AvatarFallback>
                      {apt.lawyers?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{apt.lawyers?.name} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</h3>
                      <Badge className={`${getStatusColor(apt.status)} text-white`}>
                        {getStatusText(apt.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {apt.lawyers?.specialization}
                    </p>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(parseISO(apt.appointment_date), "dd MMM yyyy", { locale: tr })}
                      </span>
                      <span>
                        {apt.start_time?.slice(0, 5)} - {apt.end_time?.slice(0, 5)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!canAccessMessaging(apt) ? (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Lock className="h-4 w-4" />
                        <span className="text-sm">
                          {apt.status !== "confirmed" ? "Onay bekleniyor" : "Ödeme bekleniyor"}
                        </span>
                      </div>
                    ) : (
                      <>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          Mesaj
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          Belgeler
                        </Badge>
                        {apt.consultation_type === "online" && (
                          <Badge variant="outline" className="flex items-center gap-1 text-green-600 border-green-600">
                            <Video className="h-3 w-3" />
                            Video
                          </Badge>
                        )}
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClientMessagesPanel;

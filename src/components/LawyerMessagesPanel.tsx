import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Calendar, Lock, ChevronRight, FileText, Video } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode, MOCK_LAWYER_APPOINTMENTS } from "@/contexts/TestModeContext";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { SecureMessaging } from "./SecureMessaging";
import { DemoSecureMessaging } from "./DemoSecureMessaging";

interface LawyerAppointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: string;
  consultation_type: string;
  client_id: string;
  clients: { name?: string; email?: string } | null;
}

export const LawyerMessagesPanel = () => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<LawyerAppointment[]>([]);
  const [selected, setSelected] = useState<LawyerAppointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isTestMode) {
      setAppointments(MOCK_LAWYER_APPOINTMENTS as unknown as LawyerAppointment[]);
      setLoading(false);
      return;
    }
    fetchAppointments();
  }, [user, isTestMode]);

  const fetchAppointments = async () => {
    if (!user) return;
    try {
      const { data: lawyer } = await supabase.from("lawyers").select("id").eq("user_id", user.id).maybeSingle();
      if (!lawyer) { setLoading(false); return; }
      const { data, error } = await supabase
        .from("appointments")
        .select(`*, clients (name, email)`)
        .eq("lawyer_id", lawyer.id)
        .order("appointment_date", { ascending: false });
      if (error) throw error;
      setAppointments((data || []) as any);
    } catch (e) {
      console.error(e);
      toast.error("Randevular yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const canMessage = (a: LawyerAppointment) =>
    a.status === "confirmed" || a.status === "completed" || a.payment_status === "deposit_paid" || a.payment_status === "completed";

  const statusColor = (s: string) => ({
    pending: "bg-yellow-500", confirmed: "bg-blue-500", completed: "bg-green-500", cancelled: "bg-red-500",
  } as Record<string, string>)[s] || "bg-gray-500";

  const statusText = (s: string) => ({
    pending: "Bekliyor", confirmed: "Onaylandı", completed: "Tamamlandı", cancelled: "İptal",
  } as Record<string, string>)[s] || s;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (selected) {
    const clientName = selected.clients?.name || "Müvekkil";
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setSelected(null)}>← Geri</Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${clientName}`} />
                <AvatarFallback>{clientName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold">{clientName} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</h3>
                <p className="text-sm text-muted-foreground">
                  {format(parseISO(selected.appointment_date), "dd MMMM yyyy", { locale: tr })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {isTestMode ? (
          <DemoSecureMessaging
            lawyerName={clientName}
            specialization="Demo Müvekkil"
          />
        ) : (
          <SecureMessaging appointmentId={selected.id} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mesajlar & Belgeler</h2>
        <p className="text-muted-foreground">Müvekkillerinizle güvenli mesajlaşma ve belge paylaşımı</p>
      </div>

      {appointments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Henüz aktif müvekkil görüşmeniz bulunmamaktadır.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {appointments.map((apt) => {
            const name = apt.clients?.name || "Müvekkil";
            const enabled = canMessage(apt);
            return (
              <Card
                key={apt.id}
                className={`transition-all duration-200 ${enabled ? "hover:shadow-md cursor-pointer hover:border-primary/50" : "opacity-70"}`}
                onClick={() => enabled && setSelected(apt)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${name}`} />
                      <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{name} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</h3>
                        <Badge className={`${statusColor(apt.status)} text-white`}>{statusText(apt.status)}</Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(parseISO(apt.appointment_date), "dd MMM yyyy", { locale: tr })}
                        </span>
                        <span>{apt.start_time?.slice(0, 5)} - {apt.end_time?.slice(0, 5)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!enabled ? (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Lock className="h-4 w-4" />
                          <span className="text-sm">Onay bekleniyor</span>
                        </div>
                      ) : (
                        <>
                          <Badge variant="outline" className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />Mesaj</Badge>
                          <Badge variant="outline" className="flex items-center gap-1"><FileText className="h-3 w-3" />Belgeler</Badge>
                          {apt.consultation_type === "online" && (
                            <Badge variant="outline" className="flex items-center gap-1 text-green-600 border-green-600">
                              <Video className="h-3 w-3" />Video
                            </Badge>
                          )}
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LawyerMessagesPanel;

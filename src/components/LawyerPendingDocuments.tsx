import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { FileText, Upload, CheckCircle2, Clock, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import LawyerRequiredDocuments from "./LawyerRequiredDocuments";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface ConfirmedAppointment {
  id: string;
  appointment_date: string;
  start_time: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  documents_verified: boolean;
  payment_release_status: string;
  client?: {
    name: string;
    email: string;
  };
}

const LawyerPendingDocuments = () => {
  const { user } = useAuth();
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<ConfirmedAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedAppointment, setExpandedAppointment] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchLawyerAndAppointments();
    }
  }, [user]);

  const fetchLawyerAndAppointments = async () => {
    try {
      // Get lawyer ID
      const { data: lawyer, error: lawyerError } = await supabase
        .from("lawyers")
        .select("id")
        .eq("user_id", user?.id)
        .single();

      if (lawyerError || !lawyer) {
        setLoading(false);
        return;
      }

      setLawyerId(lawyer.id);

      // Get confirmed appointments that need documents
      const { data: appointmentsData, error: appointmentsError } = await supabase
        .from("appointments")
        .select(`
          id,
          appointment_date,
          start_time,
          grand_total,
          lawyer_net_amount,
          documents_verified,
          payment_release_status,
          client_id
        `)
        .eq("lawyer_id", lawyer.id)
        .eq("status", "confirmed")
        .order("appointment_date", { ascending: false });

      if (appointmentsError) throw appointmentsError;

      if (appointmentsData && appointmentsData.length > 0) {
        // Fetch client details
        const clientIds = appointmentsData.map((a) => a.client_id);
        const { data: clients } = await supabase
          .from("clients")
          .select("id, name, email")
          .in("id", clientIds);

        const clientsMap = new Map(clients?.map((c) => [c.id, c]) || []);

        const enrichedAppointments = appointmentsData.map((apt) => ({
          ...apt,
          client: clientsMap.get(apt.client_id),
        }));

        setAppointments(enrichedAppointments);
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Veriler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentsComplete = () => {
    toast.success("Tüm belgeler yüklendi. Admin onayı bekleniyor.");
    fetchLawyerAndAppointments();
  };

  const needsDocuments = appointments.filter((a) => !a.documents_verified);
  const completedDocuments = appointments.filter((a) => a.documents_verified);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!lawyerId) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Zorunlu Belge Yükleme
          </CardTitle>
          <CardDescription>
            Onaylanmış randevularınız için UYAP belgelerini yükleyin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="font-medium text-amber-600 dark:text-amber-400">
                  Bekleyen
                </span>
              </div>
              <p className="text-2xl font-bold">{needsDocuments.length}</p>
              <p className="text-xs text-muted-foreground">randevu belge bekliyor</p>
            </div>
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="font-medium text-green-600 dark:text-green-400">
                  Tamamlanan
                </span>
              </div>
              <p className="text-2xl font-bold">{completedDocuments.length}</p>
              <p className="text-xs text-muted-foreground">randevu tamamlandı</p>
            </div>
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-blue-600 dark:text-blue-400">
                  Toplam
                </span>
              </div>
              <p className="text-2xl font-bold">{appointments.length}</p>
              <p className="text-xs text-muted-foreground">onaylı randevu</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Important Notice */}
      {needsDocuments.length > 0 && (
        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
            <div>
              <p className="font-medium text-amber-600 dark:text-amber-400">
                Dikkat: Bekleyen Belgeler
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Aşağıdaki randevular için zorunlu belgeleri yüklemezseniz ödeme hesabınıza aktarılmaz.
                <strong className="text-amber-600"> Belgeler 5 gün içinde yüklenmezse işlem iptal edilir ve müvekkile iade yapılır.</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Appointments needing documents */}
      {needsDocuments.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Tüm Belgeler Tamamlandı</h3>
            <p className="text-muted-foreground">
              Şu anda bekleyen belge yüklemeniz bulunmuyor.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {needsDocuments.map((appointment) => (
            <Card key={appointment.id} className="overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() =>
                  setExpandedAppointment(
                    expandedAppointment === appointment.id ? null : appointment.id
                  )
                }
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-amber-500/20">
                      <FileText className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <p className="font-medium">{appointment.client?.name || "Müvekkil"}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(appointment.appointment_date), "dd MMMM yyyy", {
                          locale: tr,
                        })}{" "}
                        - {appointment.start_time?.slice(0, 5)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      Belge Bekleniyor
                    </Badge>
                    <span className="font-medium">
                      {(appointment.grand_total ?? appointment.lawyer_net_amount)?.toLocaleString("tr-TR")} ₺
                    </span>
                    {expandedAppointment === appointment.id ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </div>

              {expandedAppointment === appointment.id && (
                <div className="border-t border-border p-4">
                  <LawyerRequiredDocuments
                    appointmentId={appointment.id}
                    lawyerId={lawyerId}
                    onDocumentsComplete={handleDocumentsComplete}
                  />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Completed appointments */}
      {completedDocuments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Tamamlanan İşlemler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {completedDocuments.slice(0, 5).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20"
                >
                  <div>
                    <p className="font-medium">{appointment.client?.name || "Müvekkil"}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(appointment.appointment_date), "dd MMMM yyyy", {
                        locale: tr,
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-green-500/20 text-green-500 gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {appointment.payment_release_status === "released"
                        ? "Ödeme Aktarıldı"
                        : "Belgeler Onaylı"}
                    </Badge>
                    <span className="font-medium">
                      {(appointment.grand_total ?? appointment.lawyer_net_amount)?.toLocaleString("tr-TR")} ₺
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default LawyerPendingDocuments;

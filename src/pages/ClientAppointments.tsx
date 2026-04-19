import { useState, useEffect, useRef } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";
import { supabase } from "@/integrations/supabase/client";
import { generateDemoMeetingsForPanel } from "@/utils/demoDataGenerator";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, Video } from "lucide-react";
import ClientAppointmentWorkflow from "@/components/ClientAppointmentWorkflow";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import { ClientSidebar } from "@/components/ClientSidebar";

const ClientAppointments = () => {
  const { user } = useAuth();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [appointTab, setAppointTab] = useState("yaklasan");
  const demoMeetings = useRef(generateDemoMeetingsForPanel("client"));

  const appointTabItems: TabItem[] = [
    { value: "yaklasan", label: "Yaklaşan", icon: <Clock className="h-4 w-4" /> },
    { value: "gecmis", label: "Geçmiş", icon: <Calendar className="h-4 w-4" /> },
    { value: "gorusmeler", label: "Video Görüşmeler", icon: <Video className="h-4 w-4" /> },
  ];

  const fetchData = async () => {
    if (!user) return;
    try {
      const { data: client } = await supabase.from("clients").select("id, name").eq("user_id", user.id).maybeSingle();
      if (!client) { setLoading(false); return; }
      setClientId(client.id);
      setClientName(client.name);
      const { data } = await supabase.from("appointments").select("*, lawyers(id, name, specialization)").eq("client_id", client.id).order("appointment_date", { ascending: false });
      setAppointments(data || []);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => {
    if (isTestMode) {
      setAppointments(MOCK_CLIENT_APPOINTMENTS);
      setClientId("test-client-1");
      setClientName("Test Müvekkil");
      setLoading(false);
      return;
    }
    fetchData();
  }, [user, isTestMode]);

  const upcoming = appointments.filter(a => a.status === "confirmed" || a.status === "pending");
  const past = appointments.filter(a => a.status === "completed" || a.status === "cancelled");

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div><ClientSidebar /></div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
              <div className="max-w-5xl mx-auto">
                <section className="mb-6 text-center">
                  <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
                    <Calendar className="w-6 h-6 text-rose-500" />
                    Randevular
                  </h1>
                  <p className="text-muted-foreground text-sm">Randevularınızı ve görüşmelerinizi tek yerden yönetin.</p>
                </section>

                <IconTabs value={appointTab} onValueChange={setAppointTab}>
                  <IconTabsList
                    items={appointTabItems}
                    selectedValue={appointTab}
                    onValueChange={setAppointTab}
                  />

                  <IconTabsContent value="yaklasan">
                    {loading ? (
                      <Card><CardContent className="p-6 text-center animate-pulse">Yükleniyor...</CardContent></Card>
                    ) : upcoming.length === 0 ? (
                      <Card><CardContent className="p-8 text-center text-muted-foreground">Yaklaşan randevunuz bulunmamaktadır.</CardContent></Card>
                    ) : (
                      <ClientAppointmentWorkflow appointments={upcoming} clientId={clientId} onRefresh={fetchData} />
                    )}
                  </IconTabsContent>

                  <IconTabsContent value="gecmis">
                    {past.length === 0 ? (
                      <Card><CardContent className="p-8 text-center text-muted-foreground">Geçmiş randevu bulunmamaktadır.</CardContent></Card>
                    ) : (
                      <ClientAppointmentWorkflow appointments={past} clientId={clientId} onRefresh={fetchData} />
                    )}
                  </IconTabsContent>

                  <IconTabsContent value="gorusmeler">
                    {(clientId || isTestMode) ? (
                      <MeetingsPanel
                        userRole="client"
                        userId={isTestMode ? "test-client-1" : clientId}
                        displayName={isTestMode ? "Test Müvekkil" : clientName}
                        demoMeetings={demoMeetings.current.meetings as any}
                        demoAppointments={demoMeetings.current.appointments as any}
                        isDemo={isTestMode}
                      />
                    ) : (
                      <Card><CardContent className="p-8 text-center text-muted-foreground">Yükleniyor...</CardContent></Card>
                    )}
                  </IconTabsContent>
                </IconTabs>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

export default ClientAppointments;

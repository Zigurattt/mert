import { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";
import { supabase } from "@/integrations/supabase/client";
import { generateDemoMeetingsForPanel } from "@/utils/demoDataGenerator";
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from "@/components/ui/icon-tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, Video, CalendarDays } from "lucide-react";
import { isSameDay, parseISO } from "date-fns";
import ClientAppointmentWorkflow from "@/components/ClientAppointmentWorkflow";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import AppointmentsToolbar from "@/components/appointments/AppointmentsToolbar";
import AppointmentsCalendarView from "@/components/appointments/AppointmentsCalendarView";

const ClientAppointments = () => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [appointTab, setAppointTab] = useState("yaklasan");

  // Toolbar state
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const demoMeetings = useRef(generateDemoMeetingsForPanel("client"));

  const appointTabItems: TabItem[] = [
    { value: "yaklasan", label: "Yaklaşan", icon: <Clock className="h-4 w-4" /> },
    { value: "gecmis", label: "Geçmiş", icon: <Calendar className="h-4 w-4" /> },
    { value: "takvim", label: "Takvim", icon: <CalendarDays className="h-4 w-4" /> },
    { value: "gorusmeler", label: "Video Görüşmeler", icon: <Video className="h-4 w-4" /> },
  ];

  const fetchData = async () => {
    if (!user) return;
    try {
      const { data: client } = await supabase
        .from("clients")
        .select("id, name")
        .eq("user_id", user.id)
        .maybeSingle();
      if (!client) {
        setLoading(false);
        return;
      }
      setClientId(client.id);
      setClientName(client.name);
      const { data } = await supabase
        .from("appointments")
        .select("*, lawyers(id, name, specialization)")
        .eq("client_id", client.id)
        .order("appointment_date", { ascending: false });
      setAppointments(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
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

  // Apply filters
  const filterFn = (a: any) => {
    if (search) {
      const hay = `${a.lawyers?.name ?? ""} ${a.lawyers?.specialization ?? ""} ${a.notes ?? ""}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (dateFilter && a.appointment_date) {
      try {
        if (!isSameDay(parseISO(a.appointment_date), dateFilter)) return false;
      } catch {
        return false;
      }
    }
    return true;
  };

  const filtered = useMemo(
    () => appointments.filter(filterFn),
    [appointments, search, dateFilter, statusFilter],
  );

  const upcoming = filtered.filter(
    (a) => a.status === "confirmed" || a.status === "pending",
  );
  const past = filtered.filter(
    (a) => a.status === "completed" || a.status === "cancelled",
  );

  const counts = useMemo(
    () => ({
      all: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      confirmed: appointments.filter((a) => a.status === "confirmed").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
    }),
    [appointments],
  );

  const showToolbar = appointTab !== "gorusmeler";

  return (
    <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
      <div className="max-w-5xl mx-auto">
        <section className="mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
            <Calendar className="w-6 h-6 text-[hsl(var(--bordo))]" />
            Randevular
          </h1>
          <p className="text-muted-foreground text-sm">
            Randevularınızı ve görüşmelerinizi tek yerden yönetin.
          </p>
        </section>

        <IconTabs value={appointTab} onValueChange={setAppointTab}>
          <IconTabsList
            items={appointTabItems}
            selectedValue={appointTab}
            onValueChange={setAppointTab}
          />

          {showToolbar && (
            <div className="mt-4">
              <AppointmentsToolbar
                search={search}
                onSearchChange={setSearch}
                date={dateFilter}
                onDateChange={setDateFilter}
                status={statusFilter}
                onStatusChange={setStatusFilter}
                counts={counts}
                searchPlaceholder="Avukat ara..."
              />
            </div>
          )}

          <IconTabsContent value="yaklasan">
            {loading ? (
              <Card>
                <CardContent className="p-6 text-center animate-pulse">
                  Yükleniyor...
                </CardContent>
              </Card>
            ) : upcoming.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  Yaklaşan randevunuz bulunmamaktadır.
                </CardContent>
              </Card>
            ) : (
              <ClientAppointmentWorkflow
                appointments={upcoming}
                clientId={clientId}
                onRefresh={fetchData}
              />
            )}
          </IconTabsContent>

          <IconTabsContent value="gecmis">
            {past.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  Geçmiş randevu bulunmamaktadır.
                </CardContent>
              </Card>
            ) : (
              <ClientAppointmentWorkflow
                appointments={past}
                clientId={clientId}
                onRefresh={fetchData}
              />
            )}
          </IconTabsContent>

          <IconTabsContent value="takvim">
            <AppointmentsCalendarView
              appointments={filtered}
              perspective="client"
            />
          </IconTabsContent>

          <IconTabsContent value="gorusmeler">
            {clientId || isTestMode ? (
              <MeetingsPanel
                userRole="client"
                userId={isTestMode ? "test-client-1" : clientId}
                displayName={isTestMode ? "Test Müvekkil" : clientName}
                demoMeetings={demoMeetings.current.meetings as any}
                demoAppointments={demoMeetings.current.appointments as any}
                isDemo={isTestMode}
              />
            ) : (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  Yükleniyor...
                </CardContent>
              </Card>
            )}
          </IconTabsContent>
        </IconTabs>
      </div>
    </div>
  );
};

export default ClientAppointments;

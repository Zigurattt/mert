import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import ClientAppointmentWorkflow from "@/components/ClientAppointmentWorkflow";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";

const MyAppointments = () => {
  const { user } = useAuth();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    try {
      const { data: client } = await supabase
        .from('clients').select('id').eq('user_id', user.id).maybeSingle();
      if (!client) { setLoading(false); return; }
      setClientId(client.id);

      const { data: appts } = await supabase
        .from('appointments')
        .select('*, lawyers(id, name, specialization)')
        .eq('client_id', client.id)
        .order('appointment_date', { ascending: false });

      setAppointments(appts || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTestMode) {
      setAppointments(MOCK_CLIENT_APPOINTMENTS);
      setLoading(false);
      return;
    }
    fetchData();
  }, [user, isTestMode]);

  const displayAppointments = appointments;

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Randevularım</h1>
            <p className="text-muted-foreground">Randevularınızı görüntüleyin ve yönetin.</p>
            <button
              onClick={toggleTestMode}
              className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                isTestMode
                  ? "bg-primary/10 text-primary border-primary/30"
                  : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
              {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
            </button>
          </div>
          {loading && !isTestMode ? (
            <Card><CardContent className="p-6 text-center"><div className="animate-pulse"><div className="w-12 h-12 bg-muted rounded-full mx-auto mb-4" /><div className="h-4 bg-muted rounded w-48 mx-auto" /></div></CardContent></Card>
          ) : displayAppointments.length === 0 ? (
            <Card><CardContent className="p-6 text-center"><Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" /><h3 className="text-lg font-semibold mb-2">Henüz Randevunuz Yok</h3><p className="text-muted-foreground">Avukat arayarak randevu oluşturabilirsiniz.</p></CardContent></Card>
          ) : (
            <ClientAppointmentWorkflow appointments={displayAppointments} clientId={isTestMode ? "test-client-1" : clientId} onRefresh={fetchData} />
          )}
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default MyAppointments;

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import ClientAppointmentWorkflow from "@/components/ClientAppointmentWorkflow";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { useTestMode } from "@/contexts/TestModeContext";
import { TestModeBanner } from "@/components/TestModeBanner";

const MyAppointments = () => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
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
      setAppointments([]);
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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-1">Randevularım</h1>
              <p className="text-muted-foreground text-sm">Randevularınızı görüntüleyin ve yönetin.</p>
            </div>
            <TestModeBanner />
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

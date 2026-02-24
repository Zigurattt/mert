import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Scale, PlusCircle, FileText, Gavel } from "lucide-react";
import { CaseWorkflowList } from "@/components/CaseWorkflowTimeline";
import { CaseTracker } from "@/components/DashboardExtensions";

const ClientCases = () => {
  const { user } = useAuth();
  const { isTestMode, toggleTestMode } = useTestMode();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isTestMode) {
      setAppointments(MOCK_CLIENT_APPOINTMENTS);
      setLoading(false);
      return;
    }
    if (!user) return;
    const fetch = async () => {
      const { data: client } = await supabase.from("clients").select("id").eq("user_id", user.id).maybeSingle();
      if (!client) { setLoading(false); return; }
      setClientId(client.id);
      const { data } = await supabase.from("appointments").select("*, lawyers(name, specialization)").eq("client_id", client.id).order("appointment_date", { ascending: false });
      setAppointments(data || []);
      setLoading(false);
    };
    fetch();
  }, [user, isTestMode]);

  const displayAppointments = appointments;

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <Scale className="w-6 h-6 text-purple-500" />
              Davalarım
            </h1>
            <p className="text-muted-foreground text-sm">Dava ilanlarınızı, ilerleyişinizi ve takip süreçlerinizi yönetin.</p>
            <button onClick={toggleTestMode} className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
              {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
            </button>
          </section>

          <Tabs defaultValue="aktif" className="w-full">
            <TabsList className="w-full grid grid-cols-4 h-auto mb-4">
              <TabsTrigger value="aktif" className="text-xs sm:text-sm py-2.5 gap-1.5">
                <Scale className="w-4 h-4" /> Aktif Davalar
              </TabsTrigger>
              <TabsTrigger value="yeni-ilan" className="text-xs sm:text-sm py-2.5 gap-1.5">
                <PlusCircle className="w-4 h-4" /> Yeni İlan
              </TabsTrigger>
              <TabsTrigger value="ilanlarim" className="text-xs sm:text-sm py-2.5 gap-1.5">
                <FileText className="w-4 h-4" /> İlanlarım
              </TabsTrigger>
              <TabsTrigger value="takip" className="text-xs sm:text-sm py-2.5 gap-1.5">
                <Gavel className="w-4 h-4" /> Takip
              </TabsTrigger>
            </TabsList>

            <TabsContent value="aktif">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Scale className="h-5 w-5 text-purple-500" /> Dava İlerleyişi</CardTitle>
                  <CardDescription>Davalarınızın iş akışını takip edin</CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground animate-pulse">Yükleniyor...</div>
                  ) : displayAppointments.length === 0 ? (
                    <div className="text-center py-8 text-sm text-muted-foreground">Henüz dava iş akışı bulunmamaktadır</div>
                  ) : (
                    <CaseWorkflowList appointments={displayAppointments.map(apt => ({ ...apt, lawyers: (apt as any).lawyers }))} userType="client" />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="yeni-ilan">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><PlusCircle className="h-5 w-5 text-emerald-500" /> Yeni Dava İlanı Oluştur</CardTitle>
                  <CardDescription>Yeni bir dava ilanı oluşturmak için aşağıdaki butona tıklayın</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => navigate("/dava-ilani-olustur")} className="w-full" size="lg">
                    <PlusCircle className="w-5 h-5 mr-2" /> Dava İlanı Oluştur
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ilanlarim">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-cyan-500" /> Dava İlanlarım</CardTitle>
                  <CardDescription>Oluşturduğunuz dava ilanlarını yönetin</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={() => navigate("/dava-ilanlarim")} variant="outline" className="w-full" size="lg">
                    <FileText className="w-5 h-5 mr-2" /> Dava İlanlarıma Git
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="takip">
              <CaseTracker />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientCases;

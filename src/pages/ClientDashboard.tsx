import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Calendar, User, Clock, CheckCircle, CreditCard, Wallet, MessageSquare, Scale, Briefcase, HelpCircle, CalendarDays } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { ClientSidebar } from "@/components/ClientSidebar";
import { DashboardTour } from "@/components/DashboardTour";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS, MOCK_BALANCE } from "@/contexts/TestModeContext";
import { DemoNotice } from "@/components/DemoNotice";

const ClientDashboardInner = () => {
  const { isTestMode, toggleTestMode } = useTestMode();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState<string>('');
  const [clientBalance, setClientBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClientProfile = async () => {
    setIsLoading(true);
    try {
      let { data } = await supabase.from('clients').select('id, name').eq('user_id', user?.id).maybeSingle();
      if (!data && user) {
        const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'Müvekkil';
        const { data: newClient } = await supabase.from('clients').insert({ user_id: user.id, name: userName, email: user.email || '', phone: user.user_metadata?.phone || null }).select('id, name').single();
        if (newClient) data = newClient;
      }
      if (data) {
        setClientId(data.id);
        setClientName(data.name);
        const { data: balanceData } = await supabase.from('client_balances').select('balance').eq('client_id', data.id).single();
        if (balanceData) setClientBalance(Number(balanceData.balance) || 0);
      }
    } catch (error) { console.error('Error:', error); } finally { setIsLoading(false); }
  };

  const fetchAppointments = async () => {
    try {
      const { data } = await supabase.from('appointments').select('*, lawyers(name, specialization)').eq('client_id', clientId).order('appointment_date', { ascending: false });
      setAppointments(data || []);
    } catch (error) { console.error('Error:', error); }
  };

  useEffect(() => { if (user) fetchClientProfile(); }, [user]);
  useEffect(() => { if (clientId) fetchAppointments(); }, [clientId]);

  useCaseRealtime({ table: "appointments", filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: () => { if (clientId) fetchAppointments(); }, enabled: !!clientId });
  useCaseRealtime({ table: "client_balances", filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: () => { if (clientId) fetchClientProfile(); }, enabled: !!clientId });

  const displayAppointments = isTestMode ? MOCK_CLIENT_APPOINTMENTS : appointments;
  const displayBalance = isTestMode ? MOCK_BALANCE : clientBalance;
  const displayClientName = isTestMode ? "Test Müvekkil" : clientName;

  useRealtimeNotifications(clientId, "client");

  if (!authLoading && !user) return <Navigate to="/giris-yap" replace />;
  if (!authLoading && user && user.user_metadata?.user_type === 'lawyer') return <Navigate to="/avukat-dashboard" replace />;

  const navCards = [
    { path: "/musvekkil-davalarim", label: "Davalarım", icon: Scale, color: "text-purple-500", bg: "bg-purple-500/10", desc: `${displayAppointments.length} aktif dava` },
    { path: "/musvekkil-randevular", label: "Randevular", icon: Calendar, color: "text-rose-500", bg: "bg-rose-500/10", desc: `${displayAppointments.filter(a => a.status === 'confirmed').length} yaklaşan` },
    { path: "/musvekkil-mesajlar", label: "Mesajlar", icon: MessageSquare, color: "text-fuchsia-500", bg: "bg-fuchsia-500/10", desc: "Mesaj & belgeler" },
    { path: "/musvekkil-avukat-ara", label: "Avukat Ara", icon: Search, color: "text-orange-500", bg: "bg-orange-500/10", desc: "Avukat keşfet" },
    { path: "/musvekkil-finans", label: "Finans", icon: CreditCard, color: "text-green-500", bg: "bg-green-500/10", desc: `${displayBalance.toLocaleString('tr-TR')} ₺` },
    { path: "/basvurularim", label: "Başvurular", icon: Briefcase, color: "text-violet-500", bg: "bg-violet-500/10", desc: "Gelen başvurular" },
    { path: "/musvekkil-takvim", label: "Takvim", icon: CalendarDays, color: "text-sky-500", bg: "bg-sky-500/10", desc: "Etkinlik takvimi" },
    { path: "/musvekkil-yardim", label: "Yardım", icon: HelpCircle, color: "text-teal-500", bg: "bg-teal-500/10", desc: "Destek merkezi" },
    { path: "/profil", label: "Profil", icon: User, color: "text-slate-500", bg: "bg-slate-500/10", desc: "Hesap bilgileri" },
  ];

  return (
    <MeshGradientBackground className="min-h-screen">
      <DashboardTour userType="client" />
      <div className="min-h-screen bg-transparent flex flex-col pt-16 sm:pt-20">
        <Header />
        <div className="flex min-h-screen w-full">
          <div data-tour="client-sidebar">
            <ClientSidebar />
          </div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-2 sm:px-4 md:px-6 py-3 sm:py-6 md:py-8 flex-1 max-w-full pb-24 lg:pb-8">
              {/* Test Mode */}
              <div className="mb-4">
                <button onClick={toggleTestMode} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                  {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
                </button>
              </div>
              <DemoNotice />

              {/* Header */}
              <div className="mb-4 md:mb-8 text-center md:text-left" data-tour="client-welcome">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-1">Müvekkil Paneli</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Hoş geldiniz, {displayClientName} <span className="text-xs font-normal text-amber-500">(Demo)</span>
                </p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 md:gap-4 mb-6 md:mb-10" data-tour="client-stats">
                <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate("/musvekkil-randevular")}>
                  <CardContent className="p-2 sm:p-3 md:p-4">
                    <div className="flex items-center gap-2 text-left">
                      <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Randevu</p>
                        <p className="text-base sm:text-lg md:text-xl font-bold">{displayAppointments.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-2 sm:p-3 md:p-4">
                    <div className="flex items-center gap-2 text-left">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Tamamlanan</p>
                        <p className="text-base sm:text-lg md:text-xl font-bold">{displayAppointments.filter(a => a.status === "completed").length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate("/musvekkil-randevular")}>
                  <CardContent className="p-2 sm:p-3 md:p-4">
                    <div className="flex items-center gap-2 text-left">
                      <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Yaklaşan</p>
                        <p className="text-base sm:text-lg md:text-xl font-bold">{displayAppointments.filter(a => a.status === "confirmed").length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate("/musvekkil-finans")}>
                  <CardContent className="p-2 sm:p-3 md:p-4">
                    <div className="flex items-center gap-2 text-left">
                      <Wallet className="w-4 h-4 text-primary flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Bakiyem</p>
                        <p className="text-sm sm:text-lg md:text-xl font-bold text-primary truncate">{displayBalance.toLocaleString('tr-TR')} ₺</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Navigation Cards */}
              <nav aria-label="Dashboard navigasyonu" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4" data-tour="client-tabs">
                {navCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="group relative flex flex-col items-start gap-2 sm:gap-3 p-4 sm:p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-left"
                    >
                      <div className={`p-2 sm:p-2.5 rounded-xl ${item.bg} transition-colors group-hover:scale-110 duration-200`}>
                        <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${item.color}`} />
                      </div>
                      <div className="min-w-0 w-full">
                        <p className="text-sm sm:text-base font-semibold text-foreground leading-tight">{item.label}</p>
                        <p className="text-[11px] sm:text-xs text-muted-foreground mt-1">{item.desc}</p>
                      </div>
                      <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-muted-foreground/20 group-hover:bg-primary/50 transition-colors" />
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

const ClientDashboard = () => <ClientDashboardInner />;
export default ClientDashboard;

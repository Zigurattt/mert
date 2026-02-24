import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Calendar, User, Star, Clock, CheckCircle, XCircle, Video, CreditCard, Upload, Edit, Wallet, MessageSquare, Scale, MapPin, Navigation, PlusCircle, FileText, Gavel, Briefcase, Heart, HelpCircle, Bell, CalendarDays } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import SearchForm from "@/components/SearchForm";
import AppointmentCancellation from "@/components/AppointmentCancellation";
import AppointmentRating from "@/components/AppointmentRating";
import DateChangeRequest from "@/components/DateChangeRequest";
import VideoMeetingLink from "@/components/VideoMeetingLink";
import PaymentModal from "@/components/PaymentModal";
import { ClientSidebar } from "@/components/ClientSidebar";
import CaseApplications from "@/components/CaseApplications";
import { NotificationSystem, CaseTracker, PaymentIntegration } from "@/components/DashboardExtensions";
import { SecureMessaging } from "@/components/SecureMessaging";
import { AppointmentCardSkeleton } from "@/components/ui/card-skeleton";
import ClientCalendar from "@/components/ClientCalendar";
import ClientBalancePanel from "@/components/ClientBalancePanel";
import SessionPaymentModal from "@/components/SessionPaymentModal";
import ClientMessagesPanel from "@/components/ClientMessagesPanel";
import ClientAppointmentWorkflow from "@/components/ClientAppointmentWorkflow";
import { HelpCenter } from "@/components/HelpCenter";
import { CaseWorkflowList } from "@/components/CaseWorkflowTimeline";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import SavedLawyersPanel from "@/components/SavedLawyersPanel";
import { DashboardTour } from "@/components/DashboardTour";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { TestModeProvider, useTestMode, MOCK_CLIENT_APPOINTMENTS, MOCK_BALANCE } from "@/contexts/TestModeContext";

import { DemoNotice } from "@/components/DemoNotice";

// Lazy load the map modal
const LocationMapModal = lazy(() => import("@/components/LocationMapModal"));

const ClientDashboardInner = () => {
  const { isTestMode, toggleTestMode } = useTestMode();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("davalarim");
  const [subTab, setSubTab] = useState<string>("");
  const navigate = useNavigate();
  const [showCancellation, setShowCancellation] = useState<number | null>(null);
  const [showRating, setShowRating] = useState<number | null>(null);
  const [showDateChange, setShowDateChange] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState<string>('');
  const [clientBalance, setClientBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(false);
  const [mapModalLawyer, setMapModalLawyer] = useState<{
    name: string;
    office_lat: number;
    office_lng: number;
    address_full?: string;
    address_city?: string;
    address_district?: string;
  } | null>(null);

  const fetchClientProfile = async () => {
    setIsLoading(true);
    try {
      let { data, error } = await supabase.from('clients').select('id, name').eq('user_id', user?.id).maybeSingle();
      if (!data && user) {
        const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'Müvekkil';
        const { data: newClient, error: createError } = await supabase.from('clients').insert({
          user_id: user.id,
          name: userName,
          email: user.email || '',
          phone: user.user_metadata?.phone || null
        }).select('id, name').single();
        if (!createError && newClient) {
          data = newClient;
        }
      }
      if (data) {
        setClientId(data.id);
        setClientName(data.name);
        const { data: balanceData } = await supabase.from('client_balances').select('balance').eq('client_id', data.id).single();
        if (balanceData) {
          setClientBalance(Number(balanceData.balance) || 0);
        }
      }
    } catch (error) {
      console.error('Error fetching client profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAppointments = async () => {
    setIsLoadingAppointments(true);
    try {
      const { data, error } = await supabase.from('appointments').select(`
          *,
          lawyers (
            name,
            specialization,
            work_mode,
            address_city,
            address_district,
            office_lat,
            office_lng,
            address_full
          )
        `).eq('client_id', clientId).order('appointment_date', { ascending: false }).order('start_time', { ascending: false });
      if (error) throw error;
      setAppointments(data as any || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast({ title: "Hata", description: "Randevular yüklenirken bir hata oluştu.", variant: "destructive" });
    } finally {
      setIsLoadingAppointments(false);
    }
  };

  // Listen for tab switch events from navbar
  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setActiveTab(e.detail);
      setTimeout(() => {
        document.getElementById('dashboard-tab-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    };
    window.addEventListener('switchTab', handler as EventListener);
    return () => window.removeEventListener('switchTab', handler as EventListener);
  }, []);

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

  const mockData = {
    profile: { name: clientName || "Müvekkil", email: user?.email || "", phone: "+90 555 123 4567", avatar: "" },
    recentSearches: ["Boşanma Avukatı - İstanbul", "Ceza Avukatı - Ankara", "İş Hukuku - İzmir"]
  };
  const getStatusColor = (status: string) => {
    switch (status) { case "pending": return "bg-yellow-500"; case "confirmed": return "bg-blue-500"; case "completed": return "bg-green-500"; case "cancelled": return "bg-red-500"; default: return "bg-gray-500"; }
  };
  const getStatusText = (status: string) => {
    switch (status) { case "pending": return "Bekliyor"; case "confirmed": return "Onaylandı"; case "completed": return "Tamamlandı"; case "cancelled": return "İptal"; default: return "Bilinmiyor"; }
  };

  // Navigation cards configuration - consolidated
  const navCards = [
    { value: "davalarim", label: "Davalarım", icon: Scale, color: "text-purple-500", bg: "bg-purple-500/10", desc: `${displayAppointments.length} aktif dava` },
    { value: "randevular", label: "Randevular", icon: Calendar, color: "text-rose-500", bg: "bg-rose-500/10", desc: `${displayAppointments.filter(a => a.status === 'confirmed').length} yaklaşan` },
    { value: "mesajlar", label: "Mesajlar", icon: MessageSquare, color: "text-fuchsia-500", bg: "bg-fuchsia-500/10", desc: "Mesaj & belgeler" },
    { value: "avukat-ara", label: "Avukat Ara", icon: Search, color: "text-orange-500", bg: "bg-orange-500/10", desc: "Avukat keşfet" },
    { value: "finans", label: "Finans", icon: CreditCard, color: "text-green-500", bg: "bg-green-500/10", desc: `${displayBalance.toLocaleString('tr-TR')} ₺` },
    { value: "basvurular", label: "Başvurular", icon: Briefcase, color: "text-violet-500", bg: "bg-violet-500/10", desc: "Gelen başvurular" },
    { value: "takvim", label: "Takvim", icon: CalendarDays, color: "text-sky-500", bg: "bg-sky-500/10", desc: "Etkinlik takvimi" },
    { value: "yardim", label: "Yardım", icon: HelpCircle, color: "text-teal-500", bg: "bg-teal-500/10", desc: "Destek merkezi" },
    { value: "profil", label: "Profil", icon: User, color: "text-slate-500", bg: "bg-slate-500/10", desc: "Hesap bilgileri" },
  ];

  return <MeshGradientBackground className="min-h-screen">
      <DashboardTour userType="client" />
      <div className="min-h-screen bg-transparent flex flex-col pt-16 sm:pt-20">
        <Header />
        <div className="flex min-h-screen w-full">
          <div data-tour="client-sidebar">
            <ClientSidebar activeTab={activeTab} setActiveTab={(tab) => {
              setActiveTab(tab);
              setTimeout(() => {
                document.getElementById('dashboard-tab-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
            }} />
          </div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-2 sm:px-4 md:px-6 py-3 sm:py-6 md:py-8 flex-1 max-w-full pb-24 lg:pb-8">
        {/* Test Mode Toggle */}
        <div className="mb-4">
          <button onClick={toggleTestMode} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
            {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
          </button>
        </div>
        <DemoNotice />

        {/* Dashboard Header */}
        <div className="mb-4 md:mb-8 text-center md:text-left" data-tour="client-welcome">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-1">Müvekkil Paneli</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Hoş geldiniz, {isTestMode ? displayClientName : mockData.profile.name} <span className="text-xs font-normal text-amber-500">(Demo)</span>
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 md:gap-4 mb-4 md:mb-8" data-tour="client-stats">
          <Card className="hover:shadow-md transition-shadow">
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
          <Card className="hover:shadow-md transition-shadow">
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
          <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setActiveTab("finans")}>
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

        {/* Navigation Cards Grid */}
        <Tabs value={activeTab} onValueChange={(val) => {
          setActiveTab(val);
          setTimeout(() => {
            document.getElementById('dashboard-tab-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}>
          <nav aria-label="Dashboard navigasyonu" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 mb-4 sm:mb-6" data-tour="client-tabs">
            {navCards.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.value;
              return (
                <button
                  key={item.value}
                  onClick={() => {
                    setActiveTab(item.value);
                    setSubTab("");
                    setTimeout(() => {
                      document.getElementById('dashboard-tab-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 100);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative flex flex-col items-start gap-1.5 sm:gap-2 p-2.5 sm:p-3 md:p-4 rounded-xl border transition-all duration-200 text-left
                    ${isActive
                      ? "border-primary bg-primary/5 shadow-md ring-1 ring-primary/20"
                      : "border-border bg-card hover:border-primary/30 hover:shadow-sm"
                    }`}
                >
                  <div className={`p-1.5 sm:p-2 rounded-lg ${item.bg}`}>
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${item.color}`} />
                  </div>
                  <div className="min-w-0 w-full">
                    <p className="text-[11px] sm:text-sm font-semibold text-foreground leading-tight truncate">{item.label}</p>
                    <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">{item.desc}</p>
                  </div>
                  {isActive && (
                    <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary" />
                  )}
                </button>
              );
            })}
          </nav>

          <div id="dashboard-tab-content">
            {/* 1️⃣ DAVALARIM - Consolidated */}
            <TabsContent value="davalarim" className="mt-4 md:mt-6 space-y-4">
              <Tabs defaultValue="aktif" className="w-full">
                <TabsList className="w-full grid grid-cols-4 h-auto">
                  <TabsTrigger value="aktif" className="text-xs sm:text-sm py-2">Aktif Davalar</TabsTrigger>
                  <TabsTrigger value="yeni-ilan" className="text-xs sm:text-sm py-2">Yeni İlan</TabsTrigger>
                  <TabsTrigger value="ilanlarim" className="text-xs sm:text-sm py-2">İlanlarım</TabsTrigger>
                  <TabsTrigger value="takip" className="text-xs sm:text-sm py-2">Takip</TabsTrigger>
                </TabsList>
                <TabsContent value="aktif">
                  <Card>
                    <CardHeader className="p-3 sm:p-4 md:p-6">
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                        <Scale className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
                        Dava İlerleyişi
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Davalarınızın iş akışını takip edin</CardDescription>
                    </CardHeader>
                    <CardContent className="p-2 sm:p-4 md:p-6 pt-0">
                      {displayAppointments.length === 0 ? (
                        <div className="text-center py-6 text-sm text-muted-foreground">Henüz dava iş akışı bulunmamaktadır</div>
                      ) : (
                        <CaseWorkflowList appointments={displayAppointments.map(apt => ({ ...apt, lawyers: (apt as any).lawyers }))} userType="client" />
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="yeni-ilan">
                  <Card>
                    <CardHeader className="p-3 sm:p-4 md:p-6">
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                        <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-500" />
                        Yeni Dava İlanı Oluştur
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Yeni bir dava ilanı oluşturmak için aşağıdaki butona tıklayın</CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                      <Button onClick={() => navigate("/dava-ilani-olustur")} className="w-full">
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Dava İlanı Oluştur
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="ilanlarim">
                  <Card>
                    <CardHeader className="p-3 sm:p-4 md:p-6">
                      <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                        <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-cyan-500" />
                        Dava İlanlarım
                      </CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Oluşturduğunuz dava ilanlarını yönetin</CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                      <Button onClick={() => navigate("/dava-ilanlarim")} variant="outline" className="w-full">
                        <FileText className="w-4 h-4 mr-2" />
                        Dava İlanlarıma Git
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="takip">
                  <CaseTracker />
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* 2️⃣ RANDEVULAR - Consolidated */}
            <TabsContent value="randevular" className="mt-4 md:mt-6 space-y-4">
              <Tabs defaultValue="yaklasan" className="w-full">
                <TabsList className="w-full grid grid-cols-3 h-auto">
                  <TabsTrigger value="yaklasan" className="text-xs sm:text-sm py-2">Yaklaşan</TabsTrigger>
                  <TabsTrigger value="gecmis" className="text-xs sm:text-sm py-2">Geçmiş</TabsTrigger>
                  <TabsTrigger value="gorusmeler" className="text-xs sm:text-sm py-2">Video Görüşmeler</TabsTrigger>
                </TabsList>
                <TabsContent value="yaklasan">
                  <Card>
                    <CardHeader><CardTitle>Yaklaşan Randevular</CardTitle><CardDescription>Onaylanmış ve bekleyen randevularınız</CardDescription></CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {isLoadingAppointments ? <><AppointmentCardSkeleton /><AppointmentCardSkeleton /></> :
                          displayAppointments.filter(a => a.status === "confirmed" || a.status === "pending").length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground text-sm">Yaklaşan randevunuz bulunmamaktadır.</div>
                          ) : displayAppointments.filter(a => a.status === "confirmed" || a.status === "pending").map(appointment => (
                            <AppointmentCard key={appointment.id} appointment={appointment} getStatusColor={getStatusColor} getStatusText={getStatusText} isTestMode={isTestMode} setMapModalLawyer={setMapModalLawyer} setShowRating={setShowRating} setShowDateChange={setShowDateChange} setShowCancellation={setShowCancellation} />
                          ))
                        }
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="gecmis">
                  <Card>
                    <CardHeader><CardTitle>Geçmiş Randevular</CardTitle><CardDescription>Tamamlanan ve iptal edilen randevularınız</CardDescription></CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {displayAppointments.filter(a => a.status === "completed" || a.status === "cancelled").length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground text-sm">Geçmiş randevu bulunmamaktadır.</div>
                        ) : displayAppointments.filter(a => a.status === "completed" || a.status === "cancelled").map(appointment => (
                          <AppointmentCard key={appointment.id} appointment={appointment} getStatusColor={getStatusColor} getStatusText={getStatusText} isTestMode={isTestMode} setMapModalLawyer={setMapModalLawyer} setShowRating={setShowRating} setShowDateChange={setShowDateChange} setShowCancellation={setShowCancellation} />
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="gorusmeler">
                  {clientId && (
                    <MeetingsPanel userRole="client" userId={clientId} displayName={clientName} />
                  )}
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* 3️⃣ MESAJLAR */}
            <TabsContent value="mesajlar" className="mt-4 md:mt-6">
              {clientId && <ClientMessagesPanel clientId={clientId} clientName={clientName} />}
            </TabsContent>

            {/* 4️⃣ AVUKAT ARA - Consolidated */}
            <TabsContent value="avukat-ara" className="mt-4 md:mt-6 space-y-4">
              <Tabs defaultValue="arama" className="w-full">
                <TabsList className="w-full grid grid-cols-2 h-auto">
                  <TabsTrigger value="arama" className="text-xs sm:text-sm py-2">Arama</TabsTrigger>
                  <TabsTrigger value="kaydedilenler" className="text-xs sm:text-sm py-2">Kaydedilenler</TabsTrigger>
                </TabsList>
                <TabsContent value="arama">
                  <div className="space-y-4">
                    <Card>
                      <CardHeader className="p-3 sm:p-4 md:p-6">
                        <CardTitle className="text-base sm:text-lg">Avukat Ara</CardTitle>
                        <CardDescription className="text-xs sm:text-sm">İhtiyacınıza uygun avukatı bulun</CardDescription>
                      </CardHeader>
                      <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                        <SearchForm />
                        <div className="mt-4">
                          <Button onClick={() => navigate('/avukat-ara')} className="w-full text-sm">Gelişmiş Arama</Button>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="p-3 sm:p-4 md:p-6"><CardTitle className="text-base sm:text-lg">Son Aramalarım</CardTitle></CardHeader>
                      <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                        <div className="space-y-2">
                          {mockData.recentSearches.map((search, index) => (
                            <div key={index} className="flex items-center justify-between p-2 sm:p-3 bg-secondary rounded-lg">
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Search className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground flex-shrink-0" />
                                <span className="text-xs sm:text-sm truncate">{search}</span>
                              </div>
                              <Button variant="ghost" size="sm" className="text-xs shrink-0">Ara</Button>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                <TabsContent value="kaydedilenler">
                  <SavedLawyersPanel />
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* 5️⃣ FİNANS */}
            <TabsContent value="finans" className="mt-4 md:mt-6">
              <ClientBalancePanel />
            </TabsContent>

            {/* 6️⃣ BAŞVURULAR */}
            <TabsContent value="basvurular" className="mt-4 md:mt-6">
              <CaseApplications />
            </TabsContent>

            {/* 7️⃣ TAKVİM */}
            <TabsContent value="takvim" className="mt-4 md:mt-6">
              <ClientCalendar />
            </TabsContent>

            {/* YARDIM */}
            <TabsContent value="yardim" className="mt-4 md:mt-6">
              <HelpCenter />
            </TabsContent>

            {/* PROFİL */}
            <TabsContent value="profil" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profil Bilgileri</CardTitle>
                  <CardDescription>Hesap bilgilerinizi görüntüleyin ve güncelleyin</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6 max-w-md">
                    <div className="flex items-center space-x-4">
                      <Avatar className="w-20 h-20">
                        <AvatarImage src={mockData.profile.avatar} />
                        <AvatarFallback className="text-lg">{mockData.profile.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div className="space-y-2">
                        <Button variant="outline" size="sm"><Upload className="w-4 h-4 mr-2" />Fotoğraf Yükle</Button>
                        <p className="text-xs text-muted-foreground">JPG, PNG veya GIF (max 5MB)</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Ad Soyad</label>
                        <div className="flex space-x-2 mt-1">
                          <Input value={mockData.profile.name} className="flex-1" />
                          <Button variant="outline" size="icon"><Edit className="w-4 h-4" /></Button>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">E-posta</label>
                        <Input value={mockData.profile.email} className="mt-1" disabled />
                        <p className="text-xs text-muted-foreground mt-1">E-posta adresi değiştirilemez</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Telefon</label>
                        <div className="flex space-x-2 mt-1">
                          <Input value={mockData.profile.phone} className="flex-1" />
                          <Button variant="outline" size="icon"><Edit className="w-4 h-4" /></Button>
                        </div>
                      </div>
                      <Button className="w-full bg-primary hover:bg-primary/90">Bilgileri Güncelle</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
            </div>
          </div>
        </div>
        <Footer />
      </div>

      {/* Modals */}
      {showCancellation && <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          {(() => {
        const appointment = displayAppointments.find(a => a.id === showCancellation);
        return appointment ? <AppointmentCancellation appointmentId={String(showCancellation)} lawyerName={appointment.lawyers?.name || ""} lawyerId={appointment.lawyer_id} clientName={clientName} clientEmail={user?.email || ""} appointmentDate={format(parseISO(appointment.appointment_date), 'dd MMMM yyyy', { locale: tr })} appointmentTime={`${appointment.start_time.slice(0, 5)} - ${appointment.end_time.slice(0, 5)}`} onCancel={() => { fetchAppointments(); }} onClose={() => setShowCancellation(null)} /> : null;
      })()}
        </div>}

      {showRating && <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <AppointmentRating appointmentId={showRating} lawyerName={displayAppointments.find(a => a.id === showRating)?.lawyers?.name || ""} onSubmit={(rating, comment) => { console.log("Rating submitted:", { rating, comment }); }} onClose={() => setShowRating(null)} />
        </div>}

      {showDateChange && <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <DateChangeRequest appointmentId={showDateChange} currentDate={displayAppointments.find(a => a.id === showDateChange) ? format(parseISO(displayAppointments.find(a => a.id === showDateChange)!.appointment_date), 'dd MMMM yyyy', { locale: tr }) : ""} currentTime={displayAppointments.find(a => a.id === showDateChange)?.start_time.slice(0, 5) || ""} lawyerName={displayAppointments.find(a => a.id === showDateChange)?.lawyers?.name || ""} onSubmit={(newDate, newTime) => { console.log("Date change requested:", { newDate, newTime }); }} onClose={() => setShowDateChange(null)} />
        </div>}

      {showPayment && selectedAppointment && <PaymentModal appointmentDetails={selectedAppointment} onPaymentSuccess={() => { setShowPayment(false); setSelectedAppointment(null); }} onClose={() => { setShowPayment(false); setSelectedAppointment(null); }} />}

      {mapModalLawyer && (
        <Suspense fallback={null}>
          <LocationMapModal
            isOpen={!!mapModalLawyer}
            onClose={() => setMapModalLawyer(null)}
            lawyerName={mapModalLawyer.name}
            officeLat={mapModalLawyer.office_lat}
            officeLng={mapModalLawyer.office_lng}
            addressText={mapModalLawyer.address_full || (mapModalLawyer.address_city && mapModalLawyer.address_district ? `${mapModalLawyer.address_city}/${mapModalLawyer.address_district}` : 'Ofis Konumu')}
          />
        </Suspense>
      )}
    </MeshGradientBackground>;
};

// Extracted AppointmentCard component
const AppointmentCard = ({ appointment, getStatusColor, getStatusText, isTestMode, setMapModalLawyer, setShowRating, setShowDateChange, setShowCancellation }: any) => (
  <div className="p-4 border rounded-lg hover:shadow-md transition-shadow duration-200 group">
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-3">
        <Avatar className="w-12 h-12 ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all">
          <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${appointment.lawyers?.name}`} />
          <AvatarFallback>{appointment.lawyers?.name?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium">{appointment.lawyers?.name || 'Avukat'} {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}</h3>
          <p className="text-sm text-muted-foreground">{appointment.lawyers?.specialization}</p>
          {appointment.lawyers?.work_mode !== 'online' && appointment.lawyers?.office_lat && appointment.lawyers?.office_lng && (
            <button
              onClick={() => setMapModalLawyer({
                name: appointment.lawyers?.name || 'Avukat',
                office_lat: appointment.lawyers.office_lat,
                office_lng: appointment.lawyers.office_lng,
                address_full: appointment.lawyers.address_full,
                address_city: appointment.lawyers.address_city,
                address_district: appointment.lawyers.address_district,
              })}
              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 mt-1 transition-all group"
            >
              <MapPin className="h-3 w-3" />
              <span className="font-medium">
                {appointment.lawyers.address_city && appointment.lawyers.address_district ? `${appointment.lawyers.address_city}/${appointment.lawyers.address_district}` : 'Konumu Gör'}
              </span>
              <span className="flex items-center gap-0.5 bg-primary/10 px-1.5 py-0.5 rounded-full group-hover:bg-primary/20 transition-colors">
                <Navigation className="h-2.5 w-2.5" />
                <span className="text-[10px]">Harita</span>
              </span>
            </button>
          )}
        </div>
      </div>
      <Badge className={`${getStatusColor(appointment.status)} text-white`}>{getStatusText(appointment.status)}</Badge>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
      <div><p className="text-muted-foreground">Hizmet</p><p className="font-medium">{appointment.service}</p></div>
      <div><p className="text-muted-foreground">Tarih & Saat</p><p className="font-medium">{appointment.date} - {appointment.time}</p></div>
      <div><p className="text-muted-foreground">Ücret</p><p className="font-medium text-primary">{appointment.amount}</p></div>
    </div>
    <div className="flex items-center justify-between mt-4">
      <div className="flex items-center space-x-2">
        {appointment.status === "completed" && appointment.rating && (
          <div className="flex items-center space-x-1">
            <span className="text-sm text-muted-foreground">Değerlendirme:</span>
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < appointment.rating! ? "text-yellow-400 fill-current" : "text-gray-300"}`} />)}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {appointment.status === "completed" && !appointment.rating && (
          <Button size="sm" variant="outline" onClick={() => setShowRating(appointment.id)}><Star className="w-4 h-4 mr-1" />Değerlendir</Button>
        )}
        {appointment.status === "confirmed" && <>
          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => window.open(appointment.meetingUrl, '_blank')}><Video className="w-4 h-4 mr-1" />Video Bağlantı</Button>
          <Button size="sm" variant="outline" onClick={() => setShowDateChange(appointment.id)}><Calendar className="w-4 h-4 mr-1" />Tarih Değiştir</Button>
          {appointment.cancellationRight && <Button size="sm" variant="destructive" onClick={() => setShowCancellation(appointment.id)}><XCircle className="w-4 h-4 mr-1" />İptal Et</Button>}
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700"><CreditCard className="w-4 h-4 mr-1" />Ödeme Detayları</Button>
        </>}
      </div>
    </div>
  </div>
);

const ClientDashboard = () => (
  <ClientDashboardInner />
);

export default ClientDashboard;

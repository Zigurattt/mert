import { useState, useEffect, lazy, Suspense } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionTabs, SectionTabPanel } from "@/components/ui/section-tabs";
import { 
  User, 
  Briefcase, 
  Calendar, 
  CreditCard, 
  Settings,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Scale,
  FolderOpen,
  Users,
  Gavel,
  Send,
  BookOpen,
  FileSignature,
  ShieldCheck,
  Video,
  CalendarCheck
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { LawyerAvailabilityManager } from "@/components/LawyerAvailabilityManager";
import { LawyerProfileForm } from "@/components/LawyerProfileForm";
import LawyerServicesManager from "@/components/LawyerServicesManager";
import LawyerAppointmentsManager from "@/components/LawyerAppointmentsManager";
import QuickActions from "@/components/QuickActions";
import LawyerCalendar from "@/components/LawyerCalendar";
import { GoogleCalendarIntegration } from "@/components/GoogleCalendarIntegration";
import { LawyerSidebar } from "@/components/LawyerSidebar";
import { LawyerClientsGrid } from "@/components/LawyerClientsGrid";
import { ClientDetailPanel } from "@/components/ClientDetailPanel";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import LawyerPendingDocuments from "@/components/LawyerPendingDocuments";
import { HelpCenter } from "@/components/HelpCenter";

import { AllCaseFilesList } from "@/components/lawyer-case-files/AllCaseFilesList";
import { LawyerProfileCompletion } from "@/components/LawyerProfileCompletion";
import AcademicNoteModule from "@/components/legal-tools/AcademicNoteModule";
import MediationModule from "@/components/legal-tools/MediationModule";
import ContractModule from "@/components/legal-tools/ContractModule";

import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { DashboardTour } from "@/components/DashboardTour";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { TestModeProvider, useTestMode, MOCK_LAWYER_APPOINTMENTS } from "@/contexts/TestModeContext";
import { generateDemoMeetingsForPanel } from "@/utils/demoDataGenerator";
import { TestModeBanner } from "@/components/TestModeBanner";
import LawyerDemoPreview from "@/components/LawyerDemoPreview";
import { DemoNotice } from "@/components/DemoNotice";

// Lazy load embedded page components
const CaseListingsPage = lazy(() => import("@/pages/CaseListingsPage"));
const LawyerMyCasesEmbedded = lazy(() => import("@/pages/LawyerMyCases"));
const LegalResearch = lazy(() => import("@/pages/LegalResearch"));
const DocumentGenerator = lazy(() => import("@/pages/DocumentGenerator"));
const TranscriptVerification = lazy(() => import("@/pages/TranscriptVerification"));
const SettingsPage = lazy(() => import("@/pages/Settings"));

const EmbeddedLoader = () => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
  </div>
);

const LawyerDashboardInner = () => {
const { user, loading } = useAuth();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [activeTab, setActiveTab] = useState("overview");
  const [lawyerData, setLawyerData] = useState<any>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
    monthlyEarnings: 0,
    lastMonthEarnings: 0,
    platformFee: 0,
    netEarnings: 0,
  });
  const [servicesCount, setServicesCount] = useState(0);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const PLATFORM_FEE_RATE = 0.15;

  // Listen for tab switch events from profile completion component
  useEffect(() => {
    const handleSwitchTab = (event: CustomEvent) => {
      setActiveTab(event.detail);
    };
    
    window.addEventListener('switchTab', handleSwitchTab as EventListener);
    return () => {
      window.removeEventListener('switchTab', handleSwitchTab as EventListener);
    };
  }, []);

  const fetchLawyerData = async () => {
    if (!user) return;
    
    setIsLoadingData(true);
    try {
      const { data: lawyerProfile, error: lawyerError } = await supabase
        .from('lawyers')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (lawyerError || !lawyerProfile) {
        setLawyerData(null);
      } else {
        setLawyerData(lawyerProfile);
        
        const { data: appointments, error: appointmentsError } = await supabase
          .from('appointments')
          .select('*')
          .eq('lawyer_id', lawyerProfile.id);

        if (!appointmentsError && appointments) {
          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
          const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

          const totalAppointments = appointments.length;
          const completedAppointments = appointments.filter(a => a.status === 'completed').length;
          const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
          
          const monthlyEarnings = appointments
            .filter(a => {
              if (a.status !== 'completed') return false;
              const appointmentDate = new Date(a.appointment_date);
              return appointmentDate.getMonth() === currentMonth && 
                     appointmentDate.getFullYear() === currentYear;
            })
            .reduce((sum, apt) => sum + (apt.price || 0), 0);
          
          const lastMonthEarnings = appointments
            .filter(a => {
              if (a.status !== 'completed') return false;
              const appointmentDate = new Date(a.appointment_date);
              return appointmentDate.getMonth() === lastMonth && 
                     appointmentDate.getFullYear() === lastMonthYear;
            })
            .reduce((sum, apt) => sum + (apt.price || 0), 0);

          const platformFee = monthlyEarnings * PLATFORM_FEE_RATE;
          const netEarnings = monthlyEarnings - platformFee;
          
          setDashboardStats({
            totalAppointments,
            completedAppointments,
            pendingAppointments,
            monthlyEarnings,
            lastMonthEarnings,
            platformFee,
            netEarnings,
          });
        }

        const { data: services, error: servicesError } = await supabase
          .from('lawyer_services')
          .select('id')
          .eq('lawyer_id', lawyerProfile.id);

        if (!servicesError && services) {
          setServicesCount(services.length);
        }
      }
    } catch (error) {
      console.error('Error fetching lawyer data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLawyerData();
    }
  }, [user]);

  useCaseRealtime({
    table: "appointments",
    filter: lawyerData?.id ? `lawyer_id=eq.${lawyerData.id}` : undefined,
    onChange: fetchLawyerData,
    enabled: !!lawyerData?.id,
  });

  useCaseRealtime({
    table: "lawyer_services",
    filter: lawyerData?.id ? `lawyer_id=eq.${lawyerData.id}` : undefined,
    onChange: fetchLawyerData,
    enabled: !!lawyerData?.id,
  });

  useRealtimeNotifications(lawyerData?.id || null, "lawyer");

  const displayStats = isTestMode ? {
    totalAppointments: MOCK_LAWYER_APPOINTMENTS.length,
    completedAppointments: MOCK_LAWYER_APPOINTMENTS.filter(a => a.status === "completed").length,
    pendingAppointments: MOCK_LAWYER_APPOINTMENTS.filter(a => a.status === "pending").length,
    monthlyEarnings: 8500,
    lastMonthEarnings: 6200,
    platformFee: 1275,
    netEarnings: 7225,
  } : dashboardStats;

  if (!loading && !user) {
    return <Navigate to="/giris-yap" replace />;
  }

  if (!loading && user && user.user_metadata?.user_type !== 'lawyer') {
    if (user.user_metadata?.user_type === 'client') {
      return <Navigate to="/musvekkil-dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  if (loading || isLoadingData) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <div className="min-h-screen bg-transparent flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Verileriniz yükleniyor...</p>
          </div>
        </div>
      </MeshGradientBackground>
    );
  }

  if (!lawyerData) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <div className="min-h-screen bg-transparent flex flex-col">
          <Header />
          <div className="container mx-auto px-4 py-8 flex-1">
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">Avukat Profilinizi Tamamlayın</CardTitle>
              <CardDescription>
                Sistemi kullanmaya başlamak için önce profilinizi oluşturmanız gerekmektedir.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Hoş geldiniz, {user?.user_metadata?.name || user?.email}</h3>
                  <p className="text-muted-foreground text-sm">
                    Avukat paneline erişmek için profilinizi tamamlayın
                  </p>
                </div>
                <div className="mt-6">
                  <LawyerProfileForm onSave={() => {
                    fetchLawyerData();
                  }} />
                </div>
              </div>
            </CardContent>
          </Card>
          </div>
          <Footer />
        </div>
      </MeshGradientBackground>
    );
  }

  const userName = lawyerData?.name || user?.user_metadata?.name || "Avukat";

  return (
    <MeshGradientBackground className="min-h-screen">
      <DashboardTour userType="lawyer" />
      <div className="min-h-screen bg-transparent flex flex-col pt-20">
        <Header />
        <div className="flex min-h-screen w-full">
          <div data-tour="lawyer-sidebar">
            <LawyerSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-2 sm:px-4 md:px-6 py-3 sm:py-6 md:py-8 flex-1 max-w-full pb-24 lg:pb-8">
        {/* Dashboard Header — per-tab title */}
        {(() => {
          const tabMeta: Record<string, { title: string; description: string }> = {
            overview: { title: `Hoş geldin, ${userName}`, description: "Avukat panelinize genel bir bakış" },
            appointments: { title: "Randevular", description: "Danışmanlık randevularınızı takip edin ve yönetin" },
            "appointments-hub": { title: "Görüşmelerim", description: "Aktif ve geçmiş görüşmelerinizi buradan yönetin" },
            "appointments-hub-calendar": { title: "Takvim", description: "Randevu takviminizi görüntüleyin ve düzenleyin" },
            "appointments-hub-gcal": { title: "Google Takvim", description: "Google Takvim entegrasyonunuzu yönetin" },
            "appointments-hub-availability": { title: "Müsaitlik Ayarları", description: "Çalışma saatlerinizi ve müsaitliğinizi düzenleyin" },
            "cases-hub": { title: "Davalarım", description: "Aktif ve geçmiş dava dosyalarınızı takip edin" },
            "cases-hub-clients": { title: "Müvekkillerim", description: "Müvekkil listenizdeki kişileri görüntüleyin ve yönetin" },
            "cases-hub-files": { title: "Tüm Dosyalarım", description: "Tüm dava dosyalarınıza buradan erişin" },
            "listings-hub": { title: "Dava İlanları", description: "Yeni dava ilanlarını inceleyin ve teklifinizi gönderin" },
            "listings-hub-offers": { title: "Tekliflerim", description: "Gönderdiğiniz tekliflerin durumunu takip edin" },
            "tools-hub": { title: "Dilekçe & Sözleşme", description: "UYAP uyumlu dilekçe ve sözleşme taslakları oluşturun" },
            "tools-hub-docs": { title: "Dilekçe & Sözleşme", description: "UYAP uyumlu dilekçe ve sözleşme taslakları oluşturun" },
            "tools-hub-research": { title: "Emsal Karar Arama", description: "Mahkeme kararlarını ve içtihatları arayın" },
            "tools-hub-academic": { title: "Akademik Bilgi Notu", description: "Hukuki konularda akademik notlar oluşturun" },
            "tools-hub-mediation": { title: "Arabuluculuk", description: "Arabuluculuk süreçlerinizi yönetin" },
            "tools-hub-contract": { title: "Sözleşme Analizi", description: "Sözleşmeleri AI destekli analiz edin ve risk değerlendirmesi yapın" },
            "tools-hub-transcript": { title: "Transkript Doğrulama", description: "Görüşme transkriptlerini doğrulayın ve arşivleyin" },
            clients: { title: "Mesajlar", description: "Müvekkillerinizle güvenli mesajlaşın" },
            finance: { title: "Finans", description: "Kazanç, kesinti ve ödeme geçmişinizi görüntüleyin" },
            services: { title: "Hizmetlerim", description: "Sunduğunuz hukuki hizmetleri düzenleyin ve fiyatlandırın" },
            documents: { title: "Zorunlu Belgeler", description: "Platform tarafından istenen belgeleri yükleyin ve yönetin" },
            profile: { title: "Profilim", description: "Avukatlık bilgilerinizi ve profil fotoğrafınızı güncelleyin" },
            settings: { title: "Hesap Ayarları", description: "Güvenlik, bildirim ve hesap tercihlerinizi yönetin" },
            help: { title: "Yardım Merkezi", description: "Sıkça sorulan sorular ve destek rehberine ulaşın" },
            calendar: { title: "Takvim", description: "Randevu takviminizi görüntüleyin ve düzenleyin" },
            "google-cal": { title: "Google Takvim", description: "Google Takvim entegrasyonunuzu yönetin" },
            availability: { title: "Müsaitlik", description: "Çalışma saatlerinizi ve müsaitliğinizi düzenleyin" },
          };
          const meta = tabMeta[activeTab] ?? { title: "Avukat Paneli", description: "Panelinizdeki içerikleri yönetin" };
          return (
            <div className="mb-4 md:mb-6 text-center md:text-left" data-tour="lawyer-welcome">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-1">
                {meta.title}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {meta.description}
              </p>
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
          );
        })()}

        {/* Quick Stats - only on overview */}
        {activeTab === "overview" && (
        <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 md:gap-4 mb-4 md:mb-8" data-tour="lawyer-stats">
          <Card>
            <CardContent className="p-2 sm:p-3 md:p-4">
              <div className="flex items-center gap-2 text-left">
                <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Randevu</p>
                  <p className="text-base sm:text-lg md:text-xl font-bold">{displayStats.totalAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 sm:p-3 md:p-4">
              <div className="flex items-center gap-2 text-left">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Tamamlanan</p>
                  <p className="text-base sm:text-lg md:text-xl font-bold">{displayStats.completedAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 sm:p-3 md:p-4">
              <div className="flex items-center gap-2 text-left">
                <Clock className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Bekleyen</p>
                  <p className="text-base sm:text-lg md:text-xl font-bold">{displayStats.pendingAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-2 sm:p-3 md:p-4">
              <div className="flex items-center gap-2 text-left">
                <CreditCard className="w-4 h-4 text-primary flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">Kazanç</p>
                  <p className="text-sm sm:text-lg md:text-xl font-bold truncate">{displayStats.monthlyEarnings.toLocaleString('tr-TR')}₺</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        )}

        {/* Tab Content */}
        <div>
          {activeTab === "overview" && (
            <div className="mt-3 md:mt-6 space-y-3 md:space-y-6">
            <div data-tour="lawyer-profile-completion">
              <LawyerProfileCompletion lawyerData={lawyerData} servicesCount={servicesCount} />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
              <Card>
                <CardHeader className="p-3 sm:p-4 md:p-6">
                  <CardTitle className="text-base sm:text-lg font-semibold">Yeni Talepler</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">En son 3 danışmanlık talebi</CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 md:p-6 pt-0 space-y-2 md:space-y-3">
                  {["Ticaret Hukuku|İzmir", "İş Hukuku|Ankara", "Ceza Hukuku|İstanbul"].map((item, i) => {
                    const [title, city] = item.split("|");
                    return (
                      <div key={i} className="flex items-center justify-between p-2 sm:p-3 border rounded-lg">
                        <div className="min-w-0 flex-1 mr-2">
                          <p className="font-medium text-foreground text-xs sm:text-sm truncate">{title}</p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">{city}</p>
                        </div>
                        <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white text-[10px] sm:text-xs px-2 sm:px-3 h-7 sm:h-8 shrink-0">
                          Görüntüle
                        </Button>
                      </div>
                    );
                  })}
                  <div className="pt-2 border-t">
                    <Button variant="ghost" className="w-full text-primary hover:text-primary/90 text-xs sm:text-sm h-8">
                      Tüm Talepleri Gör →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-3 sm:p-4 md:p-6">
                  <CardTitle className="text-base sm:text-lg font-semibold">Aylık Performans</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Finansal performansınız</CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                  <div className="mb-3 md:mb-6 text-center md:text-left">
                    <p className="text-[10px] sm:text-xs text-muted-foreground mb-1">Brüt Gelir</p>
                    <p className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">{displayStats.monthlyEarnings.toLocaleString('tr-TR')} ₺</p>
                    {displayStats.lastMonthEarnings > 0 ? (
                      <p className={`text-[10px] sm:text-xs flex items-center justify-center md:justify-start mt-1 ${
                        displayStats.monthlyEarnings >= displayStats.lastMonthEarnings ? 'text-green-600' : 'text-red-600'
                      }`}>
                        <span className="mr-1">{displayStats.monthlyEarnings >= displayStats.lastMonthEarnings ? '↗' : '↘'}</span>
                        %{Math.abs(((displayStats.monthlyEarnings - displayStats.lastMonthEarnings) / displayStats.lastMonthEarnings) * 100).toFixed(0)} {displayStats.monthlyEarnings >= displayStats.lastMonthEarnings ? 'artış' : 'azalış'}
                      </p>
                    ) : (
                      <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Geçen ay verisi yok</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-1 sm:gap-2 md:gap-4">
                    <div className="text-center p-1.5 sm:p-2 md:p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 bg-blue-500 rounded-lg mx-auto mb-1 flex items-center justify-center">
                        <Briefcase className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 text-white" />
                      </div>
                      <p className="text-[8px] sm:text-[10px] md:text-xs text-muted-foreground">Tamamlanan</p>
                      <p className="text-sm sm:text-base md:text-xl font-bold">{displayStats.completedAppointments}</p>
                    </div>
                    <div className="text-center p-1.5 sm:p-2 md:p-4 bg-red-50 dark:bg-red-950/20 rounded-lg">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 bg-red-500 rounded-lg mx-auto mb-1 flex items-center justify-center">
                        <CreditCard className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 text-white" />
                      </div>
                      <p className="text-[8px] sm:text-[10px] md:text-xs text-muted-foreground">Kesinti</p>
                      <p className="text-xs sm:text-sm md:text-xl font-bold">{displayStats.platformFee.toLocaleString('tr-TR')}₺</p>
                    </div>
                    <div className="text-center p-1.5 sm:p-2 md:p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 bg-green-500 rounded-lg mx-auto mb-1 flex items-center justify-center">
                        <CheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-4 md:h-4 text-white" />
                      </div>
                      <p className="text-[8px] sm:text-[10px] md:text-xs text-muted-foreground">Net</p>
                      <p className="text-xs sm:text-sm md:text-xl font-bold">{displayStats.netEarnings.toLocaleString('tr-TR')}₺</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6 mt-3 md:mt-6">
              <QuickActions onTabChange={setActiveTab} activeTab={activeTab} />
              <Card>
                <CardHeader className="p-3 sm:p-4 md:p-6">
                  <CardTitle className="text-base sm:text-lg font-semibold">Talep İstatistikleri</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Bu ay gelen taleplerin dağılımı</CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                  <div className="space-y-3">
                    <div className="flex items-end justify-around h-24 sm:h-32 md:h-40 px-1">
                      {[{l:"Aile",h:30,n:7},{l:"Ticaret",h:50,n:14},{l:"Ceza",h:25,n:7},{l:"İş",h:65,n:21},{l:"Miras",h:18,n:5}].map((b,i)=>(
                        <div key={i} className="flex flex-col items-center">
                          <div className="bg-foreground/80 rounded-t-md mb-1" style={{height:`${b.h}px`,width:'16px'}}></div>
                          <span className="text-[8px] sm:text-[10px] text-muted-foreground">{b.l}</span>
                          <span className="text-[8px] sm:text-[10px] font-medium">{b.n}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            </div>
          )}

          {activeTab === "appointments" && (
            <div className="mt-3 md:mt-6">
              <LawyerAppointmentsManager />
            </div>
          )}

          {/* ===== RANDEVULAR HUB ===== */}
          {(activeTab === "appointments-hub" || activeTab === "appointments-hub-calendar" || activeTab === "appointments-hub-gcal" || activeTab === "appointments-hub-availability") && (() => {
            const demoMeetData = isTestMode ? generateDemoMeetingsForPanel("lawyer") : null;
            return (
            <div className="mt-3 md:mt-6">
              <SectionTabs
                items={[
                  { value: "appointments-hub", label: "Görüşmelerim", icon: <Video className="w-4 h-4" /> },
                  { value: "appointments-hub-calendar", label: "Takvim", icon: <Calendar className="w-4 h-4" /> },
                  { value: "appointments-hub-gcal", label: "Google Takvim", icon: <CalendarCheck className="w-4 h-4" /> },
                  { value: "appointments-hub-availability", label: "Müsaitlik", icon: <Clock className="w-4 h-4" /> },
                ]}
                value={activeTab}
                onValueChange={(val) => setActiveTab(val)}
              >
                <SectionTabPanel value="appointments-hub">
                  <MeetingsPanel
                    userRole="lawyer"
                    userId={isTestMode ? "demo-lawyer-1" : (lawyerData?.id || "")}
                    displayName={isTestMode ? "Demo Avukat" : (lawyerData?.name || "Avukat")}
                    isDemo={isTestMode}
                    demoMeetings={demoMeetData?.meetings}
                    demoAppointments={demoMeetData?.appointments}
                  />
                </SectionTabPanel>
                <SectionTabPanel value="appointments-hub-calendar">
                  <LawyerCalendar isDemo={isTestMode} />
                </SectionTabPanel>
                <SectionTabPanel value="appointments-hub-gcal">
                  <GoogleCalendarIntegration />
                </SectionTabPanel>
                <SectionTabPanel value="appointments-hub-availability">
                  <LawyerAvailabilityManager isDemo={isTestMode} />
                </SectionTabPanel>
              </SectionTabs>
            </div>
            );
          })()}

          {activeTab === "availability" && (
            <div className="mt-3 md:mt-6"><LawyerAvailabilityManager /></div>
          )}

          {activeTab === "services" && (
            <div className="mt-3 md:mt-6"><LawyerServicesManager /></div>
          )}

          {activeTab === "calendar" && (
            <div className="mt-3 md:mt-6"><LawyerCalendar /></div>
          )}

          {activeTab === "google-cal" && (
            <div className="mt-3 md:mt-6"><GoogleCalendarIntegration /></div>
          )}

          {activeTab === "profile" && (
            <div className="mt-3 md:mt-6"><LawyerProfileForm /></div>
          )}

          {activeTab === "documents" && (
            <div className="mt-3 md:mt-6"><LawyerPendingDocuments /></div>
          )}

          {activeTab === "help" && (
            <div className="mt-3 md:mt-6"><HelpCenter /></div>
          )}

          {activeTab === "demo-preview" && (
            <div className="mt-3 md:mt-6"><LawyerDemoPreview /></div>
          )}




          {activeTab === "settings" && (
            <div className="mt-3 md:mt-6">
              <Suspense fallback={<EmbeddedLoader />}>
                <SettingsPage embedded />
              </Suspense>
            </div>
          )}

          {/* ===== DAVALAR HUB ===== */}
          {(activeTab === "cases-hub" || activeTab === "cases-hub-clients" || activeTab === "cases-hub-files") && (
            <div className="mt-3 md:mt-6">
              <SectionTabs
                items={[
                  { value: "cases-hub", label: "Davalarım", icon: <Gavel className="w-4 h-4" /> },
                  { value: "cases-hub-clients", label: "Müvekkillerim", icon: <Users className="w-4 h-4" /> },
                  { value: "cases-hub-files", label: "Tüm Dosyalarım", icon: <FolderOpen className="w-4 h-4" /> },
                ]}
                value={activeTab}
                onValueChange={(val) => setActiveTab(val)}
              >
                <SectionTabPanel value="cases-hub">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <LawyerMyCasesEmbedded embedded embeddedLawyerId={lawyerData?.id} />
                  </Suspense>
                </SectionTabPanel>
                <SectionTabPanel value="cases-hub-clients">
                  {selectedClientId ? (
                    <ClientDetailPanel
                      clientId={selectedClientId}
                      lawyerId={lawyerData?.id}
                      onBack={() => setSelectedClientId(null)}
                    />
                  ) : (
                    <LawyerClientsGrid
                      lawyerId={lawyerData?.id}
                      onSelectClient={(clientId) => setSelectedClientId(clientId)}
                    />
                  )}
                </SectionTabPanel>
                <SectionTabPanel value="cases-hub-files">
                  {lawyerData?.id && <AllCaseFilesList lawyerId={lawyerData.id} />}
                </SectionTabPanel>
              </SectionTabs>
            </div>
          )}

          {/* ===== İLANLAR & TEKLİFLER HUB ===== */}
          {(activeTab === "listings-hub" || activeTab === "listings-hub-offers") && (
            <div className="mt-3 md:mt-6">
              <SectionTabs
                items={[
                  { value: "listings-hub", label: "Dava İlanları", icon: <Gavel className="w-4 h-4" /> },
                  { value: "listings-hub-offers", label: "Tekliflerim", icon: <Send className="w-4 h-4" /> },
                ]}
                value={activeTab}
                onValueChange={(val) => setActiveTab(val)}
              >
                <SectionTabPanel value="listings-hub">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <CaseListingsPage embedded />
                  </Suspense>
                </SectionTabPanel>
                <SectionTabPanel value="listings-hub-offers">
                  <LawyerAppointmentsManager />
                </SectionTabPanel>
              </SectionTabs>
            </div>
          )}

          {/* ===== DOKÜMAN & ARAÇLAR HUB ===== */}
          {(activeTab.startsWith("tools-hub")) && (
            <div className="mt-3 md:mt-6">
              <SectionTabs
                items={[
                  { value: "tools-hub", label: "Dilekçe & Sözleşme", icon: <FileSignature className="w-4 h-4" /> },
                  { value: "tools-hub-research", label: "Emsal Karar", icon: <BookOpen className="w-4 h-4" /> },
                  { value: "tools-hub-academic", label: "Bilgi Notu", icon: <Scale className="w-4 h-4" /> },
                  { value: "tools-hub-mediation", label: "Arabuluculuk", icon: <Scale className="w-4 h-4" /> },
                  { value: "tools-hub-contract", label: "Sözleşme Analizi", icon: <FileText className="w-4 h-4" /> },
                  { value: "tools-hub-transcript", label: "Transkript", icon: <ShieldCheck className="w-4 h-4" /> },
                ]}
                value={activeTab === "tools-hub-docs" ? "tools-hub" : activeTab}
                onValueChange={(val) => setActiveTab(val)}
              >
                <SectionTabPanel value="tools-hub">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <DocumentGenerator embedded />
                  </Suspense>
                </SectionTabPanel>
                <SectionTabPanel value="tools-hub-research">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <LegalResearch embedded />
                  </Suspense>
                </SectionTabPanel>
                <SectionTabPanel value="tools-hub-academic">
                  <AcademicNoteModule />
                </SectionTabPanel>
                <SectionTabPanel value="tools-hub-mediation">
                  <MediationModule />
                </SectionTabPanel>
                <SectionTabPanel value="tools-hub-contract">
                  <ContractModule />
                </SectionTabPanel>
                <SectionTabPanel value="tools-hub-transcript">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <TranscriptVerification embedded />
                  </Suspense>
                </SectionTabPanel>
              </SectionTabs>
            </div>
          )}

          {activeTab === "finance" && (
            <div className="mt-3 md:mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Finans</CardTitle>
                  <CardDescription>Ödeme, kazanç ve komisyon detayları</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Brüt Kazanç</p>
                      <p className="text-2xl font-bold">{displayStats.monthlyEarnings.toLocaleString('tr-TR')} ₺</p>
                    </div>
                    <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Platform Kesintisi (%15)</p>
                      <p className="text-2xl font-bold">{displayStats.platformFee.toLocaleString('tr-TR')} ₺</p>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">Net Kazanç</p>
                      <p className="text-2xl font-bold">{displayStats.netEarnings.toLocaleString('tr-TR')} ₺</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

const LawyerDashboard = () => (
  <LawyerDashboardInner />
);

export default LawyerDashboard;

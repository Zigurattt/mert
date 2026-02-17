import { useState, useEffect } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  FileText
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
import ContractModule from "@/components/legal-tools/ContractModule";
// MediationModule moved to separate /arabuluculuk page

import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { DashboardTour } from "@/components/DashboardTour";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { TestModeProvider, useTestMode, MOCK_LAWYER_APPOINTMENTS } from "@/contexts/TestModeContext";
import { TestModeBanner } from "@/components/TestModeBanner";
import LawyerDemoPreview from "@/components/LawyerDemoPreview";
import { DemoNotice } from "@/components/DemoNotice";

const LawyerDashboardInner = () => {
const { user, loading } = useAuth();
  const { isTestMode } = useTestMode();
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
  const PLATFORM_FEE_RATE = 0.15; // %15 platform kesintisi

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
      // Fetch lawyer profile
      const { data: lawyerProfile, error: lawyerError } = await supabase
        .from('lawyers')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (lawyerError || !lawyerProfile) {
        console.log('Lawyer profile not found, user needs to complete profile');
        setLawyerData(null);
      } else {
        setLawyerData(lawyerProfile);
        
        // Fetch appointments for this lawyer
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
          
          // Bu ay tamamlanan randevulardan kazanç
          const monthlyEarnings = appointments
            .filter(a => {
              if (a.status !== 'completed') return false;
              const appointmentDate = new Date(a.appointment_date);
              return appointmentDate.getMonth() === currentMonth && 
                     appointmentDate.getFullYear() === currentYear;
            })
            .reduce((sum, apt) => sum + (apt.price || 0), 0);
          
          // Geçen ay tamamlanan randevulardan kazanç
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

        // Fetch services count for profile completion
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

  // Realtime: appointments changes for this lawyer
  useCaseRealtime({
    table: "appointments",
    filter: lawyerData?.id ? `lawyer_id=eq.${lawyerData.id}` : undefined,
    onChange: fetchLawyerData,
    enabled: !!lawyerData?.id,
  });

  // Realtime: lawyer_services changes
  useCaseRealtime({
    table: "lawyer_services",
    filter: lawyerData?.id ? `lawyer_id=eq.${lawyerData.id}` : undefined,
    onChange: fetchLawyerData,
    enabled: !!lawyerData?.id,
  });

  // Real-time in-app notifications
  useRealtimeNotifications(lawyerData?.id || null, "lawyer");

  // Test mode: override stats with mock data
  const displayStats = isTestMode ? {
    totalAppointments: MOCK_LAWYER_APPOINTMENTS.length,
    completedAppointments: MOCK_LAWYER_APPOINTMENTS.filter(a => a.status === "completed").length,
    pendingAppointments: MOCK_LAWYER_APPOINTMENTS.filter(a => a.status === "pending").length,
    monthlyEarnings: 8500,
    lastMonthEarnings: 6200,
    platformFee: 1275,
    netEarnings: 7225,
  } : dashboardStats;

  // Redirect to auth if not logged in - AFTER all hooks
  if (!loading && !user) {
    return <Navigate to="/giris-yap" replace />;
  }

  // Check if user is a lawyer by user_type metadata
  if (!loading && user && user.user_metadata?.user_type !== 'lawyer') {
    // If user is client, redirect to client dashboard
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

  // If no lawyer profile exists, show profile completion prompt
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
  const userEmail = user?.email || "";

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500";
      case "confirmed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Bekliyor";
      case "confirmed": return "Onaylandı";
      case "cancelled": return "İptal";
      default: return "Bilinmiyor";
    }
  };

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
        {/* Test Mode Banner */}
        <div className="mb-4">
          <TestModeBanner />
        </div>
        <DemoNotice />

        {/* Dashboard Header */}
        <div className="mb-4 md:mb-8 text-center md:text-left" data-tour="lawyer-welcome">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-1">
            Avukat Paneli
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Hoş geldin, {userName} <span className="text-xs font-normal text-amber-500">(Demo)</span>
          </p>
        </div>

        {/* Quick Stats */}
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

        {/* Main Dashboard Tabs - Hidden since navigation moved to sidebar */}
        <div className="hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Genel Bakış</TabsTrigger>
            <TabsTrigger value="appointments">Randevular</TabsTrigger>
            <TabsTrigger value="services">Hizmetler</TabsTrigger>
            <TabsTrigger value="calendar">Takvim</TabsTrigger>
            <TabsTrigger value="google-cal">Google Takvim</TabsTrigger>
            <TabsTrigger value="profile">Profil</TabsTrigger>
          </TabsList>
        </Tabs>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "overview" && (
            <div className="mt-3 md:mt-6 space-y-3 md:space-y-6">
            {/* Profile Completion Gauge */}
            <div data-tour="lawyer-profile-completion">
              <LawyerProfileCompletion lawyerData={lawyerData} servicesCount={servicesCount} />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-6">
              {/* Yeni Talepler */}
              <Card>
                <CardHeader className="p-3 sm:p-4 md:p-6">
                  <CardTitle className="text-base sm:text-lg font-semibold">Yeni Talepler</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    En son 3 danışmanlık talebi
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 md:p-6 pt-0 space-y-2 md:space-y-3">
                  <div className="flex items-center justify-between p-2 sm:p-3 border rounded-lg">
                    <div className="min-w-0 flex-1 mr-2">
                      <p className="font-medium text-foreground text-xs sm:text-sm truncate">Ticaret Hukuku</p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">İzmir</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white text-[10px] sm:text-xs px-2 sm:px-3 h-7 sm:h-8 shrink-0">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-2 sm:p-3 border rounded-lg">
                    <div className="min-w-0 flex-1 mr-2">
                      <p className="font-medium text-foreground text-xs sm:text-sm truncate">İş Hukuku</p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">Ankara</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white text-[10px] sm:text-xs px-2 sm:px-3 h-7 sm:h-8 shrink-0">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-2 sm:p-3 border rounded-lg">
                    <div className="min-w-0 flex-1 mr-2">
                      <p className="font-medium text-foreground text-xs sm:text-sm truncate">Ceza Hukuku</p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">İstanbul</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white text-[10px] sm:text-xs px-2 sm:px-3 h-7 sm:h-8 shrink-0">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <Button variant="ghost" className="w-full text-primary hover:text-primary/90 text-xs sm:text-sm h-8">
                      Tüm Talepleri Gör →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Aylık Performans ve Gelir Özeti */}
              <Card>
                <CardHeader className="p-3 sm:p-4 md:p-6">
                  <CardTitle className="text-base sm:text-lg font-semibold">Aylık Performans</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Finansal performansınız
                  </CardDescription>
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
                      <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">
                        Geçen ay verisi yok
                      </p>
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

              {/* Talep İstatistikleri */}
              <Card>
                <CardHeader className="p-3 sm:p-4 md:p-6">
                  <CardTitle className="text-base sm:text-lg font-semibold">Talep İstatistikleri</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Bu ay gelen taleplerin dağılımı
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
                  <div className="space-y-3">
                    <div className="flex items-end justify-around h-24 sm:h-32 md:h-40 px-1">
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/80 rounded-t-md mb-1" style={{height: '30px', width: '16px'}}></div>
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground">Aile</span>
                        <span className="text-[8px] sm:text-[10px] font-medium">7</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/90 rounded-t-md mb-1" style={{height: '50px', width: '16px'}}></div>
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground">Ticaret</span>
                        <span className="text-[8px] sm:text-[10px] font-medium">14</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/70 rounded-t-md mb-1" style={{height: '25px', width: '16px'}}></div>
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground">Ceza</span>
                        <span className="text-[8px] sm:text-[10px] font-medium">7</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground rounded-t-md mb-1" style={{height: '65px', width: '16px'}}></div>
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground">İş</span>
                        <span className="text-[8px] sm:text-[10px] font-medium">21</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/60 rounded-t-md mb-1" style={{height: '18px', width: '16px'}}></div>
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground">Miras</span>
                        <span className="text-[8px] sm:text-[10px] font-medium">5</span>
                      </div>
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

          {activeTab === "clients" && (
            <div className="mt-3 md:mt-6">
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
            </div>
          )}

          {activeTab === "availability" && (
            <div className="mt-3 md:mt-6">
              <LawyerAvailabilityManager />
            </div>
          )}

          {activeTab === "services" && (
            <div className="mt-3 md:mt-6">
              <LawyerServicesManager />
            </div>
          )}

          {activeTab === "calendar" && (
            <div className="mt-3 md:mt-6">
              <LawyerCalendar />
            </div>
          )}

          {activeTab === "google-cal" && (
            <div className="mt-3 md:mt-6">
              <GoogleCalendarIntegration />
            </div>
          )}

          {activeTab === "profile" && (
            <div className="mt-3 md:mt-6">
              <LawyerProfileForm />
            </div>
          )}

          {activeTab === "documents" && (
            <div className="mt-3 md:mt-6">
              <LawyerPendingDocuments />
            </div>
          )}

          {activeTab === "all-files" && lawyerData?.id && (
            <div className="mt-3 md:mt-6">
              <AllCaseFilesList lawyerId={lawyerData.id} />
            </div>
          )}


          {activeTab === "help" && (
            <div className="mt-3 md:mt-6">
              <HelpCenter />
            </div>
          )}

          {activeTab === "academic-notes" && (
            <div className="mt-3 md:mt-6">
              <AcademicNoteModule />
            </div>
          )}

          {activeTab === "contract-analysis" && (
            <div className="mt-3 md:mt-6">
              <ContractModule />
            </div>
          )}

          {activeTab === "demo-preview" && (
            <div className="mt-3 md:mt-6">
              <LawyerDemoPreview />
            </div>
          )}

          {activeTab === "meetings" && lawyerData?.id && (
            <div className="mt-3 md:mt-6">
              <MeetingsPanel
                userRole="lawyer"
                userId={lawyerData.id}
                displayName={lawyerData?.name || "Avukat"}
              />
            </div>
          )}

          {activeTab === "mediation" && (
            <div className="mt-3 md:mt-6">
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">Arabuluculuk artık ayrı bir sayfada.</p>
                <a href="/arabuluculuk" className="text-primary hover:underline">Arabuluculuk Sayfasına Git →</a>
              </div>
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
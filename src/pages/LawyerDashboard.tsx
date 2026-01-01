import { useState, useEffect } from "react";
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
import LawyerPendingDocuments from "@/components/LawyerPendingDocuments";
import { WorkflowDeadlineAlert } from "@/components/WorkflowDeadlineAlert";
import { AllCaseFilesList } from "@/components/lawyer-case-files/AllCaseFilesList";
import { LawyerProfileCompletion } from "@/components/LawyerProfileCompletion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";

const LawyerDashboard = () => {
const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [lawyerData, setLawyerData] = useState<any>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalAppointments: 0,
    completedAppointments: 0,
    pendingAppointments: 0,
    monthlyEarnings: "0₺",
  });
  const [servicesCount, setServicesCount] = useState(0);
  const [isLoadingData, setIsLoadingData] = useState(true);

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
          const totalAppointments = appointments.length;
          const completedAppointments = appointments.filter(a => a.status === 'completed').length;
          const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
          const monthlyEarnings = appointments
            .filter(a => a.status === 'completed')
            .reduce((sum, apt) => sum + (apt.price || 0), 0);
          
          setDashboardStats({
            totalAppointments,
            completedAppointments,
            pendingAppointments,
            monthlyEarnings: `${monthlyEarnings.toLocaleString('tr-TR')}₺`,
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
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        {/* Workflow Deadline Alert - Always visible */}
        <WorkflowDeadlineAlert userType="lawyer" />
        <div className="flex min-h-screen w-full">
          <LawyerSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="flex-1 flex flex-col">
            <div className="container mx-auto px-4 py-8 flex-1">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Panel
          </h1>
          <p className="text-lg text-muted-foreground">
            Hoş geldin, Sayın {userName}!
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Toplam Randevu</p>
                  <p className="text-2xl font-bold">{dashboardStats.totalAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Tamamlanan</p>
                  <p className="text-2xl font-bold">{dashboardStats.completedAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Bekleyen</p>
                  <p className="text-2xl font-bold">{dashboardStats.pendingAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Aylık Kazanç</p>
                  <p className="text-2xl font-bold">{dashboardStats.monthlyEarnings}</p>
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
            <div className="mt-6 space-y-6">
            {/* Profile Completion Gauge */}
            <LawyerProfileCompletion lawyerData={lawyerData} servicesCount={servicesCount} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Yeni Talepler */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Yeni Talepler</CardTitle>
                  <CardDescription>
                    Size ulaşan en son 3 danışmanlık talebi.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">Ticaret Hukuku</p>
                      <p className="text-sm text-muted-foreground">İzmir</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">İş Hukuku</p>
                      <p className="text-sm text-muted-foreground">Ankara</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <div>
                      <p className="font-medium text-foreground">Ceza Hukuku</p>
                      <p className="text-sm text-muted-foreground">İstanbul</p>
                    </div>
                    <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-white">
                      Görüntüle
                    </Button>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <Button variant="ghost" className="w-full text-primary hover:text-primary/90">
                      Tüm Talepleri Gör →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Aylık Performans ve Gelir Özeti */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Aylık Performans ve Gelir Özeti</CardTitle>
                  <CardDescription>
                    Bu aykı finansal performansınızın dökümü.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground mb-1">Bu Aykı Brüt Gelir</p>
                    <p className="text-4xl font-bold text-foreground">45.000 TL</p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <span className="mr-1">↗</span>
                      Geçen aya göre %12.5 artış
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-muted-foreground">Tamamlanan İş</p>
                      <p className="text-2xl font-bold">8</p>
                    </div>
                    
                    <div className="text-center p-4 bg-red-50 dark:bg-red-950/20 rounded-lg">
                      <div className="w-8 h-8 bg-red-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <CreditCard className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-muted-foreground">Platform Kesintisi</p>
                      <p className="text-2xl font-bold">6.750 TL</p>
                    </div>
                    
                    <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                      <div className="w-8 h-8 bg-green-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm text-muted-foreground">Net Gelir</p>
                      <p className="text-2xl font-bold">38.250 TL</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              <QuickActions onTabChange={setActiveTab} activeTab={activeTab} />

              {/* Talep İstatistikleri */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Talep İstatistikleri</CardTitle>
                  <CardDescription>
                    Bu ay uzmanlık alanına göre gelen taleplerin dağılımı.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-end justify-between h-48">
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/80 rounded-t-md mb-2" style={{height: '60px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Aile H.</span>
                        <span className="text-xs font-medium">7</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/90 rounded-t-md mb-2" style={{height: '90px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Ticaret</span>
                        <span className="text-xs font-medium">14</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/70 rounded-t-md mb-2" style={{height: '45px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Ceza</span>
                        <span className="text-xs font-medium">7</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground rounded-t-md mb-2" style={{height: '120px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">İş</span>
                        <span className="text-xs font-medium">21</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="bg-foreground/60 rounded-t-md mb-2" style={{height: '30px', width: '32px'}}></div>
                        <span className="text-xs text-muted-foreground">Miras</span>
                        <span className="text-xs font-medium">5</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            </div>
          )}

          {activeTab === "appointments" && (
            <div className="mt-6">
              <LawyerAppointmentsManager />
            </div>
          )}

          {activeTab === "clients" && (
            <div className="mt-6">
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
            <div className="mt-6">
              <LawyerAvailabilityManager />
            </div>
          )}

          {activeTab === "services" && (
            <div className="mt-6">
              <LawyerServicesManager />
            </div>
          )}

          {activeTab === "calendar" && (
            <div className="mt-6">
              <LawyerCalendar />
            </div>
          )}

          {activeTab === "google-cal" && (
            <div className="mt-6">
              <GoogleCalendarIntegration />
            </div>
          )}

          {activeTab === "profile" && (
            <div className="mt-6">
              <LawyerProfileForm />
            </div>
          )}

          {activeTab === "documents" && (
            <div className="mt-6">
              <LawyerPendingDocuments />
            </div>
          )}

          {activeTab === "all-files" && lawyerData?.id && (
            <div className="mt-6">
              <AllCaseFilesList lawyerId={lawyerData.id} />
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

export default LawyerDashboard;
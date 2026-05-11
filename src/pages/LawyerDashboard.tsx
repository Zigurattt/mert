import { useState, useEffect, lazy, Suspense } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import LawyerGraduationDocUpload from "@/components/LawyerGraduationDocUpload";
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
  CalendarCheck,
  Zap,
  CalendarClock,
  ListTodo,
  StickyNote,
  History,
  Mic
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
import LawyerMobileBottomTab from "@/components/lawyer/LawyerMobileBottomTab";
import { LawyerClientsGrid } from "@/components/LawyerClientsGrid";
import { LawyerPairingPanel } from "@/components/pairing/LawyerPairingPanel";
import { usePairingAutoConsume } from "@/hooks/usePairingAutoConsume";
import { LawyerMessagesPanel } from "@/components/LawyerMessagesPanel";
import { ClientFullDetailView } from "@/components/lawyer-clients/ClientFullDetailView";
import { MeetingsPanel } from "@/components/MeetingsPanel";
import LawyerPendingDocuments from "@/components/LawyerPendingDocuments";
import { HelpCenter } from "@/components/HelpCenter";

import { AllCaseFilesList } from "@/components/lawyer-case-files/AllCaseFilesList";
import HearingsDeadlinesTab from "@/components/cases-hub/HearingsDeadlinesTab";
import TasksTab from "@/components/cases-hub/TasksTab";
import NotesTab from "@/components/cases-hub/NotesTab";
import TimelineTab from "@/components/cases-hub/TimelineTab";
import BackendMigrationCard from "@/components/cases-hub/BackendMigrationCard";
import CaseContextSwitcher from "@/components/cases-hub/CaseContextSwitcher";
import { LawyerDashboardOverview } from "@/components/LawyerDashboardOverview";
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
import { DemoModeRibbon } from "@/components/DemoModeRibbon";
import { MFASetupModal } from "@/components/MFASetupModal";
import { MFAVerificationGate } from "@/components/MFAVerificationGate";
import { useMFAStatus } from "@/hooks/useMFAStatus";

import LawyerFinancialProfile from "@/components/LawyerFinancialProfile";
import LawyerSubscriptionPanel from "@/components/LawyerSubscriptionPanel";
import LawyerPayoutPanel from "@/components/LawyerPayoutPanel";
// Faz 3: LawyerUrgentRequestsPanel & LawyerEmergencyToggle import'ları TBB uyumu için kaldırıldı
import LawyerPaymentPlanProposalsPanel from "@/components/payment/LawyerPaymentPlanProposalsPanel";
import LawyerStrategySessionsPanel from "@/components/payment/LawyerStrategySessionsPanel";

// Lazy load embedded page components
const CaseListingsPage = lazy(() => import("@/pages/LawyerIncomingRequests"));
const LawyerMyCasesEmbedded = lazy(() => import("@/pages/LawyerMyCases"));
const LegalResearch = lazy(() => import("@/pages/LegalResearch"));
const DocumentGenerator = lazy(() => import("@/pages/DocumentGenerator"));
const TranscriptVerification = lazy(() => import("@/pages/TranscriptVerification"));
const HearingTranscriber = lazy(() => import("@/components/hearing/HearingTranscriber"));
const SettingsPage = lazy(() => import("@/pages/Settings"));

const EmbeddedLoader = () => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
  </div>
);

const LawyerDashboardInner = () => {
  const { user, loading, signOut } = useAuth();
  // Realtime pairing notifications (also re-fires LawyerClientsGrid via key change)
  const { latestPairing } = usePairingAutoConsume({ userId: user?.id, role: "lawyer" });
  const { isTestMode, toggleTestMode } = useTestMode();
  const [activeTab, setActiveTab] = useState("overview");
  const [lawyerData, setLawyerData] = useState<any>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(() => {
    try { return sessionStorage.getItem("lawyer:selectedClientId") || null; } catch { return null; }
  });
  const [hubAppointmentId, setHubAppointmentId] = useState<string | "all">("all");
  const [mfaSetupDone, setMfaSetupDone] = useState(false);
  const [showMFAForDemoExit, setShowMFAForDemoExit] = useState(false);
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

  // MFA status for lawyer (mandatory)
  const mfaStatus = useMFAStatus(user);

  // Listen for tab switch events from profile completion component
  useEffect(() => {
    const handleSwitchTab = (event: CustomEvent) => {
      const detail = event.detail;
      const next =
        typeof detail === "string"
          ? detail
          : detail && typeof detail === "object" && typeof detail.tab === "string"
            ? detail.tab
            : null;
      if (next) setActiveTab(next);
      // İsteğe bağlı: belirli bir müvekkilin 360°'ına aç
      if (detail && typeof detail === "object" && typeof detail.clientId === "string") {
        setSelectedClientId(detail.clientId);
      }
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
          .reduce((sum, apt) => sum + (apt.lawyer_net_amount || 0), 0);
          
          const lastMonthEarnings = appointments
            .filter(a => {
              if (a.status !== 'completed') return false;
              const appointmentDate = new Date(a.appointment_date);
              return appointmentDate.getMonth() === lastMonth && 
                     appointmentDate.getFullYear() === lastMonthYear;
            })
            .reduce((sum, apt) => sum + (apt.lawyer_net_amount || 0), 0);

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

  // Handler: intercept demo toggle-off → require MFA first
  const handleDemoToggle = () => {
    if (isTestMode) {
      // Trying to exit demo mode → check MFA
      if (mfaStatus.state === "verified") {
        toggleTestMode(); // MFA already done, allow exit
      } else {
        setShowMFAForDemoExit(true); // Show MFA prompt
      }
    } else {
      toggleTestMode(); // Turning demo ON is always allowed
    }
  };

  const handleMFADemoExitSuccess = () => {
    setShowMFAForDemoExit(false);
    mfaStatus.refresh();
    toggleTestMode(); // Now exit demo mode
  };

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

  // ---- MFA Gate for Lawyers (MANDATORY) ----
  // Show MFA setup if not enrolled yet (and not in test mode)
  if (!isTestMode && user && mfaStatus.state === "not_enrolled") {
    return (
      <MFASetupModal
        open={true}
        mandatory={true}
        userType="lawyer"
        onSuccess={() => mfaStatus.refresh()}
      />
    );
  }

  // Show MFA verification challenge if factor exists but AAL < 2
  if (!isTestMode && user && mfaStatus.state === "needs_challenge" && mfaStatus.factorId) {
    return (
      <MFAVerificationGate
        factorId={mfaStatus.factorId}
        userEmail={user.email}
        userType="lawyer"
        onSuccess={() => mfaStatus.refresh()}
        onSignOut={signOut}
      />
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
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div className="hidden md:block">
            <LawyerSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-2 sm:px-4 md:px-6 py-3 sm:py-4 flex-1 max-w-full pb-24 lg:pb-4">
        <DemoModeRibbon onExit={handleDemoToggle} />
        {/* Dashboard Header — compact per-tab title */}
        {(() => {
          const tabMeta: Record<string, { title: string; description: string }> = {
            overview: { title: `Hoş geldin, ${userName}`, description: "Avukat panelinize genel bir bakış" },
            appointments: { title: "Randevular", description: "Danışmanlık randevularınızı takip edin ve yönetin" },
            "appointments-hub": { title: "Görüşmelerim", description: "Aktif ve geçmiş görüşmelerinizi buradan yönetin" },
            "appointments-hub-calendar": { title: "Takvim", description: "Randevu takviminizi görüntüleyin ve düzenleyin" },
            "appointments-hub-gcal": { title: "Google Takvim", description: "Google Takvim entegrasyonunuzu yönetin" },
            "appointments-hub-availability": { title: "Müsaitlik Ayarları", description: "Çalışma saatlerinizi ve müsaitliğinizi düzenleyin" },
            // ===== Workspace (yeni IA) =====
            "workspace-clients": { title: "Müvekkillerim", description: "Müvekkillerinizi seçin ve 360° görünüme erişin" },
            "workspace-cases": { title: "Davalar & Dosyalar", description: "Müvekkilden bağımsız tüm dava dosyalarınız" },
            "workspace-hearings": { title: "Duruşmalar & Süreler", description: "Yaklaşan duruşmalar ve hak düşürücü süreler" },
            "workspace-services": { title: "Hizmet Kataloğum", description: "Sunduğunuz hukuki hizmetleri düzenleyin ve fiyatlandırın" },
            // Eski cases-hub-* alias'ları (geriye dönük uyum)
            "cases-hub": { title: "Müvekkillerim", description: "Müvekkillerinizi seçin ve 360° görünüme erişin" },
            "cases-hub-clients": { title: "Müvekkillerim", description: "Müvekkillerinizi seçin ve 360° görünüme erişin" },
            "cases-hub-files": { title: "Davalar & Dosyalar", description: "Tüm dava dosyalarınıza buradan erişin" },
            "cases-hub-hearings": { title: "Duruşmalar & Süreler", description: "Yaklaşan duruşmalar ve hak düşürücü süreler" },
            "cases-hub-tasks": { title: "Görevler", description: "Dava bazlı yapılacaklar listesi" },
            "cases-hub-notes": { title: "Notlar", description: "Dava özelinde özel notlarınız" },
            "cases-hub-timeline": { title: "Zaman Çizelgesi", description: "Dava süreçlerinizin kronolojik özeti" },
            "listings-hub": { title: "Danışmanlık Talepleri", description: "Yeni talepleri inceleyin ve ön değerlendirmenizi gönderin" },
            "listings-hub-offers": { title: "Ön Değerlendirmelerim", description: "Gönderdiğiniz ön değerlendirmelerin durumunu takip edin" },
            "listings-hub-strategy": { title: "Stratejik Görüşmeler", description: "Aktif strateji görüşmelerinizi yönetin" },
            "listings-hub-plans": { title: "Plan Önerileri", description: "Müvekkillere sunduğunuz ödeme plan teklifleri" },
            "tools-hub": { title: "Dilekçe & Sözleşme", description: "UYAP uyumlu dilekçe ve sözleşme taslakları oluşturun" },
            "tools-hub-docs": { title: "Dilekçe & Sözleşme", description: "UYAP uyumlu dilekçe ve sözleşme taslakları oluşturun" },
            "tools-hub-research": { title: "Emsal Karar Arama", description: "Mahkeme kararlarını ve içtihatları arayın" },
            "tools-hub-academic": { title: "Akademik Bilgi Notu", description: "Hukuki konularda akademik notlar oluşturun" },
            "tools-hub-mediation": { title: "Arabuluculuk", description: "Arabuluculuk süreçlerinizi yönetin" },
            "tools-hub-contract": { title: "Sözleşme Analizi", description: "Sözleşmeleri AI destekli analiz edin ve risk değerlendirmesi yapın" },
            "tools-hub-transcript": { title: "Transkript Doğrulama", description: "Görüşme transkriptlerini doğrulayın ve arşivleyin" },
            "tools-hub-hearing": { title: "Duruşma Dinleyici", description: "Canlı Türkçe transkripsiyon — konuşmacıyı işaretle, AI özet ve PDF çıkarın" },
            clients: { title: "Mesajlar", description: "Müvekkillerinizle güvenli mesajlaşın" },
            finance: { title: "Finans", description: "Kazanç, kesinti ve ödeme geçmişinizi görüntüleyin" },
            "finance-payouts": { title: "Haftalık Hakediş", description: "Cuma günleri otomatik IBAN transferleriniz" },
            "finance-kyc": { title: "KYC / Finansal Profil", description: "IBAN, vergi ve şirket bilgilerinizi güvenle kaydedin" },
            "finance-subscription": { title: "Abonelik & Paketler", description: "Mevcut planınızı yönetin ve yükseltme yapın" },
            services: { title: "Hizmetlerim", description: "Sunduğunuz hukuki hizmetleri düzenleyin ve fiyatlandırın" },
            documents: { title: "Zorunlu Belgeler", description: "Platform tarafından istenen belgeleri yükleyin ve yönetin" },
            profile: { title: "Profil & Büro", description: "Profil bilgileriniz, hukuk büronuz ve zorunlu belgelerinizi tek yerden yönetin" },
            settings: { title: "Hesap Ayarları", description: "Güvenlik, bildirim ve hesap tercihlerinizi yönetin" },
            help: { title: "Yardım Merkezi", description: "Sıkça sorulan sorular ve destek rehberine ulaşın" },
            calendar: { title: "Takvim", description: "Randevu takviminizi görüntüleyin ve düzenleyin" },
            "google-cal": { title: "Google Takvim", description: "Google Takvim entegrasyonunuzu yönetin" },
            availability: { title: "Müsaitlik", description: "Çalışma saatlerinizi ve müsaitliğinizi düzenleyin" },
          };
          const meta = tabMeta[activeTab] ?? { title: "Avukat Paneli", description: "Panelinizdeki içerikleri yönetin" };
          return (
            <div className="mb-3 md:mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h1
                  className="text-lg sm:text-xl font-semibold text-foreground leading-tight truncate"
                  title={meta.description}
                >
                  {meta.title}
                </h1>
                <p className="text-[11px] text-muted-foreground mt-0.5 hidden sm:block truncate">
                  {meta.description}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {/* Faz 3: Acil nöbet toggle TBB doğrudan yönlendirme yasağı uyumu için kaldırıldı */}
                <button
                  onClick={handleDemoToggle}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all flex-shrink-0 h-7 ${
                    isTestMode
                      ? "bg-primary/10 text-primary border-primary/30"
                      : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                  {isTestMode ? "Demo" : "Demo Modu"}
                </button>
              </div>
            </div>
          );
        })()}

        {/* Tab Content */}
        <div>
          {activeTab === "overview" && (
            <div className="mt-3 md:mt-6">
              <LawyerDashboardOverview
                lawyerData={lawyerData}
                displayStats={displayStats}
                servicesCount={servicesCount}
                onTabChange={setActiveTab}
              />
            </div>
          )}

          {activeTab === "appointments" && (
            <div className="mt-3 md:mt-6">
              <LawyerAppointmentsManager />
            </div>
          )}

          {/* ===== RANDEVULAR HUB ===== (Faz 3: 'Acil Talepler' sekmesi kaldırıldı) */}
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

          {(activeTab === "profile" || activeTab === "documents") && (
            <div className="mt-3 md:mt-6">
              <Tabs defaultValue={activeTab === "documents" ? "uyap" : "info"}>
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="info" className="text-xs sm:text-sm">
                    <User className="w-3.5 h-3.5 mr-1.5" />
                    Profil Bilgileri
                  </TabsTrigger>
                  <TabsTrigger value="uyap" className="text-xs sm:text-sm">
                    <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                    UYAP Belgeleri
                  </TabsTrigger>
                  <TabsTrigger value="diploma" className="text-xs sm:text-sm">
                    <FileText className="w-3.5 h-3.5 mr-1.5" />
                    Diploma & Mezuniyet
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="space-y-4">
                  <LawyerProfileForm />
                </TabsContent>
                <TabsContent value="uyap" className="space-y-4">
                  <LawyerPendingDocuments />
                </TabsContent>
                <TabsContent value="diploma" className="space-y-4">
                  {lawyerData?.id && <LawyerGraduationDocUpload lawyerId={lawyerData.id} />}
                </TabsContent>
              </Tabs>
            </div>
          )}

          {activeTab === "help" && (
            <div className="mt-3 md:mt-6"><HelpCenter /></div>
          )}

          {activeTab === "clients" && (
            <div className="mt-3 md:mt-6"><LawyerMessagesPanel /></div>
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

          {/* ===== İŞ AKIŞI HUB (Workspace — yeni IA) ===== */}
          {(() => {
            // Eski cases-hub-* keylerini workspace-* karşılığına remap et
            const aliasMap: Record<string, string> = {
              "cases-hub": "workspace-clients",
              "cases-hub-clients": "workspace-clients",
              "cases-hub-files": "workspace-cases",
              "cases-hub-hearings": "workspace-hearings",
              "cases-hub-tasks": "workspace-hearings",
              "cases-hub-notes": "workspace-hearings",
              "cases-hub-timeline": "workspace-hearings",
            };
            const wsTab = aliasMap[activeTab] ?? activeTab;
            const isWorkspace =
              wsTab === "workspace-clients" ||
              wsTab === "workspace-cases" ||
              wsTab === "workspace-hearings" ||
              wsTab === "workspace-services";
            if (!isWorkspace) return null;

            return (
              <div className="mt-3 md:mt-6">
                <SectionTabs
                  items={[
                    { value: "workspace-clients", label: "Müvekkillerim", icon: <Users className="w-4 h-4" /> },
                    { value: "workspace-cases", label: "Davalar & Dosyalar", icon: <FolderOpen className="w-4 h-4" /> },
                    { value: "workspace-hearings", label: "Duruşmalar & Süreler", icon: <CalendarClock className="w-4 h-4" /> },
                    { value: "workspace-services", label: "Hizmet Kataloğum", icon: <Briefcase className="w-4 h-4" /> },
                  ]}
                  value={wsTab}
                  onValueChange={(val) => setActiveTab(val)}
                >
                  <SectionTabPanel value="workspace-clients">
                    {selectedClientId ? (
                      <ClientFullDetailView
                        clientId={selectedClientId}
                        lawyerId={lawyerData?.id}
                        isDemo={isTestMode}
                        onBack={() => {
                          try { sessionStorage.removeItem("lawyer:selectedClientId"); } catch {}
                          setSelectedClientId(null);
                        }}
                      />
                    ) : (
                      <div className="space-y-6">
                        <LawyerPairingPanel
                          onPairingCreated={() => setActiveTab("workspace-clients")}
                        />
                        <LawyerClientsGrid
                          key={`clients-${latestPairing?.pairing_id ?? "init"}`}
                          lawyerId={lawyerData?.id}
                          onSelectClient={(clientId) => {
                            try { sessionStorage.setItem("lawyer:selectedClientId", clientId); } catch {}
                            setSelectedClientId(clientId);
                          }}
                        />
                      </div>
                    )}
                  </SectionTabPanel>
                  <SectionTabPanel value="workspace-cases">
                    <div className="space-y-6">
                      <Suspense fallback={<EmbeddedLoader />}>
                        <LawyerMyCasesEmbedded embedded embeddedLawyerId={lawyerData?.id} />
                      </Suspense>
                      {lawyerData?.id && <AllCaseFilesList lawyerId={lawyerData.id} />}
                    </div>
                  </SectionTabPanel>
                  <SectionTabPanel value="workspace-hearings">
                    <div className="space-y-4">
                      <BackendMigrationCard />
                      <CaseContextSwitcher viewerRole="lawyer" value={hubAppointmentId} onChange={setHubAppointmentId} />
                      <Tabs defaultValue="hearings" className="w-full">
                        <TabsList className="grid grid-cols-4 w-full">
                          <TabsTrigger value="hearings" className="text-xs sm:text-sm">
                            <CalendarClock className="h-3.5 w-3.5 mr-1.5" /> Duruşmalar
                          </TabsTrigger>
                          <TabsTrigger value="tasks" className="text-xs sm:text-sm">
                            <ListTodo className="h-3.5 w-3.5 mr-1.5" /> Görevler
                          </TabsTrigger>
                          <TabsTrigger value="notes" className="text-xs sm:text-sm">
                            <StickyNote className="h-3.5 w-3.5 mr-1.5" /> Notlar
                          </TabsTrigger>
                          <TabsTrigger value="timeline" className="text-xs sm:text-sm">
                            <History className="h-3.5 w-3.5 mr-1.5" /> Zaman Çizelgesi
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent value="hearings" className="mt-4">
                          <HearingsDeadlinesTab viewerRole="lawyer" appointmentId={hubAppointmentId} />
                        </TabsContent>
                        <TabsContent value="tasks" className="mt-4">
                          <TasksTab viewerRole="lawyer" appointmentId={hubAppointmentId} />
                        </TabsContent>
                        <TabsContent value="notes" className="mt-4">
                          <NotesTab viewerRole="lawyer" appointmentId={hubAppointmentId} />
                        </TabsContent>
                        <TabsContent value="timeline" className="mt-4">
                          <TimelineTab viewerRole="lawyer" appointmentId={hubAppointmentId} />
                        </TabsContent>
                      </Tabs>
                    </div>
                  </SectionTabPanel>
                  <SectionTabPanel value="workspace-services">
                    <LawyerServicesManager />
                  </SectionTabPanel>
                </SectionTabs>
              </div>
            );
          })()}

          {/* ===== İLANLAR & TEKLİFLER HUB ===== */}
          {(activeTab === "listings-hub" || activeTab === "listings-hub-offers" || activeTab === "listings-hub-plans" || activeTab === "listings-hub-strategy") && (
            <div className="mt-3 md:mt-6">
              <SectionTabs
                items={[
                  { value: "listings-hub", label: "Dava İlanları", icon: <Gavel className="w-4 h-4" /> },
                  { value: "listings-hub-offers", label: "Tekliflerim", icon: <Send className="w-4 h-4" /> },
                  { value: "listings-hub-strategy", label: "Strateji Görüşmeleri", icon: <Scale className="w-4 h-4" /> },
                  { value: "listings-hub-plans", label: "Plan Önerileri", icon: <CreditCard className="w-4 h-4" /> },
                ]}
                value={activeTab}
                onValueChange={(val) => setActiveTab(val)}
              >
                <SectionTabPanel value="listings-hub">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <CaseListingsPage />
                  </Suspense>
                </SectionTabPanel>
                <SectionTabPanel value="listings-hub-offers">
                  <LawyerAppointmentsManager />
                </SectionTabPanel>
                <SectionTabPanel value="listings-hub-strategy">
                  <LawyerStrategySessionsPanel />
                </SectionTabPanel>
                <SectionTabPanel value="listings-hub-plans">
                  <LawyerPaymentPlanProposalsPanel />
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
                  { value: "tools-hub-hearing", label: "Duruşma Dinleyici", icon: <Mic className="w-4 h-4" /> },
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
                <SectionTabPanel value="tools-hub-hearing">
                  <Suspense fallback={<EmbeddedLoader />}>
                    <HearingTranscriber />
                  </Suspense>
                </SectionTabPanel>
              </SectionTabs>
            </div>
          )}

          {(activeTab === "finance" || activeTab === "finance-payouts" || activeTab === "finance-kyc" || activeTab === "finance-subscription") && (
            <div className="mt-3 md:mt-6">
              <SectionTabs
                items={[
                  { value: "finance", label: "Gelir & Kazanç", icon: <CreditCard className="w-4 h-4" /> },
                  { value: "finance-payouts", label: "Haftalık Hakediş", icon: <Send className="w-4 h-4" /> },
                  { value: "finance-kyc", label: "KYC / Finansal Profil", icon: <ShieldCheck className="w-4 h-4" /> },
                  { value: "finance-subscription", label: "Abonelik", icon: <Zap className="w-4 h-4" /> },
                ]}
                value={activeTab}
                onValueChange={(val) => setActiveTab(val)}
              >
                <SectionTabPanel value="finance">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg font-semibold">Aylık Finans Özeti</CardTitle>
                      <CardDescription>Bu ayki tahsilat, net kazanç ve yazılım hizmet bedeli detayları</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">Brüt Kazanç</p>
                          <p className="text-2xl font-bold text-foreground">{displayStats.monthlyEarnings.toLocaleString('tr-TR')} ₺</p>
                        </div>
                        <div className="p-4 bg-destructive/5 border border-destructive/20 rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">Platform Kesintisi (%6)</p>
                          <p className="text-2xl font-bold text-destructive">{displayStats.platformFee.toLocaleString('tr-TR')} ₺</p>
                        </div>
                        <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg text-center">
                          <p className="text-sm text-muted-foreground">Net Kazanç</p>
                          <p className="text-2xl font-bold text-primary">{displayStats.netEarnings.toLocaleString('tr-TR')} ₺</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </SectionTabPanel>
                <SectionTabPanel value="finance-payouts">
                  <LawyerPayoutPanel />
                </SectionTabPanel>
                <SectionTabPanel value="finance-kyc">
                  {lawyerData?.id && <LawyerFinancialProfile lawyerId={lawyerData.id} />}
                </SectionTabPanel>
                <SectionTabPanel value="finance-subscription">
                  {lawyerData?.id && <LawyerSubscriptionPanel lawyerId={lawyerData.id} />}
                </SectionTabPanel>
              </SectionTabs>
            </div>
          )}
        </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>

      {/* MFA prompt when trying to exit demo mode */}
      {showMFAForDemoExit && mfaStatus.state === "not_enrolled" && (
        <MFASetupModal
          open={true}
          mandatory={false}
          userType="lawyer"
          onClose={() => setShowMFAForDemoExit(false)}
          onSuccess={handleMFADemoExitSuccess}
        />
      )}
      {showMFAForDemoExit && mfaStatus.state === "needs_challenge" && mfaStatus.factorId && (
        <MFAVerificationGate
          factorId={mfaStatus.factorId}
          userEmail={user?.email}
          userType="lawyer"
          onSuccess={handleMFADemoExitSuccess}
          onSignOut={() => setShowMFAForDemoExit(false)}
        />
      )}
      <LawyerMobileBottomTab activeTab={activeTab} setActiveTab={setActiveTab} />
    </MeshGradientBackground>
  );
};

const LawyerDashboard = () => (
  <LawyerDashboardInner />
);

export default LawyerDashboard;

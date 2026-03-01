import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search, Calendar, Clock, MessageSquare, Briefcase, AlertTriangle,
  CheckCircle, ArrowRight, Plus, CreditCard, FileText, Bell, User,
  ChevronRight, Wallet, Scale, Star, CalendarDays, TrendingUp,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { ClientSidebar } from "@/components/ClientSidebar";
import { DashboardTour } from "@/components/DashboardTour";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS, MOCK_BALANCE, MOCK_CASE_TRACKER } from "@/contexts/TestModeContext";
import { DemoNotice } from "@/components/DemoNotice";
import { formatDistanceToNow, format, isToday, isTomorrow } from "date-fns";
import { tr } from "date-fns/locale";

// ─── Demo messages ────────────────────────────────────────────────
const DEMO_MESSAGES = [
  { id: "1", sender: "Av. Selin Yılmaz", preview: "Duruşma tarihinizi 15 Nisan olarak belirledik.", time: "2 saat önce", unread: true },
  { id: "2", sender: "Av. Burak Demir", preview: "Vekâletname imzaladıktan sonra bana iletiniz.", time: "Dün", unread: false },
  { id: "3", sender: "Sistem", preview: "Randevunuz için ödeme bekleniyor.", time: "3 gün önce", unread: true },
];

// ─── Case timeline steps ──────────────────────────────────────────
const CASE_STEPS = [
  { label: "Başvuru Yapıldı", done: true },
  { label: "Avukat Atandı", done: true },
  { label: "Dava Açıldı", done: true },
  { label: "Duruşma Tarihi Bekleniyor", done: false, active: true },
  { label: "Karar Aşaması", done: false },
];

// ─── Status helpers ───────────────────────────────────────────────
function statusLabel(s: string) {
  const map: Record<string, { text: string; color: string }> = {
    pending: { text: "İnceleniyor", color: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400" },
    confirmed: { text: "Onaylandı", color: "bg-green-500/15 text-green-700 dark:text-green-400" },
    completed: { text: "Tamamlandı", color: "bg-primary/10 text-primary" },
    cancelled: { text: "İptal", color: "bg-destructive/10 text-destructive" },
    in_progress: { text: "Devam Ediyor", color: "bg-blue-500/15 text-blue-700 dark:text-blue-400" },
    assigned: { text: "Avukat Atandı", color: "bg-green-500/15 text-green-700 dark:text-green-400" },
  };
  return map[s] || { text: s, color: "bg-muted text-muted-foreground" };
}

function apptDateLabel(dateStr: string) {
  const d = new Date(dateStr);
  if (isToday(d)) return "Bugün";
  if (isTomorrow(d)) return "Yarın";
  return format(d, "d MMM", { locale: tr });
}

// ─── Sub-components ───────────────────────────────────────────────

const ActiveCaseCard = ({ cases, navigate }: { cases: any[]; navigate: (p: string) => void }) => {
  const active = cases.filter(c => c.status !== "completed" && c.status !== "cancelled");
  if (active.length === 0) return (
    <Card className="border-2 border-dashed border-border">
      <CardContent className="p-6 flex flex-col items-center gap-3 text-center">
        <Scale className="w-10 h-10 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">Henüz aktif davanız yok.</p>
        <Button size="sm" onClick={() => navigate("/davalarim-olustur")}><Plus className="w-4 h-4 mr-1" />Başvuru Yap</Button>
      </CardContent>
    </Card>
  );
  const main = active[0];
  const st = statusLabel(main.status);
  return (
    <Card className="border-primary/20 bg-card shadow-sm">
      <CardHeader className="pb-2 pt-4 px-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Aktif Dosya</span>
            {active.length > 1 && <Badge variant="secondary" className="text-[10px] py-0">{active.length} aktif</Badge>}
          </div>
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${st.color}`}>{st.text}</span>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <h3 className="text-base font-bold text-foreground mb-1 leading-tight">{main.title || "İsimsiz Dava"}</h3>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mb-4">
          <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{main.lawyer_name || main.lawyers?.name || "Avukat atanmadı"}</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatDistanceToNow(new Date(main.updated_at || main.created_at), { addSuffix: true, locale: tr })}</span>
        </div>
        {/* Case Timeline */}
        <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
          {CASE_STEPS.map((step, i) => (
            <div key={i} className="flex items-center gap-1 flex-shrink-0">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium whitespace-nowrap
                ${step.done ? "bg-primary/10 text-primary" : step.active ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 ring-1 ring-yellow-400/50" : "bg-muted text-muted-foreground"}`}>
                {step.done ? <CheckCircle className="w-3 h-3" /> : step.active ? <Clock className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border border-current" />}
                <span className="hidden sm:inline">{step.label}</span>
              </div>
              {i < CASE_STEPS.length - 1 && <div className={`w-3 h-px flex-shrink-0 ${step.done ? "bg-primary/40" : "bg-border"}`} />}
            </div>
          ))}
        </div>
        <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => navigate("/musvekkil-davalarim")}>
          Detaya Git <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </CardContent>
    </Card>
  );
};

const AlertsSection = ({ appointments, navigate }: { appointments: any[]; navigate: (p: string) => void }) => {
  const upcoming = appointments.filter(a => a.status === "confirmed" || a.status === "pending");
  const pendingPayment = appointments.filter(a => a.payment_status === "pending");
  const unread = DEMO_MESSAGES.filter(m => m.unread).length;

  const alerts = [
    upcoming[0] && {
      icon: Calendar, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10",
      label: "Yaklaşan Randevu",
      value: `${apptDateLabel(upcoming[0].appointment_date)} • ${upcoming[0].start_time?.slice(0,5) || ""}`,
      action: () => navigate("/musvekkil-randevular"),
    },
    {
      icon: Bell, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500/10",
      label: "Okunmamış Mesaj",
      value: `${unread} yeni mesaj`,
      action: () => navigate("/musvekkil-mesajlar"),
    },
    pendingPayment[0] && {
      icon: Wallet, color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10",
      label: "Ödeme Bekleniyor",
      value: `${pendingPayment[0].price?.toLocaleString("tr-TR") || "—"} ₺`,
      action: () => navigate("/musvekkil-finans"),
    },
    {
      icon: FileText, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-500/10",
      label: "Belge Bekleniyor",
      value: "Avukatınız belge talep etti",
      action: () => navigate("/musvekkil-davalarim"),
    },
  ].filter(Boolean) as Array<{ icon: any; color: string; bg: string; label: string; value: string; action: () => void }>;

  if (alerts.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
      {alerts.map((alert, i) => {
        const Icon = alert.icon;
        return (
          <button key={i} onClick={alert.action}
            className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all text-left group">
            <div className={`p-2 rounded-lg ${alert.bg} flex-shrink-0`}>
              <Icon className={`w-4 h-4 ${alert.color}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-muted-foreground">{alert.label}</p>
              <p className="text-xs font-semibold text-foreground truncate">{alert.value}</p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0 group-hover:text-primary transition-colors" />
          </button>
        );
      })}
    </div>
  );
};

const UpcomingCalendarCard = ({ appointments, navigate }: { appointments: any[]; navigate: (p: string) => void }) => {
  const upcoming = appointments.filter(a => new Date(a.appointment_date) >= new Date()).slice(0, 3);
  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary" />Yaklaşan Randevular</CardTitle>
          <button onClick={() => navigate("/musvekkil-takvim")} className="text-[11px] text-primary hover:underline">Takvime Git →</button>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 space-y-2">
        {upcoming.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3 text-center">Yaklaşan randevu yok.</p>
        ) : upcoming.map((a, i) => (
          <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors cursor-pointer" onClick={() => navigate("/musvekkil-randevular")}>
            <div className="text-center min-w-[36px]">
              <div className="text-xs font-bold text-primary leading-none">{format(new Date(a.appointment_date), "d", { locale: tr })}</div>
              <div className="text-[10px] text-muted-foreground">{format(new Date(a.appointment_date), "MMM", { locale: tr })}</div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{a.lawyers?.name || a.lawyer_name || "Avukat"}</p>
              <p className="text-[10px] text-muted-foreground">{a.start_time?.slice(0,5)} • {a.consultation_type === "online" ? "Online" : "Yüz Yüze"}</p>
            </div>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${statusLabel(a.status).color}`}>{statusLabel(a.status).text}</span>
          </div>
        ))}
        <Button size="sm" variant="outline" className="w-full mt-1 text-xs" onClick={() => navigate("/musvekkil-randevular")}>
          <Plus className="w-3.5 h-3.5 mr-1" />Randevu Al
        </Button>
      </CardContent>
    </Card>
  );
};

const MessagesCard = ({ navigate }: { navigate: (p: string) => void }) => (
  <Card>
    <CardHeader className="pb-2 pt-4 px-5">
      <div className="flex items-center justify-between">
        <CardTitle className="text-sm font-semibold flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" />Son Mesajlar</CardTitle>
        <button onClick={() => navigate("/musvekkil-mesajlar")} className="text-[11px] text-primary hover:underline">Tümünü Gör →</button>
      </div>
    </CardHeader>
    <CardContent className="px-5 pb-5 space-y-2">
      {DEMO_MESSAGES.map(msg => (
        <div key={msg.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors" onClick={() => navigate("/musvekkil-mesajlar")}>
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1 mb-0.5">
              <p className="text-xs font-semibold text-foreground truncate">{msg.sender}</p>
              <span className="text-[10px] text-muted-foreground flex-shrink-0">{msg.time}</span>
            </div>
            <p className="text-[11px] text-muted-foreground truncate">{msg.preview}</p>
          </div>
          {msg.unread && <div className="w-2 h-2 rounded-full bg-primary mt-1 flex-shrink-0" />}
        </div>
      ))}
    </CardContent>
  </Card>
);

const FinanceCard = ({ balance, appointments, navigate }: { balance: number; appointments: any[]; navigate: (p: string) => void }) => {
  const paid = appointments.filter(a => a.payment_status === "paid").reduce((s: number, a: any) => s + (Number(a.price) || 0), 0);
  const pending = appointments.filter(a => a.payment_status === "pending").reduce((s: number, a: any) => s + (Number(a.price) || 0), 0);
  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary" />Finans Özeti</CardTitle>
          <button onClick={() => navigate("/musvekkil-finans")} className="text-[11px] text-primary hover:underline">Detay →</button>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Bakiye", value: `${balance.toLocaleString("tr-TR")} ₺`, color: "text-primary" },
            { label: "Ödenen", value: `${paid.toLocaleString("tr-TR")} ₺`, color: "text-green-600 dark:text-green-400" },
            { label: "Bekleyen", value: `${pending.toLocaleString("tr-TR")} ₺`, color: "text-yellow-600 dark:text-yellow-400" },
          ].map((item, i) => (
            <div key={i} className="text-center p-2 rounded-lg bg-muted/40">
              <p className="text-[10px] text-muted-foreground mb-0.5">{item.label}</p>
              <p className={`text-xs font-bold ${item.color}`}>{item.value}</p>
            </div>
          ))}
        </div>
        {pending > 0 && (
          <button onClick={() => navigate("/musvekkil-finans")} className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-400/20 text-xs text-yellow-700 dark:text-yellow-400 hover:bg-yellow-500/15 transition-colors">
            <span className="flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" />Bekleyen ödemeniz var</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </CardContent>
    </Card>
  );
};

const TrustScore = ({ appointments }: { appointments: any[] }) => {
  const checks = [
    { label: "Avukatınız 24 saat içinde yanıt verdi", done: true },
    { label: "Dosyanız aktif olarak ilerliyor", done: appointments.some(a => a.status === "confirmed" || a.status === "in_progress") },
    { label: "Belgeleriniz tamamlandı", done: appointments.some(a => a.documents_verified) },
    { label: "Ödeme bilgileriniz güncel", done: appointments.some(a => a.payment_status === "paid") },
  ];
  const score = Math.round((checks.filter(c => c.done).length / checks.length) * 100);
  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader className="pb-2 pt-4 px-5">
        <CardTitle className="text-sm font-semibold flex items-center gap-2"><Star className="w-4 h-4 text-primary" />Güven Skoru</CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative w-14 h-14 flex-shrink-0">
            <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
              <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
              <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--primary))" strokeWidth="5"
                strokeDasharray={`${2 * Math.PI * 22}`}
                strokeDashoffset={`${2 * Math.PI * 22 * (1 - score / 100)}`}
                strokeLinecap="round" className="transition-all duration-700" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">{score}%</span>
            </div>
          </div>
          <div className="space-y-1.5 flex-1">
            {checks.map((c, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle className={`w-3 h-3 flex-shrink-0 ${c.done ? "text-green-500" : "text-muted-foreground/40"}`} />
                <span className={c.done ? "text-foreground" : "text-muted-foreground"}>{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const QuickActions = ({ navigate }: { navigate: (p: string) => void }) => {
  const actions = [
    { icon: Plus, label: "Yeni Başvuru", path: "/davalarim-olustur", color: "bg-primary text-primary-foreground hover:bg-primary/90" },
    { icon: Search, label: "Avukat Ara", path: "/musvekkil-avukat-ara", color: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
    { icon: CalendarDays, label: "Randevu Al", path: "/musvekkil-randevular", color: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
    { icon: MessageSquare, label: "Mesaj Gönder", path: "/musvekkil-mesajlar", color: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {actions.map((a, i) => {
        const Icon = a.icon;
        return (
          <button key={i} onClick={() => navigate(a.path)}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm ${a.color}`}>
            <Icon className="w-4 h-4" />{a.label}
          </button>
        );
      })}
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────

const ClientDashboardInner = () => {
  const { isTestMode, toggleTestMode } = useTestMode();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [clientId, setClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState<string>("");
  const [clientBalance, setClientBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClientProfile = async () => {
    setIsLoading(true);
    try {
      let { data } = await supabase.from("clients").select("id, name").eq("user_id", user?.id).maybeSingle();
      if (!data && user) {
        const userName = user.user_metadata?.name || user.email?.split("@")[0] || "Müvekkil";
        const { data: newClient } = await supabase.from("clients").insert({ user_id: user.id, name: userName, email: user.email || "", phone: user.user_metadata?.phone || null }).select("id, name").single();
        if (newClient) data = newClient;
      }
      if (data) {
        setClientId(data.id);
        setClientName(data.name);
        const { data: balanceData } = await supabase.from("client_balances").select("balance").eq("client_id", data.id).single();
        if (balanceData) setClientBalance(Number(balanceData.balance) || 0);
      }
    } catch (e) { console.error(e); } finally { setIsLoading(false); }
  };

  const fetchAppointments = async () => {
    try {
      const { data } = await supabase.from("appointments").select("*, lawyers(name, specialization)").eq("client_id", clientId).order("appointment_date", { ascending: true });
      setAppointments(data || []);
    } catch (e) { console.error(e); }
  };

  const fetchCases = async () => {
    if (!clientId) return;
    try {
      const { data } = await supabase.from("case_listings")
        .select("*, lawyers!case_listings_lawyer_id_fkey(name)")
        .eq("client_id", clientId)
        .order("updated_at", { ascending: false });
      setCases(data || []);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { if (user) fetchClientProfile(); }, [user]);
  useEffect(() => { if (clientId) { fetchAppointments(); fetchCases(); } }, [clientId]);

  useCaseRealtime({ table: "appointments", filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: () => { if (clientId) fetchAppointments(); }, enabled: !!clientId });
  useCaseRealtime({ table: "client_balances", filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: () => { if (clientId) fetchClientProfile(); }, enabled: !!clientId });

  useRealtimeNotifications(clientId, "client");

  const displayAppointments = isTestMode ? MOCK_CLIENT_APPOINTMENTS : appointments;
  const displayBalance = isTestMode ? MOCK_BALANCE : clientBalance;
  const displayClientName = isTestMode ? "Test Müvekkil" : clientName;

  // Build cases display for active case card
  const displayCases = isTestMode
    ? MOCK_CASE_TRACKER.map((c: any) => ({ ...c, updated_at: new Date().toISOString(), created_at: new Date().toISOString() }))
    : cases.map((c: any) => ({
        id: c.id, title: c.title, status: c.status,
        lawyer_name: c.lawyers?.name || "Avukat atanmadı",
        updated_at: c.updated_at, created_at: c.created_at,
      }));

  if (!authLoading && !user) return <Navigate to="/giris-yap" replace />;
  if (!authLoading && user && user.user_metadata?.user_type === "lawyer") return <Navigate to="/avukat-dashboard" replace />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";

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
            <div className="container mx-auto px-3 sm:px-5 md:px-7 py-4 sm:py-6 flex-1 max-w-6xl pb-24 lg:pb-10">
              {/* Top bar */}
              <div className="flex items-center justify-between mb-5 gap-3">
                <div>
                  <h1 className="text-lg sm:text-2xl font-bold text-foreground leading-tight" data-tour="client-welcome">
                    {greeting}, {displayClientName} 👋
                  </h1>
                  <p className="text-xs text-muted-foreground mt-0.5">Bugün ne yapmam gerekiyor?</p>
                </div>
                <button onClick={toggleTestMode} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all flex-shrink-0 ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                  {isTestMode ? "Demo" : "Demo Modu"}
                </button>
              </div>

              <DemoNotice />

              {/* KPI row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-5" data-tour="client-stats">
                {[
                  { icon: Scale, label: "Aktif Dava", value: displayCases.filter((c: any) => c.status !== "completed" && c.status !== "cancelled").length, color: "text-primary", bg: "bg-primary/10", path: "/musvekkil-davalarim" },
                  { icon: Calendar, label: "Randevu", value: displayAppointments.length, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10", path: "/musvekkil-randevular" },
                  { icon: MessageSquare, label: "Okunmamış", value: DEMO_MESSAGES.filter(m => m.unread).length, color: "text-fuchsia-600 dark:text-fuchsia-400", bg: "bg-fuchsia-500/10", path: "/musvekkil-mesajlar" },
                  { icon: Wallet, label: "Bakiye", value: `${displayBalance.toLocaleString("tr-TR")} ₺`, color: "text-green-600 dark:text-green-400", bg: "bg-green-500/10", path: "/musvekkil-finans" },
                ].map((kpi, i) => {
                  const Icon = kpi.icon;
                  return (
                    <Card key={i} className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer" onClick={() => navigate(kpi.path)}>
                      <CardContent className="p-3 sm:p-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${kpi.bg} flex-shrink-0`}><Icon className={`w-4 h-4 ${kpi.color}`} /></div>
                          <div className="min-w-0">
                            <p className="text-[10px] sm:text-xs text-muted-foreground">{kpi.label}</p>
                            <p className={`text-base sm:text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Active case */}
              <div className="mb-4">
                <ActiveCaseCard cases={displayCases} navigate={navigate} />
              </div>

              {/* Alerts */}
              <div className="mb-5">
                <AlertsSection appointments={displayAppointments} navigate={navigate} />
              </div>

              {/* Middle grid: calendar + messages */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <UpcomingCalendarCard appointments={displayAppointments} navigate={navigate} />
                <MessagesCard navigate={navigate} />
              </div>

              {/* Bottom grid: finance + trust score */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
                <FinanceCard balance={displayBalance} appointments={displayAppointments} navigate={navigate} />
                <TrustScore appointments={displayAppointments} />
              </div>

              {/* Quick actions */}
              <QuickActions navigate={navigate} />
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

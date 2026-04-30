import { useState, useEffect, useCallback, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search, Calendar, Clock, MessageSquare, AlertTriangle,
  CheckCircle, ArrowRight, Plus, CreditCard, FileText,
  ChevronRight, Wallet, Scale, Star, CalendarDays, User, KeyRound,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { ClientSidebar } from "@/components/ClientSidebar";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS, MOCK_BALANCE, MOCK_CASE_TRACKER } from "@/contexts/TestModeContext";
import { MFASetupModal } from "@/components/MFASetupModal";
import { DemoModeRibbon } from "@/components/DemoModeRibbon";
import { useMFAStatus } from "@/hooks/useMFAStatus";
import { formatDistanceToNow, format, isToday, isTomorrow } from "date-fns";
import { tr } from "date-fns/locale";
import { motion } from "framer-motion";
import { ClientPairingPanel } from "@/components/pairing/ClientPairingPanel";
import { usePairingAutoConsume } from "@/hooks/usePairingAutoConsume";
import { DashboardGrid, WidgetDefinition } from "@/components/dashboard/DashboardGrid";

// ─── Status helpers ───────────────────────────────────────────────
function statusLabel(s: string) {
  const map: Record<string, { text: string; color: string }> = {
    pending:    { text: "İnceleniyor",   color: "bg-charcoal/15 text-charcoal" },
    confirmed:  { text: "Onaylandı",     color: "bg-green-500/15 text-green-700 dark:text-green-400" },
    completed:  { text: "Tamamlandı",    color: "bg-primary/10 text-primary" },
    cancelled:  { text: "İptal",         color: "bg-destructive/10 text-destructive" },
    in_progress:{ text: "Devam Ediyor",  color: "bg-bordo/15 text-bordo" },
    assigned:   { text: "Avukat Atandı", color: "bg-green-500/15 text-green-700 dark:text-green-400" },
    active:     { text: "Aktif",         color: "bg-bordo/15 text-bordo" },
  };
  return map[s] || { text: s, color: "bg-muted text-muted-foreground" };
}

function apptDateLabel(dateStr: string) {
  const d = new Date(dateStr);
  if (isToday(d))    return "Bugün";
  if (isTomorrow(d)) return "Yarın";
  return format(d, "d MMM", { locale: tr });
}

// ─── Case timeline steps ──────────────────────────────────────────
const CASE_STEPS = [
  { label: "Başvuru Yapıldı",              key: "created" },
  { label: "Avukat Atandı",               key: "assigned" },
  { label: "Dava Açıldı",                 key: "in_progress" },
  { label: "Duruşma Tarihi Bekleniyor",   key: "pending_hearing" },
  { label: "Karar Aşaması",              key: "decision" },
];

function getCaseStepIndex(status: string) {
  if (status === "active" || status === "in_progress") return 2;
  if (status === "assigned") return 1;
  if (status === "completed") return 5;
  return 0;
}

// ─── Sub-components ───────────────────────────────────────────────

const ActiveCaseCard = ({ cases, navigate }: { cases: any[]; navigate: (p: string) => void }) => {
  const active = cases.filter(c => c.status !== "completed" && c.status !== "cancelled");
  if (active.length === 0) return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring" as const, stiffness: 200 }}>
      <Card className="border-2 border-dashed border-border">
        <CardContent className="p-6 flex flex-col items-center gap-3 text-center">
          <Scale className="w-10 h-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Henüz aktif davanız yok.</p>
          <Button size="sm" onClick={() => navigate("/musvekkil-davalarim")}><Plus className="w-4 h-4 mr-1" />Danışmanlık Talebi</Button>
        </CardContent>
      </Card>
    </motion.div>
  );
  const main = active[0];
  const st = statusLabel(main.status);
  const stepIdx = getCaseStepIndex(main.status);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring" as const, stiffness: 200, damping: 22 }}>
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
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            {main.lawyers?.name || main.lawyer_name || "Avukat atanmadı"}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {formatDistanceToNow(new Date(main.updated_at || main.created_at), { addSuffix: true, locale: tr })}
          </span>
        </div>
        {/* Timeline bar */}
        <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
          {CASE_STEPS.map((step, i) => {
            const done   = i < stepIdx;
            const active = i === stepIdx;
            return (
              <div key={i} className="flex items-center gap-1 flex-shrink-0">
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium whitespace-nowrap
                  ${done   ? "bg-primary/10 text-primary"
                  : active ? "bg-charcoal/15 text-charcoal ring-1 ring-charcoal/50"
                           : "bg-muted text-muted-foreground"}`}>
                  {done   ? <CheckCircle className="w-3 h-3" />
                  : active ? <Clock className="w-3 h-3" />
                           : <div className="w-3 h-3 rounded-full border border-current" />}
                  <span className="hidden sm:inline">{step.label}</span>
                </div>
                {i < CASE_STEPS.length - 1 && (
                  <div className={`w-3 h-px flex-shrink-0 ${done ? "bg-primary/40" : "bg-border"}`} />
                )}
              </div>
            );
          })}
        </div>
        <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => navigate("/musvekkil-davalarim")}>
          Detaya Git <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </CardContent>
    </Card>
    </motion.div>
  );
};

interface AlertsSectionProps {
  appointments: any[];
  unreadMessages: number;
  pendingPayments: number;
  hasDocumentRequest: boolean;
  navigate: (p: string) => void;
}

const AlertsSection = ({ appointments, unreadMessages, pendingPayments, hasDocumentRequest, navigate }: AlertsSectionProps) => {
  const upcoming = appointments.filter(a => (a.status === "confirmed" || a.status === "pending") && new Date(a.appointment_date) >= new Date());

  const alerts = [
    upcoming[0] && {
      icon: Calendar, color: "text-bordo", bg: "bg-bordo/10",
      label: "Yaklaşan Randevu",
      value: `${apptDateLabel(upcoming[0].appointment_date)} • ${upcoming[0].start_time?.slice(0,5) || ""}`,
      action: () => navigate("/musvekkil-randevular"),
    },
    unreadMessages > 0 && {
      icon: MessageSquare, color: "text-bordo", bg: "bg-bordo/10",
      label: "Okunmamış Mesaj",
      value: `${unreadMessages} yeni mesaj`,
      action: () => navigate("/musvekkil-mesajlar"),
    },
    pendingPayments > 0 && {
      icon: Wallet, color: "text-red-600 dark:text-red-400", bg: "bg-red-500/10",
      label: "Ödeme Bekleniyor",
      value: `${pendingPayments} ödeme bekliyor`,
      action: () => navigate("/musvekkil-finans"),
    },
    hasDocumentRequest && {
      icon: FileText, color: "text-charcoal", bg: "bg-charcoal/10",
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
          <motion.button key={i} onClick={alert.action}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, type: "spring" as const, stiffness: 250, damping: 22 }}
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-colors text-left group">
            <motion.div className={`p-2 rounded-lg ${alert.bg} flex-shrink-0`} whileHover={{ rotate: 15 }}>
              <Icon className={`w-4 h-4 ${alert.color}`} />
            </motion.div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-muted-foreground">{alert.label}</p>
              <p className="text-xs font-semibold text-foreground truncate">{alert.value}</p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0 group-hover:text-primary transition-colors" />
          </motion.button>
        );
      })}
    </div>
  );
};

const UpcomingCalendarCard = ({ appointments, navigate }: { appointments: any[]; navigate: (p: string) => void }) => {
  const upcoming = appointments
    .filter(a => new Date(a.appointment_date) >= new Date())
    .sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime())
    .slice(0, 3);

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-primary" />Yaklaşan Randevular
          </CardTitle>
          <button onClick={() => navigate("/musvekkil-takvim")} className="text-[11px] text-primary hover:underline">Takvime Git →</button>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 space-y-2">
        {upcoming.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3 text-center">Yaklaşan randevu yok.</p>
        ) : upcoming.map((a, i) => (
          <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors cursor-pointer"
            onClick={() => navigate("/musvekkil-randevular")}>
            <div className="text-center min-w-[36px]">
              <div className="text-xs font-bold text-primary leading-none">{format(new Date(a.appointment_date), "d", { locale: tr })}</div>
              <div className="text-[10px] text-muted-foreground">{format(new Date(a.appointment_date), "MMM", { locale: tr })}</div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{a.lawyers?.name || "Avukat"}</p>
              <p className="text-[10px] text-muted-foreground">{a.start_time?.slice(0,5)} • {a.consultation_type === "online" ? "Online" : "Yüz Yüze"}</p>
            </div>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${statusLabel(a.status).color}`}>
              {statusLabel(a.status).text}
            </span>
          </div>
        ))}
        <Button size="sm" variant="outline" className="w-full mt-1 text-xs" onClick={() => navigate("/musvekkil-randevular")}>
          <Plus className="w-3.5 h-3.5 mr-1" />Randevu Al
        </Button>
      </CardContent>
    </Card>
  );
};

interface RecentMessage {
  id: string;
  sender: string;
  preview: string;
  time: string;
  unread: boolean;
}

const MessagesCard = ({ messages, navigate }: { messages: RecentMessage[]; navigate: (p: string) => void }) => (
  <Card>
    <CardHeader className="pb-2 pt-4 px-5">
      <div className="flex items-center justify-between">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary" />Son Mesajlar
        </CardTitle>
        <button onClick={() => navigate("/musvekkil-mesajlar")} className="text-[11px] text-primary hover:underline">Tümünü Gör →</button>
      </div>
    </CardHeader>
    <CardContent className="px-5 pb-5 space-y-1">
      {messages.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">Henüz mesaj yok.</p>
      ) : messages.map(msg => (
        <div key={msg.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
          onClick={() => navigate("/musvekkil-mesajlar")}>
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

interface FinanceCardProps {
  balance: number;
  totalPaid: number;
  pendingAmount: number;
  lastTx: { amount: number; type: string; date: string } | null;
  navigate: (p: string) => void;
}

const FinanceCard = ({ balance, totalPaid, pendingAmount, lastTx, navigate }: FinanceCardProps) => (
  <Card>
    <CardHeader className="pb-2 pt-4 px-5">
      <div className="flex items-center justify-between">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-primary" />Finans Özeti
        </CardTitle>
        <button onClick={() => navigate("/musvekkil-finans")} className="text-[11px] text-primary hover:underline">Detay →</button>
      </div>
    </CardHeader>
    <CardContent className="px-5 pb-5 space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Bakiye",  value: `${balance.toLocaleString("tr-TR")} ₺`,      color: "text-primary" },
          { label: "Ödenen",  value: `${totalPaid.toLocaleString("tr-TR")} ₺`,    color: "text-green-600 dark:text-green-400" },
          { label: "Bekleyen",value: `${pendingAmount.toLocaleString("tr-TR")} ₺`,color: "text-charcoal" },
        ].map((item, i) => (
          <div key={i} className="text-center p-2 rounded-lg bg-muted/40">
            <p className="text-[10px] text-muted-foreground mb-0.5">{item.label}</p>
            <p className={`text-xs font-bold ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>
      {lastTx && (
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/40 text-xs text-muted-foreground">
          <span>Son işlem:</span>
          <span className="font-medium text-foreground">
            {lastTx.amount.toLocaleString("tr-TR")} ₺ • {formatDistanceToNow(new Date(lastTx.date), { addSuffix: true, locale: tr })}
          </span>
        </div>
      )}
      {pendingAmount > 0 && (
        <button onClick={() => navigate("/musvekkil-finans")}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-charcoal/10 border border-charcoal/20 text-xs text-charcoal hover:bg-charcoal/15 transition-colors">
          <span className="flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" />Bekleyen ödemeniz var</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </CardContent>
  </Card>
);

interface TrustItem { label: string; done: boolean }

const TrustScore = ({ checks }: { checks: TrustItem[] }) => {
  const score = Math.round((checks.filter(c => c.done).length / checks.length) * 100);
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2 pt-4 px-5">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Star className="w-4 h-4 text-primary" />Güven Skoru
        </CardTitle>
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
                <CheckCircle className={`w-3 h-3 flex-shrink-0 ${c.done ? "text-green-500" : "text-muted-foreground"}`} />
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
    { icon: Plus,         label: "Danışmanlık Talebi", path: "/musvekkil-davalarim",  color: "bg-primary text-primary-foreground hover:bg-primary/90" },
    { icon: Search,       label: "Avukat Ara",         path: "/musvekkil-avukat-ara", color: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
    { icon: CalendarDays, label: "Randevu Al",         path: "/musvekkil-randevular", color: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
    { icon: MessageSquare,label: "Hukuki Destek",      path: "/musvekkil-mesajlar",   color: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {actions.map((a, i) => {
        const Icon = a.icon;
        return (
          <motion.button key={i} onClick={() => navigate(a.path)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, type: "spring" as const, stiffness: 300, damping: 22 }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-sm ${a.color}`}>
            <Icon className="w-4 h-4" />{a.label}
          </motion.button>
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
  const mfaStatus = useMFAStatus(user);
  const [showMFAForDemoExit, setShowMFAForDemoExit] = useState(false);

  // Auto-consume ?ref token + realtime pairing notifications
  const { latestPairing, dismiss: dismissPairing } = usePairingAutoConsume({
    userId: user?.id,
    role: "client",
  });

  // Handler: intercept demo toggle-off → require MFA first
  const handleDemoToggle = () => {
    if (isTestMode) {
      if (mfaStatus.state === "verified") {
        toggleTestMode();
      } else {
        setShowMFAForDemoExit(true);
      }
    } else {
      toggleTestMode();
    }
  };

  const handleMFADemoExitSuccess = () => {
    setShowMFAForDemoExit(false);
    mfaStatus.refresh();
    toggleTestMode();
  };

  // ── DB state ──
  const [appointments, setAppointments] = useState<any[]>([]);
  const [cases, setCases]               = useState<any[]>([]);
  const [clientId, setClientId]         = useState<string | null>(null);
  const [clientName, setClientName]     = useState<string>("");
  const [clientBalance, setClientBalance] = useState(0);
  const [recentMessages, setRecentMessages] = useState<RecentMessage[]>([]);
  const [unreadCount, setUnreadCount]   = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading]       = useState(true);

  // ── Fetch helpers ──
  const fetchClientProfile = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      let { data } = await supabase.from("clients").select("id, name").eq("user_id", user.id).maybeSingle();
      if (!data) {
        const userName = user.user_metadata?.name || user.email?.split("@")[0] || "Müvekkil";
        const { data: newClient } = await supabase.from("clients")
          .insert({ user_id: user.id, name: userName, email: user.email || "", phone: user.user_metadata?.phone || null })
          .select("id, name").single();
        if (newClient) data = newClient;
      }
      if (data) {
        setClientId(data.id);
        setClientName(data.name);
        const { data: bal } = await supabase.from("client_balances").select("balance").eq("client_id", data.id).single();
        if (bal) setClientBalance(Number(bal.balance) || 0);
      }
    } catch (e) { console.error(e); } finally { setIsLoading(false); }
  }, [user]);

  const fetchAppointments = useCallback(async () => {
    if (!clientId) return;
    try {
      const { data } = await supabase.from("appointments")
        .select("*, lawyers(name, specialization)")
        .eq("client_id", clientId)
        .order("appointment_date", { ascending: true });
      setAppointments(data || []);
    } catch (e) { console.error(e); }
  }, [clientId]);

  const fetchCases = useCallback(async () => {
    if (!clientId) return;
    try {
      const { data } = await supabase.from("case_listings")
        .select("id, title, status, specialization, updated_at, created_at, lawyers!case_listings_lawyer_id_fkey(name)")
        .eq("client_id", clientId)
        .order("updated_at", { ascending: false });
      setCases(data || []);
    } catch (e) { console.error(e); }
  }, [clientId]);

  const fetchMessages = useCallback(async () => {
    if (!clientId || !user) return;
    try {
      // Get appointment IDs for this client
      const { data: apptData } = await supabase.from("appointments")
        .select("id, lawyers(name)")
        .eq("client_id", clientId)
        .in("status", ["confirmed", "pending"]);

      if (!apptData?.length) return;

      const apptIds = apptData.map(a => a.id);
      const lawyerMap: Record<string, string> = {};
      apptData.forEach(a => { lawyerMap[a.id] = (a.lawyers as any)?.name || "Avukat"; });

      // Last 5 messages not sent by this user
      const { data: msgs } = await supabase.from("messages")
        .select("id, appointment_id, content, is_read, created_at, sender_id")
        .in("appointment_id", apptIds)
        .eq("is_deleted", false)
        .order("created_at", { ascending: false })
        .limit(5);

      const { count } = await supabase.from("messages")
        .select("*", { count: "exact", head: true })
        .in("appointment_id", apptIds)
        .eq("is_read", false)
        .neq("sender_id", user.id);

      setUnreadCount(count || 0);
      setRecentMessages((msgs || []).map(m => ({
        id: m.id,
        sender: lawyerMap[m.appointment_id] || "Avukat",
        preview: m.content.slice(0, 80),
        time: formatDistanceToNow(new Date(m.created_at!), { addSuffix: true, locale: tr }),
        unread: !m.is_read && m.sender_id !== user.id,
      })));
    } catch (e) { console.error(e); }
  }, [clientId, user]);

  const fetchTransactions = useCallback(async () => {
    if (!clientId) return;
    try {
      const { data } = await supabase.from("payment_transactions")
        .select("id, amount, transaction_type, status, created_at")
        .eq("client_id", clientId)
        .order("created_at", { ascending: false })
        .limit(10);
      setTransactions(data || []);
    } catch (e) { console.error(e); }
  }, [clientId]);

  useEffect(() => { fetchClientProfile(); }, [fetchClientProfile]);
  useEffect(() => {
    if (clientId) {
      fetchAppointments();
      fetchCases();
      fetchMessages();
      fetchTransactions();
    }
  }, [clientId, fetchAppointments, fetchCases, fetchMessages, fetchTransactions]);

  // Realtime subscriptions
  useCaseRealtime({ table: "appointments",    filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: fetchAppointments,   enabled: !!clientId });
  useCaseRealtime({ table: "client_balances", filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: fetchClientProfile,  enabled: !!clientId });
  useCaseRealtime({ table: "case_listings",   filter: clientId ? `client_id=eq.${clientId}` : undefined, onChange: fetchCases,          enabled: !!clientId });
  useCaseRealtime({ table: "messages",        onChange: fetchMessages, enabled: !!clientId });

  useRealtimeNotifications(clientId, "client");

  // ── Display data (demo vs real) ──
  const displayAppointments = isTestMode ? MOCK_CLIENT_APPOINTMENTS : appointments;
  const displayBalance      = isTestMode ? MOCK_BALANCE : clientBalance;
  const displayClientName   = isTestMode ? "Test Müvekkil" : clientName;

  const displayCases = isTestMode
    ? MOCK_CASE_TRACKER.map((c: any) => ({ ...c, updated_at: new Date().toISOString(), created_at: new Date().toISOString(), lawyers: null }))
    : cases;

  const displayMessages: RecentMessage[] = isTestMode
    ? [
        { id: "1", sender: "Av. Selin Yılmaz", preview: "Duruşma tarihinizi 15 Nisan olarak belirledik.", time: "2 saat önce", unread: true },
        { id: "2", sender: "Av. Burak Demir",  preview: "Vekâletname imzaladıktan sonra bana iletiniz.",  time: "Dün",       unread: false },
        { id: "3", sender: "Sistem",            preview: "Randevunuz için ödeme bekleniyor.",              time: "3 gün önce", unread: true },
      ]
    : recentMessages;

  const displayUnread = isTestMode ? 2 : unreadCount;

  // Finance computed
  const completedTxs  = isTestMode ? [] : transactions.filter(t => t.status === "completed");
  const totalPaid     = isTestMode ? 4200 : completedTxs.filter(t => ["session_payment"].includes(t.transaction_type)).reduce((s: number, t: any) => s + Number(t.amount), 0);
  const pendingAppts  = displayAppointments.filter((a: any) => a.payment_status === "pending");
  const pendingAmount = isTestMode ? 1500 : pendingAppts.reduce((s: number, a: any) => s + Number(a.grand_total || 0), 0);
  const lastTx        = isTestMode ? { amount: 1500, type: "deposit", date: new Date(Date.now() - 2 * 86400000).toISOString() }
                                   : completedTxs[0] ? { amount: Number(completedTxs[0].amount), type: completedTxs[0].transaction_type, date: completedTxs[0].created_at } : null;

  // Trust checks (real data)
  const hasConfirmedAppt = displayAppointments.some((a: any) => a.status === "confirmed");
  const hasActiveCase    = displayCases.some((c: any) => c.status !== "completed" && c.status !== "cancelled");
  const hasDocDone       = displayAppointments.some((a: any) => a.documents_verified);
  const hasPaidAppt      = displayAppointments.some((a: any) => a.payment_status === "paid");

  const trustChecks: TrustItem[] = [
    { label: "Avukatınız 24 saat içinde yanıt verdi", done: hasConfirmedAppt },
    { label: "Dosyanız aktif olarak ilerliyor",        done: hasActiveCase },
    { label: "Belgeleriniz tamamlandı",                done: hasDocDone },
    { label: "Ödeme bilgileriniz güncel",              done: hasPaidAppt },
  ];

  const pendingPaymentsCount = pendingAppts.length;
  const hasDocumentRequest   = displayAppointments.some((a: any) => a.workflow_status === "document_upload_pending");

  if (!authLoading && !user) return <Navigate to="/giris-yap" replace />;
  if (!authLoading && user && user.user_metadata?.user_type === "lawyer") return <Navigate to="/avukat-dashboard" replace />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div><ClientSidebar /></div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-3 sm:px-5 md:px-7 py-3 sm:py-4 flex-1 max-w-6xl pb-24 lg:pb-4">
              <DemoModeRibbon onExit={handleDemoToggle} />

              {/* Compact Top bar */}
              <div className="flex items-center justify-between mb-3 gap-3">
                <div className="min-w-0 flex-1">
                  <h1
                    className="text-base sm:text-xl font-semibold text-foreground leading-tight truncate"
                    title="Bugün ne yapmam gerekiyor?"
                  >
                    {greeting}, {displayClientName} 👋
                  </h1>
                </div>
                <button onClick={handleDemoToggle}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all flex-shrink-0 h-7
                    ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                  {isTestMode ? "Demo" : "Demo Modu"}
                </button>
              </div>

              <ClientDashboardWidgetGrid
                userId={user?.id ?? null}
                displayCases={displayCases}
                displayAppointments={displayAppointments}
                displayMessages={displayMessages}
                displayUnread={displayUnread}
                displayBalance={displayBalance}
                totalPaid={totalPaid}
                pendingAmount={pendingAmount}
                pendingPaymentsCount={pendingPaymentsCount}
                hasDocumentRequest={hasDocumentRequest}
                lastTx={lastTx}
                trustChecks={trustChecks}
                latestPairing={latestPairing}
                dismissPairing={dismissPairing}
                navigate={navigate}
              />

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
          userType="client"
          onClose={() => setShowMFAForDemoExit(false)}
          onSuccess={handleMFADemoExitSuccess}
        />
      )}
    </MeshGradientBackground>
  );
};

interface ClientWidgetGridProps {
  userId: string | null;
  displayCases: any[];
  displayAppointments: any[];
  displayMessages: RecentMessage[];
  displayUnread: number;
  displayBalance: number;
  totalPaid: number;
  pendingAmount: number;
  pendingPaymentsCount: number;
  hasDocumentRequest: boolean;
  lastTx: { amount: number; type: string; date: string } | null;
  trustChecks: TrustItem[];
  latestPairing: any;
  dismissPairing: () => void;
  navigate: (p: string) => void;
}

const ClientDashboardWidgetGrid = ({
  userId,
  displayCases,
  displayAppointments,
  displayMessages,
  displayUnread,
  displayBalance,
  totalPaid,
  pendingAmount,
  pendingPaymentsCount,
  hasDocumentRequest,
  lastTx,
  trustChecks,
  latestPairing,
  dismissPairing,
  navigate,
}: ClientWidgetGridProps) => {
  const widgets: WidgetDefinition[] = useMemo(() => {
    const kpis = [
      { icon: Scale, label: "Aktif Dava", value: displayCases.filter((c: any) => c.status !== "completed" && c.status !== "cancelled").length, color: "text-primary", bg: "bg-primary/10", path: "/musvekkil-davalarim" },
      { icon: Calendar, label: "Randevu", value: displayAppointments.length, color: "text-bordo", bg: "bg-bordo/10", path: "/musvekkil-randevular" },
      { icon: MessageSquare, label: "Okunmamış", value: displayUnread, color: "text-bordo", bg: "bg-bordo/10", path: "/musvekkil-mesajlar" },
      { icon: Wallet, label: "Bakiye", value: `${displayBalance.toLocaleString("tr-TR")} ₺`, color: "text-green-600 dark:text-green-400", bg: "bg-green-500/10", path: "/musvekkil-finans" },
    ];

    return [
      {
        id: "kpi",
        title: "Hızlı Bakış",
        description: "Aktif dava, randevu, mesaj, bakiye",
        icon: Scale,
        defaultSize: "l",
        render: () => (
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Scale className="w-4 h-4 text-primary" />Hızlı Bakış
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {kpis.map((kpi, i) => {
                  const Icon = kpi.icon;
                  return (
                    <button key={i} onClick={() => navigate(kpi.path)}
                      className="text-left p-2.5 rounded-xl border bg-card hover:border-primary/30 hover:shadow-sm transition-colors">
                      <div className={`p-1.5 rounded-lg ${kpi.bg} w-fit mb-1.5`}>
                        <Icon className={`w-3.5 h-3.5 ${kpi.color}`} />
                      </div>
                      <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                      <p className={`text-base font-bold ${kpi.color}`}>{kpi.value}</p>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ),
      },
      {
        id: "active-case",
        title: "Aktif Dosyam",
        description: "Davanızın güncel adımı",
        icon: Scale,
        defaultSize: "l",
        render: () => <ActiveCaseCard cases={displayCases} navigate={navigate} />,
      },
      {
        id: "alerts",
        title: "Uyarılar",
        description: "Yaklaşan randevu, mesaj, ödeme uyarıları",
        icon: AlertTriangle,
        defaultSize: "l",
        render: () => (
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-primary" />Uyarılar
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <AlertsSection
                appointments={displayAppointments}
                unreadMessages={displayUnread}
                pendingPayments={pendingPaymentsCount}
                hasDocumentRequest={hasDocumentRequest}
                navigate={navigate}
              />
            </CardContent>
          </Card>
        ),
      },
      {
        id: "quick-actions",
        title: "Hızlı Aksiyonlar",
        icon: Plus,
        defaultSize: "l",
        render: () => (
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />Hızlı Aksiyonlar
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <QuickActions navigate={navigate} />
            </CardContent>
          </Card>
        ),
      },
      {
        id: "calendar",
        title: "Yaklaşan Randevular",
        icon: CalendarDays,
        defaultSize: "m",
        render: () => <UpcomingCalendarCard appointments={displayAppointments} navigate={navigate} />,
      },
      {
        id: "messages",
        title: "Son Mesajlar",
        icon: MessageSquare,
        defaultSize: "m",
        render: () => <MessagesCard messages={displayMessages} navigate={navigate} />,
      },
      {
        id: "finance",
        title: "Finans Özeti",
        icon: Wallet,
        defaultSize: "m",
        render: () => (
          <FinanceCard
            balance={displayBalance}
            totalPaid={totalPaid}
            pendingAmount={pendingAmount}
            lastTx={lastTx}
            navigate={navigate}
          />
        ),
      },
      {
        id: "trust",
        title: "Güven Skoru",
        icon: Star,
        defaultSize: "m",
        render: () => <TrustScore checks={trustChecks} />,
      },
      {
        id: "pairing",
        title: "Avukatımla Eşleşme",
        description: "Eşleşme kodu ve davet",
        icon: KeyRound,
        defaultSize: "l",
        render: () => (
          <Card className="h-full">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-bordo" />Avukatımla Eşleşme
                </CardTitle>
                {latestPairing && (
                  <button onClick={dismissPairing}
                    className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-2 py-0.5 text-[10px] font-medium text-green-700 dark:text-green-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                    {latestPairing.source === "referral" ? "Davet bağlantısı" : "Yeni eşleşme"}
                  </button>
                )}
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <ClientPairingPanel />
            </CardContent>
          </Card>
        ),
      },
    ];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayCases, displayAppointments, displayMessages, displayUnread, displayBalance, totalPaid, pendingAmount, pendingPaymentsCount, hasDocumentRequest, lastTx, trustChecks, latestPairing]);

  return <DashboardGrid role="client" userId={userId} widgets={widgets} />;
};

const ClientDashboard = () => <ClientDashboardInner />;
export default ClientDashboard;

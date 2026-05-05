import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import {
  ArrowRight, ArrowUpRight, Bell, Calendar, CheckCircle2, ChevronRight,
  CreditCard, Download, Edit3, Eye, FileText, Filter, Lock, MessageSquare,
  PlusCircle, Search, Send, Settings, Sparkles, Upload, UserPlus, Video,
  XCircle, Phone, Briefcase, AlertTriangle, Wallet, Scale, Star, User,
  Clock, CalendarDays, Award, CheckCircle,
} from "lucide-react";
import { DemoActionDialog } from "./demo/DemoActionDialog";
import { DEMO_ACTIONS } from "./demo/demoActions";
import {
  LAWYER_SIDEBAR, CLIENT_SIDEBAR, type DemoSidebarItem,
  LAWYER_KPIS, LAWYER_WEEKLY_CHART, LAWYER_RECENT_ACTIVITY,
  LAWYER_REQUESTS, LAWYER_CASES, LAWYER_APPOINTMENTS, LAWYER_THREADS,
  LAWYER_DOCS, LAWYER_PAYOUTS, LAWYER_HEARINGS, LAWYER_CLIENTS_GRID,
  LAWYER_SERVICES, LAWYER_PAYMENT_PLANS,
  LAWYER_ACTION_ALERTS, LAWYER_PROFILE_CHECKS,
  CLIENT_KPIS, CLIENT_CASES, CLIENT_LAWYERS, CLIENT_APPOINTMENTS,
  CLIENT_THREADS, CLIENT_DOCS, CLIENT_PAYMENTS,
  CLIENT_PAYMENT_PLANS, CLIENT_STRATEGY_SESSIONS,
  CLIENT_QUICK_KPIS, CLIENT_ALERTS, CLIENT_TIMELINE_STEPS, CLIENT_TRUST_CHECKS,
} from "./demo/mockData";
import { ChevronDown, Info } from "lucide-react";
import {
  ScheduleCalendarPanel, ScheduleGCalPanel, ScheduleAvailabilityPanel,
  ToolPanel, FinancePayoutsPanel, FinanceKycPanel, FinanceSubscriptionPanel,
  SettingsPanel, HelpPanel,
} from "./demo/SidebarMockPanels";

type Role = "lawyer" | "client";

export default function InteractiveDemoShowcase() {
  const [role, setRole] = useState<Role>("lawyer");
  const [activeKey, setActiveKey] = useState<string>("overview");
  const [actionId, setActionId] = useState<string | null>(null);

  const items = role === "lawyer" ? LAWYER_SIDEBAR : CLIENT_SIDEBAR;

  const handleRoleChange = (v: string) => {
    setRole(v as Role);
    setActiveKey("overview");
  };

  const fire = (id: string) => setActionId(id);

  return (
    <section className="relative py-12 sm:py-20 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-10 space-y-3">
          <Badge variant="outline" className="border-foreground/20 bg-foreground/5">
            <Sparkles className="h-3 w-3 mr-1.5" /> Canlı Demo Önizleme
          </Badge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
            Panelinizi şimdi keşfedin
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            Avukat veya müvekkil panelini seçin, sol menüden gezin, butonlara tıklayın —
            her özellik ne işe yaradığını size anlatsın.
          </p>
        </div>

        {/* Role tabs */}
        <div className="flex justify-center mb-4 sm:mb-6">
          <Tabs value={role} onValueChange={handleRoleChange}>
            <TabsList className="h-11">
              <TabsTrigger value="lawyer" className="px-6 text-sm">Avukat Paneli</TabsTrigger>
              <TabsTrigger value="client" className="px-6 text-sm">Müvekkil Paneli</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Browser frame */}
        <div className="rounded-xl sm:rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
          {/* mac toolbar */}
          <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-border bg-muted/30">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-400/80" />
              <span className="h-3 w-3 rounded-full bg-yellow-400/80" />
              <span className="h-3 w-3 rounded-full bg-green-400/80" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="px-3 py-1 rounded-md bg-background/60 text-[11px] text-muted-foreground border border-border/50 max-w-xs truncate">
                avukatimdan.com / {role === "lawyer" ? "avukat-paneli" : "musvekkil-paneli"} / {activeKey}
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-400 bg-amber-500/10">
              DEMO
            </Badge>
          </div>

          {/* body */}
          <div className="flex flex-col md:flex-row min-h-[520px] md:min-h-[580px]">
            {/* sidebar */}
            <DemoSidebar items={items} activeKey={activeKey} onSelect={setActiveKey} />

            {/* panel */}
            <div className="flex-1 bg-background/40 p-4 sm:p-6 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${role}-${activeKey}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {renderPanel(role, activeKey, fire)}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* footer cta */}
          <div className="border-t border-border bg-muted/20 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Bu görünüm tamamen demo verilerle hazırlanmıştır. Gerçek hesabınızda kendi verilerinizle karşılaşırsınız.
            </p>
            <Button size="sm" className="gap-2" onClick={() => fire("new-request")}>
              Hesap aç ve dene <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <DemoActionDialog actionId={actionId} onClose={() => setActionId(null)} />
    </section>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────

function DemoSidebar({ items, activeKey, onSelect }: { items: DemoSidebarItem[]; activeKey: string; onSelect: (k: string) => void }) {
  // Auto-open the group that contains the active key, plus any user-toggled
  const initialOpen: Record<string, boolean> = {};
  items.forEach((i) => {
    if (i.children) {
      initialOpen[i.key] = !!i.highlight || i.children.some((c) => c.key === activeKey);
    }
  });
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(initialOpen);
  const toggle = (k: string) => setOpenGroups((p) => ({ ...p, [k]: !p[k] }));

  return (
    <>
      {/* desktop sidebar */}
      <aside className="hidden md:flex md:flex-col w-60 lg:w-64 border-r border-border bg-muted/20 p-3 gap-0.5 overflow-y-auto max-h-[640px]">
        <div className="px-2 py-3 mb-2 flex items-center gap-2">
          <div className="h-7 w-8 bg-foreground rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm" />
          <span className="font-semibold text-sm">Avukatımdan</span>
        </div>
        {items.map((it) => {
          const Icon = it.icon;
          const isLeaf = !it.children;
          const active = activeKey === it.key;
          if (isLeaf) {
            return (
              <button
                key={it.key}
                onClick={() => onSelect(it.key)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors text-left ${
                  active ? "bg-primary/10 text-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate">{it.label}</span>
                {it.badge && <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">{it.badge}</Badge>}
              </button>
            );
          }
          const isOpen = !!openGroups[it.key];
          const groupHasActive = it.children!.some((c) => c.key === activeKey);
          return (
            <div key={it.key}>
              <button
                onClick={() => toggle(it.key)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors text-left w-full ${
                  it.highlight ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-muted"
                } ${groupHasActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate font-medium">{it.label}</span>
                {it.badge && <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">{it.badge}</Badge>}
                {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="ml-4 pl-3 border-l border-border space-y-0.5 py-1">
                      {it.children!.map((c) => {
                        const CIcon = c.icon;
                        const cActive = activeKey === c.key;
                        return (
                          <button
                            key={c.key}
                            onClick={() => onSelect(c.key)}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs w-full text-left transition-colors ${
                              cActive ? "bg-primary/10 text-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            }`}
                          >
                            <CIcon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{c.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </aside>

      {/* mobile chip nav — flatten groups */}
      <div className="md:hidden border-b border-border bg-muted/20 overflow-x-auto">
        <div className="flex gap-1.5 p-2 min-w-max">
          {items.flatMap((it) => {
            const Icon = it.icon;
            if (!it.children) {
              const active = activeKey === it.key;
              return [(
                <button key={it.key} onClick={() => onSelect(it.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition ${
                    active ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground border border-border"
                  }`}>
                  <Icon className="h-3.5 w-3.5" />{it.label}
                </button>
              )];
            }
            return it.children.map((c) => {
              const CIcon = c.icon;
              const active = activeKey === c.key;
              return (
                <button key={c.key} onClick={() => onSelect(c.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition ${
                    active ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground border border-border"
                  }`}>
                  <CIcon className="h-3.5 w-3.5" />{c.label}
                </button>
              );
            });
          })}
        </div>
      </div>
    </>
  );
}

// ─── Panel router ─────────────────────────────────────────────────────

function renderPanel(role: Role, key: string, fire: (id: string) => void) {
  if (role === "lawyer") {
    switch (key) {
      case "overview": return <LawyerOverview fire={fire} />;
      case "requests": return <LawyerRequests fire={fire} />;
      case "cases": return <LawyerCases fire={fire} />;
      case "appointments": return <LawyerAppointments fire={fire} />;
      case "messages": return <LawyerMessages fire={fire} />;
      case "documents": return <DocumentsPanel role="lawyer" fire={fire} />;
      case "finance": return <LawyerFinance fire={fire} />;
      case "profile": return <LawyerProfile fire={fire} />;
      case "workspace-clients": return <LawyerClientsPanel fire={fire} />;
      case "workspace-hearings": return <LawyerHearingsPanel fire={fire} />;
      case "workspace-services": return <LawyerServicesPanel fire={fire} />;
      case "pipeline-offers":
      case "pipeline-strategy":
        return <LawyerRequests fire={fire} />;
      case "pipeline-plans": return <LawyerPaymentPlansPanel fire={fire} />;
      case "schedule-calendar": return <ScheduleCalendarPanel fire={fire} />;
      case "schedule-gcal": return <ScheduleGCalPanel fire={fire} />;
      case "schedule-availability": return <ScheduleAvailabilityPanel fire={fire} />;
      case "tools-petition":
      case "tools-research":
      case "tools-contract":
      case "tools-transcript":
      case "tools-academic":
      case "tools-mediation":
        return <ToolPanel k={key} fire={fire} />;
      case "finance-payouts": return <FinancePayoutsPanel fire={fire} />;
      case "finance-kyc": return <FinanceKycPanel fire={fire} />;
      case "finance-subscription": return <FinanceSubscriptionPanel fire={fire} />;
      case "settings": return <SettingsPanel fire={fire} />;
      case "help": return <HelpPanel fire={fire} />;
      default:
        return <GenericFeaturePanel fire={fire} actionId={key} />;
    }
  } else {
    switch (key) {
      case "overview": return <ClientOverview fire={fire} />;
      case "cases": return <ClientCases fire={fire} />;
      case "new-request": return <ClientNewRequest fire={fire} />;
      case "lawyer-search": return <ClientLawyerSearch fire={fire} />;
      case "appointments": return <ClientAppointments fire={fire} />;
      case "messages": return <ClientMessages fire={fire} />;
      case "documents": return <DocumentsPanel role="client" fire={fire} />;
      case "finance": return <ClientFinance fire={fire} />;
      case "profile": return <ClientProfile fire={fire} />;
      case "matters-requests": return <ClientCases fire={fire} />;
      case "matters-strategy": return <ClientStrategySessionsPanel fire={fire} />;
      case "finance-plans": return <ClientPaymentPlansPanel fire={fire} />;
      case "schedule-calendar": return <ScheduleCalendarPanel fire={fire} />;
      case "settings": return <SettingsPanel fire={fire} />;
      case "help": return <HelpPanel fire={fire} />;
      default:
        return <GenericFeaturePanel fire={fire} actionId={key} />;
    }
  }
}

// ─── Generic panel for explainer-only features ────────────────────────

function GenericFeaturePanel({ fire, actionId }: { fire: (id: string) => void; actionId: string }) {
  const meta = DEMO_ACTIONS[actionId];
  const Icon = meta?.icon ?? Sparkles;
  const title = meta?.title ?? "Özellik";
  const description = meta?.description ?? "Bu özellik gerçek hesabınızda etkinleşir.";
  return (
    <div>
      <PanelHeader title={title} subtitle="Demo önizleme · Gerçek panelinizde aktif olarak kullanılır" actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire(actionId)}>
          <Info className="h-3.5 w-3.5" /> Bu özellik ne yapar?
        </Button>
      } />
      <Card className="p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold mb-1">{title}</p>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire(actionId)}>
                <Eye className="h-3.5 w-3.5" /> Detayı Gör
              </Button>
              <Button size="sm" className="gap-1.5" onClick={() => fire("new-request")}>
                Hesap aç ve dene <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── New lawyer panels ────────────────────────────────────────────────

function LawyerClientsPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Müvekkillerim" subtitle={`${LAWYER_CLIENTS_GRID.length} aktif müvekkil`} actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire("workspace-clients")}>
          <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
        </Button>
      } />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {LAWYER_CLIENTS_GRID.map((c) => (
          <Card key={c.name} className="p-3 flex items-center gap-3 cursor-pointer hover:bg-muted/40" onClick={() => fire("send-message")}>
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-sm font-bold shrink-0">
              {c.name.split(" ").slice(-1)[0][0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{c.name}</p>
              <p className="text-[11px] text-muted-foreground">{c.city} · {c.files} dosya · {c.since}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LawyerHearingsPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Duruşmalar & Süreler" subtitle="Otomatik hatırlatma · e-posta + SMS" actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire("workspace-hearings")}>
          <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
        </Button>
      } />
      <Card className="overflow-hidden">
        {LAWYER_HEARINGS.map((h, i) => (
          <div key={i} className="px-3 py-3 border-b border-border last:border-0 flex items-center gap-3 hover:bg-muted/30 cursor-pointer" onClick={() => fire("view-case")}>
            <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
              <Calendar className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{h.subject}</p>
              <p className="text-[11px] text-muted-foreground">{h.court} · Dosya {h.file}</p>
            </div>
            <Badge variant="outline" className="text-[10px]">{h.date}</Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}

function LawyerServicesPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Hizmet Kataloğum" subtitle="AAÜT 2025-2026 minimumları üzerinden tanımlanır" actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire("workspace-services")}>
          <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
        </Button>
      } />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {LAWYER_SERVICES.map((s) => (
          <Card key={s.name} className="p-3.5">
            <div className="flex items-center gap-2 mb-1.5">
              <Briefcase className="h-4 w-4 text-primary" />
              <Badge variant="outline" className="text-[10px]">{s.duration}</Badge>
            </div>
            <p className="text-sm font-medium leading-tight">{s.name}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{s.range}</p>
            <Button size="sm" variant="outline" className="mt-3 w-full gap-1.5 h-7 text-xs" onClick={() => fire("edit-profile")}>
              <Edit3 className="h-3 w-3" /> Düzenle
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LawyerPaymentPlansPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Plan Önerileri" subtitle="Çift onaylı taksit planları" actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire("pipeline-plans")}>
          <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
        </Button>
      } />
      <div className="space-y-2">
        {LAWYER_PAYMENT_PLANS.map((p, i) => (
          <Card key={i} className="p-3.5 flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{p.client} · {p.file}</p>
              <p className="text-[11px] text-muted-foreground">{p.taksit} · {p.total}</p>
            </div>
            <Badge variant="secondary" className="text-[10px]">{p.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ClientStrategySessionsPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Stratejik Görüşmelerim" subtitle="Planlanmış ve tamamlanmış görüşmeler" actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire("matters-strategy")}>
          <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
        </Button>
      } />
      <div className="space-y-2">
        {CLIENT_STRATEGY_SESSIONS.map((s, i) => (
          <Card key={i} className="p-3.5 flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{s.lawyer}</p>
              <p className="text-[11px] text-muted-foreground">{s.topic} · {s.date}</p>
            </div>
            <Badge variant={s.status === "Tamamlandı" ? "default" : "secondary"} className="text-[10px]">{s.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ClientPaymentPlansPanel({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Ödeme Planlarım" subtitle="Avukatınızla çift onaylı taksit anlaşmaları" actions={
        <Button size="sm" className="gap-1.5" onClick={() => fire("finance-plans")}>
          <Info className="h-3.5 w-3.5" /> Bu sayfa ne yapar?
        </Button>
      } />
      <div className="space-y-2">
        {CLIENT_PAYMENT_PLANS.map((p, i) => (
          <Card key={i} className="p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-sm font-medium truncate">{p.lawyer} · {p.file}</p>
              <Badge variant="outline" className="text-[10px]">{p.total}</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">{p.taksit} · Ödenen: {p.paid}</p>
            <Button size="sm" className="mt-2.5 gap-1.5 h-7 text-xs" onClick={() => fire("pay-now")}>
              <CreditCard className="h-3 w-3" /> Şimdi Öde
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── shared bits ─────

function PanelHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4 sm:mb-5">
      <div>
        <h3 className="text-lg sm:text-xl font-semibold">{title}</h3>
        {subtitle && <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

// ─── LAWYER PANELS ────────────────────────────────────────────────────

function LawyerOverview({ fire }: { fire: (id: string) => void }) {
  const alertColors: Record<string, { bg: string; fg: string }> = {
    urgent: { bg: "bg-red-500/10",   fg: "text-red-600 dark:text-red-400" },
    warn:   { bg: "bg-amber-500/10", fg: "text-amber-600 dark:text-amber-400" },
    info:   { bg: "bg-primary/10",   fg: "text-primary" },
  };
  const alertIcon = (k: string) => k === "alert" ? AlertTriangle : k === "clock" ? Clock : k === "msg" ? MessageSquare : Wallet;
  const score = Math.round((LAWYER_PROFILE_CHECKS.filter(c => c.done).length / LAWYER_PROFILE_CHECKS.length) * 100);

  return (
    <div>
      <PanelHeader
        title="Hoş geldin, Av. Demo 👋"
        subtitle="Avukat panelinize genel bir bakış"
        actions={
          <>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("notifications")}>
              <Bell className="h-3.5 w-3.5" /> Bildirimler
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => fire("new-case")}>
              <PlusCircle className="h-3.5 w-3.5" /> Yeni Dava
            </Button>
          </>
        }
      />

      {/* Action Alerts — "Bugün Ne Yapmam Gerek?" */}
      <div className="mb-3">
        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Bugün Ne Yapmam Gerek?
        </p>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
          {LAWYER_ACTION_ALERTS.map((a, i) => {
            const Icon = alertIcon(a.icon);
            const c = alertColors[a.type];
            return (
              <button key={i} onClick={() => fire(a.action)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:border-primary/30 transition text-left">
                <div className={`p-1.5 rounded-lg ${c.bg} shrink-0`}>
                  <Icon className={`h-3.5 w-3.5 ${c.fg}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-muted-foreground">{a.title}</p>
                  <p className="text-[11px] font-semibold truncate">{a.value}</p>
                </div>
                <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-3">
        {LAWYER_KPIS.map((k) => (
          <Card key={k.label} className="p-3 sm:p-4">
            <p className="text-[11px] sm:text-xs text-muted-foreground">{k.label}</p>
            <p className="text-lg sm:text-2xl font-bold mt-1">{k.value}</p>
            <p className="text-[10px] sm:text-xs text-emerald-500 mt-1 flex items-center gap-0.5">
              <ArrowUpRight className="h-3 w-3" /> {k.trend}
            </p>
          </Card>
        ))}
      </div>

      {/* Main grid: Aktif Davalar | Finans + Profil Skoru */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
        <Card className="p-3 sm:p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium flex items-center gap-1.5"><Scale className="h-4 w-4 text-primary" /> Aktif Davalar</p>
            <button onClick={() => fire("cases")} className="text-[11px] text-primary hover:underline">Tümünü Gör →</button>
          </div>
          <ul className="space-y-1.5">
            {LAWYER_CASES.slice(0, 3).map((c) => (
              <li key={c.no} onClick={() => fire("view-case")}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/40 cursor-pointer">
                <Badge variant="outline" className="text-[10px] font-mono shrink-0">{c.no}</Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{c.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{c.client} · {c.court}</p>
                </div>
                <Badge className="text-[10px] shrink-0">{c.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-3">
          <Card className="p-3 sm:p-4">
            <p className="text-sm font-medium flex items-center gap-1.5 mb-2"><CreditCard className="h-4 w-4 text-primary" /> Finans Özeti</p>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="text-center p-2 rounded-lg bg-muted/40">
                <p className="text-[9px] text-muted-foreground">Bu Ay</p>
                <p className="text-xs font-bold text-primary">₺48.5K</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-muted/40">
                <p className="text-[9px] text-muted-foreground">Net</p>
                <p className="text-xs font-bold text-emerald-500">₺41.2K</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-muted/40">
                <p className="text-[9px] text-muted-foreground">Escrow</p>
                <p className="text-xs font-bold text-amber-500">₺34.7K</p>
              </div>
            </div>
            <button onClick={() => fire("finance")} className="mt-2 w-full text-[10px] text-primary hover:underline">Detay →</button>
          </Card>
          <Card className="p-3 sm:p-4">
            <p className="text-sm font-medium flex items-center gap-1.5 mb-2"><Award className="h-4 w-4 text-primary" /> Profil Skoru</p>
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 shrink-0">
                <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                  <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
                  <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--primary))" strokeWidth="5"
                    strokeDasharray={`${2 * Math.PI * 22}`}
                    strokeDashoffset={`${2 * Math.PI * 22 * (1 - score / 100)}`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-primary">{score}%</div>
              </div>
              <div className="flex-1 space-y-1">
                {LAWYER_PROFILE_CHECKS.slice(0, 3).map((c, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px]">
                    <CheckCircle className={`w-2.5 h-2.5 ${c.done ? "text-green-500" : "text-muted-foreground"}`} />
                    <span className={c.done ? "" : "text-muted-foreground"}>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Yaklaşan + Mesajlar + Performans Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-primary" /> Yaklaşan</p>
            <button onClick={() => fire("appointments")} className="text-[11px] text-primary hover:underline">→</button>
          </div>
          <ul className="space-y-1.5">
            {LAWYER_APPOINTMENTS.map((a, i) => (
              <li key={i} onClick={() => fire("view-case")} className="flex items-center gap-2 p-1.5 rounded-md hover:bg-muted/40 cursor-pointer">
                <div className="text-center min-w-[36px]">
                  <p className="text-[10px] font-bold text-primary leading-none">{a.time.split(" ")[0]}</p>
                  <p className="text-[9px] text-muted-foreground">{a.duration}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium truncate">{a.with}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{a.topic}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium flex items-center gap-1.5"><MessageSquare className="h-4 w-4 text-primary" /> Son Mesajlar</p>
            <button onClick={() => fire("messages")} className="text-[11px] text-primary hover:underline">→</button>
          </div>
          <ul className="space-y-1.5">
            {LAWYER_THREADS.map((t, i) => (
              <li key={i} onClick={() => fire("send-message")} className="flex items-start gap-2 p-1.5 rounded-md hover:bg-muted/40 cursor-pointer">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-3 h-3 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[11px] font-semibold truncate">{t.name}</p>
                    <span className="text-[9px] text-muted-foreground">{t.time}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">{t.last}</p>
                </div>
                {t.unread > 0 && <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1 shrink-0" />}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-3 sm:p-4">
          <p className="text-sm font-medium mb-2">Haftalık Tahsilat</p>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={LAWYER_WEEKLY_CHART}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="d" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 11 }} />
                <Bar dataKey="v" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function LawyerRequests({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Gelen Talepler" subtitle="Müvekkillerden gelen Strateji Görüşmesi Talepleri (TBB uyumlu — siz başvurmuyorsunuz, talep size geliyor)" />
      <div className="space-y-2">
        {LAWYER_REQUESTS.map((r) => (
          <Card key={r.id} className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-[10px]">{r.id}</Badge>
                  <span className="text-[11px] text-muted-foreground">{r.city} · {r.time}</span>
                </div>
                <p className="text-sm font-medium truncate">{r.title}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("decline-request")}>
                  <XCircle className="h-3.5 w-3.5" /> Reddet
                </Button>
                <Button size="sm" className="gap-1.5" onClick={() => fire("accept-request")}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Kabul Et
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LawyerCases({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader
        title="Davalarım"
        subtitle={`${LAWYER_CASES.length} aktif dosya`}
        actions={
          <>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("filter")}>
              <Filter className="h-3.5 w-3.5" /> Filtre
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => fire("new-case")}>
              <PlusCircle className="h-3.5 w-3.5" /> Yeni Dava
            </Button>
          </>
        }
      />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-muted/40 text-[10px] sm:text-xs text-muted-foreground uppercase">
              <tr>
                <th className="text-left px-3 py-2.5">Dosya No</th>
                <th className="text-left px-3 py-2.5">Başlık</th>
                <th className="text-left px-3 py-2.5 hidden sm:table-cell">Müvekkil</th>
                <th className="text-left px-3 py-2.5">Tür</th>
                <th className="text-left px-3 py-2.5 hidden md:table-cell">Mahkeme</th>
                <th className="text-left px-3 py-2.5 hidden md:table-cell">Tarih</th>
                <th className="text-left px-3 py-2.5">Durum</th>
              </tr>
            </thead>
            <tbody>
              {LAWYER_CASES.map((c) => (
                <tr key={c.no} className="border-t border-border hover:bg-muted/30 cursor-pointer" onClick={() => fire("view-case")}>
                  <td className="px-3 py-2.5 font-mono text-[11px]">{c.no}</td>
                  <td className="px-3 py-2.5 font-medium">{c.title}</td>
                  <td className="px-3 py-2.5 hidden sm:table-cell text-muted-foreground">{c.client}</td>
                  <td className="px-3 py-2.5"><Badge variant="secondary" className="text-[10px]">{c.type}</Badge></td>
                  <td className="px-3 py-2.5 hidden md:table-cell text-muted-foreground">{c.court}</td>
                  <td className="px-3 py-2.5 hidden md:table-cell text-muted-foreground">{c.date}</td>
                  <td className="px-3 py-2.5"><Badge className="text-[10px]">{c.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function LawyerAppointments({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader
        title="Randevular"
        subtitle="Bugünkü ve gelecek randevularınız"
        actions={
          <Button size="sm" className="gap-1.5" onClick={() => fire("schedule-appointment")}>
            <Calendar className="h-3.5 w-3.5" /> Yeni Randevu
          </Button>
        }
      />
      <div className="grid gap-2">
        {LAWYER_APPOINTMENTS.map((a, i) => (
          <Card key={i} className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="text-center sm:w-20">
              <p className="text-base sm:text-lg font-semibold">{a.time}</p>
              <p className="text-[10px] text-muted-foreground">{a.duration}</p>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{a.with}</p>
              <p className="text-xs text-muted-foreground truncate">{a.topic}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("view-case")}>
                <Eye className="h-3.5 w-3.5" /> Detay
              </Button>
              {a.today && (
                <Button size="sm" className="gap-1.5" onClick={() => fire("join-meeting")}>
                  <Video className="h-3.5 w-3.5" /> Katıl
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LawyerMessages({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Mesajlar" subtitle="Uçtan uca şifreli iletişim" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-2 md:col-span-1">
          {LAWYER_THREADS.map((t, i) => (
            <button
              key={i}
              onClick={() => fire("send-message")}
              className={`w-full text-left p-2.5 rounded-md hover:bg-muted ${i === 0 ? "bg-muted/60" : ""}`}
            >
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <p className="text-sm font-medium truncate">{t.name}</p>
                <span className="text-[10px] text-muted-foreground shrink-0">{t.time}</span>
              </div>
              <p className="text-xs text-muted-foreground truncate">{t.last}</p>
              {t.unread > 0 && <Badge className="mt-1 h-4 text-[10px]">{t.unread} yeni</Badge>}
            </button>
          ))}
        </Card>
        <Card className="p-3 md:col-span-2 flex flex-col min-h-[280px]">
          <div className="border-b border-border pb-2 mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">{LAWYER_THREADS[0].name}</p>
            <Button size="sm" variant="ghost" className="h-7 gap-1.5" onClick={() => fire("video-call")}>
              <Phone className="h-3.5 w-3.5" /> Ara
            </Button>
          </div>
          <div className="flex-1 space-y-2 mb-3">
            <div className="bg-muted rounded-lg p-2.5 text-xs max-w-[80%]">Merhaba, sözleşme taslağını paylaşır mısınız?</div>
            <div className="bg-primary text-primary-foreground rounded-lg p-2.5 text-xs max-w-[80%] ml-auto">Tabii, hemen iletiyorum.</div>
            <div className="bg-muted rounded-lg p-2.5 text-xs max-w-[80%]">Sözleşme taslağını inceledim, küçük bir revizyon önerim var.</div>
          </div>
          <div className="flex gap-2">
            <Input placeholder="Mesajınızı yazın…" className="h-9 text-xs" onClick={() => fire("send-message")} readOnly />
            <Button size="sm" className="h-9 gap-1.5" onClick={() => fire("send-message")}>
              <Send className="h-3.5 w-3.5" /> Gönder
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function LawyerFinance({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader
        title="Finans"
        subtitle="Escrow bakiyesi ve haftalık ödemeler"
        actions={
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("view-invoice")}>
            <FileText className="h-3.5 w-3.5" /> Fatura
          </Button>
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <Card className="p-3 sm:p-4">
          <p className="text-xs text-muted-foreground">Escrow Bakiye</p>
          <p className="text-2xl font-bold mt-1">₺34.700</p>
          <p className="text-[10px] text-muted-foreground mt-1">3 dosyada bekliyor</p>
        </Card>
        <Card className="p-3 sm:p-4">
          <p className="text-xs text-muted-foreground">Sonraki Ödeme</p>
          <p className="text-2xl font-bold mt-1">Cuma</p>
          <p className="text-[10px] text-muted-foreground mt-1">Haftalık otomatik aktarım</p>
        </Card>
        <Card className="p-3 sm:p-4">
          <p className="text-xs text-muted-foreground">Bu Yıl Toplam</p>
          <p className="text-2xl font-bold mt-1">₺512.300</p>
          <p className="text-[10px] text-emerald-500 mt-1">+%24 geçen yıla göre</p>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <div className="px-3 py-2.5 border-b border-border bg-muted/30 text-xs font-medium">Son Aktarımlar</div>
        {LAWYER_PAYOUTS.map((p) => (
          <div key={p.ref} className="px-3 py-2.5 border-b border-border last:border-0 flex items-center justify-between text-xs">
            <div>
              <p className="font-mono">{p.ref}</p>
              <p className="text-[10px] text-muted-foreground">{p.date}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{p.amount}</p>
              <Badge variant={p.status === "Ödendi" ? "default" : "secondary"} className="text-[10px] mt-0.5">{p.status}</Badge>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function LawyerProfile({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader
        title="Rehber Profilim"
        subtitle="Dijital Kartvizit + Bilgi Bankası — TBB uyumlu (fiyat / yıldız / yorum gösterilmez)"
        actions={
          <>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("view-profile")}>
              <Eye className="h-3.5 w-3.5" /> Önizle
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => fire("edit-profile")}>
              <Edit3 className="h-3.5 w-3.5" /> Düzenle
            </Button>
          </>
        }
      />
      <Card className="p-4 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-xl font-bold">
            AD
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base sm:text-lg font-semibold">Av. A. Demir (Demo)</p>
            <p className="text-xs text-muted-foreground">İstanbul Barosu · Sicil 00000</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {["İş Hukuku", "Sözleşmeler", "Tüketici"].map((s) => (
                <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs font-medium mb-2">Yayınlanan Bilgi Makaleleri (Demo)</p>
          <ul className="space-y-1.5">
            {["Kıdem Tazminatında Hesaplama Esasları", "İhbar Süreleri ve İade Davası", "Tüketici Hakem Heyeti Süreçleri"].map((t) => (
              <li key={t} className="flex items-center justify-between text-xs hover:bg-muted/50 rounded p-1.5 cursor-pointer" onClick={() => fire("view-profile")}>
                <span className="truncate">{t}</span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}

// ─── CLIENT PANELS ────────────────────────────────────────────────────

function ClientOverview({ fire }: { fire: (id: string) => void }) {
  const kpiColor: Record<string, { bg: string; fg: string }> = {
    primary: { bg: "bg-primary/10",   fg: "text-primary" },
    bordo:   { bg: "bg-bordo/10",     fg: "text-bordo" },
    green:   { bg: "bg-green-500/10", fg: "text-green-600 dark:text-green-400" },
  };
  const alertIcon: Record<string, any> = { appt: Calendar, msg: MessageSquare, pay: Wallet, doc: FileText };
  const main = CLIENT_CASES[0];
  const stepIdx = 2; // demo: "Dava Açıldı"
  const trustScore = Math.round((CLIENT_TRUST_CHECKS.filter(c => c.done).length / CLIENT_TRUST_CHECKS.length) * 100);

  return (
    <div>
      <PanelHeader
        title="İyi günler, Demo Müvekkil 👋"
        subtitle="Bugün ne yapmam gerekiyor?"
        actions={
          <Button size="sm" className="gap-1.5" onClick={() => fire("new-request")}>
            <Sparkles className="h-3.5 w-3.5" /> Yeni Talep
          </Button>
        }
      />

      {/* Hızlı Bakış — 4'lü KPI */}
      <Card className="p-3 sm:p-4 mb-3">
        <p className="text-sm font-medium flex items-center gap-1.5 mb-2"><Scale className="h-4 w-4 text-primary" /> Hızlı Bakış</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CLIENT_QUICK_KPIS.map((k, i) => {
            const c = kpiColor[k.color];
            const Icon = [Scale, Calendar, MessageSquare, Wallet][i];
            return (
              <button key={i} onClick={() => fire(["cases","appointments","messages","finance"][i])}
                className="text-left p-2.5 rounded-xl border bg-card hover:border-primary/30 hover:shadow-sm transition">
                <div className={`p-1.5 rounded-lg ${c.bg} w-fit mb-1.5`}>
                  <Icon className={`w-3.5 h-3.5 ${c.fg}`} />
                </div>
                <p className="text-[10px] text-muted-foreground">{k.label}</p>
                <p className={`text-base font-bold ${c.fg}`}>{k.value}</p>
                <p className="text-[9px] text-muted-foreground">{k.sub}</p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Uyarı kartları */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 mb-3">
        {CLIENT_ALERTS.map((a, i) => {
          const Icon = alertIcon[a.kind] || Bell;
          return (
            <button key={i} onClick={() => fire(a.action)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-border bg-card hover:border-primary/30 transition text-left">
              <div className="p-1.5 rounded-lg bg-bordo/10 shrink-0"><Icon className="h-3.5 w-3.5 text-bordo" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-muted-foreground">{a.title}</p>
                <p className="text-[11px] font-semibold truncate">{a.value}</p>
              </div>
              <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Aktif Dava — timeline */}
      <Card className="border-primary/20 mb-3">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Aktif Dosya</span>
          </div>
          <Badge className="text-[10px]">Devam Ediyor</Badge>
        </div>
        <div className="px-4 pb-4">
          <h3 className="text-sm font-bold leading-tight">{main.title}</h3>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground mb-3 mt-1">
            <span className="flex items-center gap-1"><User className="w-3 h-3" /> {main.lawyer}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 2 saat önce</span>
          </div>
          <div className="flex items-center gap-1 mb-3 overflow-x-auto pb-1">
            {CLIENT_TIMELINE_STEPS.map((step, i) => {
              const done = i < stepIdx;
              const active = i === stepIdx;
              return (
                <div key={i} className="flex items-center gap-1 flex-shrink-0">
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-medium whitespace-nowrap ${
                    done ? "bg-primary/10 text-primary" : active ? "bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/40" : "bg-muted text-muted-foreground"
                  }`}>
                    {done ? <CheckCircle className="w-2.5 h-2.5" /> : active ? <Clock className="w-2.5 h-2.5" /> : <div className="w-2.5 h-2.5 rounded-full border border-current" />}
                    <span className="hidden sm:inline">{step}</span>
                  </div>
                  {i < CLIENT_TIMELINE_STEPS.length - 1 && <div className={`w-2 h-px ${done ? "bg-primary/40" : "bg-border"}`} />}
                </div>
              );
            })}
          </div>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("view-case")}>
            Detaya Git <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
      </Card>

      {/* Yaklaşan Randevular | Mesajlar | Finans + Güven Skoru */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-primary" /> Yaklaşan Randevular</p>
            <button onClick={() => fire("appointments")} className="text-[11px] text-primary hover:underline">→</button>
          </div>
          <ul className="space-y-1.5">
            {CLIENT_APPOINTMENTS.map((a, i) => (
              <li key={i} onClick={() => fire("appointments")} className="flex items-center gap-2 p-1.5 rounded-md bg-muted/40 hover:bg-muted/60 cursor-pointer">
                <div className="text-center min-w-[36px]">
                  <p className="text-[10px] font-bold text-primary leading-none">{a.time.split(" ")[0]}</p>
                  <p className="text-[9px] text-muted-foreground">{a.time.split(" ")[1] || ""}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium truncate">{a.with}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{a.topic}</p>
                </div>
                <Badge variant={a.status === "Onaylı" ? "default" : "secondary"} className="text-[9px] shrink-0">{a.status}</Badge>
              </li>
            ))}
          </ul>
          <Button size="sm" variant="outline" className="w-full mt-2 text-[11px] h-7 gap-1.5" onClick={() => fire("appointments")}>
            <PlusCircle className="h-3 w-3" /> Randevu Al
          </Button>
        </Card>

        <Card className="p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium flex items-center gap-1.5"><MessageSquare className="h-4 w-4 text-primary" /> Son Mesajlar</p>
            <button onClick={() => fire("messages")} className="text-[11px] text-primary hover:underline">→</button>
          </div>
          <ul className="space-y-1.5">
            {CLIENT_THREADS.map((t, i) => (
              <li key={i} onClick={() => fire("messages")} className="flex items-start gap-2 p-1.5 rounded-md hover:bg-muted/40 cursor-pointer">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-3 h-3 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[11px] font-semibold truncate">{t.name}</p>
                    <span className="text-[9px] text-muted-foreground">{t.time}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">{t.last}</p>
                </div>
                {t.unread > 0 && <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1 shrink-0" />}
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-3">
          <Card className="p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-primary" /> Finans Özeti</p>
              <button onClick={() => fire("finance")} className="text-[11px] text-primary hover:underline">→</button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              <div className="text-center p-1.5 rounded-lg bg-muted/40">
                <p className="text-[9px] text-muted-foreground">Bakiye</p>
                <p className="text-xs font-bold text-primary">₺7.5K</p>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-muted/40">
                <p className="text-[9px] text-muted-foreground">Ödenen</p>
                <p className="text-xs font-bold text-emerald-500">₺5K</p>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-muted/40">
                <p className="text-[9px] text-muted-foreground">Bekleyen</p>
                <p className="text-xs font-bold text-amber-500">₺2.5K</p>
              </div>
            </div>
            <button onClick={() => fire("pay-now")} className="w-full flex items-center justify-between px-2 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-700 dark:text-amber-400 hover:bg-amber-500/15">
              <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Bekleyen ödeme</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </Card>
          <Card className="p-3 sm:p-4">
            <p className="text-sm font-medium flex items-center gap-1.5 mb-2"><Star className="h-4 w-4 text-primary" /> Güven Skoru</p>
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 shrink-0">
                <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                  <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
                  <circle cx="28" cy="28" r="22" fill="none" stroke="hsl(var(--primary))" strokeWidth="5"
                    strokeDasharray={`${2 * Math.PI * 22}`}
                    strokeDashoffset={`${2 * Math.PI * 22 * (1 - trustScore / 100)}`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-primary">{trustScore}%</div>
              </div>
              <div className="flex-1 space-y-0.5">
                {CLIENT_TRUST_CHECKS.slice(0, 3).map((c, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[9px]">
                    <CheckCircle className={`w-2.5 h-2.5 ${c.done ? "text-green-500" : "text-muted-foreground"}`} />
                    <span className={c.done ? "" : "text-muted-foreground"}>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ClientCases({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Hukuki Süreçlerim" subtitle="Aktif dosyalarınız ve ilerleme durumu" />
      <div className="space-y-2">
        {CLIENT_CASES.map((c) => (
          <Card key={c.no} className="p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <Badge variant="outline" className="text-[10px] font-mono">{c.no}</Badge>
                  <span className="text-xs text-muted-foreground">{c.lawyer}</span>
                </div>
                <p className="text-sm font-medium">{c.title}</p>
              </div>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("view-case")}>
                <Eye className="h-3.5 w-3.5" /> Detay
              </Button>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary" style={{ width: `${c.progress}%` }} />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">İlerleme %{c.progress} · Sıradaki: {c.nextStep}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ClientNewRequest({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Yeni Danışmanlık Talebi" subtitle="Hukuki sorununuzu kısaca anlatın — sistem en uygun avukatları alfabetik olarak gösterecek" />
      <Card className="p-4 sm:p-6 space-y-4">
        <div>
          <label className="text-xs font-medium block mb-1.5">Hukuk Alanı</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {["Aile", "İş", "Tüketici", "Borçlar"].map((s, i) => (
              <button key={s} onClick={() => fire("new-request")}
                className={`px-3 py-2 rounded-md border text-xs ${i === 0 ? "bg-primary/10 border-primary/30 font-medium" : "border-border hover:bg-muted"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-medium block mb-1.5">Sorun Özeti</label>
          <textarea
            readOnly
            onClick={() => fire("new-request")}
            value="Demo: 5 yıldır çalıştığım iş yerinden haksız çıkışım yapıldı. Kıdem tazminatı talep etmek istiyorum…"
            className="w-full h-20 rounded-md border border-border bg-background px-3 py-2 text-xs cursor-pointer"
          />
        </div>
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
          <p className="text-[11px] text-muted-foreground">AAÜT 2025-2026 baz alınarak ön değerlendirme yapılır.</p>
          <Button size="sm" className="gap-1.5" onClick={() => fire("new-request")}>
            Devam Et <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}

function ClientLawyerSearch({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Avukat Bul" subtitle="TBB uyumlu alfabetik dizin · fiyat / yıldız gösterilmez" />
      <div className="flex gap-2 mb-3">
        <Input placeholder="Şehir veya uzmanlık…" className="h-9 text-xs" onClick={() => fire("search-lawyer")} readOnly />
        <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("filter")}>
          <Filter className="h-3.5 w-3.5" /> Filtre
        </Button>
      </div>
      <div className="space-y-2">
        {CLIENT_LAWYERS.map((l) => (
          <Card key={l.name} className="p-3 sm:p-4 flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-sm font-bold shrink-0">
              {l.name.split(" ").slice(-1)[0][0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{l.name} <span className="text-[10px] text-muted-foreground font-normal">(Demo)</span></p>
              <p className="text-xs text-muted-foreground truncate">{l.spec}</p>
              <p className="text-[10px] text-muted-foreground">{l.city} · {l.bar}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Button size="sm" variant="outline" className="h-7 gap-1.5" onClick={() => fire("view-profile")}>
                <Eye className="h-3 w-3" /> Profil
              </Button>
              <Button size="sm" className="h-7 gap-1.5" onClick={() => fire("select-lawyer")}>
                <UserPlus className="h-3 w-3" /> Seç
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ClientAppointments({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Randevularım" subtitle="Onaylı ve bekleyen görüşmeleriniz" />
      <div className="space-y-2">
        {CLIENT_APPOINTMENTS.map((a, i) => (
          <Card key={i} className="p-3 sm:p-4 flex items-center gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{a.with}</p>
              <p className="text-xs text-muted-foreground">{a.topic}</p>
              <p className="text-[11px] mt-0.5">{a.time}</p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Badge variant={a.status === "Onaylı" ? "default" : "secondary"} className="text-[10px]">{a.status}</Badge>
              {a.status === "Onaylı" && (
                <Button size="sm" className="h-7 gap-1.5" onClick={() => fire("join-meeting")}>
                  <Video className="h-3 w-3" /> Katıl
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ClientMessages({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader title="Mesajlar" subtitle="Avukatınızla şifreli iletişim" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-2 md:col-span-1">
          {CLIENT_THREADS.map((t, i) => (
            <button key={i} onClick={() => fire("send-message")}
              className={`w-full text-left p-2.5 rounded-md hover:bg-muted ${i === 0 ? "bg-muted/60" : ""}`}>
              <div className="flex items-center justify-between mb-0.5">
                <p className="text-sm font-medium truncate">{t.name}</p>
                <span className="text-[10px] text-muted-foreground shrink-0">{t.time}</span>
              </div>
              <p className="text-xs text-muted-foreground truncate">{t.last}</p>
              {t.unread > 0 && <Badge className="mt-1 h-4 text-[10px]">{t.unread} yeni</Badge>}
            </button>
          ))}
        </Card>
        <Card className="p-3 md:col-span-2 flex flex-col min-h-[280px]">
          <div className="border-b border-border pb-2 mb-2">
            <p className="text-sm font-medium">{CLIENT_THREADS[0].name}</p>
          </div>
          <div className="flex-1 space-y-2 mb-3">
            <div className="bg-primary text-primary-foreground rounded-lg p-2.5 text-xs max-w-[80%] ml-auto">Belgeleri yükledim, bakar mısınız?</div>
            <div className="bg-muted rounded-lg p-2.5 text-xs max-w-[80%]">Belgeleri inceledim, yarın detayını konuşalım.</div>
          </div>
          <div className="flex gap-2">
            <Input placeholder="Mesajınızı yazın…" className="h-9 text-xs" onClick={() => fire("send-message")} readOnly />
            <Button size="sm" className="h-9 gap-1.5" onClick={() => fire("send-message")}>
              <Send className="h-3.5 w-3.5" /> Gönder
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function DocumentsPanel({ role, fire }: { role: Role; fire: (id: string) => void }) {
  const docs = role === "lawyer" ? LAWYER_DOCS : CLIENT_DOCS;
  return (
    <div>
      <PanelHeader
        title={role === "lawyer" ? "Belgeler" : "Belgelerim"}
        subtitle="3 katmanlı antivirüs taraması · imzalı URL'ler 15 dk"
        actions={
          <Button size="sm" className="gap-1.5" onClick={() => fire("upload-doc")}>
            <Upload className="h-3.5 w-3.5" /> Yükle
          </Button>
        }
      />
      <Card className="overflow-hidden">
        {docs.map((d, i) => (
          <div key={i} className="px-3 py-2.5 border-b border-border last:border-0 flex items-center gap-3">
            <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{d.name}</p>
              <p className="text-[10px] text-muted-foreground">{d.type} · {d.size} · {d.date}</p>
            </div>
            <Button size="sm" variant="ghost" className="h-7 gap-1.5" onClick={() => fire("download-doc")}>
              <Download className="h-3.5 w-3.5" /> İndir
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

function ClientFinance({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader
        title="Ödemelerim"
        subtitle="Escrow korumalı ödeme — itiraz olmazsa 48 saatte avukata aktarılır"
        actions={
          <Button size="sm" className="gap-1.5" onClick={() => fire("pay-now")}>
            <CreditCard className="h-3.5 w-3.5" /> Şimdi Öde
          </Button>
        }
      />
      <div className="space-y-2">
        {CLIENT_PAYMENTS.map((p) => (
          <Card key={p.ref} className="p-3 sm:p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-muted flex items-center justify-center shrink-0">
              <CreditCard className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{p.amount}</p>
              <p className="text-[11px] text-muted-foreground truncate">{p.note} · <span className="font-mono">{p.ref}</span></p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Badge variant={p.status === "Aktarıldı" ? "default" : "secondary"} className="text-[10px]">{p.status}</Badge>
              <Button size="sm" variant="ghost" className="h-6 text-[10px] gap-1" onClick={() => fire("view-invoice")}>
                <FileText className="h-3 w-3" /> Fatura
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ClientProfile({ fire }: { fire: (id: string) => void }) {
  return (
    <div>
      <PanelHeader
        title="Profilim"
        subtitle="KVKK uyumlu kişisel bilgileriniz"
        actions={
          <>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => fire("settings")}>
              <Settings className="h-3.5 w-3.5" /> Ayarlar
            </Button>
            <Button size="sm" className="gap-1.5" onClick={() => fire("edit-profile")}>
              <Edit3 className="h-3.5 w-3.5" /> Düzenle
            </Button>
          </>
        }
      />
      <Card className="p-4 sm:p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-lg font-bold">DM</div>
          <div>
            <p className="text-base font-semibold">Demo Müvekkil 1</p>
            <p className="text-xs text-muted-foreground">demo@avukatimdan.com</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            { l: "TC Kimlik", v: "•••• •••• 4521", lock: true },
            { l: "Telefon", v: "+90 5•• ••• 12 34" },
            { l: "Şehir", v: "İstanbul" },
            { l: "Bildirim", v: "E-posta + SMS" },
          ].map((f) => (
            <div key={f.l} className="rounded-md border border-border p-2.5">
              <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                {f.lock && <Lock className="h-3 w-3" />} {f.l}
              </p>
              <p className="font-medium mt-0.5">{f.v}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

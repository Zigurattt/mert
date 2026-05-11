import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Briefcase,
  User,
  LogOut,
  MessageSquare,
  FileSignature,
  CreditCard,
  Settings,
  HelpCircle,
  Calendar,
  Users,
  ChevronDown,
  ChevronRight,
  Inbox,
  BookOpen,
  ShieldCheck,
  Send,
  Scale,
  Video,
  Clock,
  CalendarCheck,
  Zap,
  FileText,
  MoreHorizontal,
  Mic,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { useSidebar } from "@/components/ui/sidebar";

interface LawyerSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface SidebarChild {
  label: string;
  icon: React.ReactNode;
  action: () => void;
  active?: boolean;
}

interface SidebarGroupProps {
  label: string;
  icon: React.ReactNode;
  children: SidebarChild[];
  isOpen: boolean;
  onToggle: () => void;
  highlight?: boolean;
}

function SidebarGroup({ label, icon, children, isOpen, onToggle, highlight }: SidebarGroupProps) {
  const { open, animate } = useSidebar();

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className={`flex items-center gap-3 group/sidebar py-2.5 w-full text-left rounded-lg px-3 transition-colors cursor-pointer ${
          open ? "justify-start" : "justify-center"
        } ${highlight ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-muted"}`}
      >
        {icon}
        <motion.span
          animate={{
            display: animate ? (open ? "inline-block" : "none") : "inline-block",
            opacity: animate ? (open ? 1 : 0) : 1,
          }}
          className="text-foreground text-sm whitespace-pre inline-block !p-0 !m-0 flex-1 font-medium"
        >
          {label}
        </motion.span>
        {open && (
          <motion.span animate={{ opacity: open ? 1 : 0 }} className="text-muted-foreground">
            {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </motion.span>
        )}
      </button>
      <AnimatePresence>
        {isOpen && open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="ml-4 pl-3 border-l border-border space-y-0.5 py-1">
              {children.map((child, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={child.action}
                  className={`flex items-center gap-2.5 py-2 w-full text-left rounded-md px-2.5 transition-colors cursor-pointer ${
                    child.active ? "bg-muted text-foreground" : "hover:bg-muted text-foreground/80"
                  }`}
                >
                  {child.icon}
                  <span className="text-xs whitespace-pre">{child.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function LawyerSidebar({ activeTab, setActiveTab }: LawyerSidebarProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const { unreadCount } = useUnreadMessages();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    workspace: true,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({ title: t('auth.logoutSuccess'), description: t('auth.logoutSuccess') });
      navigate('/', { replace: true });
    } catch {
      toast({ title: t('common.error'), description: t('common.error'), variant: "destructive" });
    }
  };

  const iconClass = "text-foreground h-5 w-5 flex-shrink-0";
  const subIconClass = "text-foreground/70 h-4 w-4 flex-shrink-0";

  const isActive = (tab: string) => activeTab === tab;

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-6">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {open ? <Logo /> : <LogoIcon />}
          <div className="mt-8 flex flex-col gap-0.5">
            {/* 1. Genel Bakış */}
            <SidebarLink link={{
              label: "Genel Bakış",
              href: "#",
              icon: <LayoutDashboard className={iconClass} />,
              action: () => setActiveTab("overview"),
            }} />

            {/* 2. İş Akışı — Müvekkil-merkezli tek hub */}
            <SidebarGroup
              label="İş Akışı"
              icon={<Briefcase className={iconClass} />}
              isOpen={!!openGroups["workspace"]}
              onToggle={() => toggleGroup("workspace")}
              highlight
              children={[
                { label: "Müvekkillerim", icon: <Users className={subIconClass} />, action: () => setActiveTab("workspace-clients"), active: isActive("workspace-clients") },
                { label: "Davalar & Dosyalar", icon: <Scale className={subIconClass} />, action: () => setActiveTab("workspace-cases"), active: isActive("workspace-cases") },
                { label: "Duruşmalar & Süreler", icon: <CalendarCheck className={subIconClass} />, action: () => setActiveTab("workspace-hearings"), active: isActive("workspace-hearings") },
                { label: "Hizmet Kataloğum", icon: <Briefcase className={subIconClass} />, action: () => setActiveTab("workspace-services"), active: isActive("workspace-services") },
              ]}
            />

            {/* 3. Talepler & Görüşmeler */}
            <SidebarGroup
              label="Talepler & Görüşmeler"
              icon={<Inbox className={iconClass} />}
              isOpen={!!openGroups["pipeline"]}
              onToggle={() => toggleGroup("pipeline")}
              children={[
                { label: "Danışmanlık Talepleri", icon: <FileText className={subIconClass} />, action: () => setActiveTab("listings-hub"), active: isActive("listings-hub") },
                { label: "Ön Değerlendirmelerim", icon: <Send className={subIconClass} />, action: () => setActiveTab("listings-hub-offers"), active: isActive("listings-hub-offers") },
                { label: "Stratejik Görüşmeler", icon: <Sparkle className={subIconClass} />, action: () => setActiveTab("listings-hub-strategy"), active: isActive("listings-hub-strategy") },
                { label: "Plan Önerileri", icon: <CreditCard className={subIconClass} />, action: () => setActiveTab("listings-hub-plans"), active: isActive("listings-hub-plans") },
              ]}
            />

            {/* 4. Randevular & Takvim */}
            <SidebarGroup
              label="Randevular & Takvim"
              icon={<Calendar className={iconClass} />}
              isOpen={!!openGroups["schedule"]}
              onToggle={() => toggleGroup("schedule")}
              children={[
                { label: "Görüşmelerim", icon: <Video className={subIconClass} />, action: () => setActiveTab("appointments-hub"), active: isActive("appointments-hub") },
                { label: "Takvim", icon: <Calendar className={subIconClass} />, action: () => setActiveTab("appointments-hub-calendar"), active: isActive("appointments-hub-calendar") },
                { label: "Google Takvim", icon: <CalendarCheck className={subIconClass} />, action: () => setActiveTab("appointments-hub-gcal"), active: isActive("appointments-hub-gcal") },
                { label: "Müsaitlik", icon: <Clock className={subIconClass} />, action: () => setActiveTab("appointments-hub-availability"), active: isActive("appointments-hub-availability") },
              ]}
            />

            {/* 5. Mesajlar */}
            <SidebarLink link={{
              label: "Mesajlar",
              href: "#",
              icon: (
                <div className="relative">
                  <MessageSquare className={iconClass} />
                  {unreadCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[10px] font-bold">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </div>
              ),
              action: () => setActiveTab("clients"),
            }} />

            {/* 6. Hukuki Araçlar */}
            <SidebarGroup
              label="Hukuki Araçlar"
              icon={<FileSignature className={iconClass} />}
              isOpen={!!openGroups["tools"]}
              onToggle={() => toggleGroup("tools")}
              children={[
                { label: "Dilekçe & Sözleşme", icon: <FileSignature className={subIconClass} />, action: () => setActiveTab("tools-hub"), active: isActive("tools-hub") },
                { label: "Emsal Karar Arama", icon: <BookOpen className={subIconClass} />, action: () => setActiveTab("tools-hub-research"), active: isActive("tools-hub-research") },
                { label: "Sözleşme Analizi", icon: <FileText className={subIconClass} />, action: () => setActiveTab("tools-hub-contract"), active: isActive("tools-hub-contract") },
                { label: "Transkript Doğrula", icon: <ShieldCheck className={subIconClass} />, action: () => setActiveTab("tools-hub-transcript"), active: isActive("tools-hub-transcript") },
                { label: "Duruşma Dinleyici", icon: <Mic className={subIconClass} />, action: () => setActiveTab("tools-hub-hearing"), active: isActive("tools-hub-hearing") },
                { label: "Akademik Bilgi Notu", icon: <MoreHorizontal className={subIconClass} />, action: () => setActiveTab("tools-hub-academic"), active: isActive("tools-hub-academic") },
                { label: "Arabuluculuk", icon: <MoreHorizontal className={subIconClass} />, action: () => setActiveTab("tools-hub-mediation"), active: isActive("tools-hub-mediation") },
              ]}
            />

            {/* 7. Finans */}
            <SidebarGroup
              label="Finans"
              icon={<CreditCard className={iconClass} />}
              isOpen={!!openGroups["finance"]}
              onToggle={() => toggleGroup("finance")}
              children={[
                { label: "Gelir & Kazanç", icon: <CreditCard className={subIconClass} />, action: () => setActiveTab("finance"), active: isActive("finance") },
                { label: "Haftalık Hakediş", icon: <Send className={subIconClass} />, action: () => setActiveTab("finance-payouts"), active: isActive("finance-payouts") },
                { label: "KYC / Finansal Profil", icon: <ShieldCheck className={subIconClass} />, action: () => setActiveTab("finance-kyc"), active: isActive("finance-kyc") },
                { label: "Abonelik & Paketler", icon: <Zap className={subIconClass} />, action: () => setActiveTab("finance-subscription"), active: isActive("finance-subscription") },
              ]}
            />

            <div className="my-3 border-t border-border" />

            <SidebarLink link={{ label: "Profil & Büro", href: "#", icon: <User className={iconClass} />, action: () => setActiveTab("profile") }} />
            <SidebarLink link={{ label: "Hesap Ayarları", href: "#", icon: <Settings className={iconClass} />, action: () => setActiveTab("settings") }} />
            <SidebarLink link={{ label: "Yardım", href: "#", icon: <HelpCircle className={iconClass} />, action: () => setActiveTab("help") }} />
            <SidebarLink link={{ label: t('nav.logout'), href: "#", icon: <LogOut className={iconClass} />, action: handleSignOut, isLogout: true }} />
          </div>
        </div>
      </SidebarBody>
    </Sidebar>
  );
}

// Lightweight sparkle icon (avoid extra import)
const Sparkle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3l1.9 5.6L19 10l-5.1 1.4L12 17l-1.9-5.6L5 10l5.1-1.4z" />
  </svg>
);

export const Logo = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-foreground py-1 relative z-20">
    <div className="h-5 w-6 bg-foreground rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-foreground whitespace-pre">
      Avukatımdan
    </motion.span>
  </div>
);

export const LogoIcon = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-foreground py-1 relative z-20">
    <div className="h-5 w-6 bg-foreground rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
  </div>
);

import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Calendar, 
  Briefcase, 
  User, 
  LogOut,
  Scale,
  Users,
  MessageSquare,
  FileText,
  FolderOpen,
  HelpCircle,
  Gavel,
  BookOpen,
  FileSignature,
  Video,
  ShieldCheck,
  CreditCard,
  CalendarCheck,
  Clock,
  ChevronDown,
  ChevronRight,
  Settings,
  Send,
  Zap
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

interface SidebarGroupProps {
  label: string;
  icon: React.ReactNode;
  children: { label: string; icon: React.ReactNode; action: () => void }[];
  isOpen: boolean;
  onToggle: () => void;
}

function SidebarGroup({ label, icon, children, isOpen, onToggle }: SidebarGroupProps) {
  const { open, animate } = useSidebar();

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className={`flex items-center gap-3 group/sidebar py-3 w-full text-left hover:bg-legal-gold/20 rounded-lg px-3 transition-colors cursor-pointer ${open ? "justify-start" : "justify-center"}`}
      >
        {icon}
        <motion.span
          animate={{
            display: animate ? (open ? "inline-block" : "none") : "inline-block",
            opacity: animate ? (open ? 1 : 0) : 1,
          }}
          className="text-white text-sm whitespace-pre inline-block !p-0 !m-0 flex-1 font-medium"
        >
          {label}
        </motion.span>
        {open && (
          <motion.span animate={{ opacity: open ? 1 : 0 }} className="text-white/60">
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
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-4 pl-3 border-l border-white/10 space-y-0.5">
              {children.map((child, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={child.action}
                  className="flex items-center gap-2.5 py-2 w-full text-left hover:bg-legal-gold/15 rounded-md px-2.5 transition-colors cursor-pointer"
                >
                  {child.icon}
                  <span className="text-white/80 text-xs whitespace-pre">{child.label}</span>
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
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) => {
    setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({ title: t('auth.logoutSuccess'), description: t('auth.logoutSuccess') });
      navigate('/', { replace: true });
    } catch (error) {
      toast({ title: t('common.error'), description: t('common.error'), variant: "destructive" });
    }
  };

  const iconClass = "text-white h-5 w-5 flex-shrink-0";
  const subIconClass = "text-white/70 h-4 w-4 flex-shrink-0";

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-6">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {open ? <Logo /> : <LogoIcon />}
          <div className="mt-8 flex flex-col gap-0.5">
            {/* 1. Dashboard */}
            <SidebarLink link={{ label: "Dashboard", href: "#", icon: <LayoutDashboard className={iconClass} />, action: () => setActiveTab("overview") }} />

            {/* 2. Davalar */}
            <SidebarGroup
              label="Davalar"
              icon={<Scale className={iconClass} />}
              isOpen={!!openGroups["cases"]}
              onToggle={() => toggleGroup("cases")}
              children={[
                { label: "Davalarım", icon: <Gavel className={subIconClass} />, action: () => setActiveTab("cases-hub") },
                { label: "Müvekkillerim", icon: <Users className={subIconClass} />, action: () => setActiveTab("cases-hub-clients") },
                { label: "Tüm Dosyalarım", icon: <FolderOpen className={subIconClass} />, action: () => setActiveTab("cases-hub-files") },
              ]}
            />

            {/* 3. İlanlar */}
            <SidebarGroup
              label="İlanlar"
              icon={<FileText className={iconClass} />}
              isOpen={!!openGroups["listings"]}
              onToggle={() => toggleGroup("listings")}
              children={[
                { label: "Dava İlanları", icon: <Gavel className={subIconClass} />, action: () => setActiveTab("listings-hub") },
                { label: "Tekliflerim", icon: <Send className={subIconClass} />, action: () => setActiveTab("listings-hub-offers") },
              ]}
            />

            {/* 4. Randevular */}
            <SidebarGroup
              label="Randevular"
              icon={<Calendar className={iconClass} />}
              isOpen={!!openGroups["appointments"]}
              onToggle={() => toggleGroup("appointments")}
              children={[
                { label: "Görüşmelerim", icon: <Video className={subIconClass} />, action: () => setActiveTab("appointments-hub") },
                { label: "Takvim", icon: <CalendarCheck className={subIconClass} />, action: () => setActiveTab("appointments-hub-calendar") },
                { label: "Google Takvim", icon: <CalendarCheck className={subIconClass} />, action: () => setActiveTab("appointments-hub-gcal") },
                { label: "Müsaitlik", icon: <Clock className={subIconClass} />, action: () => setActiveTab("appointments-hub-availability") },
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

            {/* 6. Doküman & Araçlar */}
            <SidebarGroup
              label="Doküman & Araçlar"
              icon={<FileSignature className={iconClass} />}
              isOpen={!!openGroups["tools"]}
              onToggle={() => toggleGroup("tools")}
              children={[
                { label: "Tüm Araçlar", icon: <FileSignature className={subIconClass} />, action: () => setActiveTab("tools-hub") },
                { label: "Dilekçe & Sözleşme", icon: <FileSignature className={subIconClass} />, action: () => setActiveTab("tools-hub-docs") },
                { label: "Emsal Karar Arama", icon: <BookOpen className={subIconClass} />, action: () => setActiveTab("tools-hub-research") },
                { label: "Akademik Bilgi Notu", icon: <Scale className={subIconClass} />, action: () => setActiveTab("tools-hub-academic") },
                { label: "Arabuluculuk", icon: <Scale className={subIconClass} />, action: () => setActiveTab("tools-hub-mediation") },
                { label: "Sözleşme Analizi", icon: <FileText className={subIconClass} />, action: () => setActiveTab("tools-hub-contract") },
                { label: "Transkript Doğrula", icon: <ShieldCheck className={subIconClass} />, action: () => setActiveTab("tools-hub-transcript") },
              ]}
            />

            {/* 7. Finans & Abonelik */}
            <SidebarGroup
              label="Finans"
              icon={<CreditCard className={iconClass} />}
              isOpen={!!openGroups["finance"]}
              onToggle={() => toggleGroup("finance")}
              children={[
                { label: "Gelir & Kazanç", icon: <CreditCard className={subIconClass} />, action: () => setActiveTab("finance") },
                { label: "KYC / Finansal Profil", icon: <ShieldCheck className={subIconClass} />, action: () => setActiveTab("finance-kyc") },
                { label: "Abonelik & Paketler", icon: <Zap className={subIconClass} />, action: () => setActiveTab("finance-subscription") },
              ]}
            />

            {/* 8. Hizmetler */}
            <SidebarLink link={{ label: "Hizmetler", href: "#", icon: <Briefcase className={iconClass} />, action: () => setActiveTab("services") }} />

            {/* 9. Zorunlu Belgeler */}
            <SidebarLink link={{ label: "Zorunlu Belgeler", href: "#", icon: <FileText className={iconClass} />, action: () => setActiveTab("documents") }} />

            {/* 10. Yardım */}
            <SidebarLink link={{ label: "Yardım", href: "#", icon: <HelpCircle className={iconClass} />, action: () => setActiveTab("help") }} />

            {/* Separator */}
            <div className="my-3 border-t border-white/10" />

            {/* Bottom */}
            <SidebarLink link={{ label: "Profil", href: "#", icon: <User className={iconClass} />, action: () => setActiveTab("profile") }} />
            <SidebarLink link={{ label: "Hesap Ayarları", href: "#", icon: <Settings className={iconClass} />, action: () => setActiveTab("settings") }} />
            <SidebarLink link={{ label: t('nav.logout'), href: "#", icon: <LogOut className={iconClass} />, action: handleSignOut, isLogout: true }} />
          </div>
        </div>
      </SidebarBody>
    </Sidebar>
  );
}

export const Logo = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20">
    <div className="h-5 w-6 bg-legal-gold rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-white whitespace-pre">
      Avukatımdan
    </motion.span>
  </div>
);

export const LogoIcon = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20">
    <div className="h-5 w-6 bg-legal-gold rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
  </div>
);

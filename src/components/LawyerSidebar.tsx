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
  Zap,
  MoreHorizontal,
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
  nested?: { label: string; icon: React.ReactNode; action: () => void }[];
}

interface SidebarGroupProps {
  label: string;
  icon: React.ReactNode;
  children: SidebarChild[];
  isOpen: boolean;
  onToggle: () => void;
}

function SidebarGroup({ label, icon, children, isOpen, onToggle }: SidebarGroupProps) {
  const { open, animate } = useSidebar();
  const [openNested, setOpenNested] = useState<Record<number, boolean>>({});

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className={`flex items-center gap-3 group/sidebar py-3 w-full text-left hover:bg-muted rounded-lg px-3 transition-colors cursor-pointer ${open ? "justify-start" : "justify-center"}`}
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
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-4 pl-3 border-l border-border space-y-0.5">
              {children.map((child, idx) => (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => {
                      if (child.nested) {
                        setOpenNested(prev => ({ ...prev, [idx]: !prev[idx] }));
                      } else {
                        child.action();
                      }
                    }}
                    className="flex items-center gap-2.5 py-2 w-full text-left hover:bg-muted rounded-md px-2.5 transition-colors cursor-pointer"
                  >
                    {child.icon}
                    <span className="text-foreground/80 text-xs whitespace-pre flex-1">{child.label}</span>
                    {child.nested && (
                      <span className="text-muted-foreground">
                        {openNested[idx] ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                      </span>
                    )}
                  </button>
                  <AnimatePresence>
                    {child.nested && openNested[idx] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden ml-3 pl-2.5 border-l border-border space-y-0.5"
                      >
                        {child.nested.map((sub, sidx) => (
                          <button
                            key={sidx}
                            type="button"
                            onClick={sub.action}
                            className="flex items-center gap-2 py-1.5 w-full text-left hover:bg-muted rounded-md px-2 transition-colors cursor-pointer"
                          >
                            {sub.icon}
                            <span className="text-foreground/70 text-[11px] whitespace-pre">{sub.label}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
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

  const iconClass = "text-foreground h-5 w-5 flex-shrink-0";
  const subIconClass = "text-foreground/70 h-4 w-4 flex-shrink-0";
  const subIconClassXs = "text-muted-foreground h-3.5 w-3.5 flex-shrink-0";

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

            {/* 3. Danışmanlık Talepleri (ana başlık) */}
            <SidebarGroup
              label="Danışmanlık Talepleri"
              icon={<FileText className={iconClass} />}
              isOpen={!!openGroups["listings"]}
              onToggle={() => toggleGroup("listings")}
              children={[
                { label: "Talepler", icon: <FileText className={subIconClass} />, action: () => setActiveTab("listings-hub") },
                { label: "Ön Değerlendirmelerim", icon: <Send className={subIconClass} />, action: () => setActiveTab("listings-hub-offers") },
                { label: "Strateji Görüşmeleri", icon: <Scale className={subIconClass} />, action: () => setActiveTab("listings-hub-strategy") },
                { label: "Plan Önerileri", icon: <CreditCard className={subIconClass} />, action: () => setActiveTab("listings-hub-plans") },
              ]}
            />

            {/* 3. Randevular */}
            <SidebarGroup
              label="Randevular"
              icon={<Calendar className={iconClass} />}
              isOpen={!!openGroups["appointments"]}
              onToggle={() => toggleGroup("appointments")}
              children={[
                { label: "Görüşmelerim", icon: <Video className={subIconClass} />, action: () => setActiveTab("appointments-hub") },
                { label: "Acil Talepler", icon: <Zap className={subIconClass} />, action: () => setActiveTab("appointments-hub-urgent") },
                { label: "Takvim", icon: <CalendarCheck className={subIconClass} />, action: () => setActiveTab("appointments-hub-calendar") },
                { label: "Müsaitlik", icon: <Clock className={subIconClass} />, action: () => setActiveTab("appointments-hub-availability") },
              ]}
            />

            {/* 4. Mesajlar */}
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

            {/* 5. Hukuki Araçlar (4 ana + Diğer) */}
            <SidebarGroup
              label="Hukuki Araçlar"
              icon={<FileSignature className={iconClass} />}
              isOpen={!!openGroups["tools"]}
              onToggle={() => toggleGroup("tools")}
              children={[
                { label: "Dilekçe & Sözleşme", icon: <FileSignature className={subIconClass} />, action: () => setActiveTab("tools-hub") },
                { label: "Emsal Karar Arama", icon: <BookOpen className={subIconClass} />, action: () => setActiveTab("tools-hub-research") },
                { label: "Sözleşme Analizi", icon: <FileText className={subIconClass} />, action: () => setActiveTab("tools-hub-contract") },
                { label: "Transkript Doğrula", icon: <ShieldCheck className={subIconClass} />, action: () => setActiveTab("tools-hub-transcript") },
                {
                  label: "Diğer Araçlar",
                  icon: <MoreHorizontal className={subIconClass} />,
                  action: () => {},
                  nested: [
                    { label: "Akademik Bilgi Notu", icon: <Scale className={subIconClassXs} />, action: () => setActiveTab("tools-hub-academic") },
                    { label: "Arabuluculuk", icon: <Scale className={subIconClassXs} />, action: () => setActiveTab("tools-hub-mediation") },
                  ],
                },
              ]}
            />

            {/* 6. Finans (Hizmetler buraya taşındı) */}
            <SidebarGroup
              label="Finans"
              icon={<CreditCard className={iconClass} />}
              isOpen={!!openGroups["finance"]}
              onToggle={() => toggleGroup("finance")}
              children={[
                { label: "Gelir & Kazanç", icon: <CreditCard className={subIconClass} />, action: () => setActiveTab("finance") },
                { label: "Haftalık Hakediş", icon: <Send className={subIconClass} />, action: () => setActiveTab("finance-payouts") },
                { label: "Hizmetlerim", icon: <Briefcase className={subIconClass} />, action: () => setActiveTab("services") },
                { label: "KYC / Finansal Profil", icon: <ShieldCheck className={subIconClass} />, action: () => setActiveTab("finance-kyc") },
                { label: "Abonelik & Paketler", icon: <Zap className={subIconClass} />, action: () => setActiveTab("finance-subscription") },
              ]}
            />

            {/* Separator */}
            <div className="my-3 border-t border-border" />

            {/* Bottom — Profil & Belgeler birleşik */}
            <SidebarLink link={{ label: "Profil & Belgeler", href: "#", icon: <User className={iconClass} />, action: () => setActiveTab("profile") }} />
            <SidebarLink link={{ label: "Hesap Ayarları", href: "#", icon: <Settings className={iconClass} />, action: () => setActiveTab("settings") }} />
            <SidebarLink link={{ label: "Yardım", href: "#", icon: <HelpCircle className={iconClass} />, action: () => setActiveTab("help") }} />
            <SidebarLink link={{ label: t('nav.logout'), href: "#", icon: <LogOut className={iconClass} />, action: handleSignOut, isLogout: true }} />
          </div>
        </div>
      </SidebarBody>
    </Sidebar>
  );
}

export const Logo = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-foreground py-1 relative z-20">
    <div className="h-5 w-6 bg-foreground rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-foreground whitespace-pre">
      Adalet Terazisi
    </motion.span>
  </div>
);

export const LogoIcon = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-foreground py-1 relative z-20">
    <div className="h-5 w-6 bg-foreground rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
  </div>
);

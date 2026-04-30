import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Search,
  Calendar,
  User,
  LogOut,
  MessageSquare,
  Scale,
  HelpCircle,
  CreditCard,
  Briefcase,
  ChevronDown,
  ChevronRight,
  FileText,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { useSidebar } from "@/components/ui/sidebar";

interface SidebarGroupProps {
  label: string;
  icon: React.ReactNode;
  children: { label: string; icon: React.ReactNode; action: () => void }[];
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
        className={`flex items-center gap-3 py-2.5 w-full text-left rounded-lg px-3 transition-colors cursor-pointer ${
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
                  className="flex items-center gap-2.5 py-2 w-full text-left hover:bg-muted rounded-md px-2.5 transition-colors cursor-pointer"
                >
                  {child.icon}
                  <span className="text-foreground/80 text-xs whitespace-pre">{child.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ClientSidebar() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const { unreadCount } = useUnreadMessages();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    matters: true,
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

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-10">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {open ? <Logo /> : <LogoIcon />}
          <div className="mt-8 flex flex-col gap-0.5">
            {/* 1. Genel Bakış */}
            <SidebarLink link={{
              label: "Genel Bakış",
              href: "/musvekkil-dashboard",
              icon: <LayoutDashboard className={iconClass} />,
              action: () => navigate("/musvekkil-dashboard"),
            }} />

            {/* 2. Hukuki Süreçlerim — TEK GİRİŞ */}
            <SidebarGroup
              label="Hukuki Süreçlerim"
              icon={<Scale className={iconClass} />}
              isOpen={!!openGroups["matters"]}
              onToggle={() => toggleGroup("matters")}
              highlight
              children={[
                { label: "Aktif Davalarım", icon: <Scale className={subIconClass} />, action: () => navigate("/musvekkil-davalarim?tab=aktif") },
                { label: "Talep & Ön Değerlendirmeler", icon: <FileText className={subIconClass} />, action: () => navigate("/musvekkil-davalarim?tab=ilanlarim") },
                { label: "Stratejik Görüşmelerim", icon: <Sparkles className={subIconClass} />, action: () => navigate("/stratejik-gorusmelerim") },
                { label: "Yeni Talep Oluştur", icon: <PlusCircle className={subIconClass} />, action: () => navigate("/musvekkil-dava-talebi") },
              ]}
            />

            {/* 3. Randevular & Takvim */}
            <SidebarGroup
              label="Randevular & Takvim"
              icon={<Calendar className={iconClass} />}
              isOpen={!!openGroups["schedule"]}
              onToggle={() => toggleGroup("schedule")}
              children={[
                { label: "Randevularım", icon: <Calendar className={subIconClass} />, action: () => navigate("/musvekkil-randevular") },
                { label: "Takvim", icon: <Calendar className={subIconClass} />, action: () => navigate("/musvekkil-takvim") },
              ]}
            />

            {/* 4. Avukat Bul */}
            <SidebarLink link={{
              label: "Avukat Bul",
              href: "/musvekkil-avukat-ara",
              icon: <Search className={iconClass} />,
              action: () => navigate("/musvekkil-avukat-ara"),
            }} />

            {/* 5. Mesajlar */}
            <SidebarLink link={{
              label: "Mesajlar",
              href: "/musvekkil-mesajlar",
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
              action: () => navigate("/musvekkil-mesajlar"),
            }} />

            <div className="my-3 border-t border-border" />

            {/* Finans birleşik */}
            <SidebarGroup
              label="Finans"
              icon={<CreditCard className={iconClass} />}
              isOpen={!!openGroups["finance"]}
              onToggle={() => toggleGroup("finance")}
              children={[
                { label: "Ödeme Geçmişim", icon: <CreditCard className={subIconClass} />, action: () => navigate("/musvekkil-finans") },
                { label: "Ödeme Planlarım", icon: <Briefcase className={subIconClass} />, action: () => navigate("/odeme-planlarim") },
              ]}
            />

            <SidebarLink link={{ label: "Profil", href: "/profil", icon: <User className={iconClass} />, action: () => navigate("/profil") }} />
            <SidebarLink link={{ label: "Yardım", href: "/musvekkil-yardim", icon: <HelpCircle className={iconClass} />, action: () => navigate("/musvekkil-yardim") }} />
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
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-foreground whitespace-pre">Avukatımdan</motion.span>
  </div>
);

export const LogoIcon = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-foreground py-1 relative z-20">
    <div className="h-5 w-6 bg-foreground rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
  </div>
);

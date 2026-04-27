import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  Search, Calendar, User, LogOut, MessageSquare, Scale, HelpCircle, CreditCard, Briefcase, CalendarDays, ChevronDown, ChevronRight, FileText, PlusCircle, Wallet, Sparkles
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
}

function SidebarGroup({ label, icon, children, isOpen, onToggle }: SidebarGroupProps) {
  const { open, animate } = useSidebar();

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

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-10">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {open ? <Logo /> : <LogoIcon />}
          <div className="mt-8 flex flex-col gap-0.5">
            {/* Davalar grubu */}
            <SidebarGroup
              label="Davalarım"
              icon={<Scale className={iconClass} />}
              isOpen={!!openGroups["cases"]}
              onToggle={() => toggleGroup("cases")}
              children={[
                { label: "Davalarım", icon: <Scale className={subIconClass} />, action: () => navigate("/musvekkil-davalarim") },
                { label: "Dava Talebi Oluştur", icon: <PlusCircle className={subIconClass} />, action: () => navigate("/musvekkil-dava-talebi") },
                { label: "Danışmanlık Taleplerim", icon: <FileText className={subIconClass} />, action: () => navigate("/musvekkil-davalarim?tab=ilanlarim") },
                { label: "Ön Değerlendirmeler", icon: <Briefcase className={subIconClass} />, action: () => navigate("/basvurularim") },
              ]}
            />

            {/* Randevular grubu */}
            <SidebarGroup
              label="Randevular"
              icon={<Calendar className={iconClass} />}
              isOpen={!!openGroups["appointments"]}
              onToggle={() => toggleGroup("appointments")}
              children={[
                { label: "Randevularım", icon: <Calendar className={subIconClass} />, action: () => navigate("/musvekkil-randevular") },
                { label: "Takvim", icon: <CalendarDays className={subIconClass} />, action: () => navigate("/musvekkil-takvim") },
              ]}
            />

            {/* Mesajlar */}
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
              action: () => navigate("/musvekkil-mesajlar")
            }} />

            {/* Avukat Ara */}
            <SidebarLink link={{ label: "Avukat Ara", href: "/musvekkil-avukat-ara", icon: <Search className={iconClass} />, action: () => navigate("/musvekkil-avukat-ara") }} />

            {/* Finans */}
            <SidebarLink link={{ label: "Finans", href: "/musvekkil-finans", icon: <CreditCard className={iconClass} />, action: () => navigate("/musvekkil-finans") }} />

            {/* Ödeme Planlarım */}
            <SidebarLink link={{ label: "Ödeme Planlarım", href: "/odeme-planlarim", icon: <Wallet className={iconClass} />, action: () => navigate("/odeme-planlarim") }} />
            {/* Stratejik Görüşmelerim */}
            <SidebarLink link={{ label: "Stratejik Görüşmelerim", href: "/stratejik-gorusmelerim", icon: <Sparkles className={iconClass} />, action: () => navigate("/stratejik-gorusmelerim") }} />

            {/* Yardım */}
            <SidebarLink link={{ label: "Yardım", href: "/musvekkil-yardim", icon: <HelpCircle className={iconClass} />, action: () => navigate("/musvekkil-yardim") }} />

            {/* Separator */}
            <div className="my-3 border-t border-border" />

            {/* Bottom */}
            <SidebarLink link={{ label: "Profil", href: "/profil", icon: <User className={iconClass} />, action: () => navigate("/profil") }} />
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

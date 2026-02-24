import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  Search, Calendar, User, LogOut, MessageSquare, Scale, HelpCircle, CreditCard, Briefcase, CalendarDays
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

export function ClientSidebar() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const { unreadCount } = useUnreadMessages();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({ title: t('auth.logoutSuccess'), description: t('auth.logoutSuccess') });
      navigate('/', { replace: true });
    } catch (error) {
      toast({ title: t('common.error'), description: t('common.error'), variant: "destructive" });
    }
  };

  const links = [
    { label: "Davalarım", href: "/musvekkil-davalarim", icon: <Scale className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/musvekkil-davalarim") },
    { label: "Randevular", href: "/musvekkil-randevular", icon: <Calendar className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/musvekkil-randevular") },
    {
      label: "Mesajlar",
      href: "/musvekkil-mesajlar",
      icon: (
        <div className="relative">
          <MessageSquare className="text-white h-5 w-5 flex-shrink-0" />
          {unreadCount > 0 && (
            <Badge variant="destructive" className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[10px] font-bold">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </div>
      ),
      action: () => navigate("/musvekkil-mesajlar")
    },
    { label: "Avukat Ara", href: "/musvekkil-avukat-ara", icon: <Search className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/musvekkil-avukat-ara") },
    { label: "Finans", href: "/musvekkil-finans", icon: <CreditCard className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/musvekkil-finans") },
    { label: "Başvurular", href: "/basvurularim", icon: <Briefcase className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/basvurularim") },
    { label: "Takvim", href: "/musvekkil-takvim", icon: <CalendarDays className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/musvekkil-takvim") },
    { label: "Yardım", href: "/musvekkil-yardim", icon: <HelpCircle className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/musvekkil-yardim") },
    { label: "Profil", href: "/profil", icon: <User className="text-white h-5 w-5 flex-shrink-0" />, action: () => navigate("/profil") },
    { label: t('nav.logout'), href: "#", icon: <LogOut className="text-white h-5 w-5 flex-shrink-0" />, action: handleSignOut, isLogout: true },
  ];

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-10">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {open ? <Logo /> : <LogoIcon />}
          <div className="mt-8 flex flex-col gap-2">
            {links.map((link, idx) => (
              <SidebarLink key={idx} link={link} />
            ))}
          </div>
        </div>
      </SidebarBody>
    </Sidebar>
  );
}

export const Logo = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20">
    <div className="h-5 w-6 bg-legal-gold rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-white whitespace-pre">Avukatımdan</motion.span>
  </div>
);

export const LogoIcon = () => (
  <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20">
    <div className="h-5 w-6 bg-legal-gold rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
  </div>
);

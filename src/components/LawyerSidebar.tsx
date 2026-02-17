import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Calendar, 
  Briefcase, 
  User, 
  Settings,
  LogOut,
  CalendarCheck,
  Scale,
  Clock,
  Users,
  MessageSquare,
  FileText,
  FolderOpen,
  HelpCircle,
  Gavel,
  BookOpen,
  FileSignature,
  Video,
  ShieldCheck
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

interface LawyerSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function LawyerSidebar({ activeTab, setActiveTab }: LawyerSidebarProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const { unreadCount } = useUnreadMessages();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: t('auth.logoutSuccess'),
        description: t('auth.logoutSuccess'),
      });
      navigate('/', { replace: true });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('common.error'),
        variant: "destructive",
      });
    }
  };

  const links = [
    {
      label: t('lawyer.overview'),
      href: "#",
      icon: <LayoutDashboard className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("overview")
    },
    {
      label: t('lawyer.appointments'),
      href: "#",
      icon: <Calendar className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("appointments")
    },
    {
      label: t('lawyer.clients'),
      href: "#",
      icon: (
        <div className="relative">
          <Users className="text-white h-5 w-5 flex-shrink-0" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-4 w-4 p-0 flex items-center justify-center text-[10px] font-bold"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </div>
      ),
      action: () => setActiveTab("clients")
    },
    {
      label: t('lawyer.allFiles'),
      href: "#",
      icon: <FolderOpen className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("all-files")
    },
    {
      label: "Dava İlanları",
      href: "/dava-ilanlari",
      icon: <Gavel className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => navigate("/dava-ilanlari")
    },
    {
      label: "Görüşmelerim",
      href: "/gorusmelerim",
      icon: <Video className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => navigate("/gorusmelerim")
    },
    {
      label: "Transkript Doğrula",
      href: "/transkript-dogrula",
      icon: <ShieldCheck className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => navigate("/transkript-dogrula")
    },
    {
      label: "Emsal Karar Arama",
      href: "/emsal-karar-arama",
      icon: <BookOpen className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => navigate("/emsal-karar-arama")
    },
    {
      label: "Dilekçe & Sözleşme",
      href: "/belge-olusturucu",
      icon: <FileSignature className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => navigate("/belge-olusturucu")
    },
    {
      label: "Akademik Bilgi Notu",
      href: "#",
      icon: <Scale className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("academic-notes")
    },
    {
      label: "Demo Önizleme",
      href: "#",
      icon: <Scale className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("demo-preview")
    },
    {
      label: t('lawyer.requiredDocs'),
      href: "#",
      icon: <FileText className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("documents")
    },
    {
      label: t('lawyer.availability'),
      href: "#",
      icon: <Clock className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("availability")
    },
    {
      label: t('lawyer.services'),
      href: "#",
      icon: <Briefcase className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("services")
    },
    {
      label: t('lawyer.calendar'),
      href: "#",
      icon: <CalendarCheck className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("calendar")
    },
    {
      label: t('lawyer.googleCalendar'),
      href: "#",
      icon: <CalendarCheck className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("google-cal")
    },
    {
      label: t('lawyer.helpCenter'),
      href: "#",
      icon: <HelpCircle className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("help")
    },
    {
      label: t('lawyer.profile'),
      href: "#",
      icon: <User className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("profile")
    },
    {
      label: t('nav.logout'),
      href: "#",
      icon: <LogOut className="text-white h-5 w-5 flex-shrink-0" />,
      action: handleSignOut,
      isLogout: true
    },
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

export const Logo = () => {
  return (
    <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20">
      <div className="h-5 w-6 bg-legal-gold rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium text-white whitespace-pre"
      >
        Avukatımdan
      </motion.span>
    </div>
  );
};

export const LogoIcon = () => {
  return (
    <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20">
      <div className="h-5 w-6 bg-legal-gold rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    </div>
  );
};

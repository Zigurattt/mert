import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  Search, 
  Calendar, 
  Video, 
  User, 
  LogOut,
  PlusCircle,
  FileText,
  Bell,
  CreditCard,
  Briefcase,
  CalendarDays,
  MessageSquare,
  Scale,
  HelpCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { Badge } from "@/components/ui/badge";

interface ClientSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function ClientSidebar({ activeTab, setActiveTab }: ClientSidebarProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { unreadCount } = useUnreadMessages();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Başarıyla çıkış yapıldı",
        description: "Tekrar görüşmek üzere!",
      });
      navigate('/', { replace: true });
    } catch (error) {
      toast({
        title: "Hata",
        description: "Çıkış yapılırken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const links = [
    {
      label: "Dava İlerleyişi",
      href: "#",
      icon: <Scale className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("workflow")
    },
    {
      label: "Dava İlanlarım",
      href: "#",
      icon: <FileText className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("case-listings")
    },
    {
      label: "İlan Oluştur",
      href: "#",
      icon: <PlusCircle className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("caseListing")
    },
    {
      label: "Başvurular",
      href: "#",
      icon: <Briefcase className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("applications")
    },
    {
      label: "Takvim",
      href: "#",
      icon: <CalendarDays className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("calendar")
    },
    {
      label: "Randevularım",
      href: "#",
      icon: <Calendar className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("appointments")
    },
    {
      label: "Mesajlar & Belgeler",
      href: "#",
      icon: (
        <div className="relative">
          <MessageSquare className="text-white h-5 w-5 flex-shrink-0" />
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
      action: () => setActiveTab("messages")
    },
    {
      label: "Bildirimler",
      href: "#",
      icon: <Bell className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("notifications")
    },
    {
      label: "Dava Takip",
      href: "#",
      icon: <Search className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("case-tracker")
    },
    {
      label: "Ödemeler",
      href: "#",
      icon: <CreditCard className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("payments")
    },
    {
      label: "Avukat Ara",
      href: "#",
      icon: <Search className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("search")
    },
    {
      label: "Yardım Merkezi",
      href: "#",
      icon: <HelpCircle className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("help")
    },
    {
      label: "Profil",
      href: "#",
      icon: <User className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("profile")
    },
    {
      label: "Çıkış Yap",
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

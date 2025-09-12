import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { 
  Search, 
  Calendar, 
  Video, 
  User, 
  LogOut,
  PlusCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

interface ClientSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function ClientSidebar({ activeTab, setActiveTab }: ClientSidebarProps) {
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    {
      label: "Avukat Ara",
      href: "#",
      icon: <Search className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("search")
    },
    {
      label: "Dava İlanı Oluştur",
      href: "#",
      icon: <PlusCircle className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("caseListing")
    },
    {
      label: "Randevularım",
      href: "#",
      icon: <Calendar className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("appointments")
    },
    {
      label: "Toplantılarım",
      href: "#",
      icon: <Video className="text-white h-5 w-5 flex-shrink-0" />,
      action: () => setActiveTab("meetings")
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
      action: () => signOut()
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
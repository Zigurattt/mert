import { useState } from "react";
import { 
  Scale, Menu, Users, LayoutDashboard, Search, PlusCircle, Video, CreditCard, 
  Gavel, Shield, MapPin, Calendar, Clock, Briefcase, FileText, FolderOpen,
  User, LogOut, Bell, CalendarCheck, CalendarDays, MessageSquare, BookOpen, FileSignature
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import UserProfileMenu from "@/components/UserProfileMenu";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationBell } from "@/components/NotificationBell";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MobileDock } from "@/components/ui/mobile-dock";
import { HeaderClock } from "@/components/ui/header-clock";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: JSX.Element;
  items?: MenuItem[];
  requiresAuth?: boolean;
  action?: string;
}

interface LegalNavbarProps {
  logo?: {
    url: string;
    src?: string;
    alt: string;
    title: string;
  };
  menu?: MenuItem[];
  mobileExtraLinks?: {
    name: string;
    url: string;
  }[];
  auth?: {
    login: {
      text: string;
      url: string;
    };
    signup: {
      text: string;
      url: string;
    };
  };
  showUserProfile?: boolean;
}

// Lawyer dashboard navigation items
const lawyerDashboardItems: { title: string; action?: string; url?: string; icon: JSX.Element }[] = [
  { title: "Hizmetlerim", action: "services", icon: <Briefcase className="size-5 shrink-0" /> },
  { title: "Avukat Ara", url: "/avukat-ara", icon: <Search className="size-5 shrink-0" /> },
  { title: "Davalarım", url: "/davalarim", icon: <Gavel className="size-5 shrink-0" /> },
  { title: "Dava İlanları", url: "/dava-ilanlari", icon: <FileText className="size-5 shrink-0" /> },
  { title: "Görüşmelerim", url: "/gorusmelerim", icon: <Video className="size-5 shrink-0" /> },
  { title: "Emsal Karar Arama", url: "/emsal-karar-arama", icon: <BookOpen className="size-5 shrink-0" /> },
  { title: "Dilekçe Oluşturucu", url: "/belge-olusturucu", icon: <FileSignature className="size-5 shrink-0" /> },
  { title: "Sözleşme Analizi", action: "contract-analysis", icon: <FileText className="size-5 shrink-0" /> },
  { title: "Arabuluculuk", url: "/arabuluculuk", icon: <Scale className="size-5 shrink-0" /> },
  { title: "Genel Bakış", action: "overview", icon: <LayoutDashboard className="size-5 shrink-0" /> },
  { title: "Randevular", action: "appointments", icon: <Calendar className="size-5 shrink-0" /> },
  { title: "Müvekkillerim", action: "clients", icon: <Users className="size-5 shrink-0" /> },
  { title: "Tüm Dosyalarım", action: "all-files", icon: <FolderOpen className="size-5 shrink-0" /> },
  { title: "Zorunlu Belgeler", action: "documents", icon: <FileText className="size-5 shrink-0" /> },
  { title: "Müsaitlik", action: "availability", icon: <Clock className="size-5 shrink-0" /> },
  { title: "Takvim", action: "calendar", icon: <CalendarCheck className="size-5 shrink-0" /> },
  { title: "Google Takvim", action: "google-cal", icon: <CalendarCheck className="size-5 shrink-0" /> },
  { title: "Profil", action: "profile", icon: <User className="size-5 shrink-0" /> },
];

// Client dashboard navigation items - Header links first, then sidebar items
const clientDashboardItems: { title: string; action?: string; url?: string; icon: JSX.Element }[] = [
  // Header page links first
  { title: "Avukat Ara", url: "/avukat-ara", icon: <Search className="size-5 shrink-0" /> },
  { title: "Dava İlanı Oluştur", url: "/dava-ilani-olustur", icon: <PlusCircle className="size-5 shrink-0" /> },
  { title: "Dava İlanlarım", url: "/dava-ilanlarim", icon: <FileText className="size-5 shrink-0" /> },
  { title: "Dava Takip", url: "/dava-takip", icon: <Gavel className="size-5 shrink-0" /> },
  { title: "Başvurularım", url: "/basvurularim", icon: <Briefcase className="size-5 shrink-0" /> },
  { title: "Randevularım", url: "/randevularim", icon: <Calendar className="size-5 shrink-0" /> },
  { title: "Görüşmelerim", url: "/gorusmelerim", icon: <Video className="size-5 shrink-0" /> },
  // Sidebar tab items
  { title: "Dava İlerleyişi", action: "workflow", icon: <Scale className="size-5 shrink-0" /> },
  { title: "Başvurular", action: "applications", icon: <Briefcase className="size-5 shrink-0" /> },
  { title: "Takvim", action: "calendar", icon: <CalendarDays className="size-5 shrink-0" /> },
  { title: "Mesajlar & Belgeler", action: "messages", icon: <MessageSquare className="size-5 shrink-0" /> },
  { title: "Bildirimler", action: "notifications", icon: <Bell className="size-5 shrink-0" /> },
  { title: "Bakiye & Ödemeler", action: "payments", icon: <CreditCard className="size-5 shrink-0" /> },
  { title: "Randevular", action: "appointments", icon: <Calendar className="size-5 shrink-0" /> },
  { title: "Kaydedilenler", action: "saved-lawyers", icon: <Search className="size-5 shrink-0" /> },
  { title: "Yardım", action: "help", icon: <Search className="size-5 shrink-0" /> },
  { title: "Profil", action: "profile", icon: <User className="size-5 shrink-0" /> },
];

const LegalNavbar = ({
  logo = {
    url: "/",
    alt: "Avukatımdan Logo",
    title: "Avukatımdan",
  },
  menu = [
    {
      title: "Panelim",
      url: "/giris-yap",
      icon: <LayoutDashboard className="size-5 shrink-0" />,
      requiresAuth: true,
      action: "panel",
    },
    {
      title: "Hizmetler",
      url: "#",
      items: [
        {
          title: "Avukat Arama",
          description: "Size en uygun avukatı bulun ve randevu alın",
          icon: <Search className="size-5 shrink-0" />,
          url: "/avukat-ara",
        },
        {
          title: "Dava İlanı",
          description: "Davanızı ilan edin, bütçenizi belirleyin, teklifler alın",
          icon: <PlusCircle className="size-5 shrink-0" />,
          url: "/musvekkil-dashboard?tab=caseListing",
          requiresAuth: true,
        },
        {
          title: "Kişileştirilmiş Görüşmeler",
          description: "Avukatınızla güvenli video görüşmeler yapın",
          icon: <Video className="size-5 shrink-0" />,
          url: "/gorusmelerim",
          requiresAuth: true,
        },
        {
          title: "Escrow Ödeme",
          description: "Ödemeniz iki taraf tarafından onaylanınca aktarılır",
          icon: <CreditCard className="size-5 shrink-0" />,
          url: "/musvekkil-dashboard?tab=payments",
          requiresAuth: true,
        },
      ],
    },
    {
      title: "Uzmanlık Alanları",
      url: "#",
      items: [
        {
          title: "Boşanma Hukuku",
          description: "Aile hukuku ve boşanma işlemleri",
          icon: <Shield className="size-5 shrink-0" />,
          url: "/avukat-ara?specialization=Aile%20Hukuku",
        },
        {
          title: "Ceza Hukuku",
          description: "Ceza davalarında hukuki destek",
          icon: <Gavel className="size-5 shrink-0" />,
          url: "/avukat-ara?specialization=Ceza%20Hukuku",
        },
        {
          title: "İş Hukuku",
          description: "İşçi ve işveren hakları konusunda danışmanlık",
          icon: <Users className="size-5 shrink-0" />,
          url: "/avukat-ara?specialization=İş%20Hukuku",
        },
        {
          title: "Gayrimenkul Hukuku",
          description: "Emlak alım-satım ve kiralama işlemleri",
          icon: <MapPin className="size-5 shrink-0" />,
          url: "/avukat-ara?specialization=Gayrimenkul%20Hukuku",
        },
      ],
    },
    {
      title: "Fiyatlar",
      url: "/#pricing",
    },
    {
      title: "Hakkımızda",
      url: "/about",
    },
  ],
  mobileExtraLinks = [
    { name: "İletişim", url: "/contact" },
    { name: "Blog", url: "/blog" },
    { name: "Kariyer", url: "/careers" },
    { name: "Yardım", url: "/help" },
  ],
  auth = {
    login: { text: "Giriş Yap", url: "/auth?tab=signin" },
    signup: { text: "Üye Ol", url: "/auth?tab=signup" },
  },
  showUserProfile = false,
}: LegalNavbarProps) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sheetOpen, setSheetOpen] = useState(false);

  const userType = user?.user_metadata?.user_type;
  const isLawyer = userType === 'lawyer';
  const isClient = userType === 'client';

  const handleSignOut = async () => {
    try {
      setSheetOpen(false);
      await signOut();
      toast({
        title: "Başarıyla çıkış yapıldı",
        description: "Tekrar görüşmek üzere!",
      });
      // Force a full page reload to reset all state cleanly
      window.location.href = '/';
    } catch (error) {
      toast({
        title: "Hata",
        description: "Çıkış yapılırken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleDashboardAction = (action: string) => {
    // Dispatch custom event for tab switching
    window.dispatchEvent(new CustomEvent('switchTab', { detail: action }));
    setSheetOpen(false);
  };

  const getDashboardUrl = () => {
    if (!user) return "/auth";
    if (isLawyer) return "/avukat-dashboard";
    return "/musvekkil-dashboard";
  };

  const getUserInitials = () => {
    const name = user?.user_metadata?.name || user?.email || "U";
    return name.charAt(0).toUpperCase();
  };

  // Filter menu for logged in users based on role
  const getFilteredMenu = () => {
    if (!user) return menu;
    
    // For lawyers: Panelim, Avukat Ara, Davalarım, Dava İlanları, Emsal Karar Arama, Dilekçe/Sözleşme, Fiyatlar, Hakkımızda
    if (isLawyer) {
      return [
        {
          title: "Panelim",
          url: getDashboardUrl(),
          icon: <LayoutDashboard className="size-5 shrink-0" />,
        },
        {
          title: "Avukat Ara",
          url: "/avukat-ara",
          icon: <Search className="size-5 shrink-0" />,
        },
        {
          title: "Davalarım",
          url: "/davalarim",
          icon: <Briefcase className="size-5 shrink-0" />,
        },
        {
          title: "Dava İlanları",
          url: "/dava-ilanlari",
          icon: <Gavel className="size-5 shrink-0" />,
        },
        {
          title: "Görüşmelerim",
          url: "/gorusmelerim",
          icon: <Video className="size-5 shrink-0" />,
        },
        {
          title: "Emsal Karar Arama",
          url: "/emsal-karar-arama",
          icon: <BookOpen className="size-5 shrink-0" />,
        },
        {
          title: "Dilekçe & Sözleşme",
          url: "/belge-olusturucu",
          icon: <FileSignature className="size-5 shrink-0" />,
        },
        {
          title: "Arabuluculuk",
          url: "/arabuluculuk",
          icon: <Scale className="size-5 shrink-0" />,
        },
        {
          title: "Fiyatlar",
          url: "/#pricing",
        },
        {
          title: "Hakkımızda",
          url: "/about",
        },
      ];
    }
    
    // For clients: Panelim, Avukat Ara, Dava İlanı Oluştur, Başvurularım, Randevularım, Görüşmelerim, Dava Takip, Hakkımızda
    return [
      {
        title: "Panelim",
        url: getDashboardUrl(),
        icon: <LayoutDashboard className="size-5 shrink-0" />,
      },
      {
        title: "Avukat Ara",
        url: "/avukat-ara",
        icon: <Search className="size-5 shrink-0" />,
      },
      {
        title: "Dava İlanı Oluştur",
        url: "/dava-ilani-olustur",
        icon: <PlusCircle className="size-5 shrink-0" />,
      },
      {
        title: "Dava İlanlarım",
        url: "/dava-ilanlarim",
        icon: <FileText className="size-5 shrink-0" />,
      },
      {
        title: "Dava Takip",
        url: "/dava-takip",
        icon: <Gavel className="size-5 shrink-0" />,
      },
      {
        title: "Başvurularım",
        url: "/basvurularim",
        icon: <Briefcase className="size-5 shrink-0" />,
      },
      {
        title: "Randevularım",
        url: "/randevularim",
        icon: <Calendar className="size-5 shrink-0" />,
      },
      {
        title: "Görüşmelerim",
        url: "/gorusmelerim",
        icon: <Video className="size-5 shrink-0" />,
      },
      {
        title: "Hakkımızda",
        url: "/about",
      },
    ];
  };

  const dashboardItems = isLawyer ? lawyerDashboardItems : clientDashboardItems;

  return (
    <>
      <header className="py-4 bg-transparent backdrop-blur-sm fixed top-0 left-0 right-0 z-50 transition-all duration-300">
        <div className="container">
          {/* Desktop Navigation */}
          <nav className="hidden justify-between lg:flex">
            <div className="flex items-center gap-6">
              <Link to={logo.url} className="flex items-center gap-2 group">
                <Scale className="w-7 h-7 text-foreground group-hover:scale-110 transition-transform duration-300" />
                <span className="text-xl font-normal text-foreground font-dm-serif tracking-wide">
                  {logo.title}
                </span>
              </Link>
              <div className="flex items-center">
                <NavigationMenu>
                  <NavigationMenuList>
                    {getFilteredMenu().filter(item => !item.requiresAuth || user).map((item) => renderMenuItem(item, { getDashboardUrl, user, navigate, toast }))}
                  </NavigationMenuList>
                </NavigationMenu>
              </div>
            </div>
            <div className="flex gap-2 items-center">
              <HeaderClock />
              <LanguageSelector variant="default" />
              {showUserProfile ? (
                <>
                  <NotificationBell />
                  <UserProfileMenu />
                </>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <Link to={auth.login.url}>{auth.login.text}</Link>
                  </Button>
                  <Button asChild size="sm" className="bg-foreground text-background hover:bg-foreground/90 font-medium">
                    <Link to={auth.signup.url}>{auth.signup.text}</Link>
                  </Button>
                </>
              )}
            </div>
          </nav>

          {/* Mobile Navigation - Top Bar */}
          <div className="block lg:hidden">
            <div className="flex items-center justify-between">
              <Link to={logo.url} className="flex items-center gap-2 group">
                <Scale className="w-6 h-6 text-foreground" />
                <span className="text-lg font-normal text-foreground font-dm-serif tracking-wide">
                  {logo.title}
                </span>
              </Link>

              <div className="flex items-center gap-2">
                <HeaderClock />
                <LanguageSelector variant="icon-only" />
                {showUserProfile && <NotificationBell />}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Dock (outside header to avoid mobile fixed/backdrop jitter) */}
      <MobileDock onMenuClick={() => setSheetOpen(true)} />

      {/* Mobile Sheet Menu */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="overflow-y-auto bg-card border-border w-full max-w-xs">
          <SheetHeader>
            <SheetTitle>
              <Link to={logo.url} className="flex items-center gap-2" onClick={() => setSheetOpen(false)}>
                <Scale className="w-6 h-6 text-foreground" />
                <span className="text-lg font-normal text-foreground font-dm-serif tracking-wide">
                  {logo.title}
                </span>
              </Link>
            </SheetTitle>
          </SheetHeader>

          <div className="my-6 flex flex-col gap-4">
            {/* User Profile Section - Only when logged in */}
            {showUserProfile && user && (
              <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg mb-2">
                <Avatar className="w-12 h-12 ring-2 ring-primary/20">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.user_metadata?.name || user?.email}`} />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-medium text-foreground truncate">
                    {user?.user_metadata?.name || "Kullanıcı"}
                  </span>
                  <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                  <span className="text-xs text-primary mt-1">{isLawyer ? "Avukat" : "Müvekkil"}</span>
                </div>
              </div>
            )}

            {/* Dashboard Navigation Items - Only when logged in */}
            {showUserProfile && user && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-2 mb-2">
                  Panel Menüsü
                </p>
                {dashboardItems.map((item) => {
                  // If item has url, render as Link
                  if (item.url) {
                    return (
                      <Link
                        key={item.url}
                        to={item.url}
                        onClick={() => setSheetOpen(false)}
                        className="flex items-center gap-3 w-full p-3 rounded-lg text-left hover:bg-secondary transition-colors group"
                      >
                        <div className="text-muted-foreground group-hover:text-primary transition-colors">
                          {item.icon}
                        </div>
                        <span className="text-sm font-medium text-foreground">{item.title}</span>
                      </Link>
                    );
                  }
                  // Otherwise render as button with action
                  return (
                    <button
                      key={item.action}
                      onClick={() => handleDashboardAction(item.action!)}
                      className="flex items-center gap-3 w-full p-3 rounded-lg text-left hover:bg-secondary transition-colors group"
                    >
                      <div className="text-muted-foreground group-hover:text-primary transition-colors">
                        {item.icon}
                      </div>
                      <span className="text-sm font-medium text-foreground">{item.title}</span>
                    </button>
                  );
                })}

                {/* Sign Out Button */}
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 w-full p-3 rounded-lg text-left hover:bg-destructive/10 transition-colors group mt-2"
                >
                  <LogOut className="size-5 text-destructive" />
                  <span className="text-sm font-medium text-destructive">Çıkış Yap</span>
                </button>
              </div>
            )}

            {/* Regular Menu - When not logged in */}
            {!showUserProfile && (
              <>
                <Accordion type="single" collapsible className="flex w-full flex-col gap-4">
                  {menu.map((item) => renderMobileMenuItem(item, () => setSheetOpen(false)))}
                </Accordion>
                <div className="border-t border-border py-4">
                  <div className="grid grid-cols-2 justify-start">
                    {mobileExtraLinks.map((link, idx) => (
                      <Link
                        key={idx}
                        className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        to={link.url}
                        onClick={() => setSheetOpen(false)}
                      >
                        {link.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <Button asChild variant="outline" className="border-border text-foreground hover:bg-secondary">
                    <Link to={auth.login.url} onClick={() => setSheetOpen(false)}>{auth.login.text}</Link>
                  </Button>
                  <Button asChild className="bg-foreground text-background hover:bg-foreground/90 font-medium">
                    <Link to={auth.signup.url} onClick={() => setSheetOpen(false)}>{auth.signup.text}</Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

type RenderMenuItemCtx = {
  user: any;
  navigate: any;
  toast: any;
  getDashboardUrl?: () => string;
};

const renderMenuItem = (item: MenuItem, ctx: RenderMenuItemCtx) => {
  const { user, navigate, toast, getDashboardUrl } = ctx;

  if (item.items) {
    return (
      <NavigationMenuItem key={item.title}>
        <NavigationMenuTrigger className="text-muted-foreground hover:text-foreground transition-colors duration-200 bg-transparent">
          {item.title}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="w-80 p-3 bg-card border border-border rounded-lg shadow-2xl">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-3 pt-1">
              {item.title}
            </div>
            <NavigationMenuLink>
              {item.items.map((subItem) => {
                const handleSubItemClick = (e: React.MouseEvent) => {
                  if (subItem.requiresAuth && !user) {
                    e.preventDefault();
                    toast({
                      title: "Giriş yapmanız gerekiyor",
                      description: "Bu sayfaya erişmek için lütfen giriş yapın veya üye olun.",
                      variant: "destructive",
                    });
                    navigate("/giris-yap");
                  }
                };

                return (
                  <li key={subItem.title}>
                    <Link
                      className="flex select-none gap-4 rounded-lg p-3 leading-none no-underline outline-none transition-colors hover:bg-secondary group"
                      to={subItem.url}
                      onClick={handleSubItemClick}
                    >
                      <div className="text-muted-foreground group-hover:text-foreground transition-colors">
                        {subItem.icon}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {subItem.title}
                        </div>
                        {subItem.description && (
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {subItem.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </NavigationMenuLink>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  const handleClick = (e: React.MouseEvent) => {
    // Panel button auth check
    if (item.requiresAuth) {
      if (!user) {
        e.preventDefault();
        toast({
          title: "Giriş yapmanız gerekiyor",
          description: "Panele erişmek için lütfen giriş yapın veya üye olun.",
          variant: "destructive",
        });
        navigate("/auth");
        return;
      }
      if (getDashboardUrl) {
        e.preventDefault();
        navigate(getDashboardUrl());
        return;
      }
    }

    if (item.url.startsWith('/#')) {
      return;
    } else if (item.url.startsWith('#')) {
      e.preventDefault();
      const element = document.getElementById(item.url.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const linkUrl = item.requiresAuth && getDashboardUrl && user ? getDashboardUrl() : item.url;

  return (
    <Link
      key={item.title}
      className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      to={linkUrl}
      onClick={handleClick}
    >
      {item.title}
    </Link>
  );
};

const renderMobileMenuItem = (item: MenuItem, onClose: () => void) => {
  if (item.items) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className="py-0 font-medium hover:no-underline text-foreground hover:text-muted-foreground">
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2">
          {item.items.map((subItem) => (
            <Link
              key={subItem.title}
              className="flex select-none gap-4 rounded-lg p-3 leading-none outline-none transition-colors hover:bg-secondary group"
              to={subItem.url}
              onClick={onClose}
            >
              <div className="text-muted-foreground group-hover:text-foreground transition-colors">
                {subItem.icon}
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{subItem.title}</div>
                {subItem.description && (
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {subItem.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </AccordionContent>
      </AccordionItem>
    );
  }

  const handleMobileClick = (e: React.MouseEvent) => {
    onClose();
    if (item.url.startsWith('/#')) {
      return;
    } else if (item.url.startsWith('#')) {
      e.preventDefault();
      const element = document.getElementById(item.url.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <Link 
      key={item.title} 
      to={item.url} 
      className="font-medium text-foreground hover:text-muted-foreground transition-colors"
      onClick={handleMobileClick}
    >
      {item.title}
    </Link>
  );
};

export { LegalNavbar };
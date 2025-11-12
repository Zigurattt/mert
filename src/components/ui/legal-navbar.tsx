import { Scale, Menu, Users, FileText, Gavel, Shield, Phone, Mail, MapPin, Clock, LayoutDashboard, Search, PlusCircle, Video, CreditCard } from "lucide-react";
import { Link } from "react-router-dom";
import UserProfileMenu from "@/components/UserProfileMenu";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationBell } from "@/components/NotificationBell";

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
} from "@/components/ui/sheet";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: JSX.Element;
  items?: MenuItem[];
  requiresAuth?: boolean;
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

const LegalNavbar = ({
  logo = {
    url: "/",
    alt: "Avukatımdan Logo",
    title: "Avukatımdan",
  },
  menu = [
    {
      title: "Panelim",
      url: "#",
      icon: <LayoutDashboard className="size-5 shrink-0 text-white group-hover:text-legal-gold transition-colors duration-300" />,
      requiresAuth: true,
    },
    {
      title: "Hizmetler",
      url: "#",
      items: [
        {
          title: "Avukat Arama",
          description: "Size en uygun avukatı bulun ve randevu alın",
          icon: <Search className="size-5 shrink-0 text-white group-hover:text-legal-gold transition-colors duration-300" />,
          url: "/avukat-ara",
        },
        {
          title: "Dava İlanı",
          description: "Davanızı ilan edin, bütçenizi belirleyin, teklifler alın",
          icon: <PlusCircle className="size-5 shrink-0 text-white group-hover:text-trust-blue transition-colors duration-300" />,
          url: "/musvekkil-dashboard?tab=caseListing",
          requiresAuth: true,
        },
        {
          title: "Kişileştirilmiş Görüşmeler",
          description: "Avukatınızla güvenli video görüşmeler yapın",
          icon: <Video className="size-5 shrink-0 text-white group-hover:text-legal-gold transition-colors duration-300" />,
          url: "/musvekkil-dashboard?tab=meetings",
          requiresAuth: true,
        },
        {
          title: "Escrow Ödeme",
          description: "Ödemeniz iki taraf tarafından onaylanınca aktarılır",
          icon: <CreditCard className="size-5 shrink-0 text-white group-hover:text-trust-blue transition-colors duration-300" />,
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
          icon: <Shield className="size-5 shrink-0 text-white group-hover:text-legal-gold transition-colors duration-300" />,
          url: "/avukat-ara?specialization=Aile%20Hukuku",
        },
        {
          title: "Ceza Hukuku",
          description: "Ceza davalarında hukuki destek",
          icon: <Gavel className="size-5 shrink-0 text-white group-hover:text-trust-blue transition-colors duration-300" />,
          url: "/avukat-ara?specialization=Ceza%20Hukuku",
        },
        {
          title: "İş Hukuku",
          description: "İşçi ve işveren hakları konusunda danışmanlık",
          icon: <Users className="size-5 shrink-0 text-white group-hover:text-legal-gold transition-colors duration-300" />,
          url: "/avukat-ara?specialization=İş%20Hukuku",
        },
        {
          title: "Gayrimenkul Hukuku",
          description: "Emlak alım-satım ve kiralama işlemleri",
          icon: <MapPin className="size-5 shrink-0 text-white group-hover:text-trust-blue transition-colors duration-300" />,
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
    {
      title: "Sıkça Sorulan Sorular",
      url: "/#faq",
    },
  ],
  mobileExtraLinks = [
    { name: "İletişim", url: "/contact" },
    { name: "Blog", url: "/blog" },
    { name: "Kariyer", url: "/careers" },
    { name: "Yardım", url: "/help" },
  ],
  auth = {
    login: { text: "Giriş Yap", url: "/auth" },
    signup: { text: "Üye Ol", url: "/auth" },
  },
  showUserProfile = false,
}: LegalNavbarProps) => {
  const { user } = useAuth();

  const getDashboardUrl = () => {
    if (!user) return "/auth";
    // You can add logic here to determine user type and redirect accordingly
    // For now, defaulting to client dashboard
    return "/musvekkil-dashboard";
  };

  return (
    <section className="py-4 bg-transparent backdrop-blur-md border-b border-legal-gold/10 sticky top-0 z-50">
      <div className="container">
        <nav className="hidden justify-between lg:flex">
          <div className="flex items-center gap-6">
            <Link to={logo.url} className="flex items-center gap-2 group">
              <Scale className="w-8 h-8 text-legal-gold group-hover:scale-110 transition-transform duration-300" />
              <span className="text-xl font-bold text-white hover:text-legal-gold transition-colors duration-300">
                {logo.title}
              </span>
            </Link>
            <div className="flex items-center">
              <NavigationMenu>
                <NavigationMenuList>
                  {menu.filter(item => !item.requiresAuth || user).map((item) => renderMenuItem(item, getDashboardUrl))}
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            {showUserProfile ? (
              <>
                <NotificationBell />
                <UserProfileMenu />
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" className="border-legal-gold/50 text-white bg-white/10 hover:bg-legal-gold/20 hover:text-white">
                  <Link to={auth.login.url}>{auth.login.text}</Link>
                </Button>
                <Button asChild size="sm" className="bg-yellow-500 hover:bg-yellow-400 text-black font-semibold">
                  <Link to={auth.signup.url}>{auth.signup.text}</Link>
                </Button>
              </>
            )}
          </div>
        </nav>
        <div className="block lg:hidden">
          <div className="flex items-center justify-between">
            <Link to={logo.url} className="flex items-center gap-2 group">
              <Scale className="w-8 h-8 text-legal-gold group-hover:scale-110 transition-transform duration-300" />
              <span className="text-xl font-bold text-white">
                {logo.title}
              </span>
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="border-legal-gold/50 bg-white/10 text-white hover:bg-legal-gold/20">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent className="overflow-y-auto bg-legal-dark/95 backdrop-blur-md border-legal-gold/20">
                <SheetHeader>
                  <SheetTitle>
                    <Link to={logo.url} className="flex items-center gap-2">
                      <Scale className="w-8 h-8 text-legal-gold" />
                      <span className="text-xl font-bold text-white">
                        {logo.title}
                      </span>
                    </Link>
                  </SheetTitle>
                </SheetHeader>
                <div className="my-6 flex flex-col gap-6">
                  <Accordion
                    type="single"
                    collapsible
                    className="flex w-full flex-col gap-4"
                  >
                    {menu.map((item) => renderMobileMenuItem(item))}
                  </Accordion>
                  <div className="border-t py-4">
                    <div className="grid grid-cols-2 justify-start">
                      {mobileExtraLinks.map((link, idx) => (
                        <Link
                          key={idx}
                          className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-legal-gold/10 hover:text-white"
                          to={link.url}
                        >
                          {link.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    {showUserProfile ? (
                      <div className="flex justify-center gap-2 items-center">
                        <NotificationBell />
                        <UserProfileMenu />
                      </div>
                    ) : (
                      <>
                        <Button asChild variant="outline" className="border-legal-gold/50 text-white bg-white/10 hover:bg-legal-gold/20">
                          <Link to={auth.login.url}>{auth.login.text}</Link>
                        </Button>
                        <Button asChild className="bg-yellow-500 hover:bg-yellow-400 text-black font-semibold">
                          <Link to={auth.signup.url}>{auth.signup.text}</Link>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </section>
  );
};

const renderMenuItem = (item: MenuItem, getDashboardUrl?: () => string) => {
  if (item.items) {
    return (
      <NavigationMenuItem key={item.title} className="text-white/80">
        <NavigationMenuTrigger className="text-white hover:text-legal-gold transition-colors duration-300 bg-transparent">
          {item.title}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="w-80 p-3 bg-slate-900/95 backdrop-blur-md border border-legal-gold/20 rounded-lg">
            <div className="text-yellow-500 font-bold text-sm mb-2 px-3 pt-1">
              {item.title}
            </div>
            <NavigationMenuLink>
              {item.items.map((subItem) => {
                const { user } = useAuth();
                const handleSubItemClick = (e: React.MouseEvent) => {
                  if (subItem.requiresAuth && !user) {
                    e.preventDefault();
                    window.location.href = "/auth";
                    return;
                  }
                };

                return (
                  <li key={subItem.title}>
                    <Link
                      className="flex select-none gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-legal-gold/20 hover:text-white group"
                      to={subItem.url}
                      onClick={handleSubItemClick}
                    >
                      <div className="group-hover:scale-110 transition-transform duration-300">
                        {subItem.icon}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {subItem.title}
                        </div>
                        {subItem.description && (
                          <p className="text-sm leading-snug text-white/70">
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
    if (item.requiresAuth && getDashboardUrl) {
      // Redirect to dashboard for auth-required items
      window.location.href = getDashboardUrl();
      return;
    }
    if (item.url.startsWith('/#')) {
      // For cross-page hash links, let React Router handle it
      return;
    } else if (item.url.startsWith('#')) {
      e.preventDefault();
      const element = document.getElementById(item.url.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const linkUrl = item.requiresAuth && getDashboardUrl ? getDashboardUrl() : item.url;

  return (
    <Link
      key={item.title}
      className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-legal-gold/20 hover:text-legal-gold"
      to={linkUrl}
      onClick={handleClick}
    >
      {item.title}
    </Link>
  );
};

const renderMobileMenuItem = (item: MenuItem) => {
  if (item.items) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className="py-0 font-semibold hover:no-underline text-white hover:text-legal-gold">
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2">
          {item.items.map((subItem) => (
            <Link
              key={subItem.title}
              className="flex select-none gap-4 rounded-md p-3 leading-none outline-none transition-colors hover:bg-legal-gold/20 hover:text-white group"
              to={subItem.url}
            >
              <div className="group-hover:scale-110 transition-transform duration-300">
                {subItem.icon}
              </div>
              <div>
                <div className="text-sm font-semibold text-white">{subItem.title}</div>
                {subItem.description && (
                  <p className="text-sm leading-snug text-white/70">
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
    if (item.url.startsWith('/#')) {
      // For cross-page hash links, let React Router handle it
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
      className="font-semibold text-white hover:text-legal-gold transition-colors"
      onClick={handleMobileClick}
    >
      {item.title}
    </Link>
  );
};

export { LegalNavbar };
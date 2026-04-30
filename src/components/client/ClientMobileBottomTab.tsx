import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Scale, Calendar, Search, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/musvekkil-dashboard", label: "Genel", icon: LayoutDashboard },
  { to: "/musvekkil-davalarim", label: "Süreçler", icon: Scale },
  { to: "/musvekkil-randevular", label: "Randevu", icon: Calendar },
  { to: "/musvekkil-avukat-ara", label: "Avukat Bul", icon: Search },
  { to: "/musvekkil-mesajlar", label: "Mesaj", icon: MessageSquare, badge: true },
];

/**
 * Mobile-only sticky bottom tab bar for the client panel.
 * Renders below md breakpoint; respects iOS safe-area inset.
 */
export const ClientMobileBottomTab = () => {
  const { pathname } = useLocation();
  const { unreadCount } = useUnreadMessages();

  return (
    <nav
      role="navigation"
      aria-label="Müvekkil ana navigasyon"
      className={cn(
        "md:hidden fixed bottom-0 inset-x-0 z-40",
        "bg-background/95 backdrop-blur-md border-t border-border/60",
        "shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.15)]"
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="flex items-stretch justify-around">
        {ITEMS.map(({ to, label, icon: Icon, badge }) => {
          const active = pathname.startsWith(to);
          const showBadge = badge && unreadCount > 0;
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 px-1 min-h-[56px] transition-colors",
                  active ? "text-primary" : "text-muted-foreground active:text-foreground"
                )}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {showBadge && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1.5 -right-2 h-4 min-w-4 px-1 p-0 flex items-center justify-center text-[9px] font-bold"
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </Badge>
                  )}
                </div>
                <span className="text-[10px] font-medium leading-tight">{label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default ClientMobileBottomTab;

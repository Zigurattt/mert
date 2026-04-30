import { LayoutDashboard, Briefcase, Inbox, Calendar, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface LawyerMobileBottomTabProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const ITEMS = [
  { value: "overview", label: "Genel", icon: LayoutDashboard },
  { value: "workspace-clients", label: "İş", icon: Briefcase, matches: ["workspace-"] },
  { value: "listings-hub", label: "Talepler", icon: Inbox, matches: ["listings-hub"] },
  { value: "appointments-hub", label: "Randevu", icon: Calendar, matches: ["appointments-hub"] },
  { value: "profile", label: "Profil", icon: User },
];

/**
 * Mobile-only sticky bottom tab bar for the lawyer panel.
 * Single-level (5 icons) — replaces accordion sidebar groups on small screens.
 */
export const LawyerMobileBottomTab = ({ activeTab, setActiveTab }: LawyerMobileBottomTabProps) => {
  const isActive = (item: typeof ITEMS[number]) =>
    activeTab === item.value ||
    (item.matches?.some((m) => activeTab.startsWith(m)) ?? false);

  return (
    <nav
      role="navigation"
      aria-label="Avukat ana navigasyon"
      className={cn(
        "md:hidden fixed bottom-0 inset-x-0 z-40",
        "bg-background/95 backdrop-blur-md border-t border-border/60",
        "shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.15)]"
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="flex items-stretch justify-around">
        {ITEMS.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <li key={item.value} className="flex-1">
              <button
                type="button"
                onClick={() => setActiveTab(item.value)}
                className={cn(
                  "w-full flex flex-col items-center justify-center gap-0.5 py-2 px-1 min-h-[56px] transition-colors",
                  active ? "text-primary" : "text-muted-foreground active:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium leading-tight">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default LawyerMobileBottomTab;

import { ReactNode } from "react";
import { motion, LayoutGroup } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SegmentedNavItem {
  value: string;
  label: string;
  icon?: ReactNode;
  badge?: number | string;
}

interface SegmentedNavProps {
  items: SegmentedNavItem[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
  /** Cal.com-style underline (default) or pill background */
  variant?: "underline" | "pill";
  /** Unique id so multiple nav groups don't share the layoutId animation */
  id?: string;
}

/**
 * Cal.com-inspired animated horizontal nav.
 * - Single row, scrollable on mobile (no wrap → no visual noise).
 * - Animated underline / pill that slides between items via framer-motion layoutId.
 * - Replaces nested TabsList → TabsList → TabsList stacking.
 */
export const SegmentedNav = ({
  items,
  value,
  onValueChange,
  className,
  variant = "underline",
  id = "segmented-nav",
}: SegmentedNavProps) => {
  return (
    <LayoutGroup id={id}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className={cn(
          "relative flex items-center gap-1 overflow-x-auto scrollbar-none",
          variant === "underline" && "border-b border-border/60",
          className
        )}
      >
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onValueChange(item.value)}
              className={cn(
                "relative flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors flex-shrink-0",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-md",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.icon && (
                <span className={cn("flex-shrink-0", active ? "text-primary" : "text-muted-foreground")}>
                  {item.icon}
                </span>
              )}
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge !== null && (
                <span
                  className={cn(
                    "ml-1 inline-flex items-center justify-center rounded-full text-[10px] font-semibold leading-none px-1.5 py-0.5 min-w-[18px] h-[18px]",
                    active
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {item.badge}
                </span>
              )}

              {active && variant === "underline" && (
                <motion.span
                  layoutId={`seg-underline-${id}`}
                  className="absolute left-2 right-2 -bottom-px h-[2px] rounded-full bg-[hsl(var(--primary))]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              {active && variant === "pill" && (
                <motion.span
                  layoutId={`seg-pill-${id}`}
                  className="absolute inset-0 -z-10 rounded-md bg-muted"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
};

export default SegmentedNav;

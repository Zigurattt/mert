import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface QuickAction {
  key: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  variant?: "default" | "primary" | "danger";
  disabled?: boolean;
}

interface QuickActionBarProps {
  actions: QuickAction[];
  className?: string;
}

/**
 * Sticky horizontal row of compact action buttons (Müvekkil 360 üstü).
 * - Mobile-first: scrollable, 44px touch targets.
 * - Subtle scale + bordered hover (uses koyu bordo --primary token).
 */
export const QuickActionBar = ({ actions, className }: QuickActionBarProps) => {
  return (
    <div
      className={cn(
        "flex items-center gap-2 overflow-x-auto scrollbar-none -mx-1 px-1 py-1",
        className
      )}
    >
      {actions.map((a) => {
        const styles =
          a.variant === "primary"
            ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
            : a.variant === "danger"
            ? "bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20"
            : "bg-card/80 text-foreground border-border hover:border-primary/40 hover:bg-muted";
        return (
          <motion.button
            key={a.key}
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={a.disabled}
            onClick={a.onClick}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors min-h-[40px] flex-shrink-0",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              styles
            )}
          >
            <span className="flex-shrink-0">{a.icon}</span>
            <span>{a.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default QuickActionBar;

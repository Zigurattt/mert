import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: ReactNode;
  className?: string;
  variant?: "card" | "inline";
}

/**
 * Standard empty state — engaging, animated, with optional CTA.
 * Used across all lawyer/client list pages.
 */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
  className,
  variant = "card",
}: EmptyStateProps) => {
  const Wrapper = variant === "card" ? Card : "div";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}
      className={cn("w-full", className)}
    >
      <Wrapper
        className={cn(
          variant === "card" && "border-2 border-dashed border-border/60 bg-muted/20",
          "p-8 sm:p-12 flex flex-col items-center justify-center text-center gap-4"
        )}
      >
        <motion.div
          initial={{ scale: 0.6, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl" />
          <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-primary/15 to-primary/5 ring-1 ring-primary/20 flex items-center justify-center">
            <Icon className="w-7 h-7 text-primary" />
          </div>
        </motion.div>

        <div className="space-y-1.5 max-w-sm">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          {description && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {(actionLabel || secondaryAction) && (
          <div className="flex flex-col sm:flex-row items-center gap-2 mt-2">
            {actionLabel && onAction && (
              <Button onClick={onAction} size="sm" className="min-w-[140px]">
                {actionLabel}
              </Button>
            )}
            {secondaryAction}
          </div>
        )}
      </Wrapper>
    </motion.div>
  );
};

export default EmptyState;

import { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  count?: number;
  countLabel?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  filters?: ReactNode;
  className?: string;
}

/**
 * Standard page-header for inner panel sub-pages.
 * Compact, mobile-friendly, supports count badge + filters slot.
 */
export const PageHeader = ({
  title,
  description,
  count,
  countLabel = "kayıt",
  icon,
  actions,
  filters,
  className,
}: PageHeaderProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn("mb-4 space-y-3", className)}
    >
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <div className="flex-shrink-0 p-2 rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-semibold text-foreground leading-tight truncate">
                {title}
              </h2>
              {count !== undefined && (
                <Badge variant="secondary" className="text-[10px] py-0 h-5">
                  {count} {countLabel}
                </Badge>
              )}
            </div>
            {description && (
              <p className="text-[11px] sm:text-xs text-muted-foreground/80 mt-0.5 truncate">
                {description}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
      </div>
      {filters && (
        <div className="flex items-center gap-2 flex-wrap overflow-x-auto pb-1">
          {filters}
        </div>
      )}
    </motion.div>
  );
};

export default PageHeader;

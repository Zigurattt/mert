"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Check,
  Clock,
  AlertCircle,
  X,
} from "lucide-react";

const timelineVariants = cva("relative flex flex-col", {
  variants: {
    variant: {
      default: "gap-4",
      compact: "gap-2",
      spacious: "gap-8",
    },
    orientation: {
      vertical: "flex-col",
      horizontal: "flex-row",
    },
  },
  defaultVariants: {
    variant: "default",
    orientation: "vertical",
  },
});

const timelineItemVariants = cva("relative flex gap-3 pb-2", {
  variants: {
    orientation: {
      vertical: "flex-row",
      horizontal: "flex-col min-w-64 shrink-0",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
});

const timelineConnectorVariants = cva("", {
  variants: {
    orientation: {
      vertical: "absolute left-3 top-9 h-full w-px",
      horizontal: "absolute top-3 left-8 w-full h-px",
    },
    status: {
      default: "bg-border",
      completed: "bg-slate-700 dark:bg-slate-400",
      active: "bg-slate-600 dark:bg-slate-500",
      pending: "bg-muted-foreground/30",
      error: "bg-destructive",
    },
  },
  defaultVariants: {
    orientation: "vertical",
    status: "default",
  },
});

const timelineIconVariants = cva(
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 bg-background text-xs font-medium",
  {
    variants: {
      status: {
        default: "border-border text-muted-foreground",
        completed: "border-slate-700 bg-slate-700 text-white dark:border-slate-400 dark:bg-slate-400 dark:text-slate-900",
        active: "border-slate-600 bg-background text-slate-600 animate-pulse dark:border-slate-400 dark:text-slate-400",
        pending: "border-muted-foreground/30 text-muted-foreground",
        error: "border-destructive bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      status: "default",
    },
  },
);

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp?: string | Date;
  status?: "default" | "completed" | "active" | "pending" | "error";
  icon?: React.ReactNode;
  content?: React.ReactNode;
  metadata?: Record<string, unknown>;
}

export interface TimelineProps extends VariantProps<typeof timelineVariants> {
  items: TimelineItem[];
  className?: string;
  showConnectors?: boolean;
  showTimestamps?: boolean;
  timestampPosition?: "top" | "bottom" | "inline";
}

function getStatusIcon(status: TimelineItem["status"]) {
  switch (status) {
    case "completed":
      return <Check className="h-3 w-3" />;
    case "active":
      return <Clock className="h-3 w-3" />;
    case "pending":
      return <AlertCircle className="h-3 w-3" />;
    case "error":
      return <X className="h-3 w-3" />;
    default:
      return <div className="w-1.5 h-1.5 rounded-full bg-current" />;
  }
}

function formatTimestamp(timestamp: string | Date): string {
  if (!timestamp) return "";
  const date = typeof timestamp === "string" ? new Date(timestamp) : timestamp;
  return date.toLocaleDateString("tr-TR", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function Timeline({
  items,
  className,
  variant,
  orientation = "vertical",
  showConnectors = true,
  showTimestamps = true,
  timestampPosition = "top",
}: TimelineProps) {
  const timelineContent = (
    <div
      className={cn(
        timelineVariants({ variant, orientation }),
        orientation === "horizontal" && "min-w-max",
        className
      )}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          className={cn(timelineItemVariants({ orientation }))}
        >
          {/* Connector Line */}
          {showConnectors && index < items.length - 1 && (
            <div
              className={cn(
                timelineConnectorVariants({
                  orientation,
                  status: item.status,
                })
              )}
            />
          )}

          {/* Icon */}
          <div
            className={cn(
              "relative z-10",
              orientation === "horizontal" && "self-center"
            )}
          >
            <div
              className={cn(timelineIconVariants({ status: item.status }))}
            >
              {item.icon || getStatusIcon(item.status)}
            </div>
          </div>

          {/* Content */}
          <div
            className={cn(
              "flex-1 min-w-0 pb-4",
              orientation === "horizontal" && "text-center pt-2"
            )}
          >
            {/* Timestamp - Top */}
            {showTimestamps &&
              timestampPosition === "top" &&
              item.timestamp && (
                <p className="text-xs text-muted-foreground mb-1">
                  {formatTimestamp(item.timestamp)}
                </p>
              )}

            {/* Title and Inline Timestamp */}
            <div
              className={cn(
                "flex items-center gap-2",
                orientation === "horizontal" && "justify-center"
              )}
            >
              <h4 className={cn(
                "text-sm font-medium",
                item.status === "completed" && "text-slate-700 dark:text-slate-300",
                item.status === "active" && "text-slate-600 dark:text-slate-400",
                item.status === "pending" && "text-muted-foreground"
              )}>
                {item.title}
              </h4>
              {showTimestamps &&
                timestampPosition === "inline" &&
                item.timestamp && (
                  <span className="text-xs text-muted-foreground">
                    {formatTimestamp(item.timestamp)}
                  </span>
                )}
            </div>

            {/* Description */}
            {item.description && (
              <p
                className={cn(
                  "text-sm text-muted-foreground mt-1",
                  orientation === "horizontal" && "text-center"
                )}
              >
                {item.description}
              </p>
            )}

            {/* Custom Content */}
            {item.content && <div className="mt-2">{item.content}</div>}

            {/* Timestamp - Bottom */}
            {showTimestamps &&
              timestampPosition === "bottom" &&
              item.timestamp && (
                <p className="text-xs text-muted-foreground mt-2">
                  {formatTimestamp(item.timestamp)}
                </p>
              )}
          </div>
        </div>
      ))}
    </div>
  );

  if (orientation === "horizontal") {
    return (
      <ScrollArea className="w-full">
        <div className="overflow-x-auto">
          {timelineContent}
        </div>
      </ScrollArea>
    );
  }

  return (
    <div className="relative">
      {timelineContent}
    </div>
  );
}

export {
  timelineVariants,
  timelineItemVariants,
  timelineConnectorVariants,
  timelineIconVariants,
};

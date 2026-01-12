"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CopyButtonProps {
  value: string;
  className?: string;
  tooltipText?: string;
  successText?: string;
  size?: "default" | "sm" | "icon";
}

export function CopyButton({ 
  value, 
  className, 
  tooltipText = "Kopyala",
  successText = "Kopyalandı!",
  size = "icon"
}: CopyButtonProps) {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(successText);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy text: ", err);
      toast.error("Kopyalama başarısız");
    }
  };

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size={size}
            className={cn(
              "h-7 w-7 disabled:opacity-100 hover:bg-primary/10",
              className
            )}
            onClick={handleCopy}
            aria-label={copied ? "Kopyalandı" : "Panoya kopyala"}
            disabled={copied}
          >
            <div
              className={cn(
                "transition-all duration-200",
                copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
              )}
            >
              <Check className="stroke-emerald-500" size={14} strokeWidth={2} aria-hidden="true" />
            </div>
            <div
              className={cn(
                "absolute transition-all duration-200",
                copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
              )}
            >
              <Copy size={14} strokeWidth={2} aria-hidden="true" />
            </div>
          </Button>
        </TooltipTrigger>
        <TooltipContent className="px-2 py-1 text-xs">
          {copied ? "Kopyalandı!" : tooltipText}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

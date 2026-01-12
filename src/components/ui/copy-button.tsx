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
import { useState, useCallback } from "react";
import { toast } from "sonner";

interface CopyButtonProps {
  value: string;
  className?: string;
  tooltipText?: string;
  successText?: string;
  size?: "default" | "sm" | "icon";
  showToast?: boolean;
}

// Create audio context lazily to avoid browser autoplay restrictions
let audioContext: AudioContext | null = null;

const playSuccessSound = () => {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Pleasant success sound - two quick ascending tones
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1200, audioContext.currentTime + 0.08);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
    
    oscillator.type = "sine";
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.15);
  } catch (error) {
    // Silently fail if audio is not supported
    console.debug("Audio not supported:", error);
  }
};

const triggerHapticFeedback = () => {
  try {
    // Check if vibration API is available (mobile devices)
    if (navigator.vibrate) {
      navigator.vibrate(50); // Short 50ms vibration
    }
  } catch (error) {
    // Silently fail if haptic is not supported
    console.debug("Haptic feedback not supported:", error);
  }
};

export function CopyButton({ 
  value, 
  className, 
  tooltipText = "Kopyala",
  successText = "Kopyalandı!",
  size = "icon",
  showToast = true
}: CopyButtonProps) {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      
      // Play success sound and haptic feedback
      playSuccessSound();
      triggerHapticFeedback();
      
      if (showToast) {
        toast.success(successText);
      }
      
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy text: ", err);
      toast.error("Kopyalama başarısız");
    }
  }, [value, successText, showToast]);

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size={size}
            className={cn(
              "h-7 w-7 disabled:opacity-100 hover:bg-primary/10 transition-all duration-200",
              copied && "scale-110",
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

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type CaseStage =
  | "pre_evaluation"
  | "contract"
  | "consultation"
  | "payment"
  | "completed";

const STAGES: { key: CaseStage; label: string; short: string }[] = [
  { key: "pre_evaluation", label: "Ön Değerlendirme", short: "Ön Değ." },
  { key: "contract", label: "Sözleşme", short: "Sözleşme" },
  { key: "consultation", label: "Görüşme", short: "Görüşme" },
  { key: "payment", label: "Ödeme", short: "Ödeme" },
  { key: "completed", label: "Tamamlandı", short: "Bitti" },
];

interface CaseProgressBarProps {
  current: CaseStage;
  className?: string;
}

/**
 * Compact 5-step breadcrumb for client-side case workflow.
 * Replaces the stack of "duruşmalar / görevler / notlar / zaman çizelgesi"
 * top-level tabs by giving the client a clear "I am here" indicator inside
 * a specific case detail.
 */
export const CaseProgressBar = ({ current, className }: CaseProgressBarProps) => {
  const currentIdx = STAGES.findIndex((s) => s.key === current);

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between gap-1 sm:gap-2">
        {STAGES.map((stage, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <div key={stage.key} className="flex items-center flex-1 last:flex-none">
              <motion.div
                initial={false}
                animate={{ scale: active ? 1.05 : 1 }}
                className="flex flex-col items-center gap-1 min-w-0"
              >
                <div
                  className={cn(
                    "h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold border-2 transition-colors",
                    done && "bg-primary border-primary text-primary-foreground",
                    active && "bg-primary/15 border-primary text-primary",
                    !done && !active && "bg-muted border-border text-muted-foreground"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span
                  className={cn(
                    "text-[10px] sm:text-[11px] leading-tight text-center",
                    active ? "text-foreground font-medium" : "text-muted-foreground"
                  )}
                >
                  <span className="hidden sm:inline">{stage.label}</span>
                  <span className="sm:hidden">{stage.short}</span>
                </span>
              </motion.div>
              {i < STAGES.length - 1 && (
                <div className="flex-1 h-[2px] mx-1 sm:mx-2 rounded-full bg-border relative overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: i < currentIdx ? "100%" : "0%" }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="absolute inset-y-0 left-0 bg-primary"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CaseProgressBar;

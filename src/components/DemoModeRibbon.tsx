import { useTestMode } from "@/contexts/TestModeContext";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, X, Sparkles } from "lucide-react";

interface DemoModeRibbonProps {
  onExit?: () => void;
}

/**
 * Sticky animated ribbon that makes Demo Mode unmistakably visible
 * across every page of the lawyer/client panels.
 */
export const DemoModeRibbon = ({ onExit }: DemoModeRibbonProps) => {
  const { isTestMode, toggleTestMode } = useTestMode();

  const handleExit = () => {
    if (onExit) onExit();
    else toggleTestMode();
  };

  return (
    <AnimatePresence>
      {isTestMode && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="relative overflow-hidden rounded-lg mb-3 border border-amber-500/40
                     bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/15
                     dark:from-amber-500/20 dark:via-orange-500/20 dark:to-amber-500/20
                     shadow-[0_0_18px_-4px_hsl(38_92%_55%/0.35)]"
          role="status"
          aria-live="polite"
        >
          {/* Animated shimmer */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-300/25 to-transparent"
            animate={{ x: ["-100%", "100%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />

          <div className="relative flex items-center justify-between gap-3 px-3 sm:px-4 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }}
                className="flex-shrink-0 p-1.5 rounded-md bg-amber-500/25 ring-1 ring-amber-500/40"
              >
                <FlaskConical className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
              </motion.div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                    Demo Modu Aktif
                  </span>
                  <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400 hidden sm:inline" />
                </div>
                <p className="text-[10px] sm:text-[11px] text-amber-700/80 dark:text-amber-300/80 leading-tight truncate">
                  Görüntülenen tüm randevu, dava ve finans verileri sentetiktir · Gerçek işlem yapılmaz
                </p>
              </div>
            </div>

            <button
              onClick={handleExit}
              className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md
                         bg-white/60 dark:bg-black/20 hover:bg-white dark:hover:bg-black/40
                         text-[10px] sm:text-[11px] font-semibold text-amber-900 dark:text-amber-100
                         border border-amber-500/30 hover:border-amber-500/60 transition-all"
              title="Demo modundan çık"
            >
              <X className="w-3 h-3" />
              <span className="hidden sm:inline">Demo'dan Çık</span>
              <span className="sm:hidden">Çık</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DemoModeRibbon;

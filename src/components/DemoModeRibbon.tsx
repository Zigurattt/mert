import { useTestMode } from "@/contexts/TestModeContext";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, X } from "lucide-react";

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
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="relative overflow-hidden rounded-md mb-3 border border-bordo/30 bg-gradient-to-r from-bordo/10 via-background to-bordo/5 shadow-sm"
          role="status"
          aria-live="polite"
        >
          {/* Sol bordo aksan çubuğu */}
          <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-bordo" aria-hidden="true" />

          <div className="relative flex items-center justify-between gap-3 pl-4 pr-3 sm:pr-4 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-bordo">
                <span className="w-1.5 h-1.5 rounded-full bg-bordo animate-pulse" aria-hidden="true" />
                Demo Modu
              </span>
              <span className="hidden sm:inline text-bordo/40">·</span>
              <p className="hidden sm:block text-[11px] italic text-charcoal leading-tight truncate editorial-heading">
                Tüm veriler sentetiktir, gerçek işlem yapılmaz
              </p>
            </div>

            <button
              onClick={handleExit}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm
                         bg-bordo text-bordo-foreground hover:bg-bordo/90
                         text-[11px] font-medium
                         border border-bordo/40 transition-colors shadow-sm"
              title="Demo modundan çık"
            >
              <X className="w-3 h-3" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DemoModeRibbon;

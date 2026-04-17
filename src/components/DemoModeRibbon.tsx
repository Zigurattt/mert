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
          className="relative overflow-hidden rounded-md mb-3 border border-white/10 bg-zinc-950"
          role="status"
          aria-live="polite"
        >
          <div className="relative flex items-center justify-between gap-3 px-3 sm:px-4 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-sm bg-white/5 ring-1 ring-white/10">
                <FlaskConical className="w-3.5 h-3.5 text-zinc-300" />
              </div>
              <div className="min-w-0 flex items-center gap-2">
                <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.12em] text-white">
                  Demo Modu
                </span>
                <span className="hidden sm:inline text-white/30">·</span>
                <p className="hidden sm:block text-[11px] text-zinc-400 leading-tight truncate">
                  Tüm veriler sentetiktir, gerçek işlem yapılmaz
                </p>
              </div>
            </div>

            <button
              onClick={handleExit}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm
                         bg-white/5 hover:bg-white/10
                         text-[11px] font-medium text-zinc-200 hover:text-white
                         border border-white/10 hover:border-white/20 transition-colors"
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

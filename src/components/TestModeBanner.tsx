import { useTestMode } from "@/contexts/TestModeContext";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";
import { FlaskConical } from "lucide-react";

export const TestModeBanner = () => {
  const { isTestMode, toggleTestMode } = useTestMode();

  return (
    <div className="flex flex-col gap-1 relative">
      {/* Pulsing glow halo when active */}
      {isTestMode && (
        <motion.div
          aria-hidden="true"
          className="absolute -inset-2 rounded-lg bg-amber-500/20 blur-lg pointer-events-none"
          animate={{ opacity: [0.35, 0.7, 0.35] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <div className="relative flex items-center gap-2">
        {isTestMode && (
          <FlaskConical className="w-3 h-3 text-amber-400 flex-shrink-0" />
        )}
        <span className={`text-xs font-medium transition-colors ${isTestMode ? "text-amber-200" : "text-foreground"}`}>
          Demo Modu
        </span>
        <Switch
          checked={isTestMode}
          onCheckedChange={toggleTestMode}
          className="scale-75 origin-left"
        />
      </div>
      {isTestMode && (
        <p className="relative text-[10px] text-amber-300/80 leading-tight">
          Tüm veriler sentetiktir · Gerçek işlem yapılmaz
        </p>
      )}
    </div>
  );
};

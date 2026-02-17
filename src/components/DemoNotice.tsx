import { FlaskConical } from "lucide-react";
import { useTestMode } from "@/contexts/TestModeContext";

export const DemoNotice = () => {
  const { isTestMode } = useTestMode();
  if (!isTestMode) return null;

  return (
    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 mb-6">
      <div className="flex items-center gap-3">
        <FlaskConical className="w-4 h-4 text-amber-500 flex-shrink-0" />
        <div>
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
            Demo Modu Aktif — Veriler Sentetiktir
          </p>
          <p className="text-xs text-amber-600/80 dark:text-amber-400/70">
            Gösterilen tüm randevu, görüşme ve dava verileri test amaçlıdır. Gerçek veri içermez.
          </p>
        </div>
      </div>
    </div>
  );
};

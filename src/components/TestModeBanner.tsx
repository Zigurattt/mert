import { useTestMode } from "@/contexts/TestModeContext";
import { Switch } from "@/components/ui/switch";

export const TestModeBanner = () => {
  const { isTestMode, toggleTestMode } = useTestMode();

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-foreground">Demo Modu</span>
        <Switch checked={isTestMode} onCheckedChange={toggleTestMode} className="scale-75 origin-left" />
      </div>
      {isTestMode && (
        <p className="text-[10px] text-amber-600/70 dark:text-amber-400/60 leading-tight">
          Tüm veriler sentetiktir · Gerçek işlem yapılmaz
        </p>
      )}
    </div>
  );
};

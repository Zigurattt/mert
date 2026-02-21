import { useTestMode } from "@/contexts/TestModeContext";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { FlaskConical } from "lucide-react";

export const TestModeBanner = () => {
  const { isTestMode, toggleTestMode } = useTestMode();

  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-lg border transition-colors ${
      isTestMode
        ? "bg-amber-500/10 border-amber-500/30"
        : "bg-muted/50 border-border"
    }`}>
      <FlaskConical className={`w-4 h-4 ${isTestMode ? "text-amber-500" : "text-muted-foreground"}`} />
      <span className="text-sm font-medium">Demo Modu</span>
      <Switch checked={isTestMode} onCheckedChange={toggleTestMode} />
      {isTestMode && (
        <Badge variant="outline" className="bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[10px]">
          Tüm veriler sentetiktir · Gerçek işlem yapılmaz
        </Badge>
      )}
    </div>
  );
};

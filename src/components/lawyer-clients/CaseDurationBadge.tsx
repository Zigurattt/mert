import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Props {
  createdAt: string | null | undefined;
  className?: string;
}

export const CaseDurationBadge = ({ createdAt, className }: Props) => {
  if (!createdAt) return null;
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)),
  );
  const tone =
    days >= 365
      ? "border-destructive/40 text-destructive bg-destructive/10"
      : days >= 90
      ? "border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10"
      : "border-primary/30 text-primary bg-primary/10";
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 text-[10px] font-medium", tone, className)}
      title={`Açılış: ${new Date(createdAt).toLocaleDateString("tr-TR")}`}
    >
      <Clock className="w-3 h-3" />
      {days} gündür devam ediyor
    </Badge>
  );
};

export default CaseDurationBadge;

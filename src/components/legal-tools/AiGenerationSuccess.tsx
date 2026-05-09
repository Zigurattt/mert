// AI üretimi tamamlandığında gösterilen başarı kartı (animasyonlu).
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, FileText, Eye, Sparkles } from "lucide-react";

interface Props {
  title: string;
  pageCount?: number;
  warningCount?: number;
  onView?: () => void;
  onClose?: () => void;
}

export const AiGenerationSuccess = ({ title, pageCount, warningCount, onView, onClose }: Props) => {
  return (
    <Card className="relative overflow-hidden p-6 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/30">
      {/* dekoratif konfeti */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-emerald-500/10 animate-pulse" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-primary/5 animate-pulse" />

      <div className="relative flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/30">
          <CheckCircle2 className="w-7 h-7" strokeWidth={2.5} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Belge hazır</span>
          </div>
          <h3 className="font-semibold text-base mb-1 truncate">{title}</h3>
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <Badge variant="outline" className="text-[10px] gap-1"><FileText className="w-3 h-3" />{pageCount ?? "—"} sayfa</Badge>
            {warningCount !== undefined && warningCount > 0 && (
              <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-700">{warningCount} uyarı</Badge>
            )}
            {warningCount === 0 && (
              <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-700">Şema temiz</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            AI çıktısı taslaktır. İmzalamadan önce mutlaka inceleyin. Word, PDF veya UDF formatında dışa aktarabilirsiniz.
          </p>
          <div className="flex gap-2">
            {onView && (
              <Button size="sm" onClick={onView} className="gap-1.5">
                <Eye className="w-3.5 h-3.5" /> Önizlemeyi Aç
              </Button>
            )}
            {onClose && (
              <Button size="sm" variant="outline" onClick={onClose}>Kapat</Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AiGenerationSuccess;

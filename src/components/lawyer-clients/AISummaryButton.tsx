import { useState } from "react";
import { Sparkles, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Props {
  caseFileId: string;
  isDemo?: boolean;
  className?: string;
}

export const AISummaryButton = ({ caseFileId, isDemo, className }: Props) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string>("");

  const generate = async () => {
    setOpen(true);
    if (summary) return;
    if (isDemo) {
      setSummary(
        "Bu dava bir tapu iptal davasıdır. Davacı, taşınmazın muvazaalı satıldığını iddia etmektedir. Şu ana kadar 3 aşama tamamlanmış (dilekçe, tebligat, ön inceleme), bilirkişi raporu beklenmektedir. Kritik tarih: 22 Nisan duruşması.",
      );
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("lovable-ai-summary", {
        body: { caseFileId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSummary(data?.summary || "Özet üretilemedi.");
    } catch (e: any) {
      const msg = e?.message || "Özet alınamadı";
      if (msg.includes("429")) toast.error("Çok fazla istek. Birazdan tekrar deneyin.");
      else if (msg.includes("402")) toast.error("AI kredisi tükenmiş. Lütfen kredi ekleyin.");
      else toast.error("AI özeti alınamadı: " + msg);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("relative", className)}>
      <Button
        size="sm"
        variant="outline"
        onClick={generate}
        className="gap-1.5 border-primary/30 hover:border-primary/60 hover:bg-primary/5"
      >
        <Sparkles className="w-3.5 h-3.5 text-primary" />
        <span className="text-xs">AI Özet</span>
      </Button>
      {open && (
        <Card className="absolute right-0 top-full mt-2 z-30 w-80 p-3 shadow-lg border-primary/30 bg-card">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Sparkles className="w-3.5 h-3.5" /> AI Dosya Özeti
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="h-5 w-5 -mr-1 -mt-1"
              onClick={() => setOpen(false)}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Dosya analiz ediliyor…
            </div>
          ) : (
            <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
              {summary}
            </p>
          )}
          <p className="text-[10px] text-muted-foreground mt-2 italic">
            AI tarafından üretildi · doğruluk için manuel doğrulayın
          </p>
        </Card>
      )}
    </div>
  );
};

export default AISummaryButton;

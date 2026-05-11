import { useState } from "react";
import { ChevronDown, AudioLines } from "lucide-react";
import { cn } from "@/lib/utils";
import HearingTranscriber from "./HearingTranscriber";

interface Props {
  caseFileId?: string;
  defaultOpen?: boolean;
}

/**
 * Hafif (light), açılır-kapanır Duruşma Dinleyici sarmalayıcısı.
 * Müvekkil 360 — Yapılacaklar & Hatırlatmaların ÜSTÜNDE yer alır.
 * Tıklayınca aşağı doğru açılır.
 */
const CollapsibleHearingPanel = ({ caseFileId, defaultOpen = false }: Props) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-lg border border-border/60 bg-background/40 backdrop-blur-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <AudioLines className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-medium text-foreground">Duruşma Dinleyici</div>
            <div className="text-xs text-muted-foreground truncate">
              Canlı transkripsiyon, rol etiketleme ve özet — tıklayarak açın
            </div>
          </div>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground flex-shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <div
        className={cn(
          "grid transition-all duration-300 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="p-3 border-t border-border/60 animate-fade-in">
            <HearingTranscriber caseFileId={caseFileId} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollapsibleHearingPanel;

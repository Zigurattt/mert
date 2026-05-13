// RegenerateBar — Belge sonuç ekranında "aynı şablonla yenile" ve "başka
// şablonla üret" aksiyonlarını sunar. Bağlam (alanlar + seçili kaynaklar)
// korunur; sadece şablon değişir veya AI varyasyonu istenir.
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RotateCcw, FileStack, Search, Sparkles, Loader2 } from "lucide-react";
import {
  DocumentTemplate,
  getAllTemplates,
  compareTemplates,
} from "@/constants/documentTemplates";

interface RegenerateBarProps {
  currentTemplate: DocumentTemplate;
  generating: boolean;
  /** Seçili kaynak (içtihat/duruşma/önceki belge/not) sayısı — bilgi için */
  contextCount: number;
  /** Aynı şablonla AI'yı tekrar çalıştır (varyasyon) */
  onRegenerateSame: () => void;
  /** Yeni şablonu seç → bağlam korunur, üretim tetiklenir */
  onPickTemplate: (t: DocumentTemplate) => void;
}

const RegenerateBar = ({
  currentTemplate,
  generating,
  contextCount,
  onRegenerateSame,
  onPickTemplate,
}: RegenerateBarProps) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");

  // Aynı uzmanlık alanından şablonlar — öncelikli; yoksa tümü
  const candidates = useMemo(() => {
    const all = getAllTemplates();
    const sameSpec = all.filter(
      (t) => t.specialization === currentTemplate.specialization && t.id !== currentTemplate.id,
    );
    const others = all.filter(
      (t) => t.specialization !== currentTemplate.specialization && t.id !== currentTemplate.id,
    );
    return [...sameSpec.sort(compareTemplates), ...others.sort(compareTemplates)];
  }, [currentTemplate.id, currentTemplate.specialization]);

  const filtered = useMemo(() => {
    const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return candidates.slice(0, 80);
    return candidates
      .filter((t) => {
        const hay = `${t.title} ${t.specialization} ${t.subSpecialization || ""} ${t.category || ""}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 80);
  }, [candidates, q]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Bu belgenin şablonu
          </p>
          <p className="text-sm font-semibold truncate flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
            {currentTemplate.title}
            <Badge variant="outline" className="text-[10px] ml-1">
              {currentTemplate.specialization}
            </Badge>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {contextCount > 0 && (
            <Badge variant="secondary" className="text-[10px] hidden sm:inline-flex">
              {contextCount} bağlam korundu
            </Badge>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={generating}
            onClick={onRegenerateSame}
            className="gap-1.5 h-8"
            title="Aynı şablonla yeni varyasyon üret"
          >
            {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
            Aynı şablonla yenile
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={generating}
            onClick={() => setOpen(true)}
            className="gap-1.5 h-8"
          >
            <FileStack className="w-3.5 h-3.5" />
            Başka şablonla üret
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileStack className="w-4 h-4 text-primary" />
              Başka bir şablonla üret
            </DialogTitle>
            <DialogDescription className="text-xs">
              Doldurduğunuz alanlar ve seçtiğiniz bağlam kaynakları korunur — yalnızca şablon
              değişir. Aynı uzmanlık alanı önce listelenir.
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Şablon adı, uzmanlık alanı veya kategori ile ara..."
              className="pl-8 h-9"
            />
          </div>
          <ScrollArea className="flex-1 -mx-1 pr-1">
            <div className="space-y-1">
              {filtered.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-6">
                  Eşleşen şablon bulunamadı.
                </p>
              )}
              {filtered.map((t) => {
                const sameSpec = t.specialization === currentTemplate.specialization;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onPickTemplate(t);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md border border-border/60 hover:border-primary/50 hover:bg-accent/40 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug">{t.title}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                          {t.specialization}
                          {t.subSpecialization ? ` · ${t.subSpecialization}` : ""}
                          {t.category ? ` · ${t.category}` : ""}
                        </p>
                      </div>
                      {sameSpec && (
                        <Badge variant="secondary" className="text-[9px] shrink-0">
                          aynı alan
                        </Badge>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RegenerateBar;

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  User,
  Scale,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getSuggestedDocuments,
  isSuggestedDocUploaded,
  type SuggestedDoc,
} from "@/constants/documentSuggestions";

interface Props {
  /** Ana uzmanlık alanı (ör: "Aile Hukuku") */
  specialization?: string | null;
  /** Alt uzmanlık alanı (ör: "Boşanma") */
  subSpecialization?: string | null;
  /** Yüklenmiş dosyaların adları — eşleşme için */
  uploadedFileNames: string[];
  /** Kim görüyor — kendi yükleyeceği belgeleri vurgulamak için */
  viewerRole: "lawyer" | "client";
  /** Varsayılan kapalı/açık */
  defaultOpen?: boolean;
  className?: string;
}

export const DocumentSuggestionsPanel = ({
  specialization,
  subSpecialization,
  uploadedFileNames,
  viewerRole,
  defaultOpen = true,
  className,
}: Props) => {
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<"all" | "mine" | "missing">("all");

  const suggestions = useMemo(
    () => getSuggestedDocuments(specialization, subSpecialization),
    [specialization, subSpecialization],
  );

  const enriched = useMemo(
    () =>
      suggestions.map((s) => ({
        ...s,
        uploaded: isSuggestedDocUploaded(s, uploadedFileNames),
      })),
    [suggestions, uploadedFileNames],
  );

  const filtered = useMemo(() => {
    if (tab === "mine") return enriched.filter((d) => d.uploader === viewerRole);
    if (tab === "missing") return enriched.filter((d) => !d.uploaded);
    return enriched;
  }, [enriched, tab, viewerRole]);

  const total = enriched.length;
  const done = enriched.filter((d) => d.uploaded).length;
  const myMissing = enriched.filter(
    (d) => d.uploader === viewerRole && !d.uploaded,
  ).length;
  const myRequiredMissing = enriched.filter(
    (d) => d.uploader === viewerRole && !d.uploaded && d.required,
  ).length;

  if (!specialization && enriched.length === 0) return null;

  return (
    <Card className={cn("p-0 overflow-hidden", className)}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between gap-3 p-4 hover:bg-muted/30 transition-colors text-left">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">
                  Önerilen belgeler
                  {specialization && (
                    <span className="text-muted-foreground font-normal ml-1">
                      · {specialization}
                      {subSpecialization ? ` / ${subSpecialization}` : ""}
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {done}/{total} hazır
                  {myRequiredMissing > 0 && (
                    <span className="text-destructive ml-2">
                      · {myRequiredMissing} zorunlu belge sizden bekleniyor
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {myMissing > 0 && (
                <Badge variant="secondary" className="text-[10px]">
                  Sizden {myMissing}
                </Badge>
              )}
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-muted-foreground transition-transform",
                  open && "rotate-180",
                )}
              />
            </div>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-3">
            {/* Filtre çipleri */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { k: "all", label: `Tümü (${total})` },
                {
                  k: "mine",
                  label:
                    viewerRole === "client"
                      ? `Müvekkil (${enriched.filter((d) => d.uploader === "client").length})`
                      : `Avukat (${enriched.filter((d) => d.uploader === "lawyer").length})`,
                },
                {
                  k: "missing",
                  label: `Eksik (${enriched.filter((d) => !d.uploaded).length})`,
                },
              ].map((c) => (
                <Button
                  key={c.k}
                  size="sm"
                  variant={tab === c.k ? "default" : "outline"}
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => setTab(c.k as any)}
                >
                  {c.label}
                </Button>
              ))}
            </div>

            {/* Liste */}
            <div className="grid gap-1.5">
              {filtered.length === 0 && (
                <p className="text-xs text-muted-foreground italic py-3 text-center">
                  Bu filtrede gösterilecek belge yok.
                </p>
              )}
              {filtered.map((d) => {
                const mine = d.uploader === viewerRole;
                return (
                  <div
                    key={d.id}
                    className={cn(
                      "flex items-start gap-2.5 p-2.5 rounded-md border text-sm transition-colors",
                      d.uploaded
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : mine && d.required
                          ? "border-destructive/30 bg-destructive/5"
                          : "border-border/50",
                    )}
                  >
                    {d.uploaded ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "font-medium leading-tight",
                          d.uploaded && "line-through text-muted-foreground",
                        )}
                      >
                        {d.label}
                        {d.required && !d.uploaded && (
                          <span className="text-destructive ml-1">*</span>
                        )}
                      </p>
                      {d.hint && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {d.hint}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[9px] py-0 h-4 gap-0.5",
                            d.uploader === "client"
                              ? "border-blue-500/40 text-blue-600 dark:text-blue-400"
                              : "border-purple-500/40 text-purple-600 dark:text-purple-400",
                          )}
                        >
                          {d.uploader === "client" ? (
                            <>
                              <User className="w-2.5 h-2.5" /> Müvekkil yükler
                            </>
                          ) : (
                            <>
                              <Scale className="w-2.5 h-2.5" /> Avukat hazırlar
                            </>
                          )}
                        </Badge>
                        {d.required && (
                          <Badge
                            variant="outline"
                            className="text-[9px] py-0 h-4 border-destructive/40 text-destructive"
                          >
                            <AlertCircle className="w-2.5 h-2.5 mr-0.5" />
                            Zorunlu
                          </Badge>
                        )}
                        {mine && !d.uploaded && (
                          <Badge variant="secondary" className="text-[9px] py-0 h-4">
                            Sizden bekleniyor
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[10px] text-muted-foreground italic pt-1">
              Liste 2026 AAÜT ve genel uygulama esas alınarak hazırlanmıştır,
              dava özelinde değişiklik gösterebilir.
            </p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default DocumentSuggestionsPanel;

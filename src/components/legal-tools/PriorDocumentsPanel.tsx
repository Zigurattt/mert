// PriorDocumentsPanel — Aynı müvekkil/dava dosyası ya da aynı uzmanlık+alt alan
// kapsamında üretilmiş önceki belgeleri seçip yeni belgeye atıf olarak ekler.
// Seçilenler `selectedPrecedents` dizisine `seed-prior-<id>` documentId ile düşer
// ve edge function tarafında [B#] etiketiyle AI prompt'una eklenir.
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileStack, Calendar, RefreshCw, ChevronDown, ChevronUp, FileText } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { PrecedentChoice } from "./PrecedentContextStep";

export const PRIOR_PREFIX = "seed-prior-";

interface Props {
  caseFileId?: string;
  clientId?: string;
  specialization?: string;
  subSpecialization?: string;
  selected: PrecedentChoice[];
  onSelectedChange: (s: PrecedentChoice[]) => void;
}

interface DocRow {
  id: string;
  template_title: string;
  template_category: string;
  specialization: string;
  created_at: string;
  doc_model: any;
  case_file_id: string | null;
  client_id: string | null;
}

const blocksToText = (model: any): string => {
  if (!model || !Array.isArray(model.blocks)) return "";
  const out: string[] = [];
  for (const b of model.blocks) {
    if (b?.type === "paragraph" || b?.type === "heading") {
      const t = (b.runs || []).map((r: any) => r?.text || "").join("");
      if (t.trim()) out.push(t.trim());
    }
    if (out.join(" ").length > 800) break;
  }
  return out.join(" · ");
};

const PriorDocumentsPanel = ({ caseFileId, clientId, specialization, subSpecialization, selected, onSelectedChange }: Props) => {
  const [rows, setRows] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      let q = supabase
        .from("generated_case_documents")
        .select("id,template_title,template_category,specialization,created_at,doc_model,case_file_id,client_id")
        .order("created_at", { ascending: false })
        .limit(30);
      if (caseFileId) q = q.eq("case_file_id", caseFileId);
      else if (clientId) q = q.eq("client_id", clientId);
      else if (specialization) q = q.eq("specialization", specialization);
      const { data, error } = await q;
      if (error) throw error;
      setRows((data || []) as DocRow[]);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseFileId, clientId, specialization, subSpecialization]);

  const selectedSet = useMemo(
    () => new Set(selected.filter((s) => s.documentId.startsWith(PRIOR_PREFIX)).map((s) => s.documentId)),
    [selected],
  );

  const toChoice = (r: DocRow, idx: number): PrecedentChoice => {
    const summary = blocksToText(r.doc_model).slice(0, 400);
    return {
      documentId: `${PRIOR_PREFIX}${r.id}`,
      court: `Önceki Belge #${idx + 1}`,
      caseNumber: r.template_category || null,
      date: r.created_at,
      title: r.template_title,
      summary: summary || null,
      sourceUrl: null,
    };
  };

  const toggle = (r: DocRow, idx: number) => {
    const c = toChoice(r, idx);
    if (selectedSet.has(c.documentId)) {
      onSelectedChange(selected.filter((s) => s.documentId !== c.documentId));
    } else {
      onSelectedChange([...selected, c]);
    }
  };

  const selectAll = () => {
    const merged = [...selected];
    rows.forEach((r, i) => {
      const c = toChoice(r, i);
      if (!selectedSet.has(c.documentId)) merged.push(c);
    });
    onSelectedChange(merged);
  };

  const headerLabel = caseFileId
    ? "Bu dava dosyasında üretilen önceki belgeler"
    : clientId
      ? "Bu müvekkile ait önceki belgeler"
      : specialization
        ? `${specialization} uzmanlık alanındaki önceki belgeler`
        : "Önceki belgeleriniz";

  return (
    <Card className="overflow-hidden border-border/60 bg-background/40">
      <div className="px-4 pt-3 pb-2 border-b border-border/60 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm md:text-base font-semibold tracking-tight flex items-center gap-2">
            <FileStack className="w-4 h-4 text-primary" />
            Önceki Belgelerinizi Yeni Belgeye Bağlayın
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {headerLabel} — seçilenler AI'a referans olarak verilir ve [B#] olarak atıflanır
          </p>
        </div>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] shrink-0" onClick={load} disabled={loading}>
          <RefreshCw className={`w-3 h-3 mr-1 ${loading ? "animate-spin" : ""}`} /> Yenile
        </Button>
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between gap-2 px-4 py-2 hover:bg-muted/30 transition-colors text-xs">
            <span className="text-muted-foreground">
              {rows.length === 0 ? (loading ? "Yükleniyor…" : "Önceki belge yok") : `${rows.length} belge — ${selectedSet.size} seçili`}
            </span>
            <div className="flex items-center gap-2">
              {rows.length > 0 && selectedSet.size < rows.length && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.stopPropagation(); selectAll(); }}
                  className="text-[10px] px-2 py-0.5 rounded border border-border/60 hover:bg-muted/40"
                >
                  Hepsini seç
                </span>
              )}
              {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </div>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-2">
            {loading && (
              <div className="space-y-2">
                {[0, 1].map((i) => <div key={i} className="h-12 rounded-md bg-muted/40 animate-pulse" />)}
              </div>
            )}

            {!loading && rows.length === 0 && (
              <p className="text-[11px] text-muted-foreground text-center py-3">
                Bu kapsamda henüz üretilmiş belge yok. Belge ürettikçe burada listelenecek ve sonraki belgelere otomatik bağlanabilecek.
              </p>
            )}

            {!loading && rows.map((r, i) => {
              const id = `${PRIOR_PREFIX}${r.id}`;
              const isSel = selectedSet.has(id);
              const dateStr = (() => {
                try { return format(parseISO(r.created_at), "d MMM yyyy", { locale: tr }); } catch { return ""; }
              })();
              const summary = blocksToText(r.doc_model).slice(0, 240);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => toggle(r, i)}
                  className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-md border transition-colors ${
                    isSel ? "border-primary/60 bg-primary/5" : "border-border/50 hover:bg-muted/30"
                  }`}
                >
                  <Checkbox checked={isSel} onCheckedChange={() => toggle(r, i)} className="mt-0.5" onClick={(e) => e.stopPropagation()} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-[10px] font-mono">B#{i + 1}</Badge>
                      <span className="text-sm font-medium truncate">{r.template_title}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{dateStr}</span>
                      <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{r.template_category}</span>
                      <span>{r.specialization}</span>
                    </div>
                    {summary && <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1">{summary}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default PriorDocumentsPanel;

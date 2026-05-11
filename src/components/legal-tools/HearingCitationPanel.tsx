// HearingCitationPanel — Müvekkile/dava dosyasına özgü duruşma kayıtlarını
// belge üretimine "ek atıf/içtihat" olarak dahil etme paneli.
// Her kayıt sıralı numaralandırılır (#1, #2…) ve seçilenler selectedPrecedents'e
// `seed-hearing-<id>` documentId ile eklenir (PrecedentContextStep tam metin
// indirmeyi seed- prefix'ine göre atlar).
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AudioLines, Calendar, RefreshCw, ChevronDown, ChevronUp, Mic } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { supabase } from "@/integrations/supabase/client";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { PrecedentChoice } from "./PrecedentContextStep";

interface Props {
  caseFileId?: string;
  clientId?: string;
  selected: PrecedentChoice[];
  onSelectedChange: (s: PrecedentChoice[]) => void;
}

interface HearingRow {
  id: string;
  title: string;
  hearing_date: string;
  created_at: string;
  duration_seconds: number | null;
  summary: string | null;
  segments: any;
  case_file_id: string | null;
}

const HEARING_PREFIX = "seed-hearing-";

const segmentText = (segments: any): string => {
  if (!Array.isArray(segments)) return "";
  return segments
    .map((s: any) => {
      const role = s?.roleLabel || s?.role || "";
      const text = (s?.text || "").trim();
      if (!text) return "";
      return role ? `${role}: ${text}` : text;
    })
    .filter(Boolean)
    .join("\n");
};

const HearingCitationPanel = ({ caseFileId, clientId, selected, onSelectedChange }: Props) => {
  const [rows, setRows] = useState<HearingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      let q = supabase
        .from("case_file_hearings")
        .select("id,title,hearing_date,created_at,duration_seconds,summary,segments,case_file_id")
        .order("hearing_date", { ascending: true })
        .limit(50);
      if (caseFileId) {
        q = q.eq("case_file_id", caseFileId);
      }
      const { data, error } = await q;
      if (error) throw error;
      setRows((data || []) as HearingRow[]);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseFileId, clientId]);

  const selectedSet = useMemo(
    () => new Set(selected.filter((s) => s.documentId.startsWith(HEARING_PREFIX)).map((s) => s.documentId)),
    [selected],
  );

  const toChoice = (r: HearingRow, idx: number): PrecedentChoice => {
    const transcript = segmentText(r.segments);
    const summary = (r.summary || transcript).slice(0, 1200);
    return {
      documentId: `${HEARING_PREFIX}${r.id}`,
      court: `Müvekkil Duruşma Kaydı #${idx + 1}`,
      caseNumber: null,
      date: r.hearing_date || r.created_at,
      title: r.title || `Duruşma #${idx + 1}`,
      summary: summary || null,
      sourceUrl: null,
    };
  };

  const toggle = (r: HearingRow, idx: number) => {
    const choice = toChoice(r, idx);
    const has = selectedSet.has(choice.documentId);
    if (has) {
      onSelectedChange(selected.filter((s) => s.documentId !== choice.documentId));
    } else {
      onSelectedChange([...selected, choice]);
    }
  };

  const selectAll = () => {
    const merged = [...selected];
    rows.forEach((r, i) => {
      const choice = toChoice(r, i);
      if (!selectedSet.has(choice.documentId)) merged.push(choice);
    });
    onSelectedChange(merged);
  };

  const headerLabel = caseFileId
    ? "Bu dava dosyasına ait duruşma kayıtları"
    : clientId
      ? "Müvekkile ait duruşma kayıtları"
      : "Tüm duruşma kayıtlarınız";

  return (
    <Card className="overflow-hidden border-border/60 bg-background/40">
      <div className="px-4 pt-3 pb-2 border-b border-border/60 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm md:text-base font-semibold tracking-tight flex items-center gap-2">
            <AudioLines className="w-4 h-4 text-primary" />
            Duruşma Kayıtlarını Belgeye Ekle
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {headerLabel} — seçilen kayıtlar AI'a referans olarak verilir ve [K#] olarak atıflanır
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
              {rows.length === 0 ? (loading ? "Yükleniyor…" : "Kayıt bulunamadı") : `${rows.length} kayıt — ${selectedSet.size} seçili`}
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
                {[0, 1].map((i) => (
                  <div key={i} className="h-12 rounded-md bg-muted/40 animate-pulse" />
                ))}
              </div>
            )}

            {!loading && rows.length === 0 && (
              <p className="text-[11px] text-muted-foreground text-center py-3">
                Bu müvekkil/dava için henüz duruşma kaydı yok. Müvekkil 360 → Duruşma Dinleyici üzerinden kayıt oluşturabilirsiniz.
              </p>
            )}

            {!loading && rows.map((r, i) => {
              const id = `${HEARING_PREFIX}${r.id}`;
              const isSel = selectedSet.has(id);
              const dur = r.duration_seconds ? `${Math.round((r.duration_seconds || 0) / 60)} dk` : null;
              const dateStr = (() => {
                try {
                  return format(parseISO(r.hearing_date || r.created_at), "d MMM yyyy", { locale: tr });
                } catch { return r.hearing_date || ""; }
              })();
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
                      <Badge variant="outline" className="text-[10px] font-mono">#{i + 1}</Badge>
                      <span className="text-sm font-medium truncate">{r.title || `Duruşma #${i + 1}`}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{dateStr}</span>
                      {dur && <span className="flex items-center gap-1"><Mic className="w-3 h-3" />{dur}</span>}
                    </div>
                    {r.summary && (
                      <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1">{r.summary}</p>
                    )}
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

export default HearingCitationPanel;

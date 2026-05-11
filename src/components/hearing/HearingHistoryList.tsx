// Avukatın geçmiş duruşma kayıtlarını listeler — başlık, tarih ve transkript metni içinde arar.
// Site teması: siyah/beyaz.

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { Search, History, FileType2, FileText, FileDown, Calendar } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { exportHearing, exportHearingTxt, type HearingSegment } from "@/lib/hearing/exportHearing";
import { FIXED_ROLES, type SpeakerRole } from "@/lib/hearing/roles";
import { toast } from "sonner";

interface HearingRow {
  id: string;
  case_file_id: string | null;
  title: string | null;
  hearing_date: string;
  duration_seconds: number | null;
  segments: HearingSegment[] | null;
  roles: SpeakerRole[] | null;
  summary: string | null;
  action_items: string[] | null;
  document_suggestions: string[] | null;
  roadmap: string[] | null;
}

interface Props {
  /** Belirtilirse yalnızca bu dava dosyasına bağlı kayıtları gösterir. */
  caseFileId?: string;
}

const HearingHistoryList = ({ caseFileId }: Props) => {
  const [rows, setRows] = useState<HearingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setRows([]); return; }
        let query = supabase
          .from("case_file_hearings")
          .select("*")
          .eq("lawyer_id", user.id)
          .order("hearing_date", { ascending: false });
        if (caseFileId) query = query.eq("case_file_id", caseFileId);
        const { data, error } = await query;
        if (error) throw error;
        if (!cancelled) setRows((data as any) || []);
      } catch (e) {
        toast.error(`Geçmiş yüklenemedi: ${(e as Error).message}`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [caseFileId]);

  const filtered = useMemo(() => {
    const term = q.trim().toLocaleLowerCase("tr-TR");
    if (!term) return rows;
    return rows.filter((r) => {
      const hay =
        (r.title || "").toLocaleLowerCase("tr-TR") + " " +
        format(new Date(r.hearing_date), "dd MMMM yyyy HH:mm", { locale: tr }).toLocaleLowerCase("tr-TR") + " " +
        (r.summary || "").toLocaleLowerCase("tr-TR") + " " +
        (r.segments || []).map((s) => s.text).join(" ").toLocaleLowerCase("tr-TR");
      return hay.includes(term);
    });
  }, [q, rows]);

  const buildPayload = (r: HearingRow) => ({
    title: r.title || "Duruşma",
    hearingDate: r.hearing_date,
    durationSeconds: r.duration_seconds || 0,
    roles: [...FIXED_ROLES, ...((r.roles || []) as SpeakerRole[])],
    segments: (r.segments || []) as HearingSegment[],
    summary: r.summary || undefined,
    actionItems: r.action_items || undefined,
    documentSuggestions: r.document_suggestions || undefined,
    roadmap: r.roadmap || undefined,
  });

  return (
    <Card className="bg-background">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="h-4 w-4" /> Duruşma Geçmişi
        </CardTitle>
        <CardDescription>
          Geçmiş kayıtları başlık, tarih, özet veya konuşma metni içinde arayın.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/60" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ara: 2024/123, tanık, bilirkişi raporu, 15 Mayıs…"
            className="pl-8 bg-background border-foreground/30 text-foreground placeholder:text-foreground/40"
          />
        </div>

        {loading ? (
          <p className="text-sm text-foreground/60 py-6 text-center">Yükleniyor…</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-foreground/60 py-6 text-center border border-dashed border-foreground/20 rounded-lg">
            {q ? "Aramanızla eşleşen kayıt yok." : "Henüz kayıtlı duruşma yok."}
          </p>
        ) : (
          <ScrollArea className="h-[420px] pr-3">
            <div className="space-y-2">
              {filtered.map((r) => {
                const open = openId === r.id;
                return (
                  <div
                    key={r.id}
                    className="border border-foreground/20 rounded-lg bg-background"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : r.id)}
                      className="w-full text-left p-3 hover:bg-foreground/5 transition-colors rounded-lg"
                    >
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-foreground truncate">
                            {r.title || "İsimsiz duruşma"}
                          </p>
                          <p className="text-xs text-foreground/60 flex items-center gap-1.5 mt-0.5">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(r.hearing_date), "dd MMMM yyyy HH:mm", { locale: tr })}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <Badge variant="outline" className="text-[10px] border-foreground/30 text-foreground bg-background">
                            {(r.segments?.length || 0)} kayıt
                          </Badge>
                          {r.summary && (
                            <Badge variant="outline" className="text-[10px] border-foreground/30 text-foreground bg-background">
                              özetli
                            </Badge>
                          )}
                        </div>
                      </div>
                    </button>

                    {open && (
                      <div className="border-t border-foreground/15 p-3 space-y-3">
                        {r.summary && (
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground/70">Özet</p>
                            <p className="text-sm text-foreground/90 mt-1 whitespace-pre-line">{r.summary}</p>
                          </div>
                        )}
                        {r.action_items?.length ? (
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground/70">Yapılacaklar</p>
                            <ol className="text-sm text-foreground/90 list-decimal list-inside mt-1 space-y-0.5">
                              {r.action_items.map((a, i) => <li key={i}>{a}</li>)}
                            </ol>
                          </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => exportHearing(buildPayload(r), "pdf")}>
                            <FileType2 className="h-3.5 w-3.5" /> PDF
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => exportHearing(buildPayload(r), "docx")}>
                            <FileText className="h-3.5 w-3.5" /> DOCX
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => exportHearingTxt(buildPayload(r))}>
                            <FileDown className="h-3.5 w-3.5" /> TXT
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default HearingHistoryList;

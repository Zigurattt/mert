// AutoPrecedentAssistant — Şablon seçilince otomatik MCP'den emsal getirir,
// hangi bölüme nasıl ekleneceğini animasyonlu şekilde gösterir.
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Loader2, Sparkles, Star, Eye, ChevronDown, ChevronUp, BookMarked, AlertTriangle, Search, RefreshCw, ExternalLink, TrendingUp, FileText, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { listFavorites, addFavorite, removeFavorite, type FavoriteDecision } from "@/lib/yargi-mcp/favorites";
import { getPrecedentPack } from "@/lib/yargi-mcp/precedentMap";
import { ensureOfficialSourceUrl, officialSourceLabel } from "@/lib/yargi-mcp/officialSource";
import { semanticSearchPrecedents } from "@/lib/yargi-mcp/semanticSearch";
import { DecisionDetailDialog } from "@/components/legal-research/DecisionDetailDialog";
import type { DocumentTemplate } from "@/constants/documentTemplates";
import type { PrecedentChoice } from "./PrecedentContextStep";
import { toast } from "sonner";

interface Props {
  template: DocumentTemplate;
  fieldValues?: Record<string, string>;
  selected: PrecedentChoice[];
  onSelectedChange: (s: PrecedentChoice[]) => void;
}

export const AutoPrecedentAssistant = ({ template, fieldValues, selected, onSelectedChange }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PrecedentChoice[]>([]);
  const [open, setOpen] = useState(true);
  const [previewDoc, setPreviewDoc] = useState<PrecedentChoice | null>(null);
  const [favIds, setFavIds] = useState<Set<string>>(new Set());

  const pack = useMemo(
    () => getPrecedentPack(template.id, template.specialization, template.subSpecialization || template.caseSubType),
    [template.id, template.specialization, template.subSpecialization, template.caseSubType],
  );
  // Sadece şablon başlığı ile ara — avukat ismi/baro/müvekkil bilgisi karıştırma.
  const query = useMemo(() => (template.title || "").trim(), [template.title]);
  const baseQuery = query;

  const seedDecisions: PrecedentChoice[] = useMemo(() => {
    if (!pack?.keyDecisions?.length) return [];
    return pack.keyDecisions.map((d, i) => ({
      documentId: `seed-${template.id}-${i}`,
      court: d.court,
      caseNumber: d.esas && d.karar ? `${d.esas} E. - ${d.karar} K.` : (d.karar || d.esas || null),
      date: d.date ?? null,
      title: d.topic,
      summary: d.topic,
      sourceUrl: null,
    }));
  }, [pack, template.id]);

  // Türkçe normalize + token
  const tokenize = (s: string) =>
    (s || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i").replace(/ç/g, "c").replace(/ş/g, "s")
      .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/).filter((t) => t.length >= 3);

  const referenceTokens = useMemo(() => {
    const ref = [
      template.title, template.subSpecialization || template.specialization,
      template.caseSubType || "", baseQuery,
      ...(pack?.queries || []),
      ...(template.legalBasis || []),
    ].join(" ");
    return new Set(tokenize(ref));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template.id, baseQuery, pack]);

  // Anlamsal benzerlik haritası: documentId → 0..1 cosine similarity
  const [semanticMap, setSemanticMap] = useState<Record<string, number>>({});

  const jaccardOf = (p: PrecedentChoice): number => {
    const hay = new Set(tokenize([p.title, p.summary, p.court, p.caseNumber].filter(Boolean).join(" ")));
    if (referenceTokens.size === 0 || hay.size === 0) return 0;
    let hits = 0;
    referenceTokens.forEach((t) => { if (hay.has(t)) hits++; });
    const denom = Math.max(6, Math.min(referenceTokens.size, 14));
    return Math.min(1, hits / denom);
  };

  // Hibrit skor: 0.6 · semantic + 0.4 · jaccard, 20..99 aralığına ölçeklenir.
  const scoreOf = (p: PrecedentChoice): number => {
    const sem = semanticMap[p.documentId] ?? 0;
    const jac = jaccardOf(p);
    const hybrid = sem > 0 ? 0.6 * sem + 0.4 * jac : jac;
    const pct = Math.round(hybrid * 100);
    return Math.max(20, Math.min(99, pct + (p.documentId.startsWith("seed-") ? 8 : 0)));
  };

  const subjectLabel = useMemo(() => {
    return template.subSpecialization || template.caseSubType || template.title;
  }, [template]);

  const sortByScore = (list: PrecedentChoice[]) =>
    [...list].sort((a, b) => scoreOf(b) - scoreOf(a));

  const run = async () => {
    setLoading(true); setError(null);
    // Seedleri ANINDA göster — kullanıcı boşa beklemesin
    if (seedDecisions.length) setResults(sortByScore(seedDecisions));
    try {
      // Emsal Karar Arama sayfasındaki sistemin AYNISI: search-precedents edge fn,
      // sadece şablon başlığı ile manuel arama (avukat/müvekkil bilgisi geçmiyor).
      const { data, error: fnErr } = await supabase.functions.invoke("search-precedents", {
        body: {
          mode: "manual",
          query,
          courtType: "all",
          legalBranch: "all",
          dateFrom: "",
          dateTo: "",
        },
      });
      if (fnErr) throw fnErr;
      const decisions = (data?.decisions ?? []) as any[];
      const live: PrecedentChoice[] = decisions.map((d) => ({
        documentId: d.id,
        court: d.court,
        caseNumber: d.caseNumber ?? null,
        date: d.date ?? null,
        title: d.subject || d.title || d.court,
        summary: d.summary ?? null,
        sourceUrl: d.sourceUrl ?? null,
      }));
      const seen = new Set<string>();
      const merged: PrecedentChoice[] = [];
      for (const p of [...live, ...seedDecisions]) {
        const k = (p.caseNumber || p.documentId || p.title || "").toString();
        if (seen.has(k)) continue;
        seen.add(k);
        merged.push(p);
      }

      // Hibrit re-rank: anlamsal benzerlik haritasını oluştur (paralel, hatada sessizce skip).
      semanticSearchPrecedents(query, { limit: 20, minSimilarity: 0.5 })
        .then((matches) => {
          if (!matches.length) return;
          const map: Record<string, number> = {};
          for (const m of matches) map[m.document_id] = m.similarity;
          setSemanticMap(map);
          setResults((cur) => sortByScore(cur));
        })
        .catch(() => {});

      setResults(sortByScore(merged));
    } catch (e: any) {
      if (seedDecisions.length) setResults(sortByScore(seedDecisions));
      setError(e?.message || "MCP araması başarısız");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    run();
    listFavorites().then((favs) => setFavIds(new Set(favs.map((f) => f.document_id)))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template.id]);

  const scored = useMemo(
    () => results.map((p) => ({ ...p, _score: scoreOf(p) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [results, referenceTokens],
  );
  const selectedSet = useMemo(() => new Set(selected.map((s) => s.documentId)), [selected]);

  const toggle = (p: PrecedentChoice) => {
    if (selectedSet.has(p.documentId)) onSelectedChange(selected.filter((x) => x.documentId !== p.documentId));
    else onSelectedChange([...selected, p]);
  };

  const selectAll = () => {
    const merged = [...selected];
    for (const p of results) if (!selectedSet.has(p.documentId)) merged.push(p);
    onSelectedChange(merged);
  };

  const toggleFav = async (p: PrecedentChoice) => {
    try {
      if (favIds.has(p.documentId)) {
        await removeFavorite(p.documentId);
        setFavIds((s) => { const c = new Set(s); c.delete(p.documentId); return c; });
      } else {
        await addFavorite({
          documentId: p.documentId,
          source: "yargi-mcp",
          court: p.court,
          caseNumber: p.caseNumber ?? null,
          decisionDate: p.date ?? null,
          title: p.title,
          summary: p.summary ?? null,
          sourceUrl: p.sourceUrl ?? null,
        });
        setFavIds((s) => new Set(s).add(p.documentId));
        toast.success("Favorilere eklendi");
      }
    } catch (e: any) {
      toast.error(e?.message || "Favori güncellenemedi");
    }
  };

  const headerTitle = loading
    ? "Yargı MCP'den emsal kararlar taranıyor…"
    : error
    ? "Emsal araması yapılamadı"
    : results.length > 0
    ? `${results.length} ilgili emsal karar bulundu`
    : "Otomatik Emsal Karar Asistanı";

  return (
    <Card className="overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 via-background to-transparent animate-fade-in">
      {/* Ayrı üst başlık bandı — emojisiz, büyük punto */}
      <div className="px-4 pt-4 pb-3 border-b border-border/60 bg-background/40">
        <h3 className="text-lg md:text-xl font-bold tracking-tight leading-tight">
          {headerTitle}
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {loading
            ? "Yargıtay · Danıştay · Anayasa Mahkemesi · KVKK · Sayıştay…"
            : results.length > 0
            ? `${selected.length}/${results.length} seçili — savunmanızı güçlendirmek için aşağıdaki bölümlere otomatik atıf yapılır`
            : "Şablon türünüze göre içtihat tarama"}
        </p>
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-primary/5 transition-colors text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className={`w-4 h-4 text-primary ${loading ? "animate-spin" : ""}`} />
              <span className="text-muted-foreground">
                {open ? "Detayları gizle" : "Detayları göster"}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {selected.length > 0 && <Badge variant="default" className="text-[10px]">{selected.length} seçili</Badge>}
              {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </div>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-3">
            {/* Sorgu satırı + yenile */}
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-muted/30 rounded-md px-2 py-1.5">
              <Search className="w-3 h-3 shrink-0" />
              <span className="truncate flex-1" title={query}>Arama başlığı: <code className="text-foreground/80">{query}</code></span>
              <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" onClick={run} disabled={loading}>
                <RefreshCw className={`w-3 h-3 mr-1 ${loading ? "animate-spin" : ""}`} /> Yenile
              </Button>
              {results.length > 0 && (
                <Button size="sm" variant="outline" className="h-6 px-2 text-[10px]" onClick={selectAll}>
                  Hepsini seç
                </Button>
              )}
            </div>

            {error && (
              <Alert variant="destructive" className="py-2">
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
            )}

            {loading && (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-14 rounded-lg bg-muted/40 animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
                ))}
              </div>
            )}

            {!loading && results.length === 0 && !error && (
              <p className="text-xs text-muted-foreground text-center py-4">Bu şablon için otomatik emsal bulunamadı. Manuel arama yapabilirsiniz.</p>
            )}

            {!loading && scored.length > 0 && (
              <div className="space-y-3">
                {scored.map((p, i) => {
                  const isSel = selectedSet.has(p.documentId);
                  const isFav = favIds.has(p.documentId);
                  const stripDup = (t: string) => {
                    let s = t || "";
                    for (const part of [p.court, p.caseNumber, p.date].filter(Boolean) as string[]) {
                      s = s.split(part).join("").trim();
                    }
                    return s.replace(/^[\s•·\-—,|]+|[\s•·\-—,|]+$/g, "") || (p.court || "Karar");
                  };
                  const cleanTitle = stripDup(p.title);
                  const cleanSummary = p.summary && p.summary.trim() !== p.title?.trim() ? stripDup(p.summary) : "";
                  const score = p._score;
                  return (
                    <Card
                      key={p.documentId}
                      onClick={() => toggle(p)}
                      className={`cursor-pointer transition-all hover:shadow-md animate-fade-in ${isSel ? "ring-2 ring-primary" : ""}`}
                      style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
                    >
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2 gap-2">
                          <div className="min-w-0 flex items-start gap-2">
                            <Checkbox checked={isSel} onCheckedChange={() => toggle(p)} onClick={(e) => e.stopPropagation()} className="mt-1" />
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground text-sm">{p.court}</p>
                              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                                {p.caseNumber && <p className="text-xs text-muted-foreground">{p.caseNumber}</p>}
                                {(() => {
                                  const officialUrl = ensureOfficialSourceUrl(p.sourceUrl, p.court, p.caseNumber);
                                  const label = officialSourceLabel(p.court);
                                  return (
                                    <a
                                      href={officialUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium hover:bg-primary/20 transition-colors"
                                      title={`Resmi kaynakta aç: ${label}`}
                                    >
                                      <ExternalLink className="h-3 w-3" />
                                      {label}
                                    </a>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Badge
                              variant={score >= 90 ? "default" : "secondary"}
                              className="flex items-center gap-1 text-[10px]"
                            >
                              <TrendingUp className="h-3 w-3" />%{score}
                            </Badge>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              title={isFav ? "Favoriden çıkar" : "Favorile"}
                              onClick={(e) => { e.stopPropagation(); toggleFav(p); }}
                            >
                              <Star className={`h-3.5 w-3.5 ${isFav ? "fill-amber-400 text-amber-500" : ""}`} />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              title="Tam metni göster"
                              onClick={(e) => { e.stopPropagation(); setPreviewDoc(p); }}
                            >
                              <FileText className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        {cleanTitle && <p className="font-medium text-primary text-sm mb-1.5">{cleanTitle}</p>}
                        {cleanSummary && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2.5">{cleanSummary}</p>
                        )}

                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                            <BookMarked className="w-2.5 h-2.5 mr-0.5" />
                            {subjectLabel}
                          </Badge>
                          {p.date && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {p.date}
                            </span>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

            {selected.length > 0 && (
              <div className="text-[10px] text-muted-foreground italic flex items-center gap-1 pt-1 border-t">
                <Sparkles className="w-3 h-3 text-primary" />
                Seçilen kararlar belge üretildiğinde <code className="text-foreground/80">[K1]…[K{selected.length}]</code> formatında ilgili bölümlere otomatik yerleştirilir.
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <DecisionDetailDialog
        open={!!previewDoc}
        onOpenChange={(o) => { if (!o) setPreviewDoc(null); }}
        decision={previewDoc ? {
          id: previewDoc.documentId,
          documentId: previewDoc.documentId,
          title: previewDoc.title,
          court: previewDoc.court,
          caseNumber: previewDoc.caseNumber ?? undefined,
          date: previewDoc.date ?? undefined,
          sourceUrl: previewDoc.sourceUrl ?? undefined,
          summary: previewDoc.summary ?? undefined,
          source: "yargi-mcp",
        } : null}
      />
    </Card>
  );
};

export default AutoPrecedentAssistant;

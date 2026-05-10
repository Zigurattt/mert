// DocumentWizard'ın "İçtihat Bağlamı" adımı.
// LegalResearch sayfasındaki arama sisteminin (Manuel + AI Semantik + filtreler) aynısını
// burada da sunar; bulunan kararlar checkbox ile seçilip belgeye [K1], [K2] olarak eklenir.
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Loader2, Search, BookMarked, FileText, AlertTriangle, ExternalLink,
  RefreshCw, Library, Plus, Filter, Sparkles, Calendar, TrendingUp, BookOpen,
  X, Eye, Columns2, Quote, Wand2, Copy, Check,
} from "lucide-react";
import { searchBedestenUnified, getBedestenDocument } from "@/lib/yargi-mcp/client";
import { listFavorites, type FavoriteDecision } from "@/lib/yargi-mcp/favorites";
import { formatCitation, validateCitations, type CitationLike } from "@/lib/yargi-mcp/citations";
import { ensureOfficialSourceUrl, officialSourceLabel } from "@/lib/yargi-mcp/officialSource";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface PrecedentChoice {
  documentId: string;
  court: string;
  caseNumber?: string | null;
  date?: string | null;
  title: string;
  summary?: string | null;
  sourceUrl?: string | null;
  relevanceScore?: number;
  keywords?: string[];
}

interface Props {
  initialQuery: string;
  onChange: (selected: PrecedentChoice[]) => void;
  /** Önceki adımdan (Otomatik Emsal Asistanı) gelen seçili kararlar — burada da seçili görünür ve listelenir */
  initialSelected?: PrecedentChoice[];
}

const COURT_TYPES = [
  { value: "all", label: "Tüm Mahkemeler" },
  { value: "yargitay", label: "Yargıtay" },
  { value: "danistay", label: "Danıştay" },
  { value: "anayasa", label: "Anayasa Mahkemesi" },
  { value: "bam", label: "Bölge Adliye Mahkemesi" },
  { value: "bidm", label: "Bölge İdare Mahkemesi" },
];

const LEGAL_BRANCHES = [
  { value: "all", label: "Tüm Hukuk Dalları" },
  { value: "ceza", label: "Ceza Hukuku" },
  { value: "medeni", label: "Medeni Hukuk" },
  { value: "is", label: "İş Hukuku" },
  { value: "ticaret", label: "Ticaret Hukuku" },
  { value: "idare", label: "İdare Hukuku" },
  { value: "vergi", label: "Vergi Hukuku" },
  { value: "aile", label: "Aile Hukuku" },
  { value: "icra", label: "İcra İflas Hukuku" },
  { value: "tuketici", label: "Tüketici Hukuku" },
];

export const PrecedentContextStep = ({ initialQuery, onChange, initialSelected = [] }: Props) => {
  // Tab: "auto" (MCP otomatik) | "manual" | "semantic"
  const [tab, setTab] = useState<"auto" | "manual" | "semantic">("auto");

  // Auto MCP
  const [query, setQuery] = useState(initialQuery);
  const [autoLoading, setAutoLoading] = useState(false);
  const [autoError, setAutoError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PrecedentChoice[]>(initialSelected);

  // Manual / Semantic (search-precedents edge fn)
  const [manualQuery, setManualQuery] = useState(initialQuery);
  const [semanticQuery, setSemanticQuery] = useState("");
  const [courtType, setCourtType] = useState("all");
  const [legalBranch, setLegalBranch] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<PrecedentChoice[]>([]);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");

  // Common
  const [favorites, setFavorites] = useState<FavoriteDecision[]>([]);
  const [selected, setSelected] = useState<Record<string, PrecedentChoice>>(
    () => Object.fromEntries(initialSelected.map((p) => [p.documentId, p])),
  );
  const [previewDoc, setPreviewDoc] = useState<PrecedentChoice | null>(initialSelected[0] ?? null);
  const [previewMarkdown, setPreviewMarkdown] = useState<string>("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // YENİ: tam metin içinde arama / vurgulama
  const [previewSearch, setPreviewSearch] = useState("");

  // YENİ: karşılaştırma modu (yan yana)
  const [compareMode, setCompareMode] = useState(false);
  const [compareCache, setCompareCache] = useState<Record<string, { md?: string; loading?: boolean; error?: string }>>({});

  // YENİ: atıf yerleştirme — kullanıcı taslağını yapıştırır, [Ki] önerileri çıkar
  const [citationDraft, setCitationDraft] = useState("");
  const [draftCopied, setDraftCopied] = useState(false);

  const runAutoSearch = async () => {
    if (!query.trim()) return;
    setAutoLoading(true); setAutoError(null);
    try {
      const list = await searchBedestenUnified({ query, pageSize: 5 });
      const fetched: PrecedentChoice[] = list.map((d) => ({
        documentId: d.documentId ?? d.id,
        court: d.court,
        caseNumber: d.caseNumber ?? null,
        date: d.date ?? null,
        title: d.title,
        summary: d.summary ?? null,
        sourceUrl: d.sourceUrl ?? null,
      }));
      // Önceki adımdan/seçili olanları korumak için en üste ekle, dedupe et
      const carry = [...Object.values(selected), ...suggestions];
      const seen = new Set<string>();
      const merged = [...carry, ...fetched].filter((p) => {
        if (seen.has(p.documentId)) return false;
        seen.add(p.documentId);
        return true;
      });
      setSuggestions(merged);
    } catch (e: any) {
      setAutoError(e.message);
    } finally {
      setAutoLoading(false);
    }
  };

  const runRemoteSearch = async (mode: "manual" | "semantic") => {
    const q = mode === "manual" ? manualQuery : semanticQuery;
    if (!q.trim()) {
      toast.error(mode === "manual" ? "Anahtar kelime gerekli" : "Olay açıklaması gerekli");
      return;
    }
    if (mode === "semantic" && q.length < 50) {
      toast.error("Semantik arama için en az 50 karakter yazın");
      return;
    }
    setSearching(true);
    setSearchResults([]);
    setProgress(8);
    setProgressLabel("Sorgu hazırlanıyor…");
    const stages = ["Yargıtay aranıyor…", "Danıştay aranıyor…", "BAM/İstinaf taranıyor…", "AI alaka skorlanıyor…"];
    let s = 0;
    const tick = setInterval(() => {
      setProgress((p) => Math.min(85, p + 7));
      setProgressLabel(stages[s % stages.length]);
      s++;
    }, 700);
    try {
      const { data, error } = await supabase.functions.invoke("search-precedents", {
        body: { mode, query: q, courtType, legalBranch, dateFrom, dateTo },
      });
      if (error) throw error;
      const decisions = (data?.decisions ?? []) as any[];
      const mapped: PrecedentChoice[] = decisions.map((d) => ({
        documentId: d.id,
        court: d.court,
        caseNumber: d.caseNumber,
        date: d.date,
        title: d.subject || d.title || d.court,
        summary: d.summary,
        sourceUrl: d.sourceUrl,
        relevanceScore: d.relevanceScore,
        keywords: d.keywords,
      }));
      setSearchResults(mapped);
      setProgress(100);
      setProgressLabel("Tamamlandı");
      if (mapped.length === 0) {
        toast.message("Sonuç bulunamadı", { description: "Sorguyu daha spesifik veya geniş tutun." });
      } else {
        toast.success(`${mapped.length} emsal karar bulundu`);
      }
    } catch (e: any) {
      toast.error("Arama başarısız", { description: e?.message ?? "Bilinmeyen hata" });
    } finally {
      clearInterval(tick);
      setSearching(false);
      setTimeout(() => { setProgress(0); setProgressLabel(""); }, 800);
    }
  };

  useEffect(() => {
    // Önceki adımdan seçili karar yoksa MCP'den otomatik öneri çek;
    // varsa onları olduğu gibi göster (kullanıcı yine de yenileyebilir).
    if (initialSelected.length === 0) runAutoSearch();
    listFavorites().then(setFavorites).catch(() => setFavorites([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { onChange(Object.values(selected)); }, [selected, onChange]);

  // previewDoc değişince Yargı MCP'den tam metni çek (inline detay paneli için)
  useEffect(() => {
    if (!previewDoc) {
      setPreviewMarkdown("");
      setPreviewError(null);
      return;
    }
    const docId = previewDoc.documentId;
    // seed-... gibi yerel kararlarda MCP'de karşılığı olmayabilir
    if (!docId || docId.startsWith("seed-")) {
      setPreviewMarkdown("");
      setPreviewError(null);
      return;
    }
    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewMarkdown("");
    getBedestenDocument(docId)
      .then((md) => { if (!cancelled) setPreviewMarkdown(md || ""); })
      .catch((e: Error) => { if (!cancelled) setPreviewError(e.message); })
      .finally(() => { if (!cancelled) setPreviewLoading(false); });
    return () => { cancelled = true; };
  }, [previewDoc]);

  // Seçim listesi değişince, açık önizleme listeden çıkarıldıysa kapat
  useEffect(() => {
    if (previewDoc && !selected[previewDoc.documentId]) {
      // listeden çıkarıldı → otomatik olarak ilk seçili karara geç ya da kapat
      const first = Object.values(selected)[0] ?? null;
      setPreviewDoc(first);
    }
  }, [selected, previewDoc]);

  const toggle = (p: PrecedentChoice) => {
    setSelected((s) => {
      const copy = { ...s };
      if (copy[p.documentId]) {
        delete copy[p.documentId];
      } else {
        copy[p.documentId] = p;
        // Yeni seçim: önizleme açıksa otomatik olarak yeni karara geç
        setPreviewDoc(p);
      }
      return copy;
    });
  };

  const selectedList = Object.values(selected);
  const issues = useMemo(() => validateCitations(selectedList as CitationLike[]), [selectedList]);

  const fromFavorite = (f: FavoriteDecision): PrecedentChoice => ({
    documentId: f.document_id,
    court: f.court,
    caseNumber: f.case_number,
    date: f.decision_date,
    title: f.title,
    summary: f.summary,
    sourceUrl: f.source_url,
  });

  // ====== YENİ YARDIMCILAR ======

  // Tam metin içinde arama vurgusu
  const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const renderHighlighted = (text: string, term: string) => {
    if (!term.trim()) return text;
    try {
      const t = term.trim();
      const re = new RegExp(`(${escapeRegex(t)})`, "gi");
      const lower = t.toLowerCase();
      const parts = text.split(re);
      return parts.map((part, i) =>
        part.toLowerCase() === lower ? <mark key={i} className="bg-yellow-300/60 text-foreground rounded px-0.5">{part}</mark> : <span key={i}>{part}</span>
      );
    } catch { return text; }
  };
  const matchCount = useMemo(() => {
    if (!previewSearch.trim() || !previewMarkdown) return 0;
    try {
      const re = new RegExp(escapeRegex(previewSearch.trim()), "gi");
      return (previewMarkdown.match(re) ?? []).length;
    } catch { return 0; }
  }, [previewSearch, previewMarkdown]);

  // Karşılaştırma için seçili kararların tam metnini lazy yükle
  useEffect(() => {
    if (!compareMode) return;
    selectedList.forEach((d) => {
      const id = d.documentId;
      if (!id || id.startsWith("seed-")) return;
      if (compareCache[id]?.md || compareCache[id]?.loading || compareCache[id]?.error) return;
      setCompareCache((c) => ({ ...c, [id]: { loading: true } }));
      getBedestenDocument(id)
        .then((md) => setCompareCache((c) => ({ ...c, [id]: { md: md || "" } })))
        .catch((e: Error) => setCompareCache((c) => ({ ...c, [id]: { error: e.message } })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareMode, selectedList.length]);

  // Atıf yerleştirme — basit anahtar kelime çıkarımı
  const STOPWORDS = new Set(["ve","veya","ile","için","bir","bu","şu","da","de","ki","mi","mı","mu","mü","ama","ancak","ne","ya","gibi","kadar","göre","olarak","olan","olup","olmuş","olmuştur","sayılı","madde","mahkeme","karar","kararın","kararı","dava","davacı","davalı"]);
  const extractKeywords = (p: PrecedentChoice): string[] => {
    if (p.keywords && p.keywords.length) return p.keywords.slice(0, 5);
    const src = `${p.title ?? ""} ${p.summary ?? ""}`.toLowerCase();
    const words = src
      .replace(/[^a-zçğıöşü0-9\s-]/gi, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 5 && !STOPWORDS.has(w));
    const freq = new Map<string, number>();
    words.forEach((w) => freq.set(w, (freq.get(w) ?? 0) + 1));
    return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map((e) => e[0]);
  };
  const citationSuggestions = useMemo(() => {
    if (!citationDraft.trim() || selectedList.length === 0) return [] as { idx: number; sentence: string; matchedKeyword: string }[];
    const sentences = citationDraft.split(/(?<=[.!?])\s+/);
    const out: { idx: number; sentence: string; matchedKeyword: string }[] = [];
    selectedList.forEach((p, i) => {
      const kws = extractKeywords(p);
      let best: { sentence: string; kw: string } | null = null;
      for (const s of sentences) {
        const lower = s.toLowerCase();
        const hit = kws.find((k) => lower.includes(k));
        if (hit) { best = { sentence: s.trim(), kw: hit }; break; }
      }
      if (best) out.push({ idx: i + 1, sentence: best.sentence, matchedKeyword: best.kw });
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citationDraft, selectedList]);

  const annotatedDraft = useMemo(() => {
    if (!citationDraft.trim() || citationSuggestions.length === 0) return citationDraft;
    let text = citationDraft;
    const bySentence = new Map<string, number[]>();
    citationSuggestions.forEach((s) => {
      const arr = bySentence.get(s.sentence) ?? [];
      arr.push(s.idx);
      bySentence.set(s.sentence, arr);
    });
    bySentence.forEach((idxs, sentence) => {
      const tag = idxs.map((i) => `[K${i}]`).join("");
      const replaced = sentence.replace(/([.!?])?$/, (m) => ` ${tag}${m ?? ""}`);
      text = text.replace(sentence, replaced);
    });
    return text;
  }, [citationDraft, citationSuggestions]);

  const copyAnnotated = async () => {
    try {
      await navigator.clipboard.writeText(annotatedDraft);
      setDraftCopied(true);
      toast.success("Atıflı metin panoya kopyalandı");
      setTimeout(() => setDraftCopied(false), 1500);
    } catch { toast.error("Kopyalanamadı"); }
  };


  const renderResultCard = (p: PrecedentChoice) => (
    <Card
      key={p.documentId}
      className={`transition-all hover:shadow-md ${selected[p.documentId] ? "ring-2 ring-primary" : ""}`}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          <Checkbox
            checked={!!selected[p.documentId]}
            onCheckedChange={() => toggle(p)}
            className="mt-1"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="min-w-0">
                <p className="font-semibold text-sm truncate">{p.court}</p>
                {p.caseNumber && (
                  <p className="text-xs text-muted-foreground truncate">{p.caseNumber}</p>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {typeof p.relevanceScore === "number" && (
                  <Badge variant={p.relevanceScore >= 90 ? "default" : "secondary"} className="text-[10px] flex items-center gap-0.5">
                    <TrendingUp className="w-2.5 h-2.5" />%{p.relevanceScore}
                  </Badge>
                )}
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setPreviewDoc(p)} title="Tam metin">
                  <FileText className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
            {p.title && p.title !== p.court && (
              <p className="text-xs text-primary font-medium line-clamp-1 mb-1">{p.title}</p>
            )}
            {p.summary && (
              <p className="text-xs text-muted-foreground line-clamp-2 mb-1.5">{p.summary}</p>
            )}
            <div className="flex items-center justify-between flex-wrap gap-1">
              <div className="flex gap-1 flex-wrap">
                {(p.keywords ?? []).slice(0, 3).map((k, i) => (
                  <Badge key={i} variant="outline" className="text-[10px] py-0">{k}</Badge>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {(() => {
                  const u = ensureOfficialSourceUrl(p.sourceUrl, p.court, p.caseNumber);
                  const lbl = officialSourceLabel(p.court);
                  return (
                    <a
                      href={u} target="_blank" rel="noopener noreferrer"
                      className="text-[10px] text-primary hover:underline inline-flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                      title={`Resmi kaynakta aç: ${lbl}`}
                    >
                      <ExternalLink className="w-2.5 h-2.5" />{lbl}
                    </a>
                  );
                })()}
                {p.date && (
                  <span className="text-[10px] text-muted-foreground inline-flex items-center gap-0.5">
                    <Calendar className="w-2.5 h-2.5" />{p.date}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Sol: arama sistemi */}
      <div className="lg:col-span-3 space-y-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="auto" className="text-xs gap-1"><Sparkles className="w-3.5 h-3.5" />Otomatik</TabsTrigger>
            <TabsTrigger value="manual" className="text-xs gap-1"><Filter className="w-3.5 h-3.5" />Manuel</TabsTrigger>
            <TabsTrigger value="semantic" className="text-xs gap-1"><Sparkles className="w-3.5 h-3.5" />AI Semantik</TabsTrigger>
          </TabsList>

          {/* AUTO */}
          <TabsContent value="auto" className="space-y-2 mt-3">
            <div className="flex gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="MCP sorgusu — şablon bazlı otomatik dolduruldu"
                onKeyDown={(e) => { if (e.key === "Enter") runAutoSearch(); }}
              />
              <Button onClick={runAutoSearch} disabled={autoLoading} size="sm">
                {autoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              </Button>
            </div>
            {autoError && (
              <Alert variant="destructive"><AlertTriangle className="w-4 h-4" /><AlertDescription>{autoError}</AlertDescription></Alert>
            )}
            <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
              <Search className="w-3.5 h-3.5" /> MCP Önerileri ({suggestions.length})
            </div>
            {autoLoading && <p className="text-xs text-muted-foreground">Yargı MCP'den ilgili kararlar getiriliyor…</p>}
            <ScrollArea className="h-[420px] pr-2">
              <div className="space-y-2">
                {suggestions.map(renderResultCard)}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* MANUAL */}
          <TabsContent value="manual" className="space-y-3 mt-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Anahtar Kelime</Label>
              <Input
                placeholder="İşe iade, tazminat, boşanma..."
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") runRemoteSearch("manual"); }}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Mahkeme</Label>
                <Select value={courtType} onValueChange={setCourtType}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COURT_TYPES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Hukuk Dalı</Label>
                <Select value={legalBranch} onValueChange={setLegalBranch}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LEGAL_BRANCHES.map(b => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Başlangıç</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Bitiş</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9" />
              </div>
            </div>
            <Button className="w-full" size="sm" onClick={() => runRemoteSearch("manual")} disabled={searching}>
              {searching ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Search className="w-4 h-4 mr-1.5" />}
              {searching ? "Aranıyor…" : "İçtihat Ara"}
            </Button>
            {(searching || progress > 0) && (
              <div className="space-y-1">
                <Progress value={progress} className="h-1.5" />
                <p className="text-[11px] text-muted-foreground">{progressLabel}</p>
              </div>
            )}
            {searchResults.length > 0 && (
              <>
                <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground pt-1">
                  <BookOpen className="w-3.5 h-3.5" /> Arama Sonuçları ({searchResults.length})
                </div>
                <ScrollArea className="h-[320px] pr-2">
                  <div className="space-y-2">{searchResults.map(renderResultCard)}</div>
                </ScrollArea>
              </>
            )}
          </TabsContent>

          {/* SEMANTIC */}
          <TabsContent value="semantic" className="space-y-3 mt-3">
            <Alert className="bg-primary/5 border-primary/20 py-2">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <AlertDescription className="text-xs">
                Olayı kendi kelimelerinizle anlatın. AI benzer olayları içeren içtihatları alaka düzeyine göre getirir.
              </AlertDescription>
            </Alert>
            <div className="space-y-1.5">
              <Label className="text-xs">Olay Anlatımı</Label>
              <Textarea
                placeholder="Örnek: Müvekkilim 5 yıldır çalıştığı şirketten performans gerekçesiyle çıkarıldı, ancak son değerlendirmede başarılı bulunmuştu..."
                className="min-h-[120px] text-sm"
                value={semanticQuery}
                onChange={(e) => setSemanticQuery(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">{semanticQuery.length}/50 karakter (min)</p>
            </div>
            <Button className="w-full" size="sm" onClick={() => runRemoteSearch("semantic")} disabled={searching || semanticQuery.length < 50}>
              {searching ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1.5" />}
              {searching ? "AI Analiz Ediyor…" : "Semantik Arama Yap"}
            </Button>
            {(searching || progress > 0) && (
              <div className="space-y-1">
                <Progress value={progress} className="h-1.5" />
                <p className="text-[11px] text-muted-foreground">{progressLabel}</p>
              </div>
            )}
            {searchResults.length > 0 && (
              <>
                <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground pt-1">
                  <BookOpen className="w-3.5 h-3.5" /> Arama Sonuçları ({searchResults.length})
                </div>
                <ScrollArea className="h-[300px] pr-2">
                  <div className="space-y-2">{searchResults.map(renderResultCard)}</div>
                </ScrollArea>
              </>
            )}
          </TabsContent>
        </Tabs>

        {favorites.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
              <Library className="w-3.5 h-3.5" /> Kütüphanemden ekle
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-auto">
              {favorites.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => toggle(fromFavorite(f))}
                  className={`text-left p-2 rounded-lg border text-xs hover:bg-muted/50 ${selected[f.document_id] ? "bg-primary/5 border-primary" : ""}`}
                >
                  <div className="flex items-center gap-1">
                    <Plus className="w-3 h-3" />
                    <span className="font-medium truncate">{f.title}</span>
                  </div>
                  <div className="text-muted-foreground truncate">{f.court} {f.case_number ?? ""}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sağ: seçili kararlar + inline detay görüntüleyici */}
      <div className="lg:col-span-2 space-y-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <BookMarked className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">İlgili Emsal Kararlar</span>
            <Badge variant="secondary" className="ml-auto">{selectedList.length}</Badge>
            {selectedList.length >= 2 && (
              <Button
                size="sm"
                variant={compareMode ? "default" : "outline"}
                className="h-6 px-2 text-[10px] gap-1"
                onClick={() => setCompareMode((v) => !v)}
                title="Seçili kararları yan yana karşılaştır"
              >
                <Columns2 className="w-3 h-3" />{compareMode ? "Karşılaştırma açık" : "Karşılaştır"}
              </Button>
            )}
          </div>
          {selectedList.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Henüz emsal seçmediniz. Sol panelden işaretleyin — atıflar belgenize <code>[K1]</code>, <code>[K2]</code> formatında eklenir.
            </p>
          ) : (
            <ScrollArea className="max-h-[200px] pr-2">
              <ol className="space-y-1.5 text-xs">
                {selectedList.map((d, i) => {
                  const isActive = previewDoc?.documentId === d.documentId;
                  return (
                    <li
                      key={d.documentId}
                      className={`leading-relaxed flex items-start gap-1.5 rounded-md px-1.5 py-1 transition-colors ${isActive ? "bg-primary/10" : "hover:bg-muted/40"}`}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(d)}
                        className={`text-left flex-1 transition-colors ${isActive ? "text-primary font-medium" : "hover:text-primary"}`}
                        title="Detayını sağda göster"
                      >
                        {formatCitation(d, i + 1)}
                      </button>
                      <a
                        href={ensureOfficialSourceUrl(d.sourceUrl, d.court, d.caseNumber)}
                        target="_blank" rel="noopener noreferrer"
                        className="text-primary shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        title={`Resmi kaynakta aç: ${officialSourceLabel(d.court)}`}
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-destructive shrink-0 text-[10px]"
                        onClick={() => {
                          if (previewDoc?.documentId === d.documentId) setPreviewDoc(null);
                          toggle(d);
                        }}
                        title="Kaldır"
                      >✕</button>
                    </li>
                  );
                })}
              </ol>
            </ScrollArea>
          )}
        </Card>

        {/* KARŞILAŞTIRMA MODU — yan yana */}
        {compareMode && selectedList.length >= 2 && (
          <Card className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Columns2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Yan Yana Karşılaştırma</span>
              <Button size="icon" variant="ghost" className="h-6 w-6 ml-auto" onClick={() => setCompareMode(false)} title="Kapat">
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
            <ScrollArea className="max-h-[420px]">
              <div className={`grid gap-2 ${selectedList.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                {selectedList.slice(0, 3).map((d, i) => {
                  const cache = compareCache[d.documentId];
                  return (
                    <div key={d.documentId} className="border rounded-md p-2 bg-muted/20">
                      <div className="text-[10px] font-semibold text-primary mb-1">[K{i + 1}] {d.court}</div>
                      <div className="text-[10px] text-muted-foreground mb-1.5 line-clamp-1">{d.caseNumber} {d.date && `• ${d.date}`}</div>
                      {d.summary && <p className="text-[10px] mb-1.5 line-clamp-3 italic">{d.summary}</p>}
                      <div className="border-t pt-1.5">
                        {cache?.loading && <div className="flex items-center gap-1 text-[10px] text-muted-foreground"><Loader2 className="w-3 h-3 animate-spin" />Yükleniyor</div>}
                        {cache?.error && <div className="text-[10px] text-destructive">{cache.error}</div>}
                        {cache?.md && <pre className="whitespace-pre-wrap font-serif text-[10px] leading-snug max-h-64 overflow-auto">{cache.md.slice(0, 1500)}{cache.md.length > 1500 ? "…" : ""}</pre>}
                        {!cache && <div className="text-[10px] text-muted-foreground italic">Tam metin yok</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
            {selectedList.length > 3 && (
              <p className="text-[10px] text-muted-foreground mt-1.5 italic">İlk 3 karar gösteriliyor.</p>
            )}
          </Card>
        )}

        {/* İnline Detay Paneli — pop-up yerine sağ tarafta */}
        <Card className="p-0 overflow-hidden">
          {!previewDoc ? (
            <div className="p-4 text-center text-xs text-muted-foreground">
              <Eye className="w-5 h-5 mx-auto mb-1.5 opacity-60" />
              Detayını görmek istediğiniz kararı yukarıdan ya da soldan seçin.
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="px-3 py-2 border-b bg-muted/30 flex items-start gap-2">
                <FileText className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold line-clamp-2">{previewDoc.title}</p>
                  <div className="flex items-center gap-1 flex-wrap mt-1">
                    <Badge variant="secondary" className="text-[10px]">{previewDoc.court}</Badge>
                    {previewDoc.caseNumber && <Badge variant="outline" className="text-[10px]">{previewDoc.caseNumber}</Badge>}
                    {previewDoc.date && (
                      <Badge variant="outline" className="text-[10px] inline-flex items-center gap-0.5">
                        <Calendar className="w-2.5 h-2.5" />{previewDoc.date}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" onClick={() => setPreviewDoc(null)} title="Kapat">
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>

              {previewDoc.summary && (
                <div className="px-3 py-2 border-b bg-background">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">Özet</p>
                  <p className="text-xs leading-relaxed">{previewDoc.summary}</p>
                </div>
              )}

              <div className="px-3 py-2 border-b bg-background/60 flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <Input
                  value={previewSearch}
                  onChange={(e) => setPreviewSearch(e.target.value)}
                  placeholder="Tam metinde ara…"
                  className="h-7 text-xs"
                />
                {previewSearch && (
                  <>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">{matchCount} eşleşme</span>
                    <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" onClick={() => setPreviewSearch("")} title="Temizle">
                      <X className="w-3 h-3" />
                    </Button>
                  </>
                )}
              </div>

              <ScrollArea className="max-h-[480px]">
                <div className="px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Tam Metin</p>
                  {previewLoading && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                        <Loader2 className="w-3 h-3 animate-spin" /> Yargı MCP'den yükleniyor…
                      </div>
                      <Skeleton className="h-2.5 w-full" />
                      <Skeleton className="h-2.5 w-11/12" />
                      <Skeleton className="h-2.5 w-10/12" />
                      <Skeleton className="h-2.5 w-9/12" />
                    </div>
                  )}
                  {previewError && (
                    <div className="text-xs text-destructive flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>{previewError}</span>
                    </div>
                  )}
                  {!previewLoading && !previewError && previewMarkdown && (
                    <pre className="whitespace-pre-wrap font-serif text-[11px] leading-relaxed text-foreground/90">
                      {renderHighlighted(previewMarkdown, previewSearch)}
                    </pre>
                  )}
                  {!previewLoading && !previewError && !previewMarkdown && (
                    <p className="text-xs text-muted-foreground italic">Bu karar için tam metin bulunamadı.</p>
                  )}
                </div>
              </ScrollArea>

              {(() => {
                const u = ensureOfficialSourceUrl(previewDoc.sourceUrl, previewDoc.court, previewDoc.caseNumber);
                const lbl = officialSourceLabel(previewDoc.court);
                return (
                  <div className="px-3 py-2 border-t bg-background">
                    <a
                      href={u}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> {lbl}'da aç
                    </a>
                  </div>
                );
              })()}
            </div>
          )}
        </Card>

        {/* ATIF YERLEŞTİRME */}
        {selectedList.length > 0 && (
          <Card className="p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Quote className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Atıf Yerleştirme</span>
              <Badge variant="outline" className="ml-auto text-[10px]">{citationSuggestions.length} öneri</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Belge taslağını yapıştırın — sistem her seçili kararın anahtar kelimelerini cümlelerle eşleştirip <code>[Ki]</code> atıflarını otomatik öneren yerlere yerleştirir.
            </p>
            <Textarea
              value={citationDraft}
              onChange={(e) => setCitationDraft(e.target.value)}
              placeholder="Belge metnini buraya yapıştırın…"
              className="min-h-[100px] text-xs"
            />
            {citationSuggestions.length > 0 && (
              <div className="space-y-1.5 border-t pt-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                  <Wand2 className="w-3 h-3" /> Önerilen yerleşimler
                </p>
                <ul className="space-y-1 text-[11px] max-h-32 overflow-auto">
                  {citationSuggestions.map((s, k) => (
                    <li key={k} className="leading-snug">
                      <span className="font-semibold text-primary">[K{s.idx}]</span>
                      <span className="text-muted-foreground"> ({s.matchedKeyword}) → </span>
                      <span className="italic">"{s.sentence.slice(0, 90)}{s.sentence.length > 90 ? "…" : ""}"</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t pt-2">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Atıflı önizleme</p>
                  <pre className="whitespace-pre-wrap text-[11px] bg-muted/40 rounded p-2 max-h-40 overflow-auto">{annotatedDraft}</pre>
                  <Button size="sm" variant="outline" className="w-full mt-2 h-7 text-[11px] gap-1" onClick={copyAnnotated}>
                    {draftCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {draftCopied ? "Kopyalandı" : "Atıflı metni kopyala"}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}

        {issues.length > 0 && (
          <Alert>
            <AlertTriangle className="w-4 h-4" />
            <AlertTitle className="text-xs">Eksik alanlar ({issues.length})</AlertTitle>
            <AlertDescription>
              <ul className="text-[11px] space-y-0.5 mt-1 max-h-32 overflow-auto">
                {issues.map((i, k) => (
                  <li key={k}>[K{i.index}] <span className="text-muted-foreground">{i.message}</span></li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};

export default PrecedentContextStep;

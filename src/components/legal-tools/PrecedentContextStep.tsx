// DocumentWizard'ın "İçtihat Bağlamı" adımı.
// Otomatik MCP önerileri + favoriler + manuel ekleme + kaynakça önizleme + doğrulama.
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Search, BookMarked, FileText, AlertTriangle, ExternalLink, RefreshCw, Library, Plus } from "lucide-react";
import { searchBedestenUnified } from "@/lib/yargi-mcp/client";
import { listFavorites, type FavoriteDecision } from "@/lib/yargi-mcp/favorites";
import { formatCitation, validateCitations, type CitationLike } from "@/lib/yargi-mcp/citations";
import { DecisionDetailDialog } from "@/components/legal-research/DecisionDetailDialog";

export interface PrecedentChoice {
  documentId: string;
  court: string;
  caseNumber?: string | null;
  date?: string | null;
  title: string;
  summary?: string | null;
  sourceUrl?: string | null;
}

interface Props {
  initialQuery: string;
  onChange: (selected: PrecedentChoice[]) => void;
}

export const PrecedentContextStep = ({ initialQuery, onChange }: Props) => {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PrecedentChoice[]>([]);
  const [favorites, setFavorites] = useState<FavoriteDecision[]>([]);
  const [selected, setSelected] = useState<Record<string, PrecedentChoice>>({});
  const [previewDoc, setPreviewDoc] = useState<PrecedentChoice | null>(null);

  const runSearch = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(null);
    try {
      const list = await searchBedestenUnified({ query, pageSize: 5 });
      setSuggestions(list.map((d) => ({
        documentId: d.documentId ?? d.id,
        court: d.court,
        caseNumber: d.caseNumber ?? null,
        date: d.date ?? null,
        title: d.title,
        summary: d.summary ?? null,
        sourceUrl: d.sourceUrl ?? null,
      })));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // İlk açılışta otomatik arama + favori listele
  useEffect(() => {
    runSearch();
    listFavorites().then(setFavorites).catch(() => setFavorites([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { onChange(Object.values(selected)); }, [selected, onChange]);

  const toggle = (p: PrecedentChoice) => {
    setSelected((s) => {
      const copy = { ...s };
      if (copy[p.documentId]) delete copy[p.documentId];
      else copy[p.documentId] = p;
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      {/* Sol: arama + öneriler + favoriler */}
      <div className="lg:col-span-3 space-y-3">
        <div className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="MCP sorgusu — varsayılan otomatik dolduruldu"
            onKeyDown={(e) => { if (e.key === "Enter") runSearch(); }}
          />
          <Button onClick={runSearch} disabled={loading} size="sm">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </Button>
        </div>
        {error && (
          <Alert variant="destructive"><AlertTriangle className="w-4 h-4" /><AlertDescription>{error}</AlertDescription></Alert>
        )}

        <div className="space-y-2">
          <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
            <Search className="w-3.5 h-3.5" /> MCP Önerileri ({suggestions.length})
          </div>
          {loading && <p className="text-xs text-muted-foreground">Yargı MCP'den 5 ilgili karar getiriliyor…</p>}
          {suggestions.map((p) => (
            <Card key={p.documentId} className={`p-3 ${selected[p.documentId] ? "ring-2 ring-primary" : ""}`}>
              <div className="flex items-start gap-2">
                <Checkbox checked={!!selected[p.documentId]} onCheckedChange={() => toggle(p)} className="mt-1" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="secondary" className="text-[10px]">{p.court}</Badge>
                    {p.caseNumber && <Badge variant="outline" className="text-[10px]">{p.caseNumber}</Badge>}
                    {p.date && <Badge variant="outline" className="text-[10px]">{p.date}</Badge>}
                  </div>
                  <p className="text-sm font-medium mt-1 line-clamp-1">{p.title}</p>
                  {p.summary && <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{p.summary}</p>}
                </div>
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setPreviewDoc(p)}>
                  <FileText className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {favorites.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <div className="text-xs font-medium flex items-center gap-1.5 text-muted-foreground">
              <Library className="w-3.5 h-3.5" /> Kütüphanemden ekle
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-auto">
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

      {/* Sağ: kaynakça önizleme + uyarılar */}
      <div className="lg:col-span-2 space-y-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-2">
            <BookMarked className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Kaynakça Önizleme</span>
            <Badge variant="secondary" className="ml-auto">{selectedList.length}</Badge>
          </div>
          {selectedList.length === 0 ? (
            <p className="text-xs text-muted-foreground">Henüz emsal seçmediniz. Sol panelden işaretleyin — atıflar belgenize <code>[K1]</code>, <code>[K2]</code> formatında eklenir.</p>
          ) : (
            <ol className="space-y-2 text-xs">
              {selectedList.map((d, i) => (
                <li key={d.documentId} className="leading-relaxed">
                  <button type="button" onClick={() => setPreviewDoc(d)} className="text-left hover:text-primary transition-colors">
                    {formatCitation(d, i + 1)}
                  </button>
                  {d.sourceUrl && (
                    <a href={d.sourceUrl} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center text-primary">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Card>

        {issues.length > 0 && (
          <Alert variant="default">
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
    </div>
  );
};

export default PrecedentContextStep;

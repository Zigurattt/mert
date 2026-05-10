// Karar Tam Metni Önizleme Dialog'u — Yargı MCP üzerinden markdown render.
// Faz 2 yenilikleri: (1) iki aşamalı yükleme (özet → tam metin),
// (2) doküman içi arama + highlight + ileri/geri,
// (3) favori senkron (Supabase, çoklu cihaz).
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Loader2, ExternalLink, Bookmark, Copy, FileText, AlertCircle,
  Search as SearchIcon, ChevronUp, ChevronDown, X, Printer,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getBedestenDocument } from "@/lib/yargi-mcp/client";
import { openPrintablePdf } from "@/lib/yargi-mcp/export";
import { addFavorite, removeFavorite, isFavorite } from "@/lib/yargi-mcp/favorites";
import { ensureOfficialSourceUrl, officialSourceLabel } from "@/lib/yargi-mcp/officialSource";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  decision: {
    id: string;
    documentId?: string;
    title: string;
    court: string;
    caseNumber?: string;
    date?: string;
    sourceUrl?: string;
    summary?: string;
    source?: string;
  } | null;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const DecisionDetailDialog = ({ open, onOpenChange, decision }: Props) => {
  const { toast } = useToast();
  const [markdown, setMarkdown] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [favorited, setFavorited] = useState(false);

  // Doküman içi arama
  const [searchTerm, setSearchTerm] = useState("");
  const [activeMatch, setActiveMatch] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  // İki aşamalı: dialog açıldığında summary hemen, MCP içeriği arkadan yükle
  useEffect(() => {
    if (!open || !decision) return;
    const docId = decision.documentId ?? decision.id;
    setMarkdown("");
    setError(null);
    setSearchTerm("");
    setActiveMatch(0);
    if (!docId) {
      setError("Belge tanımlayıcısı yok.");
      return;
    }
    setLoading(true);
    getBedestenDocument(docId)
      .then((md) => setMarkdown(md))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
    // Favori durumu
    isFavorite(docId).then(setFavorited).catch(() => setFavorited(false));
  }, [open, decision]);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(markdown);
    toast({ title: "Kopyalandı", description: "Karar metni panoya alındı." });
  };

  const toggleFavorite = async () => {
    if (!decision) return;
    const docId = decision.documentId ?? decision.id;
    setSaving(true);
    try {
      if (favorited) {
        await removeFavorite(docId);
        setFavorited(false);
        toast({ title: "Favorilerden kaldırıldı" });
      } else {
        await addFavorite({
          documentId: docId,
          source: decision.source ?? "yargi-mcp",
          court: decision.court,
          caseNumber: decision.caseNumber ?? null,
          decisionDate: decision.date ?? null,
          title: decision.title,
          summary: decision.summary ?? null,
          sourceUrl: decision.sourceUrl ?? null,
          markdownExcerpt: markdown.slice(0, 4000),
        });
        setFavorited(true);
        toast({ title: "Favorilere eklendi" });
      }
    } catch (e: any) {
      toast({ title: "Hata", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const exportPdf = () => {
    if (!decision || !markdown) return;
    const esc = (s: string) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const meta = [decision.court, decision.caseNumber, decision.date].filter(Boolean).map(esc).join(" • ");
    const body = esc(markdown).replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br/>");
    const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(decision.title)}</title>
      <style>
        @page { size: A4; margin: 2cm; }
        body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.55; color:#111; }
        h1 { font-size: 16pt; margin: 0 0 6pt; }
        .meta { color:#555; font-size: 10pt; margin-bottom: 14pt; border-bottom: 1px solid #ddd; padding-bottom: 8pt; }
        p { text-align: justify; margin: 6pt 0; }
      </style></head><body>
      <h1>${esc(decision.title)}</h1>
      <div class="meta">${meta}</div>
      <p>${body}</p>
      <script>window.addEventListener('load', () => setTimeout(() => window.print(), 300));</script>
    </body></html>`;
    try { openPrintablePdf(html); }
    catch (e: any) { toast({ title: "Hata", description: e.message, variant: "destructive" }); }
  };

  // Highlight render: arama terimi varsa eşleşmeleri <mark> ile sarar
  const { rendered, matchCount } = useMemo(() => {
    if (!markdown) return { rendered: null as React.ReactNode, matchCount: 0 };
    const term = searchTerm.trim();
    if (!term) return { rendered: markdown, matchCount: 0 };
    const re = new RegExp(escapeRegExp(term), "gi");
    const parts: React.ReactNode[] = [];
    let last = 0; let i = 0; let m: RegExpExecArray | null;
    while ((m = re.exec(markdown)) !== null) {
      if (m.index > last) parts.push(markdown.slice(last, m.index));
      const isActive = i === activeMatch;
      parts.push(
        <mark
          key={`m-${i}`}
          data-match-index={i}
          className={isActive ? "bg-primary text-primary-foreground rounded-sm px-0.5" : "bg-yellow-300/70 dark:bg-yellow-500/40 rounded-sm px-0.5"}
        >
          {m[0]}
        </mark>,
      );
      last = m.index + m[0].length;
      i++;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last < markdown.length) parts.push(markdown.slice(last));
    return { rendered: parts, matchCount: i };
  }, [markdown, searchTerm, activeMatch]);

  // Aktif eşleşmeyi görünüme kaydır
  useEffect(() => {
    if (!searchTerm) return;
    const el = contentRef.current?.querySelector(`mark[data-match-index="${activeMatch}"]`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [activeMatch, searchTerm, rendered]);

  useEffect(() => { setActiveMatch(0); }, [searchTerm]);

  const next = () => matchCount > 0 && setActiveMatch((i) => (i + 1) % matchCount);
  const prev = () => matchCount > 0 && setActiveMatch((i) => (i - 1 + matchCount) % matchCount);

  if (!decision) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[88vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 pt-6 pb-3 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base">
            <FileText className="w-5 h-5 text-primary" />
            <span className="line-clamp-1">{decision.title}</span>
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 flex-wrap text-xs">
            <Badge variant="secondary">{decision.court}</Badge>
            {decision.caseNumber && <Badge variant="outline">{decision.caseNumber}</Badge>}
            {decision.date && <Badge variant="outline">{decision.date}</Badge>}
            <Badge className="bg-primary/10 text-primary border-primary/20">Yargı MCP</Badge>
          </DialogDescription>
        </DialogHeader>

        {/* Aşama 1: özet hemen */}
        {decision.summary && (
          <div className="px-6 py-3 border-b bg-muted/30 shrink-0">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">Önizleme (özet)</p>
            <p className="text-sm leading-relaxed line-clamp-3">{decision.summary}</p>
          </div>
        )}

        {/* Doküman içi arama */}
        <div className="flex items-center gap-2 px-6 py-2 border-b shrink-0 bg-background">
          <SearchIcon className="w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") (e.shiftKey ? prev : next)(); }}
            placeholder="Karar metni içinde ara…"
            className="h-8 text-sm flex-1"
            disabled={!markdown}
          />
          <span className="text-xs text-muted-foreground tabular-nums w-20 text-right">
            {searchTerm ? `${matchCount === 0 ? 0 : activeMatch + 1} / ${matchCount}` : ""}
          </span>
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={prev} disabled={matchCount === 0}><ChevronUp className="w-4 h-4" /></Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={next} disabled={matchCount === 0}><ChevronDown className="w-4 h-4" /></Button>
          {searchTerm && (
            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSearchTerm("")}><X className="w-4 h-4" /></Button>
          )}
        </div>

        <ScrollArea className="flex-1 px-6 py-4">
          {/* Aşama 2: tam metin */}
          {loading && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Tam metin Yargı MCP'den yükleniyor…
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-10/12" />
              <Skeleton className="h-3 w-9/12" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-8/12" />
            </div>
          )}
          {error && (
            <div className="flex items-start gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="text-sm">{error}</div>
            </div>
          )}
          {!loading && !error && markdown && (
            <div ref={contentRef}>
              <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-foreground/90">
                {rendered ?? markdown}
              </pre>
            </div>
          )}
        </ScrollArea>

        <div className="flex items-center justify-between px-6 py-3 border-t shrink-0 bg-background gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Kapat</Button>
          <div className="flex gap-2 flex-wrap">
            {(() => {
              const officialUrl = ensureOfficialSourceUrl(decision.sourceUrl, decision.court, decision.caseNumber);
              const label = officialSourceLabel(decision.court);
              return (
                <Button variant="outline" size="sm" asChild>
                  <a href={officialUrl} target="_blank" rel="noopener noreferrer" title={`Resmi kaynakta aç: ${label}`}>
                    <ExternalLink className="w-4 h-4 mr-1.5" /> {label}
                  </a>
                </Button>
              );
            })()}
            <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!markdown}>
              <Copy className="w-4 h-4 mr-1.5" /> Kopyala
            </Button>
            <Button variant="outline" size="sm" onClick={exportPdf} disabled={!markdown}>
              <Printer className="w-4 h-4 mr-1.5" /> PDF
            </Button>
            <Button size="sm" onClick={toggleFavorite} disabled={saving} variant={favorited ? "secondary" : "default"}>
              <Bookmark className={`w-4 h-4 mr-1.5 ${favorited ? "fill-current" : ""}`} />
              {saving ? "..." : favorited ? "Favorilerde" : "Favorilere Ekle"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DecisionDetailDialog;

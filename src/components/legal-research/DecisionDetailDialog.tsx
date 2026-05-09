// Karar Tam Metni Önizleme Dialog'u — Yargı MCP üzerinden markdown render.
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, ExternalLink, Bookmark, Copy, FileText, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getBedestenDocument } from "@/lib/yargi-mcp/client";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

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

export const DecisionDetailDialog = ({ open, onOpenChange, decision }: Props) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [markdown, setMarkdown] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !decision) return;
    const docId = decision.documentId ?? decision.id;
    if (!docId) {
      setError("Belge tanımlayıcısı yok.");
      return;
    }
    setLoading(true);
    setError(null);
    setMarkdown("");
    getBedestenDocument(docId)
      .then((md) => setMarkdown(md))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [open, decision]);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(markdown);
    toast({ title: "Kopyalandı", description: "Karar metni panoya alındı." });
  };

  const saveDecision = async () => {
    if (!decision || !user) return;
    setSaving(true);
    const { error } = await supabase.from("saved_legal_decisions").insert({
      user_id: user.id,
      source: decision.source ?? "yargi-mcp",
      court: decision.court,
      case_number: decision.caseNumber ?? null,
      decision_date: decision.date ?? null,
      title: decision.title,
      summary: decision.summary ?? null,
      document_id: decision.documentId ?? decision.id,
      source_url: decision.sourceUrl ?? null,
      markdown_excerpt: markdown.slice(0, 4000),
    });
    setSaving(false);
    if (error) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Kaydedildi", description: "Karar 'Favori Kararlarım' listenize eklendi." });
    }
  };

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

        <ScrollArea className="flex-1 px-6 py-4">
          {loading && (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Karar metni yükleniyor...
            </div>
          )}
          {error && (
            <div className="flex items-start gap-2 p-4 rounded-lg bg-destructive/10 text-destructive">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="text-sm">{error}</div>
            </div>
          )}
          {!loading && !error && markdown && (
            <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-foreground/90">
              {markdown}
            </pre>
          )}
        </ScrollArea>

        <div className="flex items-center justify-between px-6 py-3 border-t shrink-0 bg-background gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Kapat</Button>
          <div className="flex gap-2 flex-wrap">
            {decision.sourceUrl && (
              <Button variant="outline" size="sm" asChild>
                <a href={decision.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-1.5" /> Resmi Kaynak
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!markdown}>
              <Copy className="w-4 h-4 mr-1.5" /> Kopyala
            </Button>
            <Button size="sm" onClick={saveDecision} disabled={saving || !user}>
              <Bookmark className="w-4 h-4 mr-1.5" />
              {saving ? "Kaydediliyor..." : "Favorilere Ekle"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DecisionDetailDialog;

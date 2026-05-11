// NotesContextPanel — Avukatın özgür yapıştırdığı olgu/not metnini parça parça
// "seed-note-<n>" PrecedentChoice'larına dönüştürür. Edge function bunları
// [N#] etiketiyle AI prompt'una ekler. DB tablosu gerektirmez.
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StickyNote, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { PrecedentChoice } from "./PrecedentContextStep";

export const NOTE_PREFIX = "seed-note-";

interface Props {
  selected: PrecedentChoice[];
  onSelectedChange: (s: PrecedentChoice[]) => void;
}

const NotesContextPanel = ({ selected, onSelectedChange }: Props) => {
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState("");
  const notes = useMemo(
    () => selected.filter((s) => s.documentId.startsWith(NOTE_PREFIX)),
    [selected],
  );

  // Yapıştırılan büyük metni paragraf bazında otomatik bölmek için yardımcı
  const addNote = () => {
    const text = draft.trim();
    if (!text) return;
    const chunks = text.split(/\n\s*\n+/).map((s) => s.trim()).filter((s) => s.length > 8);
    const baseIdx = notes.length;
    const additions: PrecedentChoice[] = chunks.slice(0, 6).map((c, i) => ({
      documentId: `${NOTE_PREFIX}${Date.now()}-${i}`,
      court: `Müvekkil Notu / Olgu #${baseIdx + i + 1}`,
      caseNumber: null,
      date: new Date().toISOString().slice(0, 10),
      title: c.split(/[.!?\n]/)[0].slice(0, 80) || `Not #${baseIdx + i + 1}`,
      summary: c.slice(0, 600),
      sourceUrl: null,
    }));
    onSelectedChange([...selected, ...additions]);
    setDraft("");
  };

  const removeNote = (id: string) => {
    onSelectedChange(selected.filter((s) => s.documentId !== id));
  };

  return (
    <Card className="overflow-hidden border-border/60 bg-background/40">
      <div className="px-4 pt-3 pb-2 border-b border-border/60">
        <h3 className="text-sm md:text-base font-semibold tracking-tight flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-primary" />
          Olgu / Not Yapıştır
        </h3>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Müvekkil notları, anlatım metni veya el yazısı çevirisi — AI bunları [N#] olarak referans alır
        </p>
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center justify-between gap-2 px-4 py-2 hover:bg-muted/30 transition-colors text-xs">
            <span className="text-muted-foreground">
              {notes.length === 0 ? "Henüz not yok" : `${notes.length} not eklendi`}
            </span>
            {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-3 pb-3 space-y-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Müvekkilin anlatımı, vakıa özeti, görüşme notu… birden fazla paragraf yapıştırabilirsiniz; her boş satır yeni bir not olur."
              rows={4}
              className="text-xs"
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={addNote} disabled={!draft.trim()} className="gap-1.5 h-7 text-xs">
                <Plus className="w-3 h-3" /> Not olarak ekle
              </Button>
            </div>

            {notes.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-border/40">
                {notes.map((n, i) => (
                  <div key={n.documentId} className="flex items-start gap-2 p-2 rounded-md border border-border/50 bg-muted/20">
                    <Badge variant="outline" className="text-[10px] font-mono shrink-0">N#{i + 1}</Badge>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium truncate">{n.title}</p>
                      {n.summary && <p className="text-[11px] text-muted-foreground line-clamp-2">{n.summary}</p>}
                    </div>
                    <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" onClick={() => removeNote(n.documentId)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default NotesContextPanel;

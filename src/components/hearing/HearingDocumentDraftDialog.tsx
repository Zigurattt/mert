// Transkriptten dilekçe / duruşma tutanağı / müvekkil raporu taslağı üretir, düzenlenebilir, dışa aktarılabilir.

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, FileType2, FileText, FileDown, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { plainTextToDocModel } from "@/lib/documents/docModel";
import { exportDocument } from "@/lib/documents/exportService";
import type { HearingSegment } from "@/lib/hearing/exportHearing";

type DocType = "dilekce" | "durusma_tutanagi" | "ozet_rapor";

const TYPE_LABELS: Record<DocType, string> = {
  dilekce: "Dilekçe Taslağı",
  durusma_tutanagi: "Duruşma Tutanağı",
  ozet_rapor: "Müvekkil Raporu",
};

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  segments: HearingSegment[];
  /** Segmentler için rol id → label çevirisi (AI'a okunur metin verebilmek için) */
  roleLabel: (id: string) => string;
}

const HearingDocumentDraftDialog = ({ open, onClose, title, segments, roleLabel }: Props) => {
  const [docType, setDocType] = useState<DocType>("dilekce");
  const [generating, setGenerating] = useState(false);
  const [content, setContent] = useState("");

  const generate = async (type: DocType) => {
    if (segments.length === 0) { toast.error("Önce duruşma kaydı yapın."); return; }
    setDocType(type);
    setGenerating(true);
    setContent("");
    try {
      const { data, error } = await supabase.functions.invoke("hearing-document-draft", {
        body: {
          title,
          docType: type,
          segments: segments.map((s) => ({ role: roleLabel(s.role), text: s.text, t: s.t })),
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setContent((data as any).content || "");
      toast.success("Taslak hazır. Düzenleyip dışa aktarabilirsiniz.");
    } catch (e) {
      toast.error(`Taslak alınamadı: ${(e as Error).message}`);
    } finally {
      setGenerating(false);
    }
  };

  const exportAs = async (fmt: "pdf" | "docx") => {
    if (!content.trim()) return;
    const model = plainTextToDocModel(content, `${title || "Belge"} – ${TYPE_LABELS[docType]}`);
    await exportDocument(model, fmt);
  };

  const exportTxt = () => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(title || "belge").replace(/\s+/g, "_")}_${docType}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto bg-background border-foreground/20">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="h-5 w-5" /> Transkripten Belge Üret
          </DialogTitle>
          <DialogDescription>
            Üreteceğiniz taslak yapay zekâ destekli bir ön metindir. Avukat gözden geçirmeden resmi olarak kullanılmamalıdır.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(Object.keys(TYPE_LABELS) as DocType[]).map((t) => (
            <Button
              key={t}
              variant={docType === t ? "default" : "outline"}
              className={docType === t
                ? "bg-foreground text-background hover:bg-foreground/90"
                : "bg-background text-foreground border-foreground/30 hover:bg-foreground/5"}
              onClick={() => generate(t)}
              disabled={generating}
            >
              {generating && docType === t ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              {TYPE_LABELS[t]}
            </Button>
          ))}
        </div>

        <div className="mt-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Bir belge türü seçin, AI taslağı buraya yazsın. Sonra serbestçe düzenleyin."
            className="w-full min-h-[360px] rounded-md border border-foreground/25 bg-background text-foreground p-3 text-sm leading-relaxed font-mono"
          />
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <Button variant="outline" onClick={() => exportAs("pdf")} disabled={!content.trim()} className="gap-1.5 bg-background text-foreground border-foreground/30">
            <FileType2 className="h-4 w-4" /> PDF
          </Button>
          <Button variant="outline" onClick={() => exportAs("docx")} disabled={!content.trim()} className="gap-1.5 bg-background text-foreground border-foreground/30">
            <FileText className="h-4 w-4" /> DOCX
          </Button>
          <Button variant="outline" onClick={exportTxt} disabled={!content.trim()} className="gap-1.5 bg-background text-foreground border-foreground/30">
            <FileDown className="h-4 w-4" /> TXT
          </Button>
          <Button variant="ghost" onClick={onClose}>Kapat</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default HearingDocumentDraftDialog;

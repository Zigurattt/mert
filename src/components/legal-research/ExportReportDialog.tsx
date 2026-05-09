// İçtihat sonuçlarını Markdown / PDF olarak dışa aktarma dialog'u.
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FileDown, FileText, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  decisionsToMarkdown,
  decisionsToPrintableHtml,
  downloadMarkdown,
  openPrintablePdf,
  logExport,
  type ExportableDecision,
} from "@/lib/yargi-mcp/export";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  decisions: ExportableDecision[];
  query?: string;
}

export const ExportReportDialog = ({ open, onOpenChange, decisions, query }: Props) => {
  const { toast } = useToast();
  const [format, setFormat] = useState<"md" | "pdf">("pdf");
  const [title, setTitle] = useState("İçtihat Araştırma Raporu");
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    try {
      if (format === "md") {
        const md = decisionsToMarkdown(decisions, { title, query });
        downloadMarkdown(`${title.replace(/\s+/g, "-").toLowerCase()}.md`, md);
      } else {
        const html = decisionsToPrintableHtml(decisions, { title, query });
        openPrintablePdf(html);
      }
      await logExport({ format, title, query, resultCount: decisions.length });
      toast({ title: "Rapor hazırlandı", description: format === "md" ? "Markdown indirildi." : "Yazdırma penceresi açıldı." });
      onOpenChange(false);
    } catch (e: any) {
      toast({ title: "Hata", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><FileDown className="w-5 h-5" /> Raporla ve indir</DialogTitle>
          <DialogDescription>{decisions.length} karar dışa aktarılacak.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Rapor başlığı</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Format</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as "md" | "pdf")}>
              <label className="flex items-start gap-2 p-3 rounded-lg border cursor-pointer hover:bg-muted/50">
                <RadioGroupItem value="pdf" id="ex-pdf" />
                <div>
                  <div className="font-medium text-sm flex items-center gap-1.5"><FileText className="w-4 h-4" /> PDF (yazdır)</div>
                  <div className="text-xs text-muted-foreground">A4, Times New Roman, yazdırma penceresi açılır.</div>
                </div>
              </label>
              <label className="flex items-start gap-2 p-3 rounded-lg border cursor-pointer hover:bg-muted/50">
                <RadioGroupItem value="md" id="ex-md" />
                <div>
                  <div className="font-medium text-sm flex items-center gap-1.5"><FileDown className="w-4 h-4" /> Markdown (.md)</div>
                  <div className="text-xs text-muted-foreground">Notion / Obsidian / GitHub uyumlu metin dosyası.</div>
                </div>
              </label>
            </RadioGroup>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>Vazgeç</Button>
          <Button onClick={handleExport} disabled={busy || decisions.length === 0}>
            {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <FileDown className="w-4 h-4 mr-1.5" />}
            Dışa aktar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ExportReportDialog;

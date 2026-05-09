// Şablon PDF Önizleme — AI üretmeden, salt görsel referans.
// Şablonun sections'ını {{placeholder}} → "[ALAN: Etiket]" ile dolduran A4 HTML'i iframe'de gösterir.
import { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Printer, X, FileText } from "lucide-react";
import type { DocumentTemplate } from "@/constants/documentTemplates";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  template: DocumentTemplate | null;
  onGenerate?: (tpl: DocumentTemplate) => void;
}

function buildPreviewHtml(tpl: DocumentTemplate): string {
  const labelMap = new Map(tpl.requiredFields.map((f) => [f.key, f.label]));
  const fillExample = new Map(
    tpl.requiredFields.map((f) => [f.key, f.example || `[${f.label}]`])
  );

  const replaceTokens = (txt: string) =>
    txt.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const ex = fillExample.get(key);
      const lab = labelMap.get(key);
      return ex || `[${lab || key}]`;
    });

  const sections = tpl.sections
    .map((s) => {
      const body = replaceTokens(s.body)
        .split("\n")
        .map((ln) => `<p>${ln.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`)
        .join("");
      return `<section class="sec"><h3>${s.heading}</h3>${body}${s.aiExpand ? `<p class="ai-note">↳ Bu bölüm AI tarafından detaylandırılır.</p>` : ""}</section>`;
    })
    .join("");

  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>${tpl.title}</title>
<style>
@page { size: A4; margin: 2.5cm; }
html,body{background:#f3f4f6;margin:0;padding:24px;font-family:'Times New Roman',Georgia,serif;color:#111;}
.page{background:#fff;max-width:21cm;margin:0 auto 16px;padding:2.5cm;box-sizing:border-box;box-shadow:0 4px 16px rgba(0,0,0,.1);min-height:29.7cm;}
h1{font-size:16pt;text-align:center;margin:0 0 16pt;border-bottom:1px solid #ddd;padding-bottom:8pt;}
h3{font-size:12pt;text-transform:uppercase;letter-spacing:.5px;margin:14pt 0 6pt;color:#1f2937;}
.sec{margin-bottom:12pt;}
p{margin:4pt 0;font-size:11pt;line-height:1.55;text-align:justify;}
.banner{background:#FEF3C7;border:1px solid #F59E0B;color:#78350F;padding:8pt 12pt;margin-bottom:16pt;font-size:10pt;text-align:center;border-radius:4px;}
.ai-note{color:#9333ea;font-style:italic;font-size:10pt;}
.meta{color:#6b7280;font-size:10pt;text-align:center;margin-bottom:14pt;}
.attach{background:#f9fafb;border-left:3px solid #6366f1;padding:8pt 12pt;margin-top:18pt;font-size:10pt;}
.attach b{display:block;margin-bottom:4pt;}
ul{margin:4pt 0;padding-left:18pt;}
li{font-size:10pt;margin:2pt 0;}
</style></head><body>
<div class="page">
<div class="banner">📄 ŞABLON ÖNİZLEMESİ — Alanlar müvekkil bilgileriyle doldurulduğunda gerçek belge oluşur.</div>
<h1>${tpl.title}</h1>
<div class="meta">${tpl.specialization}${tpl.subSpecialization ? " · " + tpl.subSpecialization : ""}${tpl.courtType ? " · " + tpl.courtType : ""}</div>
${sections}
${tpl.attachments.length ? `<div class="attach"><b>EKLER</b><ul>${tpl.attachments.map((a) => `<li>${a}</li>`).join("")}</ul></div>` : ""}
${tpl.legalBasis.length ? `<div class="attach"><b>HUKUKİ DAYANAK</b><ul>${tpl.legalBasis.map((a) => `<li>${a}</li>`).join("")}</ul></div>` : ""}
</div>
</body></html>`;
}

export const TemplatePreviewDialog = ({ open, onOpenChange, template, onGenerate }: Props) => {
  const html = useMemo(() => (template ? buildPreviewHtml(template) : ""), [template]);

  if (!template) return null;

  const printIt = () => {
    const w = window.open("", "_blank", "width=900,height=1000");
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => w.print(), 400);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 pt-6 pb-3 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            {template.title}
            <Badge variant="outline" className="ml-2 text-[10px]">Önizleme</Badge>
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2 text-xs">
            <span>{template.specialization}{template.subSpecialization && ` · ${template.subSpecialization}`}</span>
            {template.courtType && <Badge variant="secondary" className="text-[10px]">{template.courtType}</Badge>}
            <Badge variant="outline" className="text-[10px]">{template.requiredFields.length} alan</Badge>
            <Badge variant="outline" className="text-[10px]">{template.sections.length} bölüm</Badge>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-hidden bg-muted/40">
          <iframe
            title="Şablon önizleme"
            className="w-full h-full border-0"
            srcDoc={html}
            sandbox="allow-same-origin"
          />
        </div>

        <div className="flex justify-between items-center px-6 py-3 border-t shrink-0 bg-background">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="gap-1.5">
            <X className="w-4 h-4" /> Kapat
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={printIt} className="gap-1.5">
              <Printer className="w-4 h-4" /> Yazdır / PDF
            </Button>
            {onGenerate && (
              <Button
                onClick={() => { onGenerate(template); onOpenChange(false); }}
                className="gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Bu Belgeyi Üret
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TemplatePreviewDialog;

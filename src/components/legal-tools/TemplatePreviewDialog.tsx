// Şablon PDF Önizleme — AI üretmeden, salt görsel referans.
// Şablonun sections'ını {{placeholder}} → "[ALAN: Etiket]" ile dolduran A4 HTML'i iframe'de gösterir.
import { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Printer, X, FileText } from "lucide-react";
import type { DocumentTemplate } from "@/constants/documentTemplates";
import { categoryLabel, categoryTheme } from "@/constants/documentTemplates/categoryLabels";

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

  // Bölüm gövdesini gerçekçi kılmak için açıklama paragrafları ekle.
  const enrich = (heading: string, body: string, aiExpand?: boolean): string => {
    const h = heading.toUpperCase();
    const extras: string[] = [];
    if (h.includes("AÇIKLAMA")) {
      extras.push(
        "1- Müvekkilim ile karşı taraf arasında [olay tarihi] tarihinde meydana gelen olaylar nedeniyle işbu dava açılma zarureti hâsıl olmuştur.",
        "2- Karşı tarafın hukuka aykırı tutum ve davranışları neticesinde müvekkilim maddi ve manevi zarara uğramış; defaatle sulh yoluna yönelinmesine rağmen müsbet sonuç alınamamıştır.",
        "3- Yargıtay'ın yerleşik içtihatları ve doktrindeki baskın görüş, somut olayda müvekkilimin haklılığını ortaya koymaktadır (bkz. Y. HGK ve ilgili Daire kararları).",
        "4- Tüm bu nedenlerle işbu davanın açılması zorunlu hale gelmiş olup, aşağıda hukuki dayanaklarıyla birlikte sayın mahkemenizden talebimizi arz ederiz."
      );
    } else if (h.includes("HUKUKİ NEDEN")) {
      extras.push("HMK, TMK, TBK, TTK, ilgili özel kanunlar, Anayasa, AİHS ve sair mevzuat hükümleri.");
    } else if (h.includes("DELİL")) {
      extras.push("Sözleşme, fatura, dekont, banka kayıtları, e-posta yazışmaları, WhatsApp/SMS kayıtları, tanık beyanları, bilirkişi incelemesi, keşif, yemin ve sair her türlü yasal delil.");
    } else if (h.includes("TALEP") || h.includes("SONUÇ")) {
      extras.push("Yukarıda arz edilen ve sayın mahkemece resen göz önünde bulundurulacak sebeplerle; davamızın KABULÜ ile yargılama gideri ve vekâlet ücretinin karşı tarafa yükletilmesine karar verilmesini saygılarımla arz ve talep ederim.");
    }
    const merged = [body, ...extras].filter(Boolean).join("\n");
    const html = replaceTokens(merged)
      .split("\n")
      .map((ln) => `<p>${ln.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`)
      .join("");
    return `<section class="sec"><h3>${heading}</h3>${html}${aiExpand ? `<p class="ai-note">↳ Bu bölüm AI tarafından müvekkil verilerine göre detaylandırılır.</p>` : ""}</section>`;
  };

  const sections = tpl.sections.map((s) => enrich(s.heading, s.body, s.aiExpand)).join("");
  const today = new Date().toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" });
  const courtTop = tpl.courtType ? tpl.courtType.toLocaleUpperCase("tr-TR") : "MAHKEMESİ";
  const catLabel = categoryLabel(tpl.category);

  // Nötr, ciddi gri-siyah palet — mavi yok. Tek su damgası: ÖRNEKTİR.
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>${tpl.title}</title>
<style>
@page { size: A4; margin: 2.5cm; }
html,body{background:#e5e7eb;margin:0;padding:24px;font-family:'Times New Roman',Georgia,serif;color:#111;}
.page{background:#fff;max-width:21cm;margin:0 auto 20px;padding:2.5cm;box-sizing:border-box;box-shadow:0 8px 28px rgba(0,0,0,.18);min-height:29.7cm;position:relative;border-top:3px solid #111;overflow:hidden;}
.page::before{content:"ÖRNEKTİR";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-30deg);font-size:120pt;color:rgba(17,17,17,0.07);font-weight:900;letter-spacing:14pt;pointer-events:none;white-space:nowrap;z-index:0;font-family:'Arial Black',Impact,sans-serif;}
.page > *{position:relative;z-index:1;}
h1{font-size:15pt;text-align:center;margin:0 0 6pt;text-transform:uppercase;letter-spacing:.5pt;color:#111;}
.cat-chip{display:inline-block;font-size:9pt;background:#f3f4f6;color:#111;border:1px solid #d1d5db;padding:2pt 8pt;border-radius:2pt;margin-bottom:8pt;text-transform:uppercase;letter-spacing:.5pt;}
.court-top{text-align:center;font-size:12pt;font-weight:bold;margin:0 0 18pt;text-decoration:underline;}
h3{font-size:11pt;text-transform:uppercase;letter-spacing:.4px;margin:14pt 0 4pt;color:#111;border-bottom:1px solid #9ca3af;padding-bottom:2pt;}
.sec{margin-bottom:10pt;}
p{margin:3pt 0;font-size:11pt;line-height:1.65;text-align:justify;text-indent:0;}
.banner{background:#f9fafb;border-left:3px solid #6b7280;color:#374151;padding:5pt 9pt;margin-bottom:12pt;font-size:8.5pt;border-radius:2px;font-style:italic;}
.ai-note{color:#374151;font-style:italic;font-size:10pt;background:#f3f4f6;padding:6pt 10pt;border-left:3px solid #6b7280;margin-top:6pt;}
.meta{color:#374151;font-size:10pt;text-align:center;margin-bottom:14pt;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;padding:6pt 0;}
.attach{background:#f9fafb;border-left:3px solid #4b5563;padding:8pt 12pt;margin-top:18pt;font-size:10pt;}
.attach b{display:block;margin-bottom:4pt;color:#111;}
ul{margin:4pt 0;padding-left:18pt;}
li{font-size:10pt;margin:2pt 0;}
.signature{margin-top:36pt;text-align:right;font-size:11pt;}
.signature .date{margin-bottom:18pt;}
.signature .name{font-weight:bold;text-decoration:overline;padding-top:2pt;}
.footer-note{margin-top:24pt;font-size:9pt;color:#6b7280;text-align:center;border-top:1px dashed #d1d5db;padding-top:8pt;}
</style></head><body>
<div class="page">
<div class="banner">(Önizleme — örnek niteliğindedir, üretim sırasında müvekkil bilgileri ve AI ile güncellenir.)</div>
<div style="text-align:center;"><span class="cat-chip">${theme.emoji} ${catLabel}</span></div>
<p class="court-top">${tpl.courtType ? `${courtTop}'NE` : `[GÖREVLİ MAHKEME]`}<br/>${"&nbsp;".repeat(40)}</p>
<h1>${tpl.title}</h1>
<div class="meta"><b>Hukuk Alanı:</b> ${tpl.specialization}${tpl.subSpecialization ? " · " + tpl.subSpecialization : ""} &nbsp;|&nbsp; <b>Belge Türü:</b> ${catLabel} &nbsp;|&nbsp; <b>Düzenleme Tarihi:</b> ${today}</div>
${sections}
${tpl.legalBasis.length ? `<div class="attach"><b>HUKUKİ DAYANAK</b><ul>${tpl.legalBasis.map((a) => `<li>${a}</li>`).join("")}</ul></div>` : ""}
${tpl.attachments.length ? `<div class="attach"><b>EKLER</b><ul>${tpl.attachments.map((a) => `<li>${a}</li>`).join("")}</ul></div>` : ""}
<div class="signature">
  <div class="date">${today}</div>
  <div>Saygılarımla,</div>
  <div class="name">Av. [Vekil Adı Soyadı]<br/>Baro Sicil No: [Sicil]</div>
</div>
<div class="footer-note">Bu belge ${tpl.title.toLocaleUpperCase("tr-TR")} için hazırlanmış örnek bir şablondur — TBB Reklam Yasağı, KVKK ve Avukatlık Kanunu kapsamında avukat denetiminden geçirilmelidir.</div>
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
      <DialogContent
        className="p-0 gap-0 flex flex-col
          md:!left-auto md:!right-4 md:!top-1/2 md:!-translate-x-0 md:!-translate-y-1/2
          md:!w-[46vw] md:!max-w-[820px] md:!h-[92vh] md:!max-h-[92vh] md:!rounded-xl
          md:data-[state=open]:slide-in-from-right-8 md:data-[state=closed]:slide-out-to-right-8"
      >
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

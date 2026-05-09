// Sayfalı A4 belge önizleme bileşeni.
// Blokları sırayla yerleştirir; sayfa yüksekliği aşılırsa yeni sayfa açar.
import { useEffect, useMemo, useRef, useState } from "react";
import type { DocModel, DocBlock, DocRun } from "@/lib/documents/docModel";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";

interface Props { model: DocModel; }

const PAGE_W_PX = 794;   // A4 @ 96dpi
const PAGE_H_PX = 1123;
const MARGIN_PX = 94;    // ≈ 2.5 cm @ 96dpi

function runsToHtml(runs: DocRun[]): string {
  return runs.map((r) => {
    const t = r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text;
    let html = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (r.bold) html = `<strong>${html}</strong>`;
    if (r.italic) html = `<em>${html}</em>`;
    if (r.underline) html = `<u>${html}</u>`;
    return html;
  }).join("");
}

function blockToHtml(b: DocBlock): string {
  switch (b.type) {
    case "banner":
      return `<div style="background:#FEF3C7;border:1px solid #F59E0B;padding:6px 8px;font-size:10pt;margin-bottom:10pt;">⚠ ${b.text}</div>`;
    case "heading": {
      const lvl = b.level || 2;
      return `<h${lvl} style="text-align:${b.align || (lvl===1?"center":"left")};margin:8pt 0;font-size:${lvl===1?"14pt":lvl===2?"12.5pt":"12pt"};">${runsToHtml(b.runs)}</h${lvl}>`;
    }
    case "paragraph":
      return `<p style="text-align:${b.align||"justify"};${b.indent?"text-indent:1.25cm;":""}margin:0 0 8pt 0;">${runsToHtml(b.runs)}</p>`;
    case "list": {
      const tag = b.ordered ? "ol" : "ul";
      return `<${tag} style="margin:0 0 8pt 1.25cm;">${b.items.map((i)=>`<li>${runsToHtml(i)}</li>`).join("")}</${tag}>`;
    }
    case "signature":
      return `<div style="margin-top:24pt;text-align:right;"><div>${b.date||""}</div><div><strong>${b.title?b.title+" ":""}${b.name}</strong></div></div>`;
    case "pageBreak":
      return `<!--PAGE_BREAK-->`;
    case "table": {
      return `<table style="width:100%;border-collapse:collapse;margin:6pt 0;">${b.rows.map((row,i)=>`<tr>${row.map((cell)=>`<${b.header&&i===0?"th":"td"} style="border:1px solid #999;padding:4px;">${runsToHtml(cell)}</${b.header&&i===0?"th":"td"}>`).join("")}</tr>`).join("")}</table>`;
    }
  }
}

export const DocumentPreviewPager = ({ model }: Props) => {
  const [zoom, setZoom] = useState(0.85);
  const [page, setPage] = useState(0);
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<string[]>([]);

  const blocks = useMemo(() => model.blocks.map(blockToHtml), [model]);

  useEffect(() => {
    // Ölçüm: bir bloğu içeri at, scrollHeight kontrolü, taşarsa yeni sayfa.
    const meas = measureRef.current;
    if (!meas) return;
    const inner = meas.firstElementChild as HTMLDivElement | null;
    if (!inner) return;
    const maxH = PAGE_H_PX - 2 * MARGIN_PX;
    const result: string[] = [];
    let buf = "";
    inner.innerHTML = "";
    const flush = () => { if (buf.trim()) result.push(buf); buf = ""; };
    for (const html of blocks) {
      if (html === "<!--PAGE_BREAK-->") { flush(); continue; }
      const trial = buf + html;
      inner.innerHTML = trial;
      if (inner.scrollHeight > maxH && buf) {
        flush();
        buf = html;
        inner.innerHTML = buf;
        if (inner.scrollHeight > maxH) {
          // Tek blok bile sayfaya sığmazsa olduğu gibi al (overflow kabul)
          flush();
        }
      } else {
        buf = trial;
      }
    }
    flush();
    inner.innerHTML = "";
    setPages(result.length ? result : [""]);
    setPage(0);
  }, [blocks]);

  const total = pages.length;

  const PageNav = ({ className = "" }: { className?: string }) => (
    <div className={`flex items-center gap-1 ${className}`}>
      <Button size="sm" variant="outline" disabled={page===0} onClick={()=>setPage((p)=>Math.max(0,p-1))}>
        <ChevronLeft className="w-4 h-4"/>
      </Button>
      <span className="text-xs font-mono px-2">Sayfa {page+1} / {total||1}</span>
      <Button size="sm" variant="outline" disabled={page>=total-1} onClick={()=>setPage((p)=>Math.min(total-1,p+1))}>
        <ChevronRight className="w-4 h-4"/>
      </Button>
    </div>
  );

  return (
    <div className="space-y-2">
      {/* Üst: sol = sayfa nav, sağ = zoom */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <PageNav />
        <div className="flex items-center gap-1">
          <Button size="sm" variant="outline" onClick={()=>setZoom((z)=>Math.max(0.5,z-0.1))}><ZoomOut className="w-4 h-4"/></Button>
          <span className="text-xs font-mono w-12 text-center">{Math.round(zoom*100)}%</span>
          <Button size="sm" variant="outline" onClick={()=>setZoom((z)=>Math.min(1.5,z+0.1))}><ZoomIn className="w-4 h-4"/></Button>
        </div>
      </div>

      <div className="bg-muted/30 rounded-lg p-4 overflow-auto" style={{ maxHeight: 600 }}>
        <div style={{ width: PAGE_W_PX*zoom, height: PAGE_H_PX*zoom, transform:`scale(${zoom})`, transformOrigin:"top left", margin:"0 auto" }}>
          <div style={{ width: PAGE_W_PX, height: PAGE_H_PX, background:"white", boxShadow:"0 4px 12px rgba(0,0,0,0.15)", padding: MARGIN_PX, fontFamily:"'Times New Roman', serif", fontSize:"12pt", lineHeight:1.5, color:"#000", boxSizing:"border-box", overflow:"hidden" }}
            dangerouslySetInnerHTML={{ __html: pages[page] || "" }} />
        </div>
      </div>

      {/* Alt: ortada sayfa nav */}
      <div className="flex justify-center pt-1">
        <PageNav />
      </div>

      {/* gizli ölçüm alanı */}
      <div ref={measureRef} style={{ position:"fixed", left:-99999, top:0, width: PAGE_W_PX, visibility:"hidden", pointerEvents:"none" }}>
        <div style={{ width: PAGE_W_PX - 2*MARGIN_PX, fontFamily:"'Times New Roman', serif", fontSize:"12pt", lineHeight:1.5 }} />
      </div>
    </div>
  );
};

export default DocumentPreviewPager;

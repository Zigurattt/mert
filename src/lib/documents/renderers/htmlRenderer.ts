// DocModel → HTML (PDF için yazdırma + ön izleme).
// @page A4 + 2.5cm marj + Times New Roman 12pt + latin-ext font subset garantisi.

import type { DocBlock, DocModel, DocRun } from "../docModel";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function runHtml(r: DocRun): string {
  let t = esc(r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text);
  if (r.bold) t = `<strong>${t}</strong>`;
  if (r.italic) t = `<em>${t}</em>`;
  if (r.underline) t = `<u>${t}</u>`;
  return t;
}

function blockHtml(b: DocBlock): string {
  switch (b.type) {
    case "heading": {
      const align = b.align ?? (b.level === 1 ? "center" : "left");
      return `<h${b.level} style="text-align:${align};">${b.runs.map(runHtml).join("")}</h${b.level}>`;
    }
    case "paragraph": {
      const indent = b.indent ? "text-indent:1.25cm;" : "";
      return `<p style="text-align:${b.align ?? "justify"};${indent}">${b.runs.map(runHtml).join("")}</p>`;
    }
    case "list": {
      const tag = b.ordered ? "ol" : "ul";
      const items = b.items.map((it) => `<li>${it.map(runHtml).join("")}</li>`).join("");
      return `<${tag}>${items}</${tag}>`;
    }
    case "table": {
      const rows = b.rows
        .map((row, ri) => {
          const cells = row
            .map((cell) => {
              const tag = b.header && ri === 0 ? "th" : "td";
              return `<${tag}>${cell.map(runHtml).join("")}</${tag}>`;
            })
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
      return `<table class="doc-table">${rows}</table>`;
    }
    case "pageBreak":
      return `<div class="page-break"></div>`;
    case "signature":
      return `<div class="sig-block"><div>${esc(b.date || "")}</div><div><strong>${esc(b.title ? b.title + " " : "")}${esc(b.name)}</strong></div></div>`;
    case "banner":
      return `<div class="ai-banner">⚠ ${esc(b.text)}</div>`;
  }
}

export function renderHtmlFromModel(model: DocModel): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>${esc(model.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Tinos:ital,wght@0,400;0,700;1,400&subset=latin,latin-ext&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 2.5cm; }
  html, body { background: #fff; }
  body {
    font-family: 'Times New Roman', Tinos, Georgia, serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #111;
    margin: 0;
    padding: 0;
  }
  .doc-wrap { max-width: 21cm; margin: 0 auto; padding: 2.5cm; box-sizing: border-box; }
  @media print { .doc-wrap { padding: 0; max-width: none; } }
  h1 { font-size: 16pt; margin: 12pt 0; }
  h2 { font-size: 14pt; margin: 10pt 0; }
  h3 { font-size: 13pt; margin: 8pt 0; }
  p { margin: 6pt 0; text-align: justify; }
  .ai-banner {
    background: #FEF3C7; border: 1px solid #F59E0B; color: #78350F;
    padding: 8pt 12pt; margin-bottom: 16pt; font-size: 10pt; font-style: italic;
    text-align: center;
  }
  .page-break { page-break-after: always; }
  .doc-table { width: 100%; border-collapse: collapse; margin: 8pt 0; }
  .doc-table th, .doc-table td { border: 0.5pt solid #555; padding: 4pt 6pt; vertical-align: top; }
  .sig-block { margin-top: 36pt; text-align: right; }
  ul, ol { padding-left: 20pt; }
  li { margin: 3pt 0; }
</style>
</head>
<body>
  <div class="doc-wrap">
    <h1 style="text-align:center;">${esc(model.title)}</h1>
    ${model.blocks.map(blockHtml).join("\n    ")}
  </div>
</body>
</html>`;
}

// DocModel → UDF (UYAP Doküman Formatı) dönüşümü.
// UDF resmi spec'i yok; aşağıdaki yapı topluluk tersine mühendisliğine dayalı:
//   - .udf aslında bir ZIP arşividir
//   - content.xml: <template format_id="1.7"> kök; <content> CDATA içinde düz metin gövdesi;
//     <elements> altında rune-offset (start, length) tabanlı stil tanımları
//   - metadata.xml: oluşturucu, tarih, yazar
// UYAP Editör tüm UDF'leri kabul etmeyebilir; üretim sırasında uyarı gösterilir.

import JSZip from "jszip";
import type { DocBlock, DocModel, DocRun } from "../docModel";

const UDF_FONT = "Times New Roman";
const UDF_SIZE = 12;

interface RuneRun {
  start: number; // rune (kod noktası) ofseti
  length: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  resolution?: "title" | "heading" | "body";
}

function runeLength(s: string): number {
  return Array.from(s).length;
}

function blockText(b: DocBlock): { text: string; styled: { runs: { text: string; style: Partial<RuneRun> }[] } } {
  switch (b.type) {
    case "heading":
    case "paragraph": {
      const styled = b.runs.map((r: DocRun) => ({
        text: r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text,
        style: {
          bold: r.bold,
          italic: r.italic,
          underline: r.underline,
          resolution: (b.type === "heading" ? (b.level === 1 ? "title" : "heading") : "body") as RuneRun["resolution"],
        },
      }));
      return { text: styled.map((s) => s.text).join(""), styled: { runs: styled } };
    }
    case "list": {
      const text = b.items
        .map((it, i) => `${b.ordered ? `${i + 1}.` : "•"} ${it.map((r) => r.text).join("")}`)
        .join("\n");
      return { text, styled: { runs: [{ text, style: { resolution: "body" } }] } };
    }
    case "table": {
      const text = b.rows
        .map((row) => row.map((cell) => cell.map((r) => r.text).join("")).join(" | "))
        .join("\n");
      return { text, styled: { runs: [{ text, style: { resolution: "body" } }] } };
    }
    case "pageBreak":
      return { text: "\f", styled: { runs: [{ text: "\f", style: {} }] } };
    case "signature": {
      const lines = [
        b.date || "",
        `${b.title ? b.title + " " : ""}${b.name}`,
      ].filter(Boolean).join("\n");
      return { text: lines, styled: { runs: [{ text: lines, style: { bold: true } }] } };
    }
    case "banner":
      return {
        text: `⚠ ${b.text}`,
        styled: { runs: [{ text: `⚠ ${b.text}`, style: { italic: true } }] },
      };
  }
}

function buildContent(model: DocModel): { content: string; elements: RuneRun[] } {
  let content = "";
  const elements: RuneRun[] = [];

  // Title satırı
  const titleText = model.title;
  elements.push({ start: 0, length: runeLength(titleText), bold: true, resolution: "title" });
  content += titleText + "\r\n\r\n";

  for (const block of model.blocks) {
    const { styled } = blockText(block);
    for (const r of styled.runs) {
      const start = runeLength(content);
      const length = runeLength(r.text);
      if (length > 0) {
        elements.push({ start, length, ...r.style });
      }
      content += r.text;
    }
    content += "\r\n\r\n";
  }
  return { content, elements };
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function elementsXml(elements: RuneRun[]): string {
  return elements
    .map((e) => {
      const attrs = [
        `startOffset="${e.start}"`,
        `length="${e.length}"`,
      ];
      if (e.bold) attrs.push(`bold="true"`);
      if (e.italic) attrs.push(`italic="true"`);
      if (e.underline) attrs.push(`underline="true"`);
      if (e.resolution) attrs.push(`resolution="${e.resolution}"`);
      attrs.push(`family="${UDF_FONT}"`, `size="${UDF_SIZE}"`);
      return `      <paragraph ${attrs.join(" ")} />`;
    })
    .join("\n");
}

function buildContentXml(model: DocModel): string {
  const { content, elements } = buildContent(model);
  return `<?xml version="1.0" encoding="UTF-8"?>
<template format_id="1.7">
  <content><![CDATA[${content}]]></content>
  <properties>
    <pageFormat mediaSizeName="1" leftMargin="71" rightMargin="71" topMargin="71" bottomMargin="71" paperOrientation="1" headerFOffset="20" footerFOffset="20" />
  </properties>
  <elements resolver="hvl-default">
${elementsXml(elements)}
  </elements>
  <styles>
    <style name="default" family="${UDF_FONT}" size="${UDF_SIZE}" bold="false" italic="false" />
    <style name="title" family="${UDF_FONT}" size="14" bold="true" italic="false" />
    <style name="heading" family="${UDF_FONT}" size="12" bold="true" italic="false" />
    <style name="body" family="${UDF_FONT}" size="${UDF_SIZE}" bold="false" italic="false" />
  </styles>
</template>
`;
}

function buildMetadataXml(model: DocModel): string {
  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<metadata>
  <title>${escapeXml(model.title)}</title>
  <docType>${escapeXml(model.meta?.docType || "dilekce")}</docType>
  <generator>Lovable Hukuk Otomasyonu</generator>
  <generatorVersion>1.0</generatorVersion>
  <createdAt>${now}</createdAt>
  <aiModel>${escapeXml(model.meta?.aiModel || "")}</aiModel>
  <aiDraft>true</aiDraft>
</metadata>
`;
}

export async function renderUdfFromModel(model: DocModel): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file("content.xml", buildContentXml(model));
  zip.file("metadata.xml", buildMetadataXml(model));
  // attachments klasörü boş bırakılır — UYAP Editör buna izin verir
  zip.folder("attachments");
  const blob = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  return blob;
}

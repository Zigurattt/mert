// DocModel → DOCX dönüşümü (docx kütüphanesi ile)
// Resmi Yazışma Yönetmeliği uyumlu: A4, 2.5cm marj, Times New Roman 12pt, justified.

import {
  AlignmentType,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  BorderStyle,
} from "docx";
import type { DocAlign, DocBlock, DocModel, DocRun } from "../docModel";
import { flattenRuns } from "../docModel";

const FONT = "Times New Roman";
const FONT_SIZE = 24; // 12pt (half-points)
const HEADING_SIZES: Record<1 | 2 | 3, number> = { 1: 32, 2: 28, 3: 26 };

const A4 = { width: 11906, height: 16838 };
const MARGIN_25CM = 1417; // 2.5 cm in DXA
const INDENT_125CM = 709; // 1.25 cm in DXA

function alignToDocx(a?: DocAlign) {
  switch (a) {
    case "center": return AlignmentType.CENTER;
    case "right": return AlignmentType.RIGHT;
    case "left": return AlignmentType.LEFT;
    case "justify":
    default: return AlignmentType.JUSTIFIED;
  }
}

function runToDocx(r: DocRun): TextRun {
  const text = r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text;
  return new TextRun({
    text,
    bold: r.bold,
    italics: r.italic,
    underline: r.underline ? {} : undefined,
    font: FONT,
    size: FONT_SIZE,
  });
}

function blockToDocx(b: DocBlock): (Paragraph | Table)[] {
  switch (b.type) {
    case "heading": {
      const headingLevel =
        b.level === 1 ? HeadingLevel.HEADING_1 : b.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
      return [new Paragraph({
        heading: headingLevel,
        alignment: alignToDocx(b.align ?? (b.level === 1 ? "center" : "left")),
        spacing: { before: 240, after: 120 },
        children: b.runs.map((r) => new TextRun({
          text: r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text,
          bold: true,
          font: FONT,
          size: HEADING_SIZES[b.level],
        })),
      })];
    }
    case "paragraph":
      return [new Paragraph({
        alignment: alignToDocx(b.align),
        spacing: { before: 120, after: 120, line: 360 },
        indent: b.indent ? { firstLine: INDENT_125CM } : undefined,
        children: b.runs.map(runToDocx),
      })];
    case "list": {
      return b.items.map((item) => new Paragraph({
        numbering: { reference: b.ordered ? "ordered" : "bullets", level: 0 },
        spacing: { before: 60, after: 60 },
        children: item.map(runToDocx),
      }));
    }
    case "table": {
      const rows = b.rows.map((row, ri) => new TableRow({
        children: row.map((cell) => new TableCell({
          width: { size: Math.floor(9072 / row.length), type: WidthType.DXA },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          children: [new Paragraph({
            children: cell.map(runToDocx),
            alignment: AlignmentType.LEFT,
          })],
        })),
      }));
      return [new Table({
        width: { size: 9072, type: WidthType.DXA },
        columnWidths: b.rows[0]?.map(() => Math.floor(9072 / (b.rows[0]?.length || 1))),
        rows,
      })];
    }
    case "pageBreak":
      return [new Paragraph({ children: [new TextRun({ break: 1 })], pageBreakBefore: true })];
    case "signature":
      return [
        new Paragraph({ children: [new TextRun({ text: "", font: FONT, size: FONT_SIZE })], spacing: { before: 480 } }),
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: b.date || "", font: FONT, size: FONT_SIZE })],
        }),
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: `${b.title ? b.title + " " : ""}${b.name}`, bold: true, font: FONT, size: FONT_SIZE })],
        }),
      ];
    case "banner":
      return [new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 240 },
        border: {
          top: { style: BorderStyle.SINGLE, size: 6, color: "F59E0B", space: 4 },
          bottom: { style: BorderStyle.SINGLE, size: 6, color: "F59E0B", space: 4 },
          left: { style: BorderStyle.SINGLE, size: 6, color: "F59E0B", space: 4 },
          right: { style: BorderStyle.SINGLE, size: 6, color: "F59E0B", space: 4 },
        },
        shading: { fill: "FEF3C7", type: "clear" as any, color: "auto" },
        children: [new TextRun({ text: "⚠ " + b.text, italics: true, font: FONT, size: 20 })],
      })];
  }
}

export async function renderDocxFromModel(model: DocModel): Promise<Uint8Array> {
  const children = model.blocks.flatMap(blockToDocx);

  const doc = new Document({
    creator: "Lovable Hukuk Otomasyonu",
    title: model.title,
    description: model.meta?.docType,
    styles: {
      default: { document: { run: { font: FONT, size: FONT_SIZE } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: HEADING_SIZES[1], bold: true },
          paragraph: { spacing: { before: 240, after: 240 }, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: HEADING_SIZES[2], bold: true },
          paragraph: { spacing: { before: 180, after: 180 }, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: HEADING_SIZES[3], bold: true },
          paragraph: { spacing: { before: 120, after: 120 }, outlineLevel: 2 } },
      ],
    },
    numbering: {
      config: [
        { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
        { reference: "ordered", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      ],
    },
    sections: [{
      properties: {
        page: {
          size: { width: A4.width, height: A4.height },
          margin: { top: MARGIN_25CM, right: MARGIN_25CM, bottom: MARGIN_25CM, left: MARGIN_25CM },
        },
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Sayfa ", font: FONT, size: 18 }),
              new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 }),
              new TextRun({ text: " / ", font: FONT, size: 18 }),
              new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 18 }),
            ],
          })],
        }),
      },
      children,
    }],
  });

  // Title sayfa başlığı (varsa) — basit: ilk blok bir banner ise zaten ekli
  return await Packer.toBuffer(doc) as unknown as Uint8Array;
}

// Kalite kontrolü için kısa özet (debug)
export function summarizeModel(model: DocModel): string {
  return `${model.title} — ${model.blocks.length} blok, ~${model.blocks
    .filter((b) => b.type === "paragraph" || b.type === "heading")
    .reduce((acc, b: any) => acc + flattenRuns(b.runs).length, 0)} karakter`;
}

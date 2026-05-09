// DocModel ⇄ TipTap JSON çift yönlü adapter (minimal şema).
// TipTap StarterKit doc/paragraph/heading/bulletList/orderedList/listItem/text destekler.
import type { DocBlock, DocModel, DocRun } from "./docModel";

type TipTapNode = { type: string; attrs?: Record<string, any>; content?: TipTapNode[]; marks?: { type: string }[]; text?: string };

function runsToTextNodes(runs: DocRun[]): TipTapNode[] {
  return runs.map((r) => {
    const marks: { type: string }[] = [];
    if (r.bold) marks.push({ type: "bold" });
    if (r.italic) marks.push({ type: "italic" });
    if (r.underline) marks.push({ type: "underline" });
    const text = r.uppercase ? r.text.toLocaleUpperCase("tr-TR") : r.text;
    return { type: "text", text, ...(marks.length ? { marks } : {}) };
  });
}

function blockToTipTap(b: DocBlock): TipTapNode | TipTapNode[] {
  switch (b.type) {
    case "heading":
      return { type: "heading", attrs: { level: b.level }, content: runsToTextNodes(b.runs) };
    case "paragraph":
      return { type: "paragraph", attrs: b.align ? { textAlign: b.align } : undefined, content: runsToTextNodes(b.runs) };
    case "list":
      return {
        type: b.ordered ? "orderedList" : "bulletList",
        content: b.items.map((it) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: runsToTextNodes(it) }],
        })),
      };
    case "table":
      return {
        type: "table",
        content: b.rows.map((row) => ({
          type: "tableRow",
          content: row.map((cell) => ({
            type: "tableCell",
            content: [{ type: "paragraph", content: runsToTextNodes(cell) }],
          })),
        })),
      };
    case "pageBreak":
      return { type: "paragraph", content: [{ type: "text", text: "─── sayfa sonu ───" }] };
    case "signature":
      return {
        type: "paragraph",
        attrs: { textAlign: "right" },
        content: [
          ...(b.date ? [{ type: "text" as const, text: `${b.date}\n` }] : []),
          { type: "text", text: `${b.title ? b.title + " " : ""}${b.name}`, marks: [{ type: "bold" }] },
        ],
      };
    case "banner":
      return {
        type: "blockquote",
        content: [{ type: "paragraph", content: [{ type: "text", text: `⚠ ${b.text}`, marks: [{ type: "italic" }] }] }],
      };
  }
}

export function docModelToTipTap(model: DocModel): TipTapNode {
  const content: TipTapNode[] = [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: model.title }] },
  ];
  for (const b of model.blocks) {
    const out = blockToTipTap(b);
    if (Array.isArray(out)) content.push(...out);
    else content.push(out);
  }
  return { type: "doc", content };
}

function nodeToRuns(n: TipTapNode): DocRun[] {
  if (n.type === "text") {
    const marks = n.marks?.map((m) => m.type) ?? [];
    return [{
      text: n.text || "",
      bold: marks.includes("bold") || undefined,
      italic: marks.includes("italic") || undefined,
      underline: marks.includes("underline") || undefined,
    }];
  }
  return (n.content ?? []).flatMap(nodeToRuns);
}

export function tiptapToDocModel(doc: TipTapNode, fallbackTitle = "Belge"): DocModel {
  const blocks: DocBlock[] = [];
  let title = fallbackTitle;
  const top = doc.content ?? [];

  for (let i = 0; i < top.length; i++) {
    const n = top[i];
    if (i === 0 && n.type === "heading" && n.attrs?.level === 1) {
      title = nodeToRuns(n).map((r) => r.text).join("") || fallbackTitle;
      continue;
    }
    if (n.type === "heading") {
      blocks.push({ type: "heading", level: (n.attrs?.level as 1 | 2 | 3) ?? 2, runs: nodeToRuns(n) });
    } else if (n.type === "paragraph") {
      blocks.push({ type: "paragraph", runs: nodeToRuns(n), align: n.attrs?.textAlign, indent: true });
    } else if (n.type === "bulletList" || n.type === "orderedList") {
      blocks.push({
        type: "list",
        ordered: n.type === "orderedList",
        items: (n.content ?? []).map((li) => nodeToRuns(li)),
      });
    } else if (n.type === "blockquote") {
      const runs = nodeToRuns(n);
      blocks.push({ type: "banner", text: runs.map((r) => r.text).join(" ").replace(/^⚠\s*/, ""), variant: "warning" });
    }
  }
  return { title, blocks };
}

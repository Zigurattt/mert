// İskelet: compleatang/legalmarkdown deposundaki YAML front-matter'lı belgeleri
// DocumentTemplate'e çevirir. front-matter: alanlar, body: bölümler.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const REPO = "compleatang/legal-markdown";
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/master`;
const OUT_DIR = resolve(process.cwd(), "src/constants/documentTemplates/imported");
const DRY = process.argv.includes("--dry-run");

async function getText(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.text();
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

function parseFrontMatter(text: string): { meta: Record<string, string>; body: string } {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return { meta, body: m[2] };
}

async function main() {
  console.log(`[legalmarkdown] starting (dry=${DRY})`);

  let lic = "";
  try { lic = await getText(`${RAW_BASE}/LICENSE`); } catch {/* yok */}
  if (!/\b(MIT|Apache(\s+License)?\s+2\.0|BSD)\b/i.test(lic)) {
    console.warn("[legalmarkdown] License not permissive — refusing.");
    return;
  }

  const tree = await fetch(`https://api.github.com/repos/${REPO}/git/trees/master?recursive=1`).then((r) => r.json());
  const files = (tree.tree as { path: string; type: string }[]).filter(
    (t) => t.type === "blob" && /examples?\/.*\.(md|markdown|lmd)$/i.test(t.path),
  );
  console.log(`[legalmarkdown] ${files.length} şablon adayı`);

  if (DRY) { console.log(files.slice(0, 10).map((f) => f.path).join("\n")); return; }
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

  const imports: string[] = [];
  let n = 0;
  for (const f of files.slice(0, 20)) {
    const raw = await getText(`${RAW_BASE}/${f.path}`);
    const { meta, body } = parseFrontMatter(raw);
    const title = meta.title || meta.document_name || f.path.split("/").pop() || "Sözleşme";
    const id = `lmd-${slugify(title)}-${n++}`;

    const fields = Object.entries(meta)
      .filter(([k]) => !["title", "document_name", "date"].includes(k))
      .map(([k, v]) => `  { key: ${JSON.stringify(k)}, label: ${JSON.stringify(k)}, type: "text", source: "lawyer", required: false, example: ${JSON.stringify(String(v).slice(0, 80))} }`)
      .join(",\n");

    const content = `// AUTO-GENERATED — kaynak: https://github.com/${REPO}/blob/master/${f.path}
import { registerTemplates, type DocumentTemplate } from "../types";

const t: DocumentTemplate = {
  id: ${JSON.stringify(id)},
  title: ${JSON.stringify(title)},
  category: "sozlesme",
  specialization: "Borçlar Hukuku",
  description: ${JSON.stringify("legalmarkdown deposundan ithal edildi (sözleşme şablonu)")},
  legalBasis: [],
  requiredFields: [
${fields}
  ],
  sections: [{ heading: "SÖZLEŞME METNİ", body: ${JSON.stringify(body.slice(0, 6000))}, aiExpand: true }],
  attachments: [],
  externalDocuments: [],
  aiPromptHint: "Türk Borçlar Kanunu hükümlerine uyumlu hale getir, bağlayıcı maddeleri açıkla.",
  productionMode: "ai",
  tags: ["imported", "legalmarkdown", "contract"],
};

registerTemplates(t);
export default t;
`;
    writeFileSync(resolve(OUT_DIR, `${id}.ts`), content, "utf8");
    imports.push(`import "./${id}";`);
  }

  const idx = resolve(OUT_DIR, "index.ts");
  const existing = existsSync(idx) ? (await import("node:fs")).readFileSync(idx, "utf8") : "";
  writeFileSync(idx, existing + "\n// legalmarkdown\n" + imports.join("\n") + "\n", "utf8");
  console.log(`[legalmarkdown] ${imports.length} şablon yazıldı`);
}

main().catch((e) => { console.error(e); process.exit(1); });

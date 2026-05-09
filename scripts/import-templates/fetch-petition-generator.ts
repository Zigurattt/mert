// İskelet: snturk/petition-generator deposundaki Türkçe dilekçe şablonlarını
// (Java-style ${person.name} placeholder) çekip TemplateField[] olarak yazar.
// Lisans MIT/Apache değilse import edilmez.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const REPO = "snturk/petition-generator";
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/main`;
const OUT_DIR = resolve(process.cwd(), "src/constants/documentTemplates/imported");
const DRY = process.argv.includes("--dry-run");

async function getText(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.text();
}

function slugify(s: string): string {
  return s.toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i").replace(/ç/g, "c").replace(/ş/g, "s")
    .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

function extractPlaceholders(body: string): string[] {
  const matches = body.match(/\$\{([a-zA-Z0-9_.]+)\}/g) ?? [];
  return [...new Set(matches.map((m) => m.slice(2, -1)))];
}

async function main() {
  console.log(`[petition-generator] starting (dry=${DRY})`);

  let licenseText = "";
  try { licenseText = await getText(`${RAW_BASE}/LICENSE`); } catch {/* yok */}
  if (!/\b(MIT|Apache(\s+License)?\s+2\.0|BSD)\b/i.test(licenseText)) {
    console.warn("[petition-generator] License not MIT/Apache/BSD — refusing.");
    return;
  }

  const tree = await fetch(`https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`).then((r) => r.json());
  const files = (tree.tree as { path: string; type: string }[]).filter(
    (t) => t.type === "blob" && /(templates?|petitions?|dilekce).*\.(txt|md)$/i.test(t.path),
  );
  console.log(`[petition-generator] ${files.length} şablon adayı`);

  if (DRY) { console.log(files.slice(0, 10).map((f) => f.path).join("\n")); return; }
  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

  const imports: string[] = [];
  let n = 0;
  for (const f of files.slice(0, 30)) {
    const body = await getText(`${RAW_BASE}/${f.path}`);
    const title = (body.match(/^#\s+(.+)/m)?.[1] ?? f.path.split("/").pop() ?? "Dilekçe").trim();
    const placeholders = extractPlaceholders(body);
    const id = `pg-${slugify(title)}-${n++}`;

    const fields = placeholders.map((p) => `  { key: ${JSON.stringify(p)}, label: ${JSON.stringify(p)}, type: "text", source: "lawyer", required: false }`).join(",\n");

    const content = `// AUTO-GENERATED — kaynak: https://github.com/${REPO}/blob/main/${f.path}
import { registerTemplates, type DocumentTemplate } from "../types";

const t: DocumentTemplate = {
  id: ${JSON.stringify(id)},
  title: ${JSON.stringify(title)},
  category: "dilekce",
  specialization: "Genel",
  description: ${JSON.stringify("snturk/petition-generator deposundan ithal edildi")},
  legalBasis: [],
  requiredFields: [
${fields}
  ],
  sections: [{ heading: "İÇERİK", body: ${JSON.stringify(body.slice(0, 4000))}, aiExpand: true }],
  attachments: [],
  externalDocuments: [],
  aiPromptHint: "Yer tutucuları (\${...}) müvekkil/avukat verileriyle doldur.",
  productionMode: "ai",
  tags: ["imported", "petition-generator"],
};

registerTemplates(t);
export default t;
`;
    writeFileSync(resolve(OUT_DIR, `${id}.ts`), content, "utf8");
    imports.push(`import "./${id}";`);
  }

  // index.ts'e ekle (varsa append, yoksa create)
  const idx = resolve(OUT_DIR, "index.ts");
  const existing = existsSync(idx) ? (await import("node:fs")).readFileSync(idx, "utf8") : "";
  writeFileSync(idx, existing + "\n// petition-generator\n" + imports.join("\n") + "\n", "utf8");
  console.log(`[petition-generator] ${imports.length} şablon yazıldı`);
}

main().catch((e) => { console.error(e); process.exit(1); });

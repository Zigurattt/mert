// İskelet: facenamvps/v-lawyer-docs deposundaki .md/.docx şablonlarını çeker
// ve src/constants/documentTemplates/imported/ altına buildTemplate() çağrısı yazar.
//
// Kullanım: bun run scripts/import-templates/fetch-v-lawyer-docs.ts [--dry-run]
//
// NOT: Bu script ilk import çalıştırması için iskelettir. License kontrolü zorunlu;
// hedef repo MIT/Apache değilse import edilmez.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const REPO = "facenamvps/v-lawyer-docs";
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/main`;
const OUT_DIR = resolve(process.cwd(), "src/constants/documentTemplates/imported");
const DRY = process.argv.includes("--dry-run");

interface Manifest { files: string[]; license: string }

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json() as Promise<T>;
}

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

async function main() {
  console.log(`[v-lawyer-docs] starting (dry=${DRY})`);

  // 1) Lisans kontrolü
  let licenseText = "";
  try { licenseText = await getText(`${RAW_BASE}/LICENSE`); }
  catch { try { licenseText = await getText(`${RAW_BASE}/LICENSE.md`); } catch { /* yok */ } }
  const okLicense = /\b(MIT|Apache(\s+License)?\s+2\.0|BSD)\b/i.test(licenseText);
  if (!okLicense) {
    console.warn(`[v-lawyer-docs] License not MIT/Apache/BSD — refusing to import.`);
    if (!DRY) console.warn(`Add a clean-room or skip this repo.`);
    return;
  }

  // 2) Dosya listesini çek (GitHub API)
  const tree = await getJson<{ tree: { path: string; type: string }[] }>(
    `https://api.github.com/repos/${REPO}/git/trees/main?recursive=1`,
  );
  const mdFiles = tree.tree.filter((t) => t.type === "blob" && /\.(md|markdown)$/i.test(t.path));
  console.log(`[v-lawyer-docs] ${mdFiles.length} markdown şablonu bulundu`);

  if (DRY) { console.log(mdFiles.slice(0, 10).map((f) => f.path).join("\n")); return; }

  if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

  // 3) Her dosya için minimal DocumentTemplate üret
  const imports: string[] = [];
  let n = 0;
  for (const f of mdFiles.slice(0, 50)) {
    const body = await getText(`${RAW_BASE}/${f.path}`);
    const title = (body.match(/^#\s+(.+)/m)?.[1] ?? f.path.split("/").pop() ?? "Belge").trim();
    const id = `vld-${slugify(title)}-${n++}`;
    const content = `// AUTO-GENERATED — kaynak: https://github.com/${REPO}/blob/main/${f.path}
import { registerTemplates, type DocumentTemplate } from "../types";

const t: DocumentTemplate = {
  id: ${JSON.stringify(id)},
  title: ${JSON.stringify(title)},
  category: "dilekce",
  specialization: "Genel",
  description: ${JSON.stringify(title + " (v-lawyer-docs deposundan ithal edildi)")},
  legalBasis: [],
  requiredFields: [],
  sections: [{ heading: "İÇERİK", body: ${JSON.stringify(body.slice(0, 4000))}, aiExpand: true }],
  attachments: [],
  externalDocuments: [],
  aiPromptHint: "Türkçe hukuk diline uygun, AAÜT ve usul mevzuatına dikkat ederek genişlet.",
  productionMode: "ai",
  tags: ["imported", "v-lawyer-docs"],
};

registerTemplates(t);
export default t;
`;
    writeFileSync(resolve(OUT_DIR, `${id}.ts`), content, "utf8");
    imports.push(`import "./${id}";`);
  }

  writeFileSync(resolve(OUT_DIR, "index.ts"),
    `// AUTO-GENERATED — v-lawyer-docs imports\n${imports.join("\n")}\n`, "utf8");
  console.log(`[v-lawyer-docs] ${imports.length} şablon yazıldı → ${OUT_DIR}`);
  console.log(`Şimdi src/constants/documentTemplates/index.ts içine 'import "./imported";' satırını ekleyin.`);
}

main().catch((e) => { console.error(e); process.exit(1); });

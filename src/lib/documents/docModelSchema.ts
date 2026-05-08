// DocModel için Zod tabanlı şema doğrulama + insan-okunur hata raporu.
import { z } from "zod";
import type { DocModel } from "./docModel";

const Run = z.object({
  text: z.string(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  underline: z.boolean().optional(),
  uppercase: z.boolean().optional(),
});

const Align = z.enum(["left", "right", "center", "justify"]).optional();

const Block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("heading"), level: z.union([z.literal(1), z.literal(2), z.literal(3)]), runs: z.array(Run).min(1), align: Align }),
  z.object({ type: z.literal("paragraph"), runs: z.array(Run).min(1), align: Align, indent: z.boolean().optional() }),
  z.object({ type: z.literal("list"), ordered: z.boolean(), items: z.array(z.array(Run).min(1)).min(1) }),
  z.object({ type: z.literal("table"), rows: z.array(z.array(z.array(Run))).min(1), header: z.boolean().optional() }),
  z.object({ type: z.literal("pageBreak") }),
  z.object({ type: z.literal("signature"), name: z.string().min(1), title: z.string().optional(), date: z.string().optional() }),
  z.object({ type: z.literal("banner"), text: z.string().min(1), variant: z.enum(["warning", "info"]).optional() }),
]);

export const DocModelSchema = z.object({
  title: z.string().min(1),
  meta: z.object({
    docType: z.string().optional(),
    courtType: z.string().optional(),
    legalBasis: z.array(z.string()).optional(),
    generatedAt: z.string().optional(),
    aiModel: z.string().optional(),
  }).optional(),
  blocks: z.array(Block).min(1),
});

export interface ValidationIssue {
  path: string;
  message: string;
  hint?: string;
  severity: "error" | "warn";
}

export type ValidationResult =
  | { ok: true; model: DocModel; warnings: ValidationIssue[] }
  | { ok: false; issues: ValidationIssue[] };

const PATH_HINTS: Record<string, string> = {
  blocks: "Belge en az bir blok içermelidir (başlık, paragraf, imza vb.).",
  title: "Belge başlığı boş olamaz.",
  type: "Blok türü desteklenenlerden biri olmalı: heading, paragraph, list, table, signature, banner, pageBreak.",
  level: "Başlık seviyesi 1, 2 veya 3 olmalı.",
  runs: "Metin parçaları (runs) boş olamaz.",
  text: "Run içeriği boş bırakılamaz.",
};

function humanize(issue: z.ZodIssue): ValidationIssue {
  const path = issue.path.map((p) => (typeof p === "number" ? `[${p}]` : p)).join(".").replace(/\.\[/g, "[");
  const last = String(issue.path[issue.path.length - 1] ?? "");
  return {
    path: path || "(kök)",
    message: issue.message,
    hint: PATH_HINTS[last],
    severity: "error",
  };
}

export function validateDocModel(input: unknown): ValidationResult {
  const parsed = DocModelSchema.safeParse(input);
  if (parsed.success) {
    const warnings: ValidationIssue[] = [];
    const m = parsed.data as DocModel;
    if (!m.blocks.some((b) => b.type === "signature")) {
      warnings.push({ path: "blocks", severity: "warn", message: "Belgede imza bloğu (signature) bulunmuyor.", hint: "Resmi yazışma için sona avukat imza alanı eklenmesi önerilir." });
    }
    if (!m.blocks.some((b) => b.type === "banner")) {
      warnings.push({ path: "blocks", severity: "warn", message: "AI taslak uyarı bandı (banner) eksik.", hint: "Kullanıcının taslak olduğunu görmesi için banner eklenir." });
    }
    return { ok: true, model: m, warnings };
  }
  return { ok: false, issues: parsed.error.issues.map(humanize) };
}

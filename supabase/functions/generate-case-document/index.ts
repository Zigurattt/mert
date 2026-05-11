// Otomatik dava belgesi üretim edge function
// Lovable AI Gateway → google/gemini-3-flash-preview
// Faz 3.5: AI artık structured DocModel JSON döndürür (tool calling).

import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

interface SelectedPrecedent {
  documentId?: string;
  court?: string;
  caseNumber?: string;
  date?: string;
  sourceUrl?: string;
  title?: string;
  summary?: string;
}

interface GenerateRequest {
  templateId: string;
  templateTitle: string;
  templateCategory: string;
  specialization: string;
  caseListingId?: string;
  caseFileId?: string;
  appointmentId?: string;
  clientId?: string;
  fieldValues: Record<string, string>;
  sectionsBlueprint: { heading: string; body: string; aiExpand?: boolean }[];
  legalBasis: string[];
  aiPromptHint: string;
  tone?: "kisa" | "teknik" | "akademik";
  model?: string;
  /** Avukatın "İçtihat Bağlamı" adımında seçtiği MCP kararları. Boşsa otomatik MCP araması yapılır. */
  selectedPrecedents?: SelectedPrecedent[];
}

const SYSTEM_PROMPT = `Sen Türkiye'de baroya kayıtlı deneyimli bir avukatın hukuki belge yazma asistanısın.

KURALLAR:
- Türk hukuk mevzuatına (HMK, CMK, İİK, TMK, TBK, TCK, 4857 SK, AAÜT 2026) tam uyum.
- UYAP ve mahkeme uygulamasında kabul edilen resmi dilekçe formatı ve dili (üçüncü tekil şahıs, "müvekkil", "saygılarımla arz ederim").
- ASLA içtihat numarası, Yargıtay kararı veya mahkeme dosya numarası uydurma. Sana verilen "İLGİLİ EMSAL KARARLAR" listesindeki kararları [K1], [K2]… formatıyla atıf yaparak kullan; başka karar uydurma.
- Verilen emsal kararları SADECE kaynakçaya değil, AÇIKLAMA / OLAYLAR bölümünde de olayla bağlantı kurarak ("Yargıtay'ın benzer olayda verdiği kararda… [K1]") ve HUKUKİ NEDENLER bölümünde her iddianın dayanağı olarak yerleştir. En az ilk iki emsali AÇIKLAMA içine de işle.
- Her hukuki gerekçe paragrafının sonunda ilgili karara atıf koy. Atıf formatı: "(bkz. [K1])" veya cümle sonuna "[K1]".
- Belgenin SONUNA "EMSAL KARARLAR / KAYNAKÇA" başlıklı bir bölüm ekle ve verilen kararları sırasıyla [K1], [K2]… olarak listele (mahkeme + esas/karar no + tarih + varsa kaynak URL). Bu bölümde ek karar UYDURMA.
- Eksik bilgi varsa [ALAN: alan_açıklaması] formatında köşeli parantez bırak — UYDURMA.
- Olayları abartma, duygusal dil kullanma; teknik ve ölçülü ol.
- Çıktı yapılandırılmış JSON (DocModel) — \`return_document\` aracını çağırmalısın.
- ASLA markdown sembolü (*, **, #, _, -) kullanma; biçimlendirmeyi run.bold/italic ile yap.
- Bölüm başlıkları "heading" bloğu (level 2) olarak verilir; "ALL CAPS" görünüm runs[].uppercase=true ile sağlanır.
- Belgenin sonuna mutlaka bir "signature" bloğu ekle (avukat imza yeri).`;

const DOC_MODEL_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    blocks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["heading", "paragraph", "list", "signature"] },
          level: { type: "number" },
          align: { type: "string", enum: ["left", "right", "center", "justify"] },
          indent: { type: "boolean" },
          ordered: { type: "boolean" },
          name: { type: "string" },
          title: { type: "string" },
          date: { type: "string" },
          runs: {
            type: "array",
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                bold: { type: "boolean" },
                italic: { type: "boolean" },
                underline: { type: "boolean" },
                uppercase: { type: "boolean" },
              },
              required: ["text"],
            },
          },
          items: {
            type: "array",
            items: {
              type: "array",
              items: {
                type: "object",
                properties: { text: { type: "string" } },
                required: ["text"],
              },
            },
          },
        },
        required: ["type"],
      },
    },
  },
  required: ["title", "blocks"],
};

function stripMd(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|\s)[*_]([^*_\n]+)[*_](\s|$)/g, "$1$2$3")
    .replace(/^#{1,6}\s+/gm, "");
}

interface ValidationIssue { path: string; message: string; severity: "error" | "warn"; hint?: string }

function validateDocModel(m: any): { ok: boolean; issues: ValidationIssue[]; warnings: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  if (!m || typeof m !== "object") {
    return { ok: false, issues: [{ path: "(kök)", message: "Belge modeli bir nesne değil", severity: "error" }], warnings };
  }
  if (typeof m.title !== "string" || !m.title.trim()) issues.push({ path: "title", message: "Belge başlığı boş", severity: "error", hint: "Şablon başlığı varsayılan olarak kullanılacak." });
  if (!Array.isArray(m.blocks) || m.blocks.length === 0) {
    issues.push({ path: "blocks", message: "blocks dizisi boş", severity: "error" });
    return { ok: false, issues, warnings };
  }
  const allowed = new Set(["heading","paragraph","list","table","signature","banner","pageBreak"]);
  m.blocks.forEach((b: any, i: number) => {
    if (!b || typeof b !== "object" || !allowed.has(b.type)) {
      issues.push({ path: `blocks[${i}].type`, message: `Geçersiz blok türü: ${b?.type}`, severity: "error" });
      return;
    }
    if ((b.type === "heading" || b.type === "paragraph") && (!Array.isArray(b.runs) || b.runs.length === 0)) {
      issues.push({ path: `blocks[${i}].runs`, message: "runs boş olamaz", severity: "error" });
    }
    if (b.type === "list" && !Array.isArray(b.items)) issues.push({ path: `blocks[${i}].items`, message: "list.items eksik", severity: "error" });
    if (b.type === "signature" && (typeof b.name !== "string" || !b.name)) issues.push({ path: `blocks[${i}].name`, message: "imza adı boş", severity: "error" });
  });
  if (!m.blocks.some((b: any) => b.type === "signature")) warnings.push({ path: "blocks", message: "İmza bloğu eksik", severity: "warn", hint: "Resmi yazışmalar için sona avukat imza alanı önerilir." });
  return { ok: issues.length === 0, issues, warnings };
}

function sanitizeModel(m: any): any {
  if (!m || !Array.isArray(m.blocks)) return m;
  for (const b of m.blocks) {
    if (Array.isArray(b.runs)) {
      for (const r of b.runs) if (typeof r.text === "string") r.text = stripMd(r.text);
    }
    if (Array.isArray(b.items)) {
      for (const it of b.items) {
        if (Array.isArray(it)) for (const r of it) if (typeof r.text === "string") r.text = stripMd(r.text);
      }
    }
  }
  // Üst banner ve imza ekle (yoksa)
  const hasBanner = m.blocks.some((b: any) => b.type === "banner");
  if (!hasBanner) {
    m.blocks.unshift({
      type: "banner",
      variant: "warning",
      text: "Bu belge yapay zekâ destekli bir taslaktır. Avukat incelemesi ve onayı olmadan resmi olarak kullanılmamalıdır.",
    });
  }
  return m;
}

function modelToHtml(model: any): string {
  const esc = (s: string) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const runs = (rs: any[]) => (rs || []).map((r) => {
    let t = esc(r.uppercase ? String(r.text).toLocaleUpperCase("tr-TR") : r.text);
    if (r.bold) t = `<strong>${t}</strong>`;
    if (r.italic) t = `<em>${t}</em>`;
    return t;
  }).join("");
  const parts: string[] = [`<div style="font-family:'Times New Roman',serif;font-size:12pt;line-height:1.5;">`];
  for (const b of model.blocks || []) {
    if (b.type === "banner") {
      parts.push(`<div style="background:#FEF3C7;border:1px solid #F59E0B;padding:8px;margin-bottom:16px;font-size:10pt;">⚠ ${esc(b.text)}</div>`);
    } else if (b.type === "heading") {
      const lvl = b.level || 2;
      parts.push(`<h${lvl} style="text-align:${b.align || (lvl === 1 ? "center" : "left")};">${runs(b.runs)}</h${lvl}>`);
    } else if (b.type === "paragraph") {
      parts.push(`<p style="text-align:${b.align || "justify"};${b.indent ? "text-indent:1.25cm;" : ""}">${runs(b.runs)}</p>`);
    } else if (b.type === "list") {
      const tag = b.ordered ? "ol" : "ul";
      parts.push(`<${tag}>${(b.items || []).map((it: any) => `<li>${runs(it)}</li>`).join("")}</${tag}>`);
    } else if (b.type === "signature") {
      parts.push(`<div style="margin-top:36pt;text-align:right;"><div>${esc(b.date || "")}</div><div><strong>${esc(b.title ? b.title + " " : "")}${esc(b.name || "")}</strong></div></div>`);
    }
  }
  parts.push("</div>");
  return parts.join("\n");
}

function modelToMarkdown(model: any): string {
  const out: string[] = [`# ${model.title}\n`];
  for (const b of model.blocks || []) {
    if (b.type === "banner") out.push(`> ⚠ ${b.text}\n`);
    else if (b.type === "heading") out.push(`${"#".repeat(b.level || 2)} ${(b.runs || []).map((r: any) => r.text).join("")}\n`);
    else if (b.type === "paragraph") out.push(`${(b.runs || []).map((r: any) => r.text).join("")}\n`);
    else if (b.type === "list") out.push((b.items || []).map((it: any, i: number) => `${b.ordered ? `${i + 1}.` : "-"} ${it.map((r: any) => r.text).join("")}`).join("\n") + "\n");
    else if (b.type === "signature") out.push(`\n${b.date || ""}\n**${b.title ? b.title + " " : ""}${b.name || ""}**\n`);
  }
  return out.join("\n");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI gateway not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userRes, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userRes.user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
      });
    }
    const userId = userRes.user.id;

    const { data: roleData } = await supabase.rpc("has_role", { _user_id: userId, _role: "lawyer" });
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Lawyer role required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const body: GenerateRequest = await req.json();
    if (!body.templateId || !body.sectionsBlueprint?.length) {
      return new Response(JSON.stringify({ error: "Invalid template payload" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
      });
    }

    const t0 = Date.now();
    const fieldsTxt = Object.entries(body.fieldValues).map(([k, v]) => `- ${k}: ${v || "[BOŞ]"}`).join("\n");
    const sectionsTxt = body.sectionsBlueprint.map((s, i) => {
      const expand = s.aiExpand ? "[Bu bölümü hukuki gerekçe ve olgulara dayanarak detaylandır]" : "[Şablon metnini koruyarak alanları doldur]";
      return `### Bölüm ${i + 1}: ${s.heading} ${expand}\nŞablon: ${s.body}`;
    }).join("\n\n");

    // ----- Bağlam (içtihat / duruşma / önceki belge / not) -----
    let precedentsTxt = "";
    interface PrecedentRow {
      tag: "K" | "D" | "B" | "N"; index: number; documentId?: string; court: string; caseNumber?: string;
      date?: string; sourceUrl?: string; title?: string; excerpt?: string;
    }
    const precedentsForLog: PrecedentRow[] = [];
    const counters: Record<PrecedentRow["tag"], number> = { K: 0, D: 0, B: 0, N: 0 };

    const tagFor = (id: string): PrecedentRow["tag"] => {
      if (typeof id === "string") {
        if (id.startsWith("seed-hearing-")) return "D";
        if (id.startsWith("seed-prior-")) return "B";
        if (id.startsWith("seed-note-")) return "N";
      }
      return "K";
    };

    const trimFor = (tag: PrecedentRow["tag"], s: string): string => {
      const limits = { K: 320, D: 500, B: 400, N: 300 } as const;
      return (s || "").toString().slice(0, limits[tag]);
    };

    const pushPrecedent = (d: any) => {
      const documentId = d.documentId || d.id || undefined;
      const tag = tagFor(documentId || "");
      counters[tag] += 1;
      const idx = counters[tag];
      const court = d.court || d.itemType || d.kararTuru || "Mahkeme";
      const birim = d.birim || d.birimAdi || d.daire || "";
      const courtFull = birim && !String(court).includes(birim) ? `${court} ${birim}`.trim() : String(court);
      const esas = d.esasNo ? `${d.esasNo} E.` : "";
      const karar = d.kararNo ? `${d.kararNo} K.` : "";
      const caseNumber = d.caseNumber || [esas, karar].filter(Boolean).join(" - ") || undefined;
      const date = d.date || d.kararTarihi || d.tarih || undefined;
      const sourceUrl = d.sourceUrl || d.url || undefined;
      const title = d.title || undefined;
      const excerpt = trimFor(tag, d.excerpt || d.summary || d.ozet || d.snippet || "");
      precedentsForLog.push({ tag, index: idx, documentId, court: courtFull, caseNumber, date, sourceUrl, title, excerpt });
    };

    try {
      // 1) Avukat seçtiyse onları kullan
      if (Array.isArray(body.selectedPrecedents) && body.selectedPrecedents.length > 0) {
        body.selectedPrecedents.slice(0, 18).forEach((p) => pushPrecedent(p));
      } else {
        // 2) Otomatik MCP araması
        const mcpQuery = [
          body.specialization,
          body.templateCategory,
          Object.values(body.fieldValues).filter((v) => typeof v === "string" && v.length > 4 && v.length < 120).slice(0, 3).join(" "),
        ].filter(Boolean).join(" ").slice(0, 220);

        if (mcpQuery && mcpQuery.length > 4) {
          const cacheUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/precedent-search`;
          const args = {
            phrase: mcpQuery,
            court_types: ["YARGITAYKARARI", "DANISTAYKARAR", "ISTINAFHUKUK"],
            pageNumber: 1,
          };
          const mcpResp = await fetch(cacheUrl, {
            method: "POST",
            headers: { Authorization: authHeader, "Content-Type": "application/json" },
            body: JSON.stringify({ args }),
          });
          if (mcpResp.ok) {
            const mcpJson = await mcpResp.json();
            const parsed = mcpJson?.result;
            const list: any[] = Array.isArray(parsed) ? parsed
              : Array.isArray(parsed?.results) ? parsed.results
              : Array.isArray(parsed?.decisions) ? parsed.decisions
              : Array.isArray(parsed?.items) ? parsed.items
              : [];
            list.slice(0, 5).forEach((d) => pushPrecedent(d));
          }
        }
      }

      if (precedentsForLog.length) {
        const groupLabel: Record<PrecedentRow["tag"], string> = {
          K: "EMSAL KARARLAR",
          D: "MÜVEKKİL DURUŞMA KAYITLARI",
          B: "ÖNCEKİ ÜRETİLEN BELGELER (Bu davada/müvekkilde — tutarlı kalın, gerektiğinde 'işbu talebimiz, daha önce sunulan belgemizle…' diyerek atıf yapın)",
          N: "MÜVEKKİL NOTLARI / OLGULAR",
        };
        const groups = (["K", "D", "B", "N"] as const).map((g) => {
          const items = precedentsForLog.filter((p) => p.tag === g);
          if (!items.length) return "";
          const lines = items.map((p) => {
            const meta = [p.court, p.caseNumber, p.date].filter(Boolean).join(", ");
            return `[${p.tag}${p.index}] ${meta}\n   ${p.excerpt || p.title || ""}`;
          }).join("\n");
          return `### ${groupLabel[g]}\n${lines}`;
        }).filter(Boolean).join("\n\n");
        precedentsTxt = groups;
      }
    } catch (e) {
      console.warn("context fetch failed:", e);
    }

    const userPrompt = `BELGE: ${body.templateTitle}
UZMANLIK: ${body.specialization}
KATEGORİ: ${body.templateCategory}
HUKUKİ DAYANAK: ${body.legalBasis.join(", ")}
ÜSLUP: ${body.tone || "teknik"}

ŞABLON ÖZEL TALİMAT:
${body.aiPromptHint}

TARAFLAR VE OLAYLAR:
${fieldsTxt}

${precedentsTxt ? `KATMANLI BAĞLAM (gerçek kaynaklar — uydurma değil):
${precedentsTxt}

KURALLAR (atıf etiketleri):
- [K#] = Emsal mahkeme kararları → hukuki gerekçe paragraflarında atıf yap.
- [D#] = Müvekkile ait duruşma kayıtları → "Müvekkilin … tarihli duruşmadaki beyanı [D1]" şeklinde olgu/açıklama bölümünde kullan.
- [B#] = Bu davada/müvekkilde daha önce üretilmiş belgeler → "İşbu talebimizin dayanağı, daha önce sunulan [B1] sayılı belgemizdir" şeklinde tutarlı atıf yap; çelişme.
- [N#] = Müvekkil notları/olguları → açıklamalar bölümünde olgu olarak işle.
- Belgenin sonuna "KAYNAKÇA" başlıklı bölüm ekle ve YALNIZCA yukarıdaki kaynakları sırasıyla [K#], [D#], [B#], [N#] gruplarıyla listele. Ek kaynak uydurma.

` : ""}DOLDURULACAK BÖLÜMLER:
${sectionsTxt}

Her bölümü "heading" (level 2, runs[0].uppercase=true) ardından bir veya birden fazla "paragraph" bloğu olarak yapılandır.
Belgenin sonuna avukatın imza atacağı bir "signature" bloğu ekle (name=[ALAN: avukat_adi], title="Av.", date=bugünün tarihi).
return_document aracını çağır.`;

    const model = body.model || "google/gemini-3-flash-preview";

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "return_document",
            description: "Yapılandırılmış belge modelini döndür.",
            parameters: DOC_MODEL_SCHEMA,
          },
        }],
        tool_choice: { type: "function", function: { name: "return_document" } },
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) return new Response(JSON.stringify({ error: "AI istek limiti aşıldı, birkaç saniye sonra tekrar deneyin." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } });
      if (aiResp.status === 402) return new Response(JSON.stringify({ error: "AI kredisi tükendi. Lovable AI workspace'e kredi yükleyin." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } });
      const errTxt = await aiResp.text();
      console.error("AI gateway error:", aiResp.status, errTxt);
      return new Response(JSON.stringify({ error: "AI üretimi başarısız" }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } });
    }

    const aiJson = await aiResp.json();
    const toolCall = aiJson.choices?.[0]?.message?.tool_calls?.[0];
    let docModel: any = null;
    if (toolCall?.function?.arguments) {
      try { docModel = JSON.parse(toolCall.function.arguments); }
      catch (e) { console.error("tool args parse:", e); }
    }
    if (!docModel) {
      // Fallback: düz metin içerik
      const content: string = aiJson.choices?.[0]?.message?.content ?? "";
      docModel = {
        title: body.templateTitle,
        blocks: stripMd(content).split(/\n\n+/).filter(Boolean).map((p) => ({
          type: "paragraph", runs: [{ text: p.trim() }], align: "justify", indent: true,
        })),
      };
    }

    docModel.title = docModel.title || body.templateTitle;
    docModel.meta = {
      docType: body.templateCategory,
      legalBasis: body.legalBasis,
      generatedAt: new Date().toISOString(),
      aiModel: model,
    };
    docModel = sanitizeModel(docModel);
    // Modül 6 — TBB Reklam Yasağı kalkanı: AI çıktısında yasak ifadeleri tara
    const SHIELD_PATTERNS: { p: RegExp; label: string }[] = [
      { p: /\ben\s+iyi\b/i, label: '"en iyi"' },
      { p: /garanti(li)?/i, label: '"garanti"' },
      { p: /%\s*100\s+(başarı|kazan)/i, label: '"%100 başarı"' },
      { p: /başarı\s+oran/i, label: '"başarı oranı"' },
      { p: /\breferans(lar)?\b/i, label: '"referans"' },
      { p: /eski\s+(savcı|hakim|yarg[ıi][çc]|noter|milletvekili|bakan)/i, label: '"eski kamu görevi unvanı"' },
      { p: /emekli\s+(savcı|hakim|yarg[ıi][çc])/i, label: '"emekli kamu görevi"' },
      { p: /lider\s+avukat|numara\s*1\s+avukat|şampiyon/i, label: '"lider/şampiyon"' },
    ];
    const shieldHits: string[] = [];
    const scanRuns = (runs: any[]) => {
      for (const r of runs || []) {
        if (typeof r?.text !== "string") continue;
        for (const { p, label } of SHIELD_PATTERNS) {
          if (p.test(r.text)) {
            if (!shieldHits.includes(label)) shieldHits.push(label);
            r.text = r.text.replace(p, "[REKLAM YASAĞI ⛔]");
          }
        }
      }
    };
    for (const b of docModel.blocks || []) {
      if (b.type === "paragraph" || b.type === "heading") scanRuns(b.runs);
      else if (b.type === "list") (b.items || []).forEach((it: any) => scanRuns(it));
      else if (b.type === "table") (b.rows || []).forEach((row: any) => row.forEach((c: any) => scanRuns(c)));
    }
    if (shieldHits.length) {
      docModel.blocks.unshift({
        type: "banner",
        variant: "warning",
        text: `TBB Reklam Yasağı kalkanı: ${shieldHits.join(", ")} ifadeleri AI çıktısından çıkarıldı. Avukat denetimi zorunlu.`,
      });
    }
    let validation = validateDocModel(docModel);
    if (!validation.ok) {
      console.warn("DocModel invalid, retrying once with feedback:", validation.issues);
      const fixPrompt = `Önceki çıktın aşağıdaki şema hatalarını içeriyor:\n${validation.issues.map((i) => `- ${i.path}: ${i.message}`).join("\n")}\nLütfen return_document aracını DocModel şemasına TAM uygun şekilde tekrar çağır.`;
      const retryResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
            { role: "assistant", content: JSON.stringify(docModel) },
            { role: "user", content: fixPrompt },
          ],
          tools: [{ type: "function", function: { name: "return_document", description: "Yapılandırılmış belge modelini döndür.", parameters: DOC_MODEL_SCHEMA } }],
          tool_choice: { type: "function", function: { name: "return_document" } },
        }),
      });
      if (retryResp.ok) {
        const retryJson = await retryResp.json();
        const tc = retryJson.choices?.[0]?.message?.tool_calls?.[0];
        if (tc?.function?.arguments) {
          try {
            const retried = JSON.parse(tc.function.arguments);
            retried.title = retried.title || docModel.title;
            retried.meta = docModel.meta;
            docModel = sanitizeModel(retried);
            validation = validateDocModel(docModel);
          } catch (e) { console.error("retry parse:", e); }
        }
      }
    }

    const html = modelToHtml(docModel);
    const markdown = modelToMarkdown(docModel);
    const promptTokens = aiJson.usage?.prompt_tokens ?? 0;
    const completionTokens = aiJson.usage?.completion_tokens ?? 0;
    const ms = Date.now() - t0;

    const { data: saved, error: saveErr } = await supabase
      .from("generated_case_documents")
      .insert({
        template_id: body.templateId,
        template_title: body.templateTitle,
        template_category: body.templateCategory,
        specialization: body.specialization,
        case_listing_id: body.caseListingId ?? null,
        case_file_id: body.caseFileId ?? null,
        appointment_id: body.appointmentId ?? null,
        lawyer_id: userId,
        client_id: body.clientId ?? null,
        field_values: body.fieldValues,
        content_html: html,
        content_markdown: markdown,
        doc_model: docModel,
        status: "draft",
        ai_model: model,
        ai_prompt_tokens: promptTokens,
        ai_completion_tokens: completionTokens,
        generation_ms: ms,
      })
      .select()
      .single();

    if (saveErr) {
      console.error("Save error:", saveErr);
      return new Response(JSON.stringify({
        success: true, docModel, html, markdown,
        warning: "Veritabanına kaydedilemedi: " + saveErr.message,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } });
    }

    // Kaynakça satırlarını ayrı tabloya yaz (best-effort)
    if (saved?.id && precedentsForLog.length) {
      try {
        await supabase.from("document_precedent_citations").insert(
          precedentsForLog.map((p) => ({
            generated_document_id: saved.id,
            cite_index: p.index,
            document_id: p.documentId ?? null,
            court: p.court,
            case_number: p.caseNumber ?? null,
            decision_date: p.date ?? null,
            source_url: p.sourceUrl ?? null,
            excerpt: p.excerpt ?? null,
            source: "yargi-mcp",
          })),
        );
      } catch (e) {
        console.warn("citation insert failed:", e);
      }
    }

    return new Response(JSON.stringify({
      success: true, document: saved, docModel, html, markdown,
      validation: { ok: validation.ok, issues: validation.issues, warnings: validation.warnings },
      precedents: precedentsForLog,
      stats: { promptTokens, completionTokens, ms, model },
    }), { headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } });
  } catch (e) {
    console.error("generate-case-document error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" },
    });
  }
});

// Emsal Karar Arama — Lovable AI Gateway + Google Search Grounding
// Yargıtay, Danıştay, AYM, BAM, UYAP Mevzuat ve hukuk veri tabanlarından
// gerçek zamanlı içtihat çeker, kaynak linkleri ile döner.

import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

interface PrecedentDecision {
  id: string;
  court: string;
  caseNumber: string;
  date: string;
  subject: string;
  summary: string;
  relevanceScore: number;
  keywords: string[];
  branch: string;
  sourceUrl?: string;
  sourceTitle?: string;
}

interface SearchBody {
  mode: "manual" | "semantic";
  query: string;
  courtType?: string;
  legalBranch?: string;
  dateFrom?: string;
  dateTo?: string;
}

const COURT_LABELS: Record<string, string> = {
  all: "tüm mahkemeler",
  yargitay: "Yargıtay",
  danistay: "Danıştay",
  anayasa: "Anayasa Mahkemesi",
  bam: "Bölge Adliye Mahkemesi",
  bidm: "Bölge İdare Mahkemesi",
};

const BRANCH_LABELS: Record<string, string> = {
  all: "tüm hukuk dalları",
  ceza: "Ceza Hukuku",
  medeni: "Medeni Hukuk",
  is: "İş Hukuku",
  ticaret: "Ticaret Hukuku",
  idare: "İdare Hukuku",
  vergi: "Vergi Hukuku",
  aile: "Aile Hukuku",
  icra: "İcra İflas Hukuku",
  tuketici: "Tüketici Hukuku",
};

// Sadece RESMİ Türk hukuk kaynakları — 3. parti veri tabanları (Lexpera, Kazancı, HukukTürk vb.) KULLANILMAZ.
const TRUSTED_DOMAINS = [
  "karararama.yargitay.gov.tr",
  "karararama.danistay.gov.tr",
  "kararlarbilgibankasi.anayasa.gov.tr",
  "emsal.uyap.gov.tr",
  "mevzuat.gov.tr",
  "uyap.gov.tr",
  "anayasa.gov.tr",
  "barobirlik.org.tr",
];

// Mahkeme adından RESMİ portal arama URL'si üretir.
// Yargıtay → karararama.yargitay, Danıştay → karararama.danistay,
// AYM → kararlarbilgibankasi.anayasa, diğer (BAM/yerel/UYAP) → emsal.uyap.gov.tr
function toOfficialSourceUrl(court: string, caseNumber?: string): string {
  const q = encodeURIComponent(`${court ?? ""} ${caseNumber ?? ""}`.trim());
  const c = (court ?? "").toLocaleLowerCase("tr-TR");
  if (c.includes("yargıtay") || c.includes("yargitay")) {
    return `https://karararama.yargitay.gov.tr/?aranan=${q}`;
  }
  if (c.includes("danıştay") || c.includes("danistay")) {
    return `https://karararama.danistay.gov.tr/?aranan=${q}`;
  }
  if (c.includes("anayasa")) {
    return `https://kararlarbilgibankasi.anayasa.gov.tr/?KararAra=${q}`;
  }
  // BAM, istinaf, yerel, UYAP, diğer → UYAP Emsal
  return `https://emsal.uyap.gov.tr/#search/${q}`;
}

// 3. parti / güvenilmeyen URL'leri resmi portala yönlendir.
function ensureOfficialUrl(url: string | undefined, court: string, caseNumber?: string): string {
  try {
    if (url) {
      const host = new URL(url).hostname.replace(/^www\./, "");
      if (TRUSTED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) {
        return url;
      }
    }
  } catch { /* fall through */ }
  return toOfficialSourceUrl(court, caseNumber);
}

// ───────────────────────────────────────────────────────────────────────────
// YARGI MCP — Birincil kaynak. AI Gateway yalnızca yedek olarak kullanılır.
// ───────────────────────────────────────────────────────────────────────────
const YARGIMCP_URL = Deno.env.get("YARGIMCP_URL") ?? "https://yargimcp.surucu.dev/mcp";

function parseSSE(text: string): any | null {
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("data:")) {
      const p = line.slice(5).trim();
      if (!p || p === "[DONE]") continue;
      try { return JSON.parse(p); } catch { /* skip */ }
    }
  }
  return null;
}

async function mcpRpc(method: string, params: unknown, sid?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (sid) headers["Mcp-Session-Id"] = sid;
  const res = await fetch(YARGIMCP_URL, {
    method: "POST", headers,
    body: JSON.stringify({ jsonrpc: "2.0", id: crypto.randomUUID(), method, params }),
  });
  const newSid = res.headers.get("Mcp-Session-Id") ?? sid;
  const ct = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}: ${text.slice(0, 200)}`);
  const data = ct.includes("text/event-stream") ? parseSSE(text) : JSON.parse(text);
  return { data, sid: newSid };
}

async function searchViaMcp(body: SearchBody): Promise<PrecedentDecision[]> {
  try {
    const init = await mcpRpc("initialize", {
      protocolVersion: "2024-11-05", capabilities: {},
      clientInfo: { name: "lovable-search-precedents", version: "1.0.0" },
    });
    const sid = init.sid ?? undefined;
    try {
      await fetch(YARGIMCP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...(sid ? { "Mcp-Session-Id": sid } : {}) },
        body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }),
      });
    } catch { /* notification */ }

    const courtMap: Record<string, string> = {
      yargitay: "YARGITAYKARARI",
      danistay: "DANISTAYKARAR",
      bam: "ISTINAFHUKUK",
      bidm: "ISTINAFHUKUK",
    };
    const ct = courtMap[body.courtType ?? "all"];
    const courtTypes = ct ? [ct] : ["YARGITAYKARARI", "DANISTAYKARAR", "ISTINAFHUKUK"];
    const args: Record<string, unknown> = {
      phrase: body.query,
      court_types: courtTypes,
      pageSize: 10, pageNumber: 1,
    };
    if (body.dateFrom) args.kararTarihiStart = `${body.dateFrom}T00:00:00.000Z`;
    if (body.dateTo) args.kararTarihiEnd = `${body.dateTo}T23:59:59.999Z`;

    const call = await mcpRpc("tools/call", { name: "search_bedesten_unified", arguments: args }, sid);
    if (call.data?.error) throw new Error(call.data.error.message);
    const txt: string | undefined = call.data?.result?.content?.[0]?.text;
    if (!txt) return [];
    let parsed: any; try { parsed = JSON.parse(txt); } catch { return []; }
    const list: any[] = Array.isArray(parsed) ? parsed
      : Array.isArray(parsed.results) ? parsed.results
      : Array.isArray(parsed.decisions) ? parsed.decisions
      : Array.isArray(parsed.data) ? parsed.data : [];

    return list.slice(0, 8).map((d: any, i: number) => {
      const court = String(d.itemType ?? d.court ?? "Mahkeme");
      const birim = d.birimAdi ?? d.daire ?? "";
      const caseNum = (d.esasNo && d.kararNo) ? `${d.esasNo} E. - ${d.kararNo} K.` : (d.kararNo ?? d.esasNo ?? "—");
      const date = String(d.kararTarihi ?? d.tarih ?? "").slice(0, 10);
      const docId = d.documentId ?? d.id ?? `mcp-${i}`;
      return {
        id: `mcp-${docId}-${i}`,
        court: birim ? `${court} - ${birim}` : court,
        caseNumber: caseNum,
        date,
        subject: String(d.title ?? d.kararBasligi ?? `${court} ${birim}`).slice(0, 200),
        summary: String(d.summary ?? d.ozet ?? d.snippet ?? "Yargı MCP üzerinden gerçek karar — tam metni görüntüleyin."),
        relevanceScore: Math.max(60, 100 - i * 5),
        keywords: [],
        branch: body.legalBranch ?? "all",
        sourceUrl: ensureOfficialUrl(d.url, birim ? `${court} ${birim}` : court, caseNum),
        sourceTitle: birim ? `${court} ${birim}` : court,
      } as PrecedentDecision;
    });
  } catch (err) {
    console.warn("[search-precedents] MCP fallback:", (err as Error).message);
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const body = (await req.json()) as SearchBody;
    if (!body?.query || body.query.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: "Arama sorgusu en az 2 karakter olmalıdır" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 1) Birincil: Yargı MCP — gerçek Bedesten kararları
    const mcpDecisions = await searchViaMcp(body);
    if (mcpDecisions.length > 0) {
      return new Response(
        JSON.stringify({ decisions: mcpDecisions, sources: [], count: mcpDecisions.length, source: "yargi-mcp" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2) Yedek: Lovable AI + Google Search grounding (mevcut akış)
    const courtLabel = COURT_LABELS[body.courtType || "all"] ?? "tüm mahkemeler";
    const branchLabel = BRANCH_LABELS[body.legalBranch || "all"] ?? "tüm hukuk dalları";
    const dateFilter =
      body.dateFrom || body.dateTo
        ? `Tarih aralığı: ${body.dateFrom || "?"} — ${body.dateTo || "bugün"}.`
        : "";

    const userPrompt =
      body.mode === "semantic"
        ? `Aşağıdaki olay anlatımına en çok benzeyen Türk emsal kararlarını Yargıtay, Danıştay, Anayasa Mahkemesi, BAM ve mevzuat veri tabanlarından gerçek zamanlı arayarak bul. Mahkeme: ${courtLabel}. Hukuk dalı: ${branchLabel}. ${dateFilter}\n\nOLAY:\n${body.query}`
        : `Türk içtihat veri tabanlarından şu sorguya uygun gerçek emsal kararları ara: "${body.query}". Mahkeme: ${courtLabel}. Hukuk dalı: ${branchLabel}. ${dateFilter}`;

    const systemPrompt = `Sen Türk hukuku alanında uzman bir araştırma asistanısın. Görevin:
1) Google Search ile gerçek Türk emsal kararlarını (Yargıtay, Danıştay, AYM, BAM kararları) ara.
2) Tercih edilen kaynaklar: ${TRUSTED_DOMAINS.join(", ")}.
3) Her karar için: mahkeme adı, esas/karar numarası, tarih, konu, özet (2-4 cümle), anahtar kelimeler ve KAYNAK URL döndür.
4) **KAYNAK URL ZORUNLUDUR.** Her kararın "sourceUrl" alanı, kararın bulunduğu sayfanın TAM ve GERÇEK URL'si olmalıdır (https:// ile başlayan, Google arama sonucundan gelen). Eğer bir karar için doğrulanmış URL bulamıyorsan O KARARI HİÇ EKLEME. URL uydurma, kısaltma, veya placeholder kullanma.
5) Tercihen şu URL kalıplarını kullan (SADECE RESMİ KAYNAKLAR — Lexpera, Kazancı, HukukTürk gibi 3. parti veri tabanlarını ASLA kullanma):
   - Yargıtay kararları: https://karararama.yargitay.gov.tr/...
   - Danıştay kararları: https://karararama.danistay.gov.tr/...
   - AYM kararları: https://kararlarbilgibankasi.anayasa.gov.tr/...
   - UYAP Emsal: https://emsal.uyap.gov.tr/...
   - Mevzuat: https://www.mevzuat.gov.tr/...
6) UYDURMA. Sadece arama sonuçlarından gerçek kararları kullan. Bulamazsan "decisions": [] döndür.
7) Yanıtını SADECE aşağıdaki JSON şemasında ver, başka metin ekleme:

{
  "decisions": [
    {
      "court": "string (örn: Yargıtay 9. Hukuk Dairesi)",
      "caseNumber": "string (örn: 2023/12345 E., 2024/5678 K.)",
      "date": "YYYY-MM-DD",
      "subject": "string (kısa konu başlığı)",
      "summary": "string (2-4 cümle özet)",
      "keywords": ["string", "string"],
      "branch": "ceza|medeni|is|ticaret|idare|vergi|aile|icra|tuketici",
      "sourceUrl": "string (ZORUNLU — gerçek, doğrulanmış URL)",
      "sourceTitle": "string (kaynak sayfanın başlığı)"
    }
  ]
}

En fazla 8 karar döndür, alaka düzeyine göre sırala. URL'si olmayan kararı listeleme.`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [{ type: "google_search_retrieval" }],
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error("AI Gateway error", aiRes.status, errText);
      if (aiRes.status === 429) {
        return new Response(
          JSON.stringify({ error: "Çok fazla istek. Lütfen biraz bekleyin." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiRes.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI kredisi yetersiz. Lütfen workspace ayarlarından kredi ekleyin." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway failed [${aiRes.status}]: ${errText}`);
    }

    const aiJson = await aiRes.json();
    const content: string = aiJson?.choices?.[0]?.message?.content ?? "";
    const groundingMeta = aiJson?.choices?.[0]?.message?.grounding_metadata
      ?? aiJson?.choices?.[0]?.grounding_metadata
      ?? null;

    // Parse model JSON robustly (strip ```json fences if present)
    let parsed: { decisions?: any[] } = {};
    try {
      const cleaned = content
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const start = cleaned.indexOf("{");
      const end = cleaned.lastIndexOf("}");
      const jsonStr = start >= 0 && end >= 0 ? cleaned.slice(start, end + 1) : cleaned;
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      console.error("Parse error", e, content.slice(0, 500));
      parsed = { decisions: [] };
    }

    // Pull citation URLs from grounding metadata when present
    const sources: Array<{ uri: string; title?: string }> = [];
    const chunks = groundingMeta?.grounding_chunks ?? groundingMeta?.groundingChunks ?? [];
    for (const c of chunks) {
      const uri = c?.web?.uri ?? c?.web?.url;
      const title = c?.web?.title;
      if (uri) sources.push({ uri, title });
    }

    // Helpers to validate / repair URLs
    const isValidHttpUrl = (u: string | undefined): u is string => {
      if (!u) return false;
      try {
        const parsed = new URL(u);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    };

    const courtToSearchUrl = (court: string, caseNumber: string): string | undefined => {
      const q = encodeURIComponent(`${court} ${caseNumber}`.trim());
      const c = court.toLowerCase();
      if (c.includes("yargıtay") || c.includes("yargitay")) {
        return `https://karararama.yargitay.gov.tr/?aranan=${q}`;
      }
      if (c.includes("danıştay") || c.includes("danistay")) {
        return `https://karararama.danistay.gov.tr/?aranan=${q}`;
      }
      if (c.includes("anayasa")) {
        return `https://kararlarbilgibankasi.anayasa.gov.tr/?KararAra=${q}`;
      }
      // Generic Google search fallback restricted to trusted Turkish legal sources
      return `https://www.google.com/search?q=${q}+site:yargitay.gov.tr+OR+site:danistay.gov.tr+OR+site:anayasa.gov.tr`;
    };

    const tryMatchCitation = (caseNumber: string): { uri: string; title?: string } | undefined => {
      const tokens = caseNumber.match(/\d{4}\/\d+/g) ?? [];
      if (!tokens.length) return undefined;
      return sources.find((s) => tokens.some((t) => s.uri.includes(t) || (s.title ?? "").includes(t)));
    };

    const decisionsRaw: PrecedentDecision[] = (parsed.decisions ?? []).map(
      (d: any, idx: number) => {
        let url: string | undefined = isValidHttpUrl(d.sourceUrl) ? String(d.sourceUrl) : undefined;
        let title: string | undefined = d.sourceTitle ? String(d.sourceTitle) : undefined;
        const caseNum = String(d.caseNumber ?? "—");
        const court = String(d.court ?? "Bilinmeyen Mahkeme");

        // 1) Try to repair from grounding citations using esas/karar no
        if (!url) {
          const match = tryMatchCitation(caseNum);
          if (match) {
            url = match.uri;
            title = title ?? match.title;
          }
        }

        // 2) Fallback: build a deterministic search link on the relevant court portal
        if (!url) {
          url = courtToSearchUrl(court, caseNum);
          title = title ?? `${court} — ${caseNum} (resmi karar arama)`;
        }

        return {
          id: `${Date.now()}-${idx}`,
          court,
          caseNumber: caseNum,
          date: String(d.date ?? ""),
          subject: String(d.subject ?? ""),
          summary: String(d.summary ?? ""),
          relevanceScore: Math.max(40, 95 - idx * 6),
          keywords: Array.isArray(d.keywords) ? d.keywords.slice(0, 6).map(String) : [],
          branch: String(d.branch ?? body.legalBranch ?? "all"),
          sourceUrl: ensureOfficialUrl(url, court, caseNum),
          sourceTitle: title,
        };
      }
    );

    // Final filter: every decision MUST have a usable URL
    const decisions = decisionsRaw.filter((d) => isValidHttpUrl(d.sourceUrl));

    return new Response(
      JSON.stringify({ decisions, sources, count: decisions.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("search-precedents error:", msg);
    return new Response(
      JSON.stringify({ error: msg, decisions: [], sources: [] }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

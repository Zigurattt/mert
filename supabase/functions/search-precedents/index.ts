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

const TRUSTED_DOMAINS = [
  "karararama.yargitay.gov.tr",
  "karararama.danistay.gov.tr",
  "kararlarbilgibankasi.anayasa.gov.tr",
  "mevzuat.gov.tr",
  "uyap.gov.tr",
  "lexpera.com.tr",
  "kazanci.com.tr",
  "hukukturk.com",
  "barobirlik.org.tr",
];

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
5) Tercihen şu URL kalıplarını kullan:
   - Yargıtay kararları: https://karararama.yargitay.gov.tr/... (veya kararın tam metnini gösteren sayfa)
   - Danıştay kararları: https://karararama.danistay.gov.tr/...
   - AYM kararları: https://kararlarbilgibankasi.anayasa.gov.tr/...
   - Mevzuat: https://www.mevzuat.gov.tr/...
   - Lexpera, Kazancı, HukukTürk gibi veri tabanlarının doğrudan karar sayfası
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
          sourceUrl: url,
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

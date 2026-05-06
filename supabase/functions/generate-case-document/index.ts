// Otomatik dava belgesi üretim edge function
// Lovable AI Gateway → google/gemini-3-flash-preview (varsayılan)

import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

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
}

const SYSTEM_PROMPT = `Sen Türkiye'de baroya kayıtlı deneyimli bir avukat tarafından kullanılan bir hukuki belge yazma asistanısın.

KURALLAR:
- Türk hukuk mevzuatına (HMK, CMK, İİK, TMK, TBK, TCK, 4857 SK, AAÜT 2026) tam uyum.
- UYAP ve mahkeme uygulamasında kabul edilen resmi dilekçe formatı ve dili (üçüncü tekil şahıs, "müvekkil", "saygılarımla arz ederim").
- ASLA içtihat numarası, Yargıtay kararı veya mahkeme dosya numarası uydurma. Genel ilkeler ("Yargıtay yerleşik içtihadı uyarınca" gibi numara olmadan) kullanabilirsin.
- Eksik bilgi varsa [ALAN: alan_açıklaması] formatında köşeli parantez bırak — UYDURMA.
- Olayları abartma, duygusal dil kullanma; teknik ve ölçülü ol.
- Her bölüm için verilen başlığı (ALL CAPS) koru, sonra içeriği yaz.
- Çıktı düz metin (Markdown DEĞİL) — bölümler arasında bir boş satır.
- Hukuki uyarı: Bu çıktı taslaktır, avukat incelemesi ve onayı zorunludur.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI gateway not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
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
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userRes.user.id;

    // Avukat rolü doğrula
    const { data: roleData } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "lawyer",
    });
    if (!roleData) {
      return new Response(JSON.stringify({ error: "Lawyer role required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body: GenerateRequest = await req.json();

    if (!body.templateId || !body.sectionsBlueprint?.length) {
      return new Response(JSON.stringify({ error: "Invalid template payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const t0 = Date.now();

    // Bölümleri kullanıcı promptuna dönüştür
    const fieldsTxt = Object.entries(body.fieldValues)
      .map(([k, v]) => `- ${k}: ${v || "[BOŞ]"}`)
      .join("\n");

    const sectionsTxt = body.sectionsBlueprint
      .map((s, i) => {
        const expand = s.aiExpand
          ? "[Bu bölümü hukuki gerekçe ve olgulara dayanarak detaylandır]"
          : "[Şablon metnini koruyarak alanları doldur]";
        return `### Bölüm ${i + 1}: ${s.heading} ${expand}\nŞablon: ${s.body}`;
      })
      .join("\n\n");

    const userPrompt = `BELGE: ${body.templateTitle}
UZMANLIK: ${body.specialization}
KATEGORİ: ${body.templateCategory}
HUKUKİ DAYANAK: ${body.legalBasis.join(", ")}
ÜSLUP: ${body.tone || "teknik"}

ŞABLON ÖZEL TALİMAT:
${body.aiPromptHint}

TARAFLARIN VE OLAYLARIN VERİLERİ:
${fieldsTxt}

DOLDURULACAK BÖLÜMLER (sırayla, her birinin başlığını ALL CAPS olarak yaz, ardından içerik):
${sectionsTxt}

Her bölümü {{placeholder}} sözdizimi olmadan, gerçek değerlerle doldurarak yaz. Bilgi eksikse [ALAN: ...] bırak.`;

    const model = body.model || "google/gemini-3-flash-preview";

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "AI istek limiti aşıldı, lütfen birkaç saniye sonra tekrar deneyin." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "AI kredisi tükendi. Lovable AI workspace'e kredi yükleyin." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errTxt = await aiResp.text();
      console.error("AI gateway error:", aiResp.status, errTxt);
      return new Response(JSON.stringify({ error: "AI üretimi başarısız" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiResp.json();
    const content: string = aiJson.choices?.[0]?.message?.content ?? "";
    const promptTokens = aiJson.usage?.prompt_tokens ?? 0;
    const completionTokens = aiJson.usage?.completion_tokens ?? 0;
    const ms = Date.now() - t0;

    // HTML'e çevir (basit: paragrafları koru, heading'leri <h3> yap)
    const lines = content.split("\n");
    const htmlParts: string[] = [
      `<div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">`,
      `<div style="background:#FEF3C7;border:1px solid #F59E0B;padding:8px;margin-bottom:16px;font-size:10pt;">⚠ Bu belge yapay zekâ destekli taslaktır; avukat incelemesi ve onayı olmadan resmi olarak kullanılmamalıdır.</div>`,
    ];
    for (const ln of lines) {
      const trimmed = ln.trim();
      if (!trimmed) {
        htmlParts.push("<p>&nbsp;</p>");
      } else if (/^[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ\s\d.,()/-]{4,}$/.test(trimmed) && trimmed.length < 100) {
        htmlParts.push(`<h3 style="margin:16px 0 8px 0;font-size:13pt;">${escapeHtml(trimmed)}</h3>`);
      } else {
        htmlParts.push(`<p style="margin:4px 0;text-align:justify;">${escapeHtml(trimmed)}</p>`);
      }
    }
    htmlParts.push("</div>");
    const html = htmlParts.join("\n");

    // Veritabanına kaydet (lawyer_id explicit, RLS kontrol eder)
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
        content_markdown: content,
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
      // Yine de içeriği döndür
      return new Response(JSON.stringify({
        success: true,
        content,
        html,
        warning: "Veritabanına kaydedilemedi: " + saveErr.message,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({
      success: true,
      document: saved,
      content,
      html,
      stats: { promptTokens, completionTokens, ms, model },
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("generate-case-document error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

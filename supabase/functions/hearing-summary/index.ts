// Duruşma transkriptinden tek seferde özet + yapılacaklar + belge önerileri + yol haritası üretir.
// En ucuz model: google/gemini-3.1-flash-lite-preview

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface Segment { role: string; text: string; t?: number }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { segments, title } = await req.json() as { segments: Segment[]; title?: string };
    if (!Array.isArray(segments) || segments.length === 0) {
      return json({ error: "segments boş olamaz" }, 400);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json({ error: "LOVABLE_API_KEY tanımlı değil" }, 500);

    const transcript = segments
      .map((s) => `[${s.role}] ${s.text}`)
      .join("\n")
      .slice(0, 18000); // güvenlik amaçlı kırp

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-lite-preview",
        messages: [
          {
            role: "system",
            content:
              "Sen Türk hukukunda deneyimli, kıdemli bir asistan avukatsın. Verilen duruşma transkriptinden SADECE şu JSON şemasında çıktı üret: { \"summary\": string (3-5 cümle özet), \"action_items\": string[] (avukatın yapması gerekenler, her madde fiil ile başlasın, varsa süre belirt), \"document_suggestions\": string[] (eklenmesi/düzeltilmesi gereken belgeler), \"roadmap\": string[] (sıradaki celseye kadar adım adım yol haritası) }. Türkçe yaz. Yorum/uyarı ekleme, sadece JSON döndür.",
          },
          {
            role: "user",
            content: `Duruşma: ${title || "İsimsiz"}\n\nTranskript:\n${transcript}`,
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (aiRes.status === 429) return json({ error: "Çok fazla istek (429). Lütfen bekleyin." }, 429);
    if (aiRes.status === 402) return json({ error: "AI kredisi tükendi (402). Workspace'e kredi ekleyin." }, 402);
    if (!aiRes.ok) {
      const t = await aiRes.text();
      console.error("AI gateway error", aiRes.status, t);
      return json({ error: "AI gateway hatası" }, 500);
    }

    const data = await aiRes.json();
    const raw = data?.choices?.[0]?.message?.content || "{}";
    let parsed: any = {};
    try { parsed = JSON.parse(raw); } catch { parsed = { summary: raw }; }

    return json({
      summary: parsed.summary || "",
      action_items: Array.isArray(parsed.action_items) ? parsed.action_items : [],
      document_suggestions: Array.isArray(parsed.document_suggestions) ? parsed.document_suggestions : [],
      roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : [],
    });
  } catch (e) {
    console.error("hearing-summary error", e);
    return json({ error: e instanceof Error ? e.message : "Bilinmeyen hata" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

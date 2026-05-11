// Transkript segmentlerine konuşmacı rolü önerir. Avukat onaylayıp uygular.
// Çıktı: [{ id, suggestedRole, confidence }]

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface InSeg { id: string; text: string; t?: number; role?: string }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { segments, roles } = await req.json() as {
      segments: InSeg[];
      roles: { id: string; label: string }[];
    };
    if (!Array.isArray(segments) || segments.length === 0) return json({ error: "segments boş" }, 400);
    if (!Array.isArray(roles) || roles.length === 0) return json({ error: "roles boş" }, 400);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json({ error: "LOVABLE_API_KEY tanımlı değil" }, 500);

    const roleList = roles.map((r) => `${r.id} = ${r.label}`).join(", ");
    const compact = segments.map((s, i) => `${i + 1}|${s.id}|${(s.text || "").slice(0, 220).replace(/\s+/g, " ")}`).join("\n").slice(0, 16000);

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-lite-preview",
        messages: [
          {
            role: "system",
            content:
              `Türk duruşma transkripti analiz uzmanısın. Aşağıdaki rol listesinden bir id seçerek her segmente konuşmacı öner. Rol listesi: ${roleList}. Hâkim genelde söz verir/karar bildirir; savcı iddianame/talep okur; avukatlar "müvekkilim/sayın hâkim" der; tanık/sanık birinci tekil anlatır. SADECE şu JSON şemasında döndür: { "suggestions": [ { "id": string, "role": string, "confidence": number (0-1), "reason": string (kısa) } ] }. Tüm segmentlere bir öneri ver.`,
          },
          { role: "user", content: `Segmentler (sıra|id|metin):\n${compact}` },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (aiRes.status === 429) return json({ error: "Çok fazla istek (429)" }, 429);
    if (aiRes.status === 402) return json({ error: "AI kredisi tükendi (402)" }, 402);
    if (!aiRes.ok) return json({ error: "AI gateway hatası" }, 500);
    const data = await aiRes.json();
    const raw = data?.choices?.[0]?.message?.content || "{}";
    let parsed: any = {};
    try { parsed = JSON.parse(raw); } catch { parsed = {}; }
    const validIds = new Set(roles.map((r) => r.id));
    const suggestions = Array.isArray(parsed.suggestions)
      ? parsed.suggestions
          .filter((s: any) => s && typeof s.id === "string" && validIds.has(s.role))
          .map((s: any) => ({
            id: s.id,
            role: s.role,
            confidence: typeof s.confidence === "number" ? Math.max(0, Math.min(1, s.confidence)) : 0.5,
            reason: typeof s.reason === "string" ? s.reason.slice(0, 120) : "",
          }))
      : [];
    return json({ suggestions });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Bilinmeyen hata" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

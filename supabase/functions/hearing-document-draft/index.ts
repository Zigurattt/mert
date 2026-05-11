// Duruşma transkriptinden belge taslağı üretir (dilekçe / duruşma tutanağı).
// Tek AI çağrısı, en ucuz model. Düz Türkçe metin döndürür (markdown başlıklar serbest).

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface Segment { role: string; text: string; t?: number }

const TYPES: Record<string, { title: string; instruction: string }> = {
  dilekce: {
    title: "Dilekçe Taslağı",
    instruction:
      "Aşağıdaki duruşma transkriptinden, davacı/sanık vekili tarafından mahkemeye sunulabilecek bir DİLEKÇE TASLAĞI hazırla. Türk hukuk yazım kurallarına uy. Bölümler: Mahkeme adı (boş bırak), Davacı/Davalı (boş bırak), Konu, Açıklamalar (transkriptten çıkardığın olgular), Hukuki Sebepler, Sonuç ve İstem, Tarih/İmza.",
  },
  durusma_tutanagi: {
    title: "Duruşma Tutanağı (Avukat İç Notu)",
    instruction:
      "Aşağıdaki transkripti resmi tutanak FORMATINDA yeniden yaz: Mahkeme/Tarih/Esas (boş bırak), Hazır Bulunanlar, Duruşma açıldı, kim ne dedi (kronolojik, üçüncü şahıs), kararlar/ara kararlar, kapanış. Bu avukatın iç notudur, mahkemenin resmi tutanağı yerine geçmediğini en altta belirt.",
  },
  ozet_rapor: {
    title: "Müvekkil Bilgilendirme Raporu",
    instruction:
      "Transkripti müvekkile gönderilecek SADE bir bilgilendirme raporuna dönüştür: Duruşmada ne oldu, ne karar çıktı, müvekkilden istenen belgeler/eylemler, sıradaki adım ve tarih.",
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { segments, title, docType } = await req.json() as {
      segments: Segment[]; title?: string; docType?: string;
    };
    if (!Array.isArray(segments) || segments.length === 0) return json({ error: "segments boş" }, 400);
    const cfg = TYPES[docType || ""] || TYPES.dilekce;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json({ error: "LOVABLE_API_KEY tanımlı değil" }, 500);

    const transcript = segments.map((s) => `[${s.role}] ${s.text}`).join("\n").slice(0, 18000);

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-lite-preview",
        messages: [
          { role: "system", content: `Sen Türk hukukunda deneyimli bir avukat asistanısın. ${cfg.instruction} SADECE belgenin metnini döndür, ön/son açıklama yazma.` },
          { role: "user", content: `Duruşma: ${title || "İsimsiz"}\n\nTranskript:\n${transcript}` },
        ],
      }),
    });
    if (aiRes.status === 429) return json({ error: "Çok fazla istek (429)" }, 429);
    if (aiRes.status === 402) return json({ error: "AI kredisi tükendi (402)" }, 402);
    if (!aiRes.ok) return json({ error: "AI gateway hatası" }, 500);
    const data = await aiRes.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || "";
    return json({ docType: docType || "dilekce", title: cfg.title, content: text });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Bilinmeyen hata" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

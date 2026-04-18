import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { caseFileId } = await req.json();
    if (!caseFileId || typeof caseFileId !== "string") {
      return json({ error: "caseFileId required" }, 400);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return json({ error: "LOVABLE_API_KEY not configured" }, 500);

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authHeader = req.headers.get("Authorization") || "";
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    // Verify caller is the lawyer for this case file
    const { data: cf, error: cfErr } = await supabase
      .from("lawyer_case_files")
      .select(
        "id,title,case_type,case_subtype,description,general_notes,progress_percentage,status,created_at",
      )
      .eq("id", caseFileId)
      .maybeSingle();
    if (cfErr || !cf) return json({ error: "Case file not found or no access" }, 404);

    const [stepsRes, notesRes, docsRes] = await Promise.all([
      supabase
        .from("case_file_steps")
        .select("title,is_completed,step_order,description")
        .eq("case_file_id", caseFileId)
        .order("step_order"),
      supabase
        .from("case_file_notes")
        .select("content,created_at")
        .eq("case_file_id", caseFileId)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("case_file_documents")
        .select("file_name,document_label,uploaded_at")
        .eq("case_file_id", caseFileId)
        .order("uploaded_at", { ascending: false })
        .limit(10),
    ]);

    const steps = stepsRes.data || [];
    const notes = notesRes.data || [];
    const docs = docsRes.data || [];

    const completedSteps = steps.filter((s: any) => s.is_completed).map((s: any) => s.title);
    const pendingSteps = steps.filter((s: any) => !s.is_completed).map((s: any) => s.title);

    const context = `
Dava Başlığı: ${cf.title}
Tür: ${cf.case_type}${cf.case_subtype ? " / " + cf.case_subtype : ""}
Durum: ${cf.status} (%${cf.progress_percentage || 0})
Açılış: ${cf.created_at}
Açıklama: ${cf.description || "—"}
Genel Notlar: ${cf.general_notes || "—"}

Tamamlanan Aşamalar (${completedSteps.length}):
${completedSteps.map((t: string) => "✓ " + t).join("\n") || "—"}

Bekleyen Aşamalar (${pendingSteps.length}):
${pendingSteps.map((t: string) => "○ " + t).join("\n") || "—"}

Son Notlar:
${notes.map((n: any) => "- " + (n.content || "").slice(0, 200)).join("\n") || "—"}

Belgeler (${docs.length}):
${docs.map((d: any) => "- " + (d.document_label || d.file_name)).join("\n") || "—"}
`.trim();

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content:
              "Sen Türk hukuk sistemini bilen bir asistan avukatsın. Verilen dava dosyasının kısa, net, 3-4 cümlelik bir özetini Türkçe yaz. Dava türünü, mevcut aşamayı ve varsa kritik bir tarih veya bekleyen aksiyonu vurgula. Yorum yapma, sadece özetle.",
          },
          { role: "user", content: context },
        ],
      }),
    });

    if (aiRes.status === 429)
      return json({ error: "Çok fazla istek (429). Lütfen biraz bekleyin." }, 429);
    if (aiRes.status === 402)
      return json({ error: "AI kredisi tükendi (402). Workspace'e kredi ekleyin." }, 402);
    if (!aiRes.ok) {
      const t = await aiRes.text();
      console.error("AI gateway error", aiRes.status, t);
      return json({ error: "AI gateway error" }, 500);
    }

    const data = await aiRes.json();
    const summary =
      data?.choices?.[0]?.message?.content || "Özet üretilemedi.";
    return json({ summary });
  } catch (e) {
    console.error("lovable-ai-summary error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

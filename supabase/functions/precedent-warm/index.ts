// precedent-warm — Popüler emsal sorgularını ön-cache'ler.
// Admin/cron tarafından çağrılır. precedentMap'teki en sık kullanılan
// queries listesini döner döner precedent-search'e atar; cache 24h dolu kalır.

import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

// Sabit "en çok kullanılan" sorgu listesi — precedentMap özetinin tohumu.
// Yeni alan eklendikçe burayı genişletmek yeterli.
const POPULAR_QUERIES: { phrase: string; court_types: string[] }[] = [
  // Aile
  { phrase: "boşanma evlilik birliği temelden sarsılma kusur", court_types: ["YARGITAYKARARI"] },
  { phrase: "velayet çocuğun üstün yararı idrak", court_types: ["YARGITAYKARARI"] },
  { phrase: "yoksulluk nafakası süresizlik TMK 175", court_types: ["YARGITAYKARARI"] },
  { phrase: "iştirak nafakası TÜFE artırım", court_types: ["YARGITAYKARARI"] },
  { phrase: "mal rejimi katkı payı edinilmiş mallara katılma", court_types: ["YARGITAYKARARI"] },
  // İş
  { phrase: "kıdem tazminatı haklı fesih işçi 4857 SK 24", court_types: ["YARGITAYKARARI"] },
  { phrase: "ihbar tazminatı bildirim süresi 4857 SK 17", court_types: ["YARGITAYKARARI"] },
  { phrase: "fazla mesai ispat iş hukuku", court_types: ["YARGITAYKARARI"] },
  { phrase: "işe iade davası 4857 SK 18 20", court_types: ["YARGITAYKARARI"] },
  { phrase: "mobbing iş yerinde psikolojik taciz tazminat", court_types: ["YARGITAYKARARI"] },
  // İcra
  { phrase: "ödeme emrine itiraz İİK 62 itirazın iptali", court_types: ["YARGITAYKARARI"] },
  { phrase: "haciz istihkak iddiası İİK 96 99", court_types: ["YARGITAYKARARI"] },
  { phrase: "kambiyo senedi takibi itiraz İİK 168", court_types: ["YARGITAYKARARI"] },
  { phrase: "iflas erteleme konkordato İİK 285", court_types: ["YARGITAYKARARI"] },
  // Ceza
  { phrase: "kasten yaralama TCK 86 ağırlaştırıcı", court_types: ["YARGITAYKARARI"] },
  { phrase: "hırsızlık TCK 141 142 nitelikli", court_types: ["YARGITAYKARARI"] },
  { phrase: "dolandırıcılık TCK 157 158 nitelikli", court_types: ["YARGITAYKARARI"] },
  { phrase: "uyuşturucu ticareti TCK 188 etkin pişmanlık", court_types: ["YARGITAYKARARI"] },
  // Tüketici
  { phrase: "ayıplı mal 6502 sayılı tüketici kanunu", court_types: ["YARGITAYKARARI"] },
  { phrase: "mesafeli satış cayma hakkı tüketici", court_types: ["YARGITAYKARARI"] },
  // Kira
  { phrase: "kira sözleşmesi tahliye TBK 350 352", court_types: ["YARGITAYKARARI"] },
  { phrase: "kira bedeli tespiti TÜFE artırım TBK 344", court_types: ["YARGITAYKARARI"] },
  // Gayrimenkul / Tapu
  { phrase: "tapu iptal tescil muris muvazaası", court_types: ["YARGITAYKARARI"] },
  { phrase: "ortaklığın giderilmesi izale-i şuyu", court_types: ["YARGITAYKARARI"] },
  // Miras
  { phrase: "tenkis davası saklı pay TMK 560", court_types: ["YARGITAYKARARI"] },
  { phrase: "mirasın reddi TMK 605 hak düşürücü süre", court_types: ["YARGITAYKARARI"] },
  // İdare
  { phrase: "idari işlemin iptali yetki şekil sebep", court_types: ["DANISTAYKARAR"] },
  { phrase: "tam yargı davası idari hizmet kusuru", court_types: ["DANISTAYKARAR"] },
  { phrase: "imar planı iptali Danıştay 6", court_types: ["DANISTAYKARAR"] },
  { phrase: "kamulaştırmasız el atma bedel tespit", court_types: ["YARGITAYKARARI", "DANISTAYKARAR"] },
  // Vergi
  { phrase: "vergi cezası ihtilafı VUK 359 kaçakçılık", court_types: ["DANISTAYKARAR"] },
  // Sağlık / Sigorta
  { phrase: "hekim hatası malpraktis tazminat", court_types: ["YARGITAYKARARI"] },
  { phrase: "trafik kazası destekten yoksun kalma SGK rücu", court_types: ["YARGITAYKARARI"] },
  // Bilişim
  { phrase: "kişisel verilerin korunması KVKK 6698 ihlal", court_types: ["YARGITAYKARARI"] },
  // Ticaret
  { phrase: "haksız rekabet TTK 54 55 tazminat", court_types: ["YARGITAYKARARI"] },
  { phrase: "şirket ortaklıktan çıkarma TTK 245", court_types: ["YARGITAYKARARI"] },
  // İnşaat
  { phrase: "arsa payı karşılığı inşaat sözleşmesi cezai şart", court_types: ["YARGITAYKARARI"] },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") || "";
    const cronHeader = req.headers.get("x-cron-secret") || "";
    const cronSecret = Deno.env.get("CRON_SECRET") || "";
    const isCron = cronSecret && cronHeader === cronSecret;
    let triggeredBy = "user";

    // Cron tetikleyici DEĞİLSE: kullanıcının admin/avukat rolü olmalı.
    if (!isCron) {
      if (!authHeader) {
        return new Response(JSON.stringify({ error: "Auth required" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const userClient = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } },
      );
      const { data: { user } } = await userClient.auth.getUser();
      if (!user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: roles } = await userClient.from("user_roles").select("role").eq("user_id", user.id);
      const allowed = (roles || []).some((r: any) => r.role === "admin" || r.role === "lawyer");
      if (!allowed) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      triggeredBy = "cron";
    }

    const body = await req.json().catch(() => ({}));
    const limit: number = Math.min(Math.max(Number(body?.limit) || POPULAR_QUERIES.length, 1), POPULAR_QUERIES.length);
    const queries = POPULAR_QUERIES.slice(0, limit);

    // Cron çağrılarında precedent-search'e service-role'la gitmek gerek (kullanıcı yok).
    const callAuth = isCron
      ? `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`
      : authHeader;
    const cacheUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/precedent-search`;

    const t_start = Date.now();
    const results: { phrase: string; ok: boolean; ms: number; error?: string }[] = [];
    for (const q of queries) {
      const t0 = Date.now();
      try {
        const r = await fetch(cacheUrl, {
          method: "POST",
          headers: { Authorization: callAuth, "Content-Type": "application/json" },
          body: JSON.stringify({ args: { phrase: q.phrase, court_types: q.court_types, pageNumber: 1 } }),
        });
        results.push({ phrase: q.phrase, ok: r.ok, ms: Date.now() - t0, error: r.ok ? undefined : `HTTP ${r.status}` });
      } catch (e) {
        results.push({ phrase: q.phrase, ok: false, ms: Date.now() - t0, error: (e as Error).message });
      }
      await new Promise((r) => setTimeout(r, 250));
    }

    const okCount = results.filter((r) => r.ok).length;
    const totalMs = Date.now() - t_start;

    // Çalıştırma raporunu service-role ile precedent_warm_runs tablosuna yaz.
    try {
      const sb = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      await sb.from("precedent_warm_runs").insert({
        triggered_by: triggeredBy,
        total: results.length,
        ok_count: okCount,
        failed_count: results.length - okCount,
        duration_ms: totalMs,
        details: results,
      });
    } catch (e) {
      console.warn("[precedent-warm] could not log run:", e);
    }

    return new Response(JSON.stringify({
      success: true,
      triggeredBy,
      total: results.length,
      ok: okCount,
      failed: results.length - okCount,
      durationMs: totalMs,
      results,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("precedent-warm error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

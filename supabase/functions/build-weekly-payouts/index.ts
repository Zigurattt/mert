// Cron-callable: builds Friday weekly payout batches for lawyers.
// Aggregates released-escrow appointments (auto_release_date in the past week)
// into one batch row per lawyer. Idempotent — already-processed items are skipped.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Optional override: { week_start: 'YYYY-MM-DD' }
    let weekStart: string | null = null;
    if (req.method === "POST") {
      try {
        const body = await req.json();
        if (body?.week_start) weekStart = body.week_start;
      } catch (_) { /* ignore */ }
    }

    const { data, error } = await admin.rpc("build_weekly_payout_batches", {
      p_week_start: weekStart,
    });

    if (error) {
      console.error("build_weekly_payout_batches error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const batches = data ?? [];
    const totalNet = batches.reduce(
      (sum: number, b: any) => sum + Number(b.net_payout_amount || 0),
      0,
    );

    await admin.from("audit_logs").insert({
      action: "weekly_payouts_built",
      resource_type: "payout_batch",
      metadata: {
        week_start: weekStart,
        batch_count: batches.length,
        total_net: totalNet,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        batches_created: batches.length,
        total_net_payout: totalNet,
        batches,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("build-weekly-payouts error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

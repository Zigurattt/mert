// Cron-callable edge function to expire urgent consultations
// past their 30-minute window without a matched lawyer.
// Schedule with pg_cron every 1 minute.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data, error } = await admin.rpc("expire_urgent_consultations");

    if (error) {
      console.error("expire_urgent_consultations error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mark eligible refunds (payment was received but no lawyer accepted)
    const { data: toRefund } = await admin
      .from("urgent_consultations")
      .select("id, grand_total, client_id")
      .eq("status", "expired")
      .eq("payment_status", "paid")
      .is("refunded_at", null);

    if (toRefund && toRefund.length > 0) {
      // Mark as refunded (actual money refund through Iyzico API can be added later;
      // for now we credit the client balance and audit-log the event)
      for (const r of toRefund) {
        await admin
          .from("urgent_consultations")
          .update({
            payment_status: "refunded",
            refunded_at: new Date().toISOString(),
            refund_reason: "30 dakika içinde uygun avukat bulunamadı",
          })
          .eq("id", r.id);

        await admin.from("payment_transactions").insert({
          client_id: r.client_id,
          amount: r.grand_total,
          transaction_type: "refund",
          status: "completed",
          description: "Acil danışmanlık iadesi (avukat bulunamadı)",
          metadata: { urgent_consultation_id: r.id, auto: true },
        });

        await admin.from("audit_logs").insert({
          action: "urgent_consultation_auto_refunded",
          resource_type: "urgent_consultation",
          resource_id: r.id,
          metadata: { amount: r.grand_total },
        });
      }
    }

    return new Response(
      JSON.stringify({ expired: data ?? 0, refunded: toRefund?.length ?? 0 }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: any) {
    console.error("urgent-consultation-expire error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

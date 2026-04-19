// Iyzico EFT webhook receiver (MOCK).
// In production, this endpoint is called by Iyzico when a bank transfer
// matching one of our reference codes is detected. For now, it can also be
// triggered manually (admin or testing) with a POST { reference_code, amount }.
//
// On success: marks the matching `eft_payment_requests` row as 'paid' AND
// propagates the 'paid' status to the underlying domain row (installment,
// case listing fee, urgent consultation, payment request).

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

    const body = await req.json();
    const { reference_code, amount, transfer_reference, sender_name, sender_iban } = body;

    if (!reference_code) {
      return new Response(JSON.stringify({ error: "reference_code required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find the matching EFT request
    const { data: eft, error: fetchError } = await admin
      .from("eft_payment_requests")
      .select("*")
      .eq("reference_code", reference_code)
      .maybeSingle();

    if (fetchError || !eft) {
      return new Response(
        JSON.stringify({ error: "Reference code not found", reference_code }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Idempotency: already processed
    if (eft.status === "paid") {
      return new Response(
        JSON.stringify({ success: true, already_paid: true, eft_id: eft.id }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Tolerance check: amounts must match within 1 TL
    if (amount && Math.abs(Number(amount) - Number(eft.amount)) > 1) {
      await admin.from("eft_payment_requests")
        .update({
          status: "amount_mismatch",
          metadata: { ...eft.metadata, received_amount: amount, expected: eft.amount },
        })
        .eq("id", eft.id);
      return new Response(
        JSON.stringify({
          error: "Amount mismatch",
          expected: eft.amount,
          received: amount,
        }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Mark EFT as paid
    await admin.from("eft_payment_requests")
      .update({
        status: "paid",
        paid_at: new Date().toISOString(),
        transfer_reference: transfer_reference ?? null,
        sender_name: sender_name ?? null,
        sender_iban: sender_iban ?? null,
      })
      .eq("id", eft.id);

    // Propagate to the underlying domain row
    const updatedAt = new Date().toISOString();
    if (eft.target_type === "installment") {
      await admin.from("installment_payments")
        .update({ status: "paid_to_pool", paid_at: updatedAt, updated_at: updatedAt })
        .eq("id", eft.target_id);
    } else if (eft.target_type === "case_listing_fee") {
      await admin.from("case_listing_fees")
        .update({ status: "paid", paid_at: updatedAt, updated_at: updatedAt })
        .eq("id", eft.target_id);
    } else if (eft.target_type === "urgent_consultation") {
      await admin.from("urgent_consultations")
        .update({ payment_status: "paid", updated_at: updatedAt })
        .eq("id", eft.target_id);
    } else if (eft.target_type === "payment_request") {
      await admin.from("client_payment_requests")
        .update({ status: "paid", paid_at: updatedAt, updated_at: updatedAt })
        .eq("id", eft.target_id);
    }

    // Audit
    await admin.from("audit_logs").insert({
      action: "eft_payment_matched",
      resource_type: "eft_payment_request",
      resource_id: eft.id,
      metadata: {
        reference_code,
        target_type: eft.target_type,
        target_id: eft.target_id,
        amount: eft.amount,
      },
    });

    // Notify client
    if (eft.user_id) {
      await admin.from("notifications").insert({
        user_id: eft.user_id,
        title: "✅ EFT Ödemeniz Onaylandı",
        message: `${reference_code} referans kodlu ödemeniz başarıyla eşleşti. (${Number(eft.amount).toLocaleString("tr-TR")} ₺)`,
        type: "eft_paid",
        related_id: eft.id,
        related_type: "eft_payment_request",
      });
    }

    return new Response(
      JSON.stringify({ success: true, eft_id: eft.id, target_type: eft.target_type }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("iyzico-eft-webhook error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

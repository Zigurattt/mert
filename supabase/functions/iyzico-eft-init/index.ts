// EFT/FAST mock checkout — generates a unique reference code + IBAN/recipient
// info for the client to use when sending a bank transfer. The webhook
// (iyzico-eft-webhook) auto-marks the matching payment as 'paid' when Iyzico
// pushes the transfer event with the same reference code.
//
// MOCK MODE: This skips the real Iyzico EFT API call. In production, replace
// the `iyzicoEftPayload` block with a real `POST /payment/iyzipos/eft/init` call.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// 12-character REF code: REF + 9 base36 chars
function generateReferenceCode(): string {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(6)))
    .map((b) => b.toString(36).padStart(2, "0"))
    .join("")
    .toUpperCase()
    .slice(0, 9);
  return `REF${random}`;
}

// Mocked recipient bank account (in production this comes from Iyzico)
const MOCK_BANK_DETAILS = {
  recipient_name: "Avukatımdan Teknoloji A.Ş.",
  iban: "TR12 0006 4000 0011 2233 4455 66",
  bank_name: "Garanti BBVA",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const {
      target_type,    // 'installment' | 'case_listing_fee' | 'urgent_consultation' | 'payment_request'
      target_id,
      amount,
      description,
    } = body;

    if (!target_type || !target_id || !amount || amount <= 0) {
      return new Response(
        JSON.stringify({ error: "Missing fields: target_type, target_id, amount" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const referenceCode = generateReferenceCode();
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(); // 48h

    // Persist the EFT request record so the webhook can match incoming transfers
    const { data: eftRequest, error: insertError } = await admin
      .from("eft_payment_requests")
      .insert({
        reference_code: referenceCode,
        user_id: user.id,
        target_type,
        target_id,
        amount: Number(amount),
        description: description ?? null,
        status: "awaiting_transfer",
        expires_at: expiresAt,
        recipient_iban: MOCK_BANK_DETAILS.iban,
        recipient_name: MOCK_BANK_DETAILS.recipient_name,
        recipient_bank: MOCK_BANK_DETAILS.bank_name,
        metadata: { mock: true, generated_at: new Date().toISOString() },
      })
      .select()
      .single();

    if (insertError) {
      console.error("EFT insert error:", insertError);
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        reference_code: referenceCode,
        amount: Number(amount),
        recipient: MOCK_BANK_DETAILS,
        expires_at: expiresAt,
        instructions:
          "Lütfen yukarıdaki IBAN'a EFT/FAST ile transferi yaparken AÇIKLAMA alanına " +
          referenceCode + " kodunu mutlaka yazın. Aksi halde ödemeniz otomatik eşlenmez.",
        eft_id: eftRequest.id,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("iyzico-eft-init error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

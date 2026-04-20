// Micro-service checkout (Phase 5B) — fixed-platform-fee services:
// CONSULTATION_BASIC (499 TL), CONSULTATION_EXPRESS (999 TL), PETITION (599 TL),
// CONTRACT_LEASE (750 TL). Creates a record + initializes Iyzico 3DS checkout.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FIXED_FEES: Record<string, number> = {
  CONSULTATION_BASIC: 499,
  CONSULTATION_EXPRESS: 999,
  PETITION: 599,
  CONTRACT_LEASE: 750,
};
const BANK_RATE = 0.025;

const IYZICO_BASE_URL = Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

function r2(n: number) { return Math.round(n * 100) / 100; }

async function iyzicoCheckoutInit(payload: any) {
  const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
  const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
  const randomKey = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const json = JSON.stringify(payload);

  const enc = new TextEncoder();
  const hmacKey = await crypto.subtle.importKey(
    "raw", enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sigBuf = await crypto.subtle.sign("HMAC", hmacKey, enc.encode(apiKey + randomKey + json));
  const signature = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));

  const res = await fetch(`${IYZICO_BASE_URL}/payment/iyzipos/checkoutform/initialize/auth/ecom`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `IYZWS apikey="${apiKey}", rndkey="${randomKey}", signature="${signature}"`,
    },
    body: json,
  });
  return await res.json();
}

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
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { lawyer_id, service_type, lawyer_net_amount, description } = body;

    if (!lawyer_id || !service_type || !FIXED_FEES[service_type] ||
        !lawyer_net_amount || lawyer_net_amount <= 0) {
      return new Response(JSON.stringify({ error: "Invalid input" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const platformFee = FIXED_FEES[service_type];
    const subtotal = r2(Number(lawyer_net_amount) + platformFee);
    const grandTotal = r2(subtotal / (1 - BANK_RATE));
    const bankFee = r2(grandTotal - subtotal);

    // Get client
    const { data: client } = await admin
      .from("clients").select("id, name, email, phone")
      .eq("user_id", user.id).maybeSingle();
    if (!client) {
      return new Response(JSON.stringify({ error: "Client profile not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate lawyer
    const { data: lawyer } = await admin
      .from("lawyers").select("id, name, approval_status")
      .eq("id", lawyer_id).maybeSingle();
    if (!lawyer || lawyer.approval_status !== "approved") {
      return new Response(JSON.stringify({ error: "Lawyer not available" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create the micro service request
    const { data: serviceReq, error: insertError } = await admin
      .from("micro_service_requests")
      .insert({
        client_id: client.id,
        lawyer_id,
        service_type,
        lawyer_net_amount: Number(lawyer_net_amount),
        platform_fee: platformFee,
        bank_fee: bankFee,
        grand_total: grandTotal,
        description: description ?? null,
        status: "pending_payment",
        payment_status: "pending",
      })
      .select()
      .single();

    if (insertError) throw insertError;

    const conversationId = serviceReq.id;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");

    const iyzicoRes = await iyzicoCheckoutInit({
      locale: "tr",
      conversationId,
      price: grandTotal.toFixed(2),
      paidPrice: grandTotal.toFixed(2),
      currency: "TRY",
      basketId: conversationId,
      paymentGroup: "PRODUCT",
      callbackUrl: `https://crlseucbcjeqpgrvlnzl.supabase.co/functions/v1/iyzico-payment-callback`,
      forceThreeDS: 1,
      buyer: {
        id: client.id,
        name: (client.name ?? "Müvekkil").split(" ")[0] ?? "Müvekkil",
        surname: (client.name ?? "").split(" ").slice(1).join(" ") || "Müvekkil",
        email: client.email ?? user.email ?? "noreply@avukatimdan.com",
        gsmNumber: client.phone ?? "+905555555555",
        identityNumber: isSandbox ? "74300864791" : "11111111111",
        registrationAddress: "Online", city: "Istanbul", country: "Turkey",
        ip: (req.headers.get("x-forwarded-for") ?? "85.34.78.112").split(",")[0].trim(),
      },
      shippingAddress: {
        contactName: client.name ?? "Müvekkil",
        city: "Istanbul", country: "Turkey", address: "Online",
      },
      billingAddress: {
        contactName: client.name ?? "Müvekkil",
        city: "Istanbul", country: "Turkey", address: "Online",
      },
      basketItems: [{
        id: serviceReq.id,
        name: `Hızlı Hizmet (${service_type})`,
        category1: "Hukuki Hizmet",
        itemType: "VIRTUAL",
        price: grandTotal.toFixed(2),
      }],
    });

    if (iyzicoRes.status !== "success") {
      console.error("Iyzico init error:", iyzicoRes);
      return new Response(JSON.stringify({ error: iyzicoRes.errorMessage ?? "Iyzico init failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await admin
      .from("micro_service_requests")
      .update({ iyzico_token: iyzicoRes.token })
      .eq("id", serviceReq.id);

    return new Response(JSON.stringify({
      success: true,
      checkout_url: iyzicoRes.paymentPageUrl,
      token: iyzicoRes.token,
      service_request_id: serviceReq.id,
      is_sandbox: isSandbox,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    console.error("micro-service-checkout error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

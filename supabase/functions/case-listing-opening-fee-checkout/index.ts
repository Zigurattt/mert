// Phase 2 — Case Listing Opening Fee (AAÜT × %5)
// Creates a draft case_listing + case_listing_fees row, then initializes
// an iyzico CheckoutForm (3DS-enabled) for the platform fee payment.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

async function iyzicoSignature(
  apiKey: string,
  secretKey: string,
  rndKey: string,
  payload: string
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(apiKey + rndKey + payload)
  );
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    /* 1 · Auth */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Yetkisiz istek." }, 401);
    }

    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: authErr,
    } = await supa.auth.getUser();
    if (authErr || !user) return json({ error: "Geçersiz oturum." }, 401);

    /* 2 · Body */
    const { case_listing_id } = await req.json();
    if (!case_listing_id) {
      return json({ error: "case_listing_id zorunludur." }, 400);
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    /* 3 · Fetch case_listing + ownership check */
    const { data: listing, error: listErr } = await admin
      .from("case_listings")
      .select("id, client_id, specialization, status, title")
      .eq("id", case_listing_id)
      .single();

    if (listErr || !listing) return json({ error: "İlan bulunamadı." }, 404);

    const { data: clientRow } = await admin
      .from("clients")
      .select("id, name, email, phone")
      .eq("user_id", user.id)
      .eq("id", listing.client_id)
      .single();

    if (!clientRow) {
      return json({ error: "Bu ilana erişim yetkiniz yok." }, 403);
    }

    if (listing.status !== "draft") {
      return json({ error: "Bu ilan için ödeme zaten alınmış veya aktif." }, 409);
    }

    /* 4 · Calculate fee server-side (cannot trust client) */
    const { data: feeData, error: feeErr } = await admin.rpc(
      "calculate_case_listing_opening_fee",
      { p_specialization: listing.specialization }
    );

    if (feeErr || !feeData || feeData.length === 0) {
      return json({ error: "Ücret hesaplanamadı." }, 500);
    }

    const aautBaseFee = Number(feeData[0].aaut_base_fee);
    const feeAmount = Number(feeData[0].fee_amount);
    const feeLabel = feeData[0].fee_label;

    /* 5 · Upsert case_listing_fees row */
    const { data: existingFee } = await admin
      .from("case_listing_fees")
      .select("id, status")
      .eq("case_listing_id", case_listing_id)
      .maybeSingle();

    let feeId: string;

    if (existingFee) {
      if (existingFee.status === "paid") {
        return json({ error: "Bu ilan için ödeme zaten alınmış." }, 409);
      }
      feeId = existingFee.id;
    } else {
      const { data: newFee, error: insErr } = await admin
        .from("case_listing_fees")
        .insert({
          case_listing_id,
          client_id: listing.client_id,
          specialization: listing.specialization,
          aaut_base_fee: aautBaseFee,
          fee_amount: feeAmount,
          fee_label: feeLabel,
          status: "pending",
          expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        })
        .select("id")
        .single();
      if (insErr || !newFee) {
        return json({ error: insErr?.message ?? "Ücret kaydı oluşturulamadı." }, 500);
      }
      feeId = newFee.id;
    }

    /* 6 · Build iyzico CheckoutForm payload */
    const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
    const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");
    const rndKey = crypto.randomUUID().replace(/-/g, "").slice(0, 8);

    const priceStr = feeAmount.toFixed(2);
    const webhookCallbackUrl =
      Deno.env.get("IYZICO_CALLBACK_URL") ??
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-payment-callback`;

    const buyerName = clientRow.name?.split(" ")[0] ?? "Müvekkil";
    const buyerSurname = clientRow.name?.split(" ").slice(1).join(" ") || "-";

    const iyzicoPayload = {
      locale: "tr",
      conversationId: `clf_${feeId}`,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: feeId,
      paymentGroup: "PRODUCT",
      callbackUrl: webhookCallbackUrl,
      enabledInstallments: [1],
      forceThreeDS: 1,
      buyer: {
        id: listing.client_id,
        name: buyerName,
        surname: buyerSurname,
        gsmNumber: clientRow.phone ?? "+905000000000",
        email: clientRow.email ?? "musteri@avukatimdan.com",
        identityNumber: isSandbox ? "74300864791" : "00000000000",
        registrationAddress: "Türkiye",
        ip: (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim(),
        city: "Istanbul",
        country: "Turkey",
      },
      shippingAddress: {
        contactName: clientRow.name ?? "Müvekkil",
        city: "Istanbul",
        country: "Turkey",
        address: "Türkiye",
      },
      billingAddress: {
        contactName: clientRow.name ?? "Müvekkil",
        city: "Istanbul",
        country: "Turkey",
        address: "Türkiye",
      },
      basketItems: [
        {
          id: feeId,
          name: feeLabel,
          category1: "Hukuk",
          itemType: "VIRTUAL",
          price: priceStr,
        },
      ],
    };

    const payloadStr = JSON.stringify(iyzicoPayload);
    const sig = await iyzicoSignature(apiKey, secretKey, rndKey, payloadStr);

    const iyzicoRes = await fetch(
      `${IYZICO_BASE_URL}/payment/iyzipos/checkoutform/initialize/auth/ecom`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `IYZWS apikey="${apiKey}", rndkey="${rndKey}", signature="${sig}"`,
        },
        body: payloadStr,
      }
    );

    const iyzicoData = await iyzicoRes.json();

    if (iyzicoData.status !== "success") {
      console.error("iyzico error:", iyzicoData);
      return json(
        {
          error: `iyzico hatası: ${iyzicoData.errorMessage ?? iyzicoData.status}`,
          iyzico_code: iyzicoData.errorCode,
        },
        502
      );
    }

    /* 7 · Save token for webhook lookup */
    await admin
      .from("case_listing_fees")
      .update({ iyzico_token: iyzicoData.token })
      .eq("id", feeId);

    /* 8 · Audit log */
    await admin.from("audit_logs").insert({
      user_id: user.id,
      action: "case_listing_fee_checkout_initiated",
      resource_type: "case_listing_fee",
      resource_id: feeId,
      metadata: {
        case_listing_id,
        amount: priceStr,
        aaut_base: aautBaseFee,
        iyzico_token: iyzicoData.token,
      },
    });

    return json({
      checkout_form_content: iyzicoData.checkoutFormContent,
      token: iyzicoData.token,
      payment_page_url: iyzicoData.paymentPageUrl,
      fee_id: feeId,
      amount: feeAmount,
      label: feeLabel,
      is_sandbox: isSandbox,
    });
  } catch (err: any) {
    console.error("case-listing-opening-fee-checkout error:", err);
    return json({ error: err.message ?? "Sunucu hatası." }, 500);
  }
});

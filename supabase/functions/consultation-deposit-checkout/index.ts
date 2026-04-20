// Mahsup Edilebilir Ön Görüşme (Deposit) — Iyzico CheckoutForm
// Avukatın önerdiği ön görüşme bedelini müvekkilden tahsil eder.
// Anlaşma sağlanırsa ilk taksite mahsup edilir, yoksa 48 saat sonra avukata serbest bırakılır.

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

    const { case_application_id } = await req.json();
    if (!case_application_id) {
      return json({ error: "case_application_id zorunludur." }, 400);
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    /* 1 · Fetch application + ownership check (client-side) */
    const { data: app, error: appErr } = await admin
      .from("case_applications")
      .select("id, case_listing_id, lawyer_id, consultation_fee_proposed, consultation_status")
      .eq("id", case_application_id)
      .single();

    if (appErr || !app) return json({ error: "Başvuru bulunamadı." }, 404);

    if (!app.consultation_fee_proposed || Number(app.consultation_fee_proposed) <= 0) {
      return json({ error: "Bu başvuru için ön görüşme bedeli önerilmemiş." }, 400);
    }

    /* 2 · Verify the requesting user owns the case_listing (is the client) */
    const { data: listing } = await admin
      .from("case_listings")
      .select("id, client_id, title, specialization")
      .eq("id", app.case_listing_id)
      .single();

    if (!listing) return json({ error: "İlan bulunamadı." }, 404);

    const { data: clientRow } = await admin
      .from("clients")
      .select("id, name, email, phone, user_id")
      .eq("user_id", user.id)
      .eq("id", listing.client_id)
      .single();

    if (!clientRow) {
      return json({ error: "Bu başvuruya ödeme yapma yetkiniz yok." }, 403);
    }

    /* 3 · Calculate fee server-side */
    const consultationAmount = Number(app.consultation_fee_proposed);
    const { data: feeData, error: feeErr } = await admin.rpc(
      "calculate_consultation_total",
      { p_consultation_amount: consultationAmount }
    );

    if (feeErr || !feeData || feeData.length === 0) {
      return json({ error: "Ücret hesaplanamadı." }, 500);
    }

    const platformFee = Number(feeData[0].platform_fee);
    const bankFee = Number(feeData[0].bank_fee);
    const grandTotal = Number(feeData[0].grand_total);
    const feeLabel = feeData[0].fee_label;

    /* 4 · Upsert consultation_deposits row */
    const { data: existingDeposit } = await admin
      .from("consultation_deposits")
      .select("id, status, payment_status")
      .eq("case_application_id", case_application_id)
      .maybeSingle();

    let depositId: string;

    if (existingDeposit) {
      if (existingDeposit.payment_status === "paid") {
        return json({ error: "Bu başvuru için ön görüşme bedeli zaten ödenmiş." }, 409);
      }
      depositId = existingDeposit.id;
      // refresh amounts in case lawyer updated proposal
      await admin
        .from("consultation_deposits")
        .update({
          consultation_amount: consultationAmount,
          platform_fee: platformFee,
          bank_fee: bankFee,
          grand_total: grandTotal,
          updated_at: new Date().toISOString(),
        })
        .eq("id", depositId);
    } else {
      const { data: newDeposit, error: insErr } = await admin
        .from("consultation_deposits")
        .insert({
          case_application_id,
          case_listing_id: app.case_listing_id,
          client_id: listing.client_id,
          lawyer_id: app.lawyer_id,
          consultation_amount: consultationAmount,
          platform_fee: platformFee,
          bank_fee: bankFee,
          grand_total: grandTotal,
          status: "proposed",
          payment_status: "pending",
        })
        .select("id")
        .single();
      if (insErr || !newDeposit) {
        return json(
          { error: insErr?.message ?? "Depozito kaydı oluşturulamadı." },
          500
        );
      }
      depositId = newDeposit.id;
    }

    /* 5 · Build iyzico CheckoutForm payload */
    const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
    const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");
    const rndKey = crypto.randomUUID().replace(/-/g, "").slice(0, 8);

    const priceStr = grandTotal.toFixed(2);
    const webhookCallbackUrl =
      Deno.env.get("IYZICO_CALLBACK_URL") ??
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-payment-callback`;

    const buyerName = clientRow.name?.split(" ")[0] ?? "Müvekkil";
    const buyerSurname = clientRow.name?.split(" ").slice(1).join(" ") || "-";

    const iyzicoPayload = {
      locale: "tr",
      conversationId: `cd_${depositId}`,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: depositId,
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
          id: depositId,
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

    /* 6 · Save token for webhook lookup */
    await admin
      .from("consultation_deposits")
      .update({
        iyzico_token: iyzicoData.token,
        payment_status: "processing",
      })
      .eq("id", depositId);

    /* 7 · Audit log */
    await admin.from("audit_logs").insert({
      user_id: user.id,
      action: "consultation_deposit_checkout_initiated",
      resource_type: "consultation_deposit",
      resource_id: depositId,
      metadata: {
        case_application_id,
        case_listing_id: app.case_listing_id,
        consultation_amount: consultationAmount,
        platform_fee: platformFee,
        grand_total: grandTotal,
        iyzico_token: iyzicoData.token,
      },
    });

    return json({
      checkout_form_content: iyzicoData.checkoutFormContent,
      token: iyzicoData.token,
      payment_page_url: iyzicoData.paymentPageUrl,
      deposit_id: depositId,
      consultation_amount: consultationAmount,
      platform_fee: platformFee,
      bank_fee: bankFee,
      grand_total: grandTotal,
      label: feeLabel,
      is_sandbox: isSandbox,
    });
  } catch (err: any) {
    console.error("consultation-deposit-checkout error:", err);
    return json({ error: err.message ?? "Sunucu hatası." }, 500);
  }
});

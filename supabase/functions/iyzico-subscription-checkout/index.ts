// Avukat aboneliği için İyzico CheckoutForm + 3DS başlatıcı.
// Server-side fiyat tablosu kullanır; client'tan asla fiyat kabul etmez.

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

// Server-side fiyat sözleşmesi (kuruş cinsinden değil, TL)
const PRICING: Record<string, { monthly: number; yearly: number; label: string }> = {
  pro: { monthly: 1490, yearly: 14900, label: "Profesyonel Avukat" },
  enterprise: { monthly: 4990, yearly: 49900, label: "Kurumsal Büro" },
};

async function iyzicoAuthHeader(
  apiKey: string,
  secretKey: string,
  rndKey: string,
  uriPath: string,
  payload: string,
): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(rndKey + uriPath + payload),
  );
  const signatureHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `IYZWSv2 ${btoa(`apiKey:${apiKey}&randomKey:${rndKey}&signature:${signatureHex}`)}`;
}

Deno.serve(async (req) => {
  const startedAt = Date.now();

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (ok: boolean, payload: Record<string, unknown> = {}) => {
    const diagnostics = {
      domain: "iyzico-subscription-checkout",
      processing_time_ms: Date.now() - startedAt,
      ...(payload.diagnostics && typeof payload.diagnostics === "object" ? payload.diagnostics as Record<string, unknown> : {}),
    };

    return new Response(JSON.stringify({ ok, ...payload, diagnostics }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  };

  try {
    /* 1 · Auth */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json(false, { error: "Yetkisiz.", diagnostics: { error_stage: "auth_header_missing" } });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return json(false, { error: "Geçersiz oturum.", diagnostics: { error_stage: "auth_user_invalid" } });
    }

    /* 2 · Body */
    const body = await req.json().catch(() => ({}));
    const planId = String(body.plan_id ?? "");
    const billingPeriod = body.billing_period === "yearly" ? "yearly" : "monthly";
    const autoRenew = !!body.auto_renew;

    if (!PRICING[planId]) {
      return json(false, { error: "Geçersiz plan.", diagnostics: { error_stage: "plan_invalid" } });
    }

    /* 3 · Lawyer profile */
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: lawyer } = await admin
      .from("lawyers")
      .select("id, name, phone")
      .eq("user_id", user.id)
      .single();

    if (!lawyer) {
      return json(false, { error: "Avukat profili bulunamadı.", diagnostics: { error_stage: "lawyer_not_found" } });
    }

    /* 4 · Pricing — server-side */
    const planDef = PRICING[planId];
    const amount = billingPeriod === "yearly" ? planDef.yearly : planDef.monthly;
    const idempotencyKey = `${lawyer.id}_${planId}_${billingPeriod}_${Date.now()}`;

    let subscriptionId: string;
    const { data: existingSubscription, error: subLookupErr } = await admin
      .from("lawyer_subscriptions")
      .select("id, plan_type, status, auto_renew, billing_period")
      .eq("lawyer_id", lawyer.id)
      .maybeSingle();

    if (subLookupErr) {
      console.error("Subscription lookup error:", subLookupErr);
      return json(false, { error: "Abonelik kaydı kontrol edilemedi.", diagnostics: { error_stage: "subscription_lookup_failed" } });
    }

    if (existingSubscription?.id) {
      subscriptionId = existingSubscription.id;
    } else {
      const { data: createdSubscription, error: subCreateErr } = await admin
        .from("lawyer_subscriptions")
        .insert({
          lawyer_id: lawyer.id,
          plan_type: "free",
          status: "active",
          auto_renew: false,
          billing_period: "monthly",
          current_period_start: new Date().toISOString(),
        } as any)
        .select("id")
        .single();

      if (subCreateErr || !createdSubscription?.id) {
        console.error("Subscription bootstrap error:", subCreateErr);
        return json(false, {
          error: "Abonelik altyapısı hazırlanamadı.",
          diagnostics: {
            error_stage: "subscription_bootstrap_failed",
            db_message: subCreateErr?.message,
            db_details: subCreateErr?.details,
            db_hint: subCreateErr?.hint,
            db_code: subCreateErr?.code,
          },
        });
      }

      subscriptionId = createdSubscription.id;
    }

    /* 5 · Create pending invoice */
    const periodStart = new Date();
    const periodEnd = new Date();
    if (billingPeriod === "yearly") {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    const { data: invoice, error: invErr } = await admin
      .from("subscription_invoices")
      .insert({
        subscription_id: subscriptionId,
        lawyer_id: lawyer.id,
        amount,
        status: "pending",
        billing_period_start: periodStart.toISOString(),
        billing_period_end: periodEnd.toISOString(),
        plan: planId,
        billing_period: billingPeriod,
        auto_renew: autoRenew,
        idempotency_key: idempotencyKey,
      } as any)
      .select()
      .single();

    if (invErr || !invoice) {
      console.error("Invoice insert error:", invErr);
      return json(false, {
        error: "Fatura kaydı oluşturulamadı.",
        diagnostics: {
          error_stage: "invoice_insert_failed",
          db_message: invErr?.message,
          db_details: invErr?.details,
          db_hint: invErr?.hint,
          db_code: invErr?.code,
        },
      });
    }

    /* 6 · Iyzico secrets */
    const apiKey = Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID");
    const secretKey = Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET");
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");

    if (!apiKey || !secretKey) {
      return json(false, { error: "İyzico anahtarları yapılandırılmamış.", diagnostics: { error_stage: "missing_keys" } });
    }

    /* 7 · Build payload */
    // İyzico ondalık formatı: trailing zeros kabul edilir ama "1490.00" güvenli
    const priceStr = Number(amount).toFixed(2);
    const callbackUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-subscription-callback`;
    const enabledInstallments = billingPeriod === "yearly" ? [1, 2, 3, 6, 9, 12] : [1];

    console.log("[iyzico-subscription-checkout] Building payload", {
      invoice_id: invoice.id,
      amount,
      priceStr,
      planId,
      billingPeriod,
    });

    const nameParts = (lawyer.name ?? "Avukat").split(" ");
    const iyzicoPayload = {
      locale: "tr",
      conversationId: invoice.id,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: invoice.id,
      paymentGroup: "SUBSCRIPTION",
      callbackUrl,
      enabledInstallments,
      forceThreeDS: 1,
      buyer: {
        id: lawyer.id,
        name: nameParts[0] ?? "Avukat",
        surname: nameParts.slice(1).join(" ") || "-",
        gsmNumber: lawyer.phone ?? "+905000000000",
        email: user.email ?? "avukat@avukatimdan.com",
        identityNumber: isSandbox ? "74300864791" : "00000000000",
        registrationAddress: "Türkiye",
        ip: (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim(),
        city: "Istanbul",
        country: "Turkey",
      },
      shippingAddress: {
        contactName: lawyer.name ?? "Avukat",
        city: "Istanbul",
        country: "Turkey",
        address: "Türkiye",
      },
      billingAddress: {
        contactName: lawyer.name ?? "Avukat",
        city: "Istanbul",
        country: "Turkey",
        address: "Türkiye",
      },
      basketItems: [{
        id: invoice.id,
        name: `${planDef.label} Aboneliği (${billingPeriod === "yearly" ? "Yıllık" : "Aylık"})`,
        category1: "SaaS",
        itemType: "VIRTUAL",
        price: priceStr,
      }],
    };

    const payloadStr = JSON.stringify(iyzicoPayload);
    const uriPath = "/payment/iyzipos/checkoutform/initialize/auth/ecom";
    const rndKey = `${Date.now()}${Math.floor(Math.random() * 1e9)}`;
    const auth = await iyzicoAuthHeader(apiKey, secretKey, rndKey, uriPath, payloadStr);

    /* 8 · Call Iyzico */
    const iyzicoRes = await fetch(`${IYZICO_BASE_URL}${uriPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth,
        "x-iyzi-rnd": rndKey,
      },
      body: payloadStr,
    });

    const iyzicoData = await iyzicoRes.json();

    console.log("[iyzico-subscription-checkout] Iyzico response", {
      status: iyzicoData.status,
      errorCode: iyzicoData.errorCode,
      errorMessage: iyzicoData.errorMessage,
      hasToken: !!iyzicoData.token,
      hasPaymentPageUrl: !!iyzicoData.paymentPageUrl,
      hasCheckoutFormContent: !!iyzicoData.checkoutFormContent,
      paymentPageUrl: iyzicoData.paymentPageUrl,
      tokenExpireTime: iyzicoData.tokenExpireTime,
    });

    if (iyzicoData.status !== "success") {
      console.error("iyzico error:", iyzicoData);
      await admin
        .from("subscription_invoices")
        .update({
          status: "failed",
          error_message: iyzicoData.errorMessage ?? "İyzico başlatma hatası",
        } as any)
        .eq("id", invoice.id);

      return json(false, {
        error: `İyzico hatası: ${iyzicoData.errorMessage ?? iyzicoData.status}`,
        iyzico_code: iyzicoData.errorCode,
        diagnostics: { error_stage: "iyzico_initialize_failed" },
      });
    }

    /* 9 · Save token */
    await admin
      .from("subscription_invoices")
      .update({ iyzico_token: iyzicoData.token } as any)
      .eq("id", invoice.id);

    return json(true, {
      invoice_id: invoice.id,
      token: iyzicoData.token,
      payment_page_url: iyzicoData.paymentPageUrl,
      checkout_form_content: iyzicoData.checkoutFormContent,
      is_sandbox: isSandbox,
      amount,
      plan: planId,
      billing_period: billingPeriod,
      subscription_id: subscriptionId,
    });
  } catch (err: any) {
    console.error("iyzico-subscription-checkout error:", err);
    return json(false, {
      error: err.message ?? "Sunucu hatası.",
      diagnostics: { error_stage: "unhandled_exception" },
    });
  }
});

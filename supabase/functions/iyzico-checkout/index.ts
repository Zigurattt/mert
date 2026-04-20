import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

/* ─── HMAC-SHA256 imza ──────────────────────────────────────────── */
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

/* ─── Main ──────────────────────────────────────────────────────── */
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
    /* 1 · Auth ─────────────────────────────────────────────────── */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Yetkisiz istek." }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !user) return json({ error: "Geçersiz oturum." }, 401);

    /* 2 · Parse body ──────────────────────────────────────────── */
    const { installment_id } = await req.json();
    if (!installment_id) {
      return json({ error: "installment_id zorunludur." }, 400);
    }

    /* 3 · Service-role client (bypasses RLS) ──────────────────── */
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    /* 4 · Fetch installment ───────────────────────────────────── */
    const { data: inst, error: instErr } = await admin
      .from("installment_payments")
      .select(
        `id, installment_number, grand_total, lawyer_net_amount,
         lawyer_gross_amount, client_platform_fee, subtotal, bank_fee,
         payment_method, status, appointment_id, client_id, payment_plan_id`
      )
      .eq("id", installment_id)
      .single();

    if (instErr || !inst) return json({ error: "Taksit bulunamadı." }, 404);

    /* 5 · Ownership check ─────────────────────────────────────── */
    const { data: clientRow } = await admin
      .from("clients")
      .select("id")
      .eq("user_id", user.id)
      .eq("id", inst.client_id)
      .single();

    if (!clientRow) {
      return json({ error: "Bu taksite erişim yetkiniz yok." }, 403);
    }

    /* 6 · Guards ──────────────────────────────────────────────── */
    if (inst.status !== "pending") {
      return json({ error: "Bu taksit zaten işlenmiş." }, 409);
    }
    if (inst.payment_method !== "credit_card") {
      return json({ error: "Bu taksit EFT yöntemiyle ödeniyor." }, 400);
    }

    /* 7 · Fetch client profile ────────────────────────────────── */
    const { data: profile } = await admin
      .from("clients")
      .select("name, email, phone")
      .eq("id", inst.client_id)
      .single();

    /* 8 · Fetch lawyer's sub-merchant key ─────────────────────── */
    const { data: appointment } = await admin
      .from("appointments")
      .select("lawyer_id")
      .eq("id", inst.appointment_id)
      .single();

    let subMerchantKey: string | null = null;
    if (appointment?.lawyer_id) {
      const { data: financialProfile } = await admin
        .from("lawyer_financial_profiles")
        .select("iyzico_sub_merchant_key")
        .eq("lawyer_id", appointment.lawyer_id)
        .single();
      subMerchantKey = financialProfile?.iyzico_sub_merchant_key ?? null;
    }

    /* 9 · Build iyzico payload ────────────────────────────────── */
    const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
    const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");
    const rndKey = crypto.randomUUID().replace(/-/g, "").slice(0, 8);

    const priceStr = inst.grand_total.toFixed(2);

    // Frontend callback URL — iyzico redirects the user here after payment
    const siteUrl =
      Deno.env.get("SITE_URL") ?? req.headers.get("origin") ?? "http://localhost:5173";

    // Server-side webhook callback (iyzico server→server)
    const webhookCallbackUrl =
      Deno.env.get("IYZICO_CALLBACK_URL") ??
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-payment-callback`;

    const buyerName = profile?.name?.split(" ")[0] ?? "Müvekkil";
    const buyerSurname = profile?.name?.split(" ").slice(1).join(" ") || "-";

    const iyzicoPayload: Record<string, unknown> = {
      locale: "tr",
      conversationId: installment_id,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: installment_id,
      paymentGroup: "PRODUCT",
      callbackUrl: webhookCallbackUrl,
      enabledInstallments: [1, 2, 3, 6, 9],
      forceThreeDS: 1,
      buyer: {
        id: inst.client_id,
        name: buyerName,
        surname: buyerSurname,
        gsmNumber: profile?.phone ?? "+905000000000",
        email: profile?.email ?? "musteri@avukatimdan.com",
        identityNumber: isSandbox ? "74300864791" : "00000000000",
        registrationAddress: "Türkiye",
        ip: (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim(),
        city: "Istanbul",
        country: "Turkey",
      },
      shippingAddress: {
        contactName: profile?.name ?? "Müvekkil",
        city: "Istanbul",
        country: "Turkey",
        address: "Türkiye",
      },
      billingAddress: {
        contactName: profile?.name ?? "Müvekkil",
        city: "Istanbul",
        country: "Turkey",
        address: "Türkiye",
      },
      basketItems: [
        {
          id: installment_id,
          name: `Hukuki Danışmanlık Taksit #${inst.installment_number}`,
          category1: "Hukuk",
          itemType: "VIRTUAL",
          price: priceStr,
          ...(subMerchantKey
            ? { subMerchantKey, subMerchantPrice: inst.lawyer_gross_amount.toFixed(2) }
            : {}),
        },
      ],
    };

    const payloadStr = JSON.stringify(iyzicoPayload);
    const sig = await iyzicoSignature(apiKey, secretKey, rndKey, payloadStr);

    /* 10 · Call iyzico API ────────────────────────────────────── */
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

    /* 11 · Save token for callback verification ───────────────── */
    await admin
      .from("installment_payments")
      .update({ transaction_id: iyzicoData.token } as any)
      .eq("id", installment_id);

    /* 12 · Audit log ──────────────────────────────────────────── */
    await admin.from("audit_logs").insert({
      user_id: user.id,
      action: "checkout_initiated",
      resource_type: "installment_payment",
      resource_id: installment_id,
      metadata: {
        amount: priceStr,
        iyzico_token: iyzicoData.token,
        sub_merchant_key: subMerchantKey ? "present" : "not_set",
      },
    });

    return json({
      checkout_form_content: iyzicoData.checkoutFormContent,
      token: iyzicoData.token,
      payment_page_url: iyzicoData.paymentPageUrl,
      is_sandbox: isSandbox,
    });
  } catch (err: any) {
    console.error("iyzico-checkout error:", err);
    return json({ error: err.message ?? "Sunucu hatası." }, 500);
  }
});

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const IYZICO_BASE_URL = Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

async function iyzicoSignature(
  apiKey: string,
  secretKey: string,
  randomKey: string,
  payload: string,
): Promise<string> {
  const raw = apiKey + randomKey + payload;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(raw));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

function randomKey(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Yetkisiz istek." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "Geçersiz oturum." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { request_id } = await req.json();
    if (!request_id) {
      return new Response(JSON.stringify({ error: "request_id zorunludur." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Fetch payment request
    const { data: pr, error: prErr } = await admin
      .from("client_payment_requests")
      .select("*")
      .eq("id", request_id)
      .single();

    if (prErr || !pr) {
      return new Response(JSON.stringify({ error: "Ödeme talebi bulunamadı." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Ownership: client must own this request
    const { data: clientRow } = await admin
      .from("clients")
      .select("id, name, email, phone")
      .eq("user_id", user.id)
      .eq("id", pr.client_id)
      .single();

    if (!clientRow) {
      return new Response(
        JSON.stringify({ error: "Bu ödeme talebine erişim yetkiniz yok." }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    if (pr.status !== "pending") {
      return new Response(
        JSON.stringify({ error: "Bu ödeme talebi artık geçerli değil." }),
        {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    if (new Date(pr.expires_at) < new Date()) {
      await admin
        .from("client_payment_requests")
        .update({ status: "expired" })
        .eq("id", request_id);
      return new Response(JSON.stringify({ error: "Ödeme talebinin süresi dolmuş." }), {
        status: 410,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
    const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");
    const rKey = randomKey();

    const priceStr = Number(pr.amount).toFixed(2);

    const callbackUrl =
      Deno.env.get("IYZICO_CALLBACK_URL") ??
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-payment-callback`;

    const iyzicoPayload = {
      locale: "tr",
      conversationId: `cpr_${request_id}`,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: request_id,
      paymentGroup: "PRODUCT",
      callbackUrl,
      enabledInstallments: [1, 2, 3, 6, 9, 12],
      forceThreeDS: 1,
      buyer: {
        id: pr.client_id,
        name: clientRow.name?.split(" ")[0] ?? "Müvekkil",
        surname: clientRow.name?.split(" ").slice(1).join(" ") || "-",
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
          id: request_id,
          name: pr.description?.slice(0, 100) || "Hukuki danışmanlık ücreti",
          category1: "Hukuk",
          itemType: "VIRTUAL",
          price: priceStr,
        },
      ],
    };

    const payloadStr = JSON.stringify(iyzicoPayload);
    const sig = await iyzicoSignature(apiKey, secretKey, rKey, payloadStr);

    const iyzicoRes = await fetch(
      `${IYZICO_BASE_URL}/payment/iyzipos/checkoutform/initialize/auth/ecom`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `IYZWS apikey="${apiKey}", rndkey="${rKey}", signature="${sig}"`,
        },
        body: payloadStr,
      },
    );

    const iyzicoData = await iyzicoRes.json();

    if (iyzicoData.status !== "success") {
      console.error("iyzico error:", iyzicoData);
      return new Response(
        JSON.stringify({
          error: `iyzico hatası: ${iyzicoData.errorMessage ?? iyzicoData.status}`,
          iyzico_code: iyzicoData.errorCode,
        }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    await admin
      .from("client_payment_requests")
      .update({ iyzico_token: iyzicoData.token })
      .eq("id", request_id);

    return new Response(
      JSON.stringify({
        checkout_form_content: iyzicoData.checkoutFormContent,
        token: iyzicoData.token,
        payment_page_url: iyzicoData.paymentPageUrl,
        is_sandbox: isSandbox,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: any) {
    console.error("quick-payment-checkout error:", err);
    return new Response(JSON.stringify({ error: err.message ?? "Sunucu hatası." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

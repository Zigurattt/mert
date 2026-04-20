import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const IYZICO_BASE_URL = Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

// ─── HMAC-SHA256 signature for iyzico ────────────────────────────
async function iyzicoSignature(
  apiKey: string,
  secretKey: string,
  randomKey: string,
  payload: string
): Promise<string> {
  const raw = apiKey + randomKey + payload;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secretKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(raw));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

function randomKey(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

// ─── Main ─────────────────────────────────────────────────────────
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    /* 1 · Auth ─────────────────────────────────────────────────── */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Yetkisiz istek." }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "Geçersiz oturum." }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = user.id;

    /* 2 · Parse body ─────────────────────────────────────────────── */
    const { installment_id, cc_installment_count } = await req.json();
    if (!installment_id) {
      return new Response(JSON.stringify({ error: "installment_id zorunludur." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const selectedInstallments = Math.min(Math.max(cc_installment_count ?? 1, 1), 12);

    /* 3 · Fetch installment from DB (service role) ──────────────── */
    // Use service role to bypass RLS for server-side validation
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: inst, error: instErr } = await admin
      .from("installment_payments")
      .select(`
        id, installment_number, grand_total, lawyer_net_amount,
        lawyer_gross_amount, client_platform_fee, subtotal, bank_fee,
        payment_method, status, appointment_id, client_id,
        appointments!inner(lawyer_net_amount, lawyer_gross_amount)
      `)
      .eq("id", installment_id)
      .single();

    if (instErr || !inst) {
      return new Response(JSON.stringify({ error: "Taksit bulunamadı." }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    /* 4 · Ownership check — verify client belongs to authenticated user ── */
    const { data: clientRow } = await admin
      .from("clients")
      .select("id")
      .eq("user_id", userId)
      .eq("id", inst.client_id)
      .single();

    if (!clientRow) {
      return new Response(JSON.stringify({ error: "Bu taksite erişim yetkiniz yok." }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    /* 5 · Guard: only pending CC installments ────────────────────── */
    if (inst.status !== "pending") {
      return new Response(JSON.stringify({ error: "Bu taksit zaten işlenmiş." }), {
        status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (inst.payment_method !== "credit_card") {
      return new Response(JSON.stringify({ error: "Bu taksit EFT yöntemiyle ödeniyor." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    /* 6 · Fetch client info for iyzico buyer object ─────────────── */
    const { data: profile } = await admin
      .from("clients")
      .select("name, email, phone")
      .eq("id", inst.client_id)
      .single();

    /* 7 · Build iyzico CheckoutFormInitialize payload ───────────── */
    const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
    const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");
    const rKey = randomKey();

    // Grand total is fetched from DB — never trusted from client
    const amountStr = (inst.grand_total * 100).toFixed(0); // iyzico uses kuruş (cents)
    const priceStr = inst.grand_total.toFixed(2);

    const callbackUrl =
      Deno.env.get("IYZICO_CALLBACK_URL") ??
      `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-payment-callback`;

    const iyzicoPayload = {
      locale: "tr",
      conversationId: installment_id,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: installment_id,
      paymentGroup: "PRODUCT",
      callbackUrl,
      enabledInstallments: [1, 2, 3, 6, 9, 12].filter((n) => n <= selectedInstallments),
      forceThreeDS: 1,
      buyer: {
        id: inst.client_id,
        name: profile?.name?.split(" ")[0] ?? "Müvekkil",
        surname: profile?.name?.split(" ").slice(1).join(" ") || "-",
        gsmNumber: profile?.phone ?? "+905000000000",
        email: profile?.email ?? "musteri@avukatimdan.com",
        // Sandbox: Iyzico's official test TC. In live, replace from KYC.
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
        },
      ],
    };

    const payloadStr = JSON.stringify(iyzicoPayload);
    const sig = await iyzicoSignature(apiKey, secretKey, rKey, payloadStr);

    /* 8 · Call iyzico API ────────────────────────────────────────── */
    const iyzicoRes = await fetch(`${IYZICO_BASE_URL}/payment/iyzipos/checkoutform/initialize/auth/ecom`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `IYZWS apikey="${apiKey}", rndkey="${rKey}", signature="${sig}"`,
      },
      body: payloadStr,
    });

    const iyzicoData = await iyzicoRes.json();

    if (iyzicoData.status !== "success") {
      console.error("iyzico error:", iyzicoData);
      return new Response(
        JSON.stringify({
          error: `iyzico hatası: ${iyzicoData.errorMessage ?? iyzicoData.status}`,
          iyzico_code: iyzicoData.errorCode,
        }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    /* 9 · Log token in DB for callback verification ─────────────── */
    await admin
      .from("installment_payments")
      .update({ 
        transaction_id: iyzicoData.token,
        selected_installment_count: selectedInstallments,
      } as any)
      .eq("id", installment_id);

    return new Response(
      JSON.stringify({
        checkout_form_content: iyzicoData.checkoutFormContent,
        token: iyzicoData.token,
        payment_page_url: iyzicoData.paymentPageUrl,
        is_sandbox: isSandbox,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("iyzico-initialize-checkout error:", err);
    return new Response(
      JSON.stringify({ error: err.message ?? "Sunucu hatası." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

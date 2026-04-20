import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const IYZICO_BASE_URL = Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";
const PLATFORM_FEE_FIXED = 999; // TBB uyumlu sabit "Hızlı Erişim ve Teknoloji Bedeli"
const BANK_FEE_RATE = 0.025;

async function iyzicoSignature(apiKey: string, secretKey: string, randomKey: string, payload: string) {
  const raw = apiKey + randomKey + payload;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(raw));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

const r2 = (n: number) => Math.round(n * 100) / 100;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Yetkisiz." }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user }, error: authErr } = await supabase.auth.getUser();
    if (authErr || !user) {
      return new Response(JSON.stringify({ error: "Geçersiz oturum." }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { specialization, description, lawyer_net_amount } = await req.json();

    if (!specialization || typeof specialization !== "string") {
      return new Response(JSON.stringify({ error: "Uzmanlık alanı zorunludur." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const lawyerNet = Number(lawyer_net_amount);
    if (!lawyerNet || lawyerNet < 1000 || lawyerNet > 50000) {
      return new Response(JSON.stringify({ error: "Avukat ücreti 1.000 - 50.000 TL arası olmalı." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: client } = await admin
      .from("clients")
      .select("id, name, email, phone")
      .eq("user_id", user.id)
      .single();

    if (!client) {
      return new Response(JSON.stringify({ error: "Müvekkil profili bulunamadı." }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Aktif acil talebi varsa engelle
    const { data: existing } = await admin
      .from("urgent_consultations")
      .select("id")
      .eq("client_id", client.id)
      .in("status", ["awaiting_payment", "broadcasting", "matched"])
      .limit(1);

    if (existing && existing.length > 0) {
      return new Response(JSON.stringify({ error: "Aktif bir acil danışmanlık talebiniz mevcut." }), {
        status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Ücret hesabı
    const subtotal = r2(lawyerNet + PLATFORM_FEE_FIXED);
    const grandTotal = r2(subtotal / (1 - BANK_FEE_RATE));
    const bankFee = r2(grandTotal - subtotal);

    // Kayıt oluştur
    const { data: urgent, error: insErr } = await admin
      .from("urgent_consultations")
      .insert({
        client_id: client.id,
        specialization,
        description: description?.slice(0, 500) ?? null,
        lawyer_net_amount: lawyerNet,
        platform_fee: PLATFORM_FEE_FIXED,
        bank_fee: bankFee,
        grand_total: grandTotal,
        status: "awaiting_payment",
        payment_status: "pending",
      })
      .select("id")
      .single();

    if (insErr || !urgent) {
      console.error("Insert error:", insErr);
      return new Response(JSON.stringify({ error: "Talep oluşturulamadı." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // İyzico checkout
    const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
    const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
    const isSandbox = IYZICO_BASE_URL.includes("sandbox");
    const rKey = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
    const priceStr = grandTotal.toFixed(2);
    const callbackUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/iyzico-payment-callback`;

    const payload = {
      locale: "tr",
      conversationId: `urgent_${urgent.id}`,
      price: priceStr,
      paidPrice: priceStr,
      currency: "TRY",
      basketId: urgent.id,
      paymentGroup: "PRODUCT",
      callbackUrl,
      enabledInstallments: [1],
      forceThreeDS: 1,
      buyer: {
        id: client.id,
        name: client.name?.split(" ")[0] ?? "Müvekkil",
        surname: client.name?.split(" ").slice(1).join(" ") || "-",
        gsmNumber: client.phone ?? "+905000000000",
        email: client.email ?? "musteri@avukatimdan.com",
        identityNumber: isSandbox ? "74300864791" : "00000000000",
        registrationAddress: "Türkiye",
        ip: (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0].trim(),
        city: "Istanbul",
        country: "Turkey",
      },
      shippingAddress: { contactName: client.name ?? "Müvekkil", city: "Istanbul", country: "Turkey", address: "Türkiye" },
      billingAddress: { contactName: client.name ?? "Müvekkil", city: "Istanbul", country: "Turkey", address: "Türkiye" },
      basketItems: [{
        id: urgent.id,
        name: "Hızlı Erişim ve Teknoloji Bedeli (Acil Danışmanlık)",
        category1: "Hukuki Yazılım Hizmeti",
        itemType: "VIRTUAL",
        price: priceStr,
      }],
    };

    const payloadStr = JSON.stringify(payload);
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
      // Talebi temizle
      await admin.from("urgent_consultations").delete().eq("id", urgent.id);
      return new Response(JSON.stringify({
        error: `Ödeme başlatılamadı: ${iyzicoData.errorMessage ?? "bilinmeyen hata"}`,
      }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    await admin
      .from("urgent_consultations")
      .update({ iyzico_token: iyzicoData.token })
      .eq("id", urgent.id);

    return new Response(JSON.stringify({
      urgent_id: urgent.id,
      checkout_form_content: iyzicoData.checkoutFormContent,
      token: iyzicoData.token,
      payment_page_url: iyzicoData.paymentPageUrl,
      grand_total: grandTotal,
      platform_fee: PLATFORM_FEE_FIXED,
      lawyer_net: lawyerNet,
      bank_fee: bankFee,
      is_sandbox: isSandbox,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (err: any) {
    console.error("urgent-consultation-checkout error:", err);
    return new Response(JSON.stringify({ error: err.message ?? "Sunucu hatası." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

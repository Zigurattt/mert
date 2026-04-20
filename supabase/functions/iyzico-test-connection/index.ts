// Iyzico API connection diagnostic — admin-only.
// Calls Iyzico's installment-info endpoint with a tiny payload to verify
// that the API key + secret + base URL are correctly configured.

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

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
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const authorization = btoa(
    `apiKey:${apiKey}&randomKey:${rndKey}&signature:${signatureHex}`,
  );

  return `IYZWSv2 ${authorization}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    /* 1 · Auth: must be admin */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Yetkisiz." }, 401);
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
    if (authErr || !user) return json({ error: "Geçersiz oturum." }, 401);

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!isAdmin) return json({ error: "Sadece admin." }, 403);

    /* 2 · Validate secrets */
    const apiKey = Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID");
    const secretKey =
      Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET");

    const isSandbox = IYZICO_BASE_URL.includes("sandbox");

    if (!apiKey || !secretKey) {
      return json({
        success: false,
        is_sandbox: isSandbox,
        base_url: IYZICO_BASE_URL,
        error: "IYZICO_API_KEY veya IYZICO_SECRET_KEY tanımlı değil.",
      });
    }

    /* 3 · Call Iyzico installment-info — minimal & cheap call */
    const rndKey = crypto.randomUUID().replace(/-/g, "");
    const uriPath = "/payment/iyzipos/installment";
    const payload = JSON.stringify({
      locale: "tr",
      conversationId: `test_${Date.now()}`,
      binNumber: "552879",
      price: "1.0",
    });
    const iyzicoAuth = await iyzicoAuthHeader(
      apiKey,
      secretKey,
      rndKey,
      uriPath,
      payload,
    );

    const res = await fetch(`${IYZICO_BASE_URL}${uriPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: iyzicoAuth,
        "x-iyzi-rnd": rndKey,
      },
      body: payload,
    });

    const data = await res.json();

    if (data.status === "success") {
      return json({
        success: true,
        is_sandbox: isSandbox,
        base_url: IYZICO_BASE_URL,
        message: isSandbox
          ? "✅ Iyzico Sandbox bağlantısı başarılı."
          : "✅ Iyzico Canlı bağlantı başarılı.",
        api_key_prefix: apiKey.slice(0, 12) + "...",
        installment_count:
          data.installmentDetails?.[0]?.installmentPrices?.length ?? 0,
      });
    }

    return json({
      success: false,
      is_sandbox: isSandbox,
      base_url: IYZICO_BASE_URL,
      error: data.errorMessage ?? data.errorCode ?? "Bilinmeyen Iyzico hatası.",
      iyzico_status: data.status,
    });
  } catch (err: any) {
    console.error("iyzico-test-connection error:", err);
    return json(
      {
        success: false,
        error: err.message ?? "Sunucu hatası.",
        base_url: IYZICO_BASE_URL,
      },
      500,
    );
  }
});

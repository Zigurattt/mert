import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

async function hashCode(code: string, pepper: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    enc.encode(`pairing:${code.toUpperCase()}`),
  );
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normalizeCode(raw: string): string {
  // Strip whitespace, dashes; uppercase; then re-format to ABC-XXXX-XXXX-XXXX
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length !== 15) return raw.toUpperCase().trim();
  const prefix = cleaned.slice(0, 3);
  const rest = cleaned.slice(3);
  return `${prefix}-${rest.slice(0, 4)}-${rest.slice(4, 8)}-${rest.slice(8, 12)}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Authorization required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const pepper =
      Deno.env.get("FIELD_ENCRYPTION_KEY") ??
      Deno.env.get("SUPABASE_JWT_SECRET") ??
      "fallback-pairing-pepper-change-me";

    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const rawCode = (body?.code ?? "") as string;
    if (!rawCode || typeof rawCode !== "string" || rawCode.length < 8 || rawCode.length > 32) {
      return new Response(
        JSON.stringify({ success: false, message: "Geçersiz kod biçimi." }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const normalized = normalizeCode(rawCode);
    if (!/^(AVK|MVK)-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(normalized)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Kod biçimi: AVK-XXXX-XXXX-XXXX veya MVK-XXXX-XXXX-XXXX",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const codeHash = await hashCode(normalized, pepper);

    const { data, error } = await supabase.rpc("redeem_pairing_code_by_hash", {
      p_code_hash: codeHash,
    });

    if (error) {
      console.error("[redeem-pairing-code] rpc error", error);
      return new Response(
        JSON.stringify({ success: false, message: "Sunucu hatası." }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const row = Array.isArray(data) ? data[0] : data;
    return new Response(
      JSON.stringify({
        success: !!row?.success,
        message: row?.message ?? "İşlem tamamlandı.",
        pairing_id: row?.pairing_id ?? null,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (e) {
    console.error("[redeem-pairing-code] exception", e);
    return new Response(
      JSON.stringify({ success: false, message: "Sunucu hatası." }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});

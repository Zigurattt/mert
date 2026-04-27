import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Crockford Base32 (no I, L, O, U) → human-friendly, no ambiguity
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function generatePlainCode(prefix: "AVK" | "MVK"): string {
  const buf = new Uint8Array(12);
  crypto.getRandomValues(buf);
  let body = "";
  for (let i = 0; i < buf.length; i++) {
    body += ALPHABET[buf[i] % 32];
  }
  // Format: AVK-XXXX-XXXX-XXXX
  return `${prefix}-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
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
    const role = body?.role as "lawyer" | "client" | undefined;
    if (role !== "lawyer" && role !== "client") {
      return new Response(JSON.stringify({ error: "Invalid role" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Try up to 5 times to avoid the (1 in ~10^17) hash collision
    let code = "";
    let prefix = "";
    let codeHash = "";
    let dbId: string | null = null;
    let lastErr: unknown = null;

    for (let i = 0; i < 5; i++) {
      code = generatePlainCode(role === "lawyer" ? "AVK" : "MVK");
      prefix = code.slice(0, 8); // e.g. "AVK-7K2Q"
      codeHash = await hashCode(code, pepper);

      const { data, error } = await supabase.rpc("upsert_pairing_code_hash", {
        p_code_hash: codeHash,
        p_code_prefix: prefix,
        p_role: role,
      });
      if (!error) {
        dbId = data as string;
        break;
      }
      lastErr = error;
      // Only retry on unique-violation
      if (!`${error.message}`.toLowerCase().includes("unique")) break;
    }

    if (!dbId) {
      console.error("[generate-pairing-code] failed", lastErr);
      return new Response(
        JSON.stringify({ error: "Failed to generate code" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        code, // Plain code returned ONCE, only here
        prefix,
        role,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (e) {
    console.error("[generate-pairing-code] exception", e);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

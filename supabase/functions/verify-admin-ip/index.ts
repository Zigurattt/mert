import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Admin IP Whitelisting Edge Function
 *
 * Validates that the requesting IP is in the allowed whitelist
 * before granting admin panel access. Also logs all access attempts.
 *
 * Whitelisted IPs are stored in the `admin_ip_whitelist` table.
 * If the table is empty, ALL IPs are allowed (initial setup mode).
 */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const headers = { ...corsHeaders, "Content-Type": "application/json" };

  try {
    /* 1 · Auth check ─────────────────────────────────────────── */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Yetkisiz istek." }), {
        status: 401, headers,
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
        status: 401, headers,
      });
    }

    /* 2 · Verify user is admin ─────────────────────────────── */
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: roleData } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!roleData) {
      return new Response(JSON.stringify({ allowed: false, reason: "not_admin" }), {
        status: 403, headers,
      });
    }

    /* 3 · Get client IP ──────────────────────────────────────── */
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-real-ip") ||
      "unknown";

    /* 4 · Check whitelist ────────────────────────────────────── */
    const { data: whitelist, error: wlErr } = await admin
      .from("admin_ip_whitelist")
      .select("ip_address, label, is_active")
      .eq("is_active", true);

    // If no whitelist entries exist, allow all (setup mode)
    const hasWhitelist = whitelist && whitelist.length > 0;

    let isAllowed = true;
    if (hasWhitelist) {
      // Check if client IP matches any whitelisted IP or CIDR
      isAllowed = whitelist.some((entry: any) => {
        const wlIp = entry.ip_address;
        // Exact match
        if (wlIp === clientIp) return true;
        // CIDR match (simple /24 support)
        if (wlIp.includes("/")) {
          const [subnet, bits] = wlIp.split("/");
          const maskBits = parseInt(bits);
          if (maskBits === 24) {
            const subnetPrefix = subnet.split(".").slice(0, 3).join(".");
            const clientPrefix = clientIp.split(".").slice(0, 3).join(".");
            return subnetPrefix === clientPrefix;
          }
          if (maskBits === 16) {
            const subnetPrefix = subnet.split(".").slice(0, 2).join(".");
            const clientPrefix = clientIp.split(".").slice(0, 2).join(".");
            return subnetPrefix === clientPrefix;
          }
        }
        return false;
      });
    }

    /* 5 · Log access attempt ─────────────────────────────────── */
    await admin.from("audit_logs").insert({
      user_id: user.id,
      action: isAllowed ? "admin_ip_access_granted" : "admin_ip_access_denied",
      resource_type: "admin_panel",
      resource_id: null,
      metadata: {
        ip_address: clientIp,
        user_agent: req.headers.get("user-agent"),
        whitelist_active: hasWhitelist,
        allowed: isAllowed,
      },
    });

    if (!isAllowed) {
      console.warn(`Admin IP access DENIED for user ${user.id} from IP ${clientIp}`);
      return new Response(
        JSON.stringify({
          allowed: false,
          reason: "ip_not_whitelisted",
          ip: clientIp,
          message: "Bu IP adresi admin paneline erişim için yetkilendirilmemiş.",
        }),
        { status: 403, headers }
      );
    }

    /* 6 · Parse body for management operations ───────────────── */
    let action = "check";
    let bodyData: any = {};
    try {
      bodyData = await req.json();
      action = bodyData.action || "check";
    } catch {
      // No body = just checking IP
    }

    // Management operations (only from allowed IPs)
    if (action === "list_whitelist") {
      const { data } = await admin
        .from("admin_ip_whitelist")
        .select("*")
        .order("created_at", { ascending: false });
      return new Response(JSON.stringify({ allowed: true, ip: clientIp, whitelist: data }), {
        status: 200, headers,
      });
    }

    if (action === "add_ip") {
      const { ip_address, label } = bodyData;
      if (!ip_address) {
        return new Response(JSON.stringify({ error: "ip_address gerekli." }), {
          status: 400, headers,
        });
      }
      const { error } = await admin.from("admin_ip_whitelist").insert({
        ip_address,
        label: label || "Manuel eklendi",
        added_by: user.id,
      });
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400, headers,
        });
      }

      await admin.from("audit_logs").insert({
        user_id: user.id,
        action: "admin_ip_added",
        resource_type: "admin_ip_whitelist",
        metadata: { ip_address, label },
      });

      return new Response(JSON.stringify({ success: true }), { status: 200, headers });
    }

    if (action === "remove_ip") {
      const { id } = bodyData;
      if (!id) {
        return new Response(JSON.stringify({ error: "id gerekli." }), {
          status: 400, headers,
        });
      }
      await admin.from("admin_ip_whitelist").update({ is_active: false }).eq("id", id);

      await admin.from("audit_logs").insert({
        user_id: user.id,
        action: "admin_ip_removed",
        resource_type: "admin_ip_whitelist",
        metadata: { whitelist_id: id },
      });

      return new Response(JSON.stringify({ success: true }), { status: 200, headers });
    }

    return new Response(
      JSON.stringify({
        allowed: true,
        ip: clientIp,
        setup_mode: !hasWhitelist,
      }),
      { status: 200, headers }
    );
  } catch (err: any) {
    console.error("verify-admin-ip error:", err);
    return new Response(
      JSON.stringify({ error: err.message ?? "Sunucu hatası." }),
      { status: 500, headers }
    );
  }
});

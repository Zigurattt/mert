// Avukat aboneliği — İyzico CheckoutForm callback handler.
// İyzico ödeme tamamlandıktan sonra `token` parametresi ile POST eder.
// Server-to-server retrieve yapar, 3DS doğrular, fatura ve aboneliği günceller,
// avukatı /lawyer-dashboard?subscription=success|failed adresine yönlendirir.

import { createClient } from "npm:@supabase/supabase-js@2";

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

const APP_BASE_URL =
  Deno.env.get("APP_BASE_URL") ??
  "https://id-preview--a9c8b66e-8bec-4bf9-bff1-a00f8bd7a218.lovable.app";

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

function redirect(status: "success" | "failed", reason?: string): Response {
  const url = new URL(`${APP_BASE_URL}/lawyer-dashboard`);
  url.searchParams.set("subscription", status);
  if (reason) url.searchParams.set("reason", reason.slice(0, 200));
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><title>Yönlendiriliyor...</title>
    <meta http-equiv="refresh" content="0; url=${url.toString()}"></head>
    <body style="font-family:system-ui;text-align:center;padding:40px">
    <p>Yönlendiriliyorsunuz... <a href="${url.toString()}">Tıklayın</a></p>
    </body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

Deno.serve(async (req) => {
  try {
    /* 1 · Token al — POST form veya query */
    let token: string | null = null;
    if (req.method === "POST") {
      const ct = req.headers.get("content-type") ?? "";
      if (ct.includes("application/x-www-form-urlencoded")) {
        const form = await req.formData();
        token = form.get("token")?.toString() ?? null;
      } else if (ct.includes("application/json")) {
        const j = await req.json().catch(() => ({}));
        token = j.token ?? null;
      }
    }
    if (!token) {
      const url = new URL(req.url);
      token = url.searchParams.get("token");
    }

    if (!token) {
      console.error("Callback: token eksik");
      return redirect("failed", "token_missing");
    }

    /* 2 · Iyzico retrieve */
    const apiKey = Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID");
    const secretKey = Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET");
    if (!apiKey || !secretKey) {
      console.error("Iyzico keys missing");
      return redirect("failed", "config_error");
    }

    const uriPath = "/payment/iyzipos/checkoutform/auth/ecom/detail";
    const retrievePayload = JSON.stringify({
      locale: "tr",
      conversationId: token,
      token,
    });
    const rndKey = `${Date.now()}${Math.floor(Math.random() * 1e9)}`;
    const auth = await iyzicoAuthHeader(apiKey, secretKey, rndKey, uriPath, retrievePayload);

    const iyzRes = await fetch(`${IYZICO_BASE_URL}${uriPath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth,
        "x-iyzi-rnd": rndKey,
      },
      body: retrievePayload,
    });
    const iyz = await iyzRes.json();
    console.log("Iyzico retrieve:", JSON.stringify(iyz).slice(0, 500));

    /* 3 · Find invoice by token */
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: invoice } = await admin
      .from("subscription_invoices")
      .select("*")
      .eq("iyzico_token", token)
      .single();

    if (!invoice) {
      console.error("Invoice not found for token", token);
      return redirect("failed", "invoice_not_found");
    }

    /* 4 · Idempotency */
    if ((invoice as any).status === "paid") {
      console.log("Invoice already paid, skipping");
      return redirect("success");
    }

    /* 5 · Verify payment */
    const paymentOk =
      iyz.status === "success" &&
      iyz.paymentStatus === "SUCCESS" &&
      (iyz.mdStatus === 1 || iyz.mdStatus === "1");

    if (!paymentOk) {
      const reason = iyz.errorMessage ?? `mdStatus=${iyz.mdStatus} paymentStatus=${iyz.paymentStatus}`;
      await admin
        .from("subscription_invoices")
        .update({
          status: "failed",
          error_message: reason,
        } as any)
        .eq("id", (invoice as any).id);
      return redirect("failed", reason);
    }

    /* 6 · Tutar uyuşmazlığı koruması */
    const dbAmount = Number((invoice as any).amount);
    const paidPrice = Number(iyz.paidPrice);
    if (Math.abs(dbAmount - paidPrice) > 0.01) {
      console.error(`Amount mismatch: db=${dbAmount} iyz=${paidPrice}`);
      await admin
        .from("subscription_invoices")
        .update({
          status: "failed",
          error_message: `Tutar uyuşmazlığı: ${dbAmount} ≠ ${paidPrice}`,
        } as any)
        .eq("id", (invoice as any).id);
      return redirect("failed", "amount_mismatch");
    }

    /* 7 · Idempotency on iyzico_payment_id */
    const iyzicoPaymentId = String(iyz.paymentId);
    const { data: dup } = await admin
      .from("subscription_invoices")
      .select("id")
      .eq("iyzico_payment_id", iyzicoPaymentId)
      .neq("id", (invoice as any).id)
      .maybeSingle();
    if (dup) {
      console.log("Duplicate iyzico_payment_id, skipping");
      return redirect("success");
    }

    /* 8 · Mark invoice paid */
    await admin
      .from("subscription_invoices")
      .update({
        status: "paid",
        iyzico_payment_id: iyzicoPaymentId,
      } as any)
      .eq("id", (invoice as any).id);

    /* 9 · Upsert lawyer_subscriptions */
    const inv = invoice as any;
    const periodStart = new Date();
    const periodEnd = new Date();
    if (inv.billing_period === "yearly") {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    await admin
      .from("lawyer_subscriptions")
      .upsert({
        id: inv.subscription_id,
        lawyer_id: inv.lawyer_id,
        plan_type: inv.plan ?? "pro",
        status: "active",
        current_period_start: periodStart.toISOString(),
        current_period_end: periodEnd.toISOString(),
        auto_renew: !!inv.auto_renew,
        last_invoice_id: inv.id,
        billing_period: inv.billing_period ?? "monthly",
        updated_at: new Date().toISOString(),
      } as any, { onConflict: "lawyer_id" });

    /* 10 · Notification */
    const { data: lawyer } = await admin
      .from("lawyers")
      .select("user_id")
      .eq("id", inv.lawyer_id)
      .single();

    if (lawyer) {
      const planLabel = inv.plan === "enterprise" ? "Kurumsal Büro" : "Profesyonel Avukat";
      await admin.from("notifications").insert({
        user_id: (lawyer as any).user_id,
        title: "✅ Aboneliğiniz Aktif",
        message: `${planLabel} paketine geçiş tamamlandı. Bitiş: ${periodEnd.toLocaleDateString("tr-TR")}`,
        type: "subscription_activated",
        related_id: inv.id,
        related_type: "subscription_invoice",
      });
    }

    return redirect("success");
  } catch (err: any) {
    console.error("iyzico-subscription-callback error:", err);
    return redirect("failed", "server_error");
  }
});

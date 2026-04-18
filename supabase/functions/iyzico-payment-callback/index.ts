import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

// ─── Main ───────────────────────────────────────────────────────
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    const apiKey = Deno.env.get("CLIENT_ID")!;
    const secretKey = Deno.env.get("CLIENT_SECRET")!;

    /* 1 · Parse callback payload ───────────────────────────────── */
    const body = await req.text();
    let callbackData: Record<string, string>;

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("form")) {
      callbackData = Object.fromEntries(new URLSearchParams(body));
    } else {
      callbackData = JSON.parse(body);
    }

    const token = callbackData.token;
    if (!token) {
      console.error("Missing token in callback");
      return new Response("Missing token", { status: 400 });
    }

    /* ── IDEMPOTENCY: Check if this token was already processed ── */
    const { data: existing } = await admin
      .from("audit_logs")
      .select("id")
      .eq("resource_type", "webhook_callback")
      .eq("resource_id", token)
      .limit(1);

    if (existing && existing.length > 0) {
      console.log("Webhook already processed for token:", token);
      // Return 200 so iyzico stops retrying
      return new Response("Already processed", { status: 200 });
    }

    // Mark this token as being processed (idempotency lock)
    await admin.from("audit_logs").insert({
      action: "webhook_received",
      resource_type: "webhook_callback",
      resource_id: token,
      metadata: { source: "iyzico", received_at: new Date().toISOString() },
    });

    /* 2 · Retrieve payment result from iyzico (server-to-server) ─ */
    const randomKey = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
    const retrievePayload = JSON.stringify({
      locale: "tr",
      conversationId: token,
      token,
    });

    const enc = new TextEncoder();
    const hmacKey = await crypto.subtle.importKey(
      "raw",
      enc.encode(secretKey),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sigBuf = await crypto.subtle.sign(
      "HMAC",
      hmacKey,
      enc.encode(apiKey + randomKey + retrievePayload)
    );
    const signature = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));

    const iyzicoRes = await fetch(
      `${IYZICO_BASE_URL}/payment/iyzipos/checkoutform/auth/ecom/detail`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `IYZWS apikey="${apiKey}", rndkey="${randomKey}", signature="${signature}"`,
        },
        body: retrievePayload,
      }
    );

    const result = await iyzicoRes.json();

    /* 3 · Find installment OR quick payment request ──────────── */
    const { data: inst } = await admin
      .from("installment_payments")
      .select("id, appointment_id, grand_total, status, client_id, payment_plan_id")
      .eq("transaction_id", token)
      .maybeSingle();

    if (!inst) {
      // Try quick payment request
      const { data: pr } = await admin
        .from("client_payment_requests")
        .select("id, amount, status, client_id, lawyer_id, description")
        .eq("iyzico_token", token)
        .maybeSingle();

      if (!pr) {
        console.error("No installment or payment request for token:", token);
        return new Response("Not found", { status: 404 });
      }

      if (pr.status !== "pending") {
        return new Response("Already processed", { status: 200 });
      }

      if (result.status === "success" && result.paymentStatus === "SUCCESS") {
        const paidAmount = parseFloat(result.paidPrice);
        const expectedAmount = Number(pr.amount);
        if (Math.abs(paidAmount - expectedAmount) > 0.02) {
          await admin.from("audit_logs").insert({
            action: "payment_amount_mismatch",
            resource_type: "client_payment_request",
            resource_id: pr.id,
            metadata: { expected: expectedAmount, paid: paidAmount, token },
          });
          return new Response("Amount mismatch", { status: 400 });
        }

        await admin
          .from("client_payment_requests")
          .update({ status: "paid", paid_at: new Date().toISOString() })
          .eq("id", pr.id);

        // Record payment_transaction (so it shows in client balance history)
        await admin.from("payment_transactions").insert({
          client_id: pr.client_id,
          amount: paidAmount,
          transaction_type: "session_payment",
          status: "completed",
          description: `Hızlı ödeme: ${pr.description}`,
          metadata: {
            payment_request_id: pr.id,
            iyzico_payment_id: result.paymentId,
            method: "credit_card",
          },
        }).catch((e) => console.error("payment_transactions insert", e));

        // Notify client + lawyer
        await admin.from("notifications").insert([
          {
            user_id: pr.client_id,
            title: "Ödeme Başarılı",
            message: `${paidAmount.toFixed(2)} TL ödemeniz başarıyla alındı.`,
            type: "payment",
          },
        ]).catch(() => {});

        console.log("Quick payment request paid:", pr.id, paidAmount);
      } else {
        console.error("Quick payment failed:", result.errorMessage);
        await admin.from("audit_logs").insert({
          action: "payment_failed",
          resource_type: "client_payment_request",
          resource_id: pr.id,
          metadata: {
            error_message: result.errorMessage,
            error_code: result.errorCode,
            token,
          },
        });
      }

      return new Response("OK", { status: 200 });
    }

    /* ── IDEMPOTENCY: Skip if already paid (double-safety) ────── */
    if (inst.status !== "pending") {
      console.log("Installment already processed:", inst.id, inst.status);
      return new Response("Already processed", { status: 200 });
    }

    if (result.status === "success" && result.paymentStatus === "SUCCESS") {
      /* 4a · Verify amount matches (anti-fraud) ────────────────── */
      const paidAmount = parseFloat(result.paidPrice);
      const expectedAmount = inst.grand_total;
      const tolerance = 0.02;

      if (Math.abs(paidAmount - expectedAmount) > tolerance) {
        console.error(
          `Amount mismatch! Expected: ${expectedAmount}, Paid: ${paidAmount}, Installment: ${inst.id}`
        );
        await admin.from("audit_logs").insert({
          action: "payment_amount_mismatch",
          resource_type: "installment_payment",
          resource_id: inst.id,
          metadata: {
            expected: expectedAmount,
            paid: paidAmount,
            iyzico_payment_id: result.paymentId,
            token,
          },
        });
        return new Response("Amount mismatch", { status: 400 });
      }

      /* 4b · Mark installment as paid ──────────────────────────── */
      await admin
        .from("installment_payments")
        .update({
          status: "paid_to_pool",
          paid_at: new Date().toISOString(),
          transaction_id: result.paymentId,
        } as any)
        .eq("id", inst.id);

      /* 5 · Check if all installments are paid ─────────────────── */
      const { data: allInst } = await admin
        .from("installment_payments")
        .select("id, status")
        .eq("payment_plan_id", inst.payment_plan_id);

      const allPaid = allInst?.every(
        (i: any) =>
          i.id === inst.id ||
          ["paid_to_pool", "transferred_to_lawyer", "eft_confirmed"].includes(i.status)
      );

      if (allPaid) {
        await admin
          .from("lawyer_payment_plans")
          .update({ status: "completed" } as any)
          .eq("id", inst.payment_plan_id);

        await admin
          .from("appointments")
          .update({
            workflow_status: "payment_completed",
            payment_status: "paid",
          })
          .eq("id", inst.appointment_id);
      } else {
        await admin
          .from("appointments")
          .update({ workflow_status: "installment_active" })
          .eq("id", inst.appointment_id);
      }

      /* 6 · Audit log ──────────────────────────────────────────── */
      await admin.from("audit_logs").insert({
        action: "payment_completed",
        resource_type: "installment_payment",
        resource_id: inst.id,
        metadata: {
          amount: paidAmount,
          iyzico_payment_id: result.paymentId,
          token,
          method: "credit_card",
        },
      });

      /* 7 · Notify client ──────────────────────────────────────── */
      await admin
        .from("notifications")
        .insert({
          user_id: inst.client_id,
          title: "Ödeme Başarılı",
          message: `Taksit ödemesi (${paidAmount.toFixed(2)} TL) başarıyla alındı.`,
          type: "payment",
        })
        .catch(() => {});

      console.log("Payment processed successfully:", inst.id, paidAmount);
    } else {
      /* 4c · Payment failed ────────────────────────────────────── */
      console.error("Payment failed:", result.errorMessage, result.errorCode);

      await admin.from("audit_logs").insert({
        action: "payment_failed",
        resource_type: "installment_payment",
        resource_id: inst.id,
        metadata: {
          error_message: result.errorMessage,
          error_code: result.errorCode,
          token,
        },
      });
    }

    return new Response("OK", { status: 200 });
  } catch (err: any) {
    console.error("iyzico-payment-callback error:", err);

    // Log unhandled errors for debugging
    await admin
      .from("audit_logs")
      .insert({
        action: "webhook_processing_error",
        resource_type: "webhook_callback",
        metadata: { error: err.message, stack: err.stack?.slice(0, 500) },
      })
      .catch(() => {});

    // Return 500 so iyzico will RETRY the webhook later
    return new Response("Internal error", { status: 500 });
  }
});

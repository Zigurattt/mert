import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

// ─── HMAC-SHA256 signature verification ─────────────────────────
async function verifyIyzicoSignature(
  apiKey: string,
  secretKey: string,
  payload: string,
  receivedSignature: string
): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secretKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(apiKey + payload));
  const expectedSig = btoa(String.fromCharCode(...new Uint8Array(sig)));
  // Constant-time comparison to prevent timing attacks
  if (expectedSig.length !== receivedSignature.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expectedSig.length; i++) {
    mismatch |= expectedSig.charCodeAt(i) ^ receivedSignature.charCodeAt(i);
  }
  return mismatch === 0;
}

// ─── Main ───────────────────────────────────────────────────────
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("CLIENT_ID")!;
    const secretKey = Deno.env.get("CLIENT_SECRET")!;

    /* 1 · Parse callback payload ───────────────────────────────── */
    const body = await req.text();
    let callbackData: Record<string, string>;

    // iyzico sends application/x-www-form-urlencoded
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

    /* 2 · Retrieve payment result from iyzico (server-to-server) ─ */
    // SECURITY: Never trust client-sent payment status.
    // Always verify with iyzico's retrieve API using the token.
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

    /* 3 · Validate payment result ──────────────────────────────── */
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find the installment that has this token stored
    const { data: inst, error: instErr } = await admin
      .from("installment_payments")
      .select("id, appointment_id, grand_total, status, client_id, payment_plan_id")
      .eq("transaction_id", token)
      .single();

    if (instErr || !inst) {
      console.error("Installment not found for token:", token, instErr);
      return new Response("Installment not found", { status: 404 });
    }

    // Prevent double processing
    if (inst.status !== "pending") {
      console.log("Installment already processed:", inst.id, inst.status);
      return new Response("Already processed", { status: 200 });
    }

    if (result.status === "success" && result.paymentStatus === "SUCCESS") {
      /* 4a · Verify amount matches (anti-fraud) ────────────────── */
      const paidAmount = parseFloat(result.paidPrice);
      const expectedAmount = inst.grand_total;
      const tolerance = 0.02; // 2 kuruş tolerance for rounding

      if (Math.abs(paidAmount - expectedAmount) > tolerance) {
        console.error(
          `Amount mismatch! Expected: ${expectedAmount}, Paid: ${paidAmount}, Installment: ${inst.id}`
        );

        // Log fraud attempt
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
        (i: any) => i.id === inst.id || ["paid_to_pool", "transferred_to_lawyer", "eft_confirmed"].includes(i.status)
      );

      if (allPaid) {
        // Mark plan as completed
        await admin
          .from("lawyer_payment_plans")
          .update({ status: "completed" } as any)
          .eq("id", inst.payment_plan_id);

        // Update appointment workflow
        await admin
          .from("appointments")
          .update({ 
            workflow_status: "payment_completed",
            payment_status: "paid",
          })
          .eq("id", inst.appointment_id);
      } else {
        // Keep installment flow active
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
      await admin.from("notifications").insert({
        user_id: inst.client_id,
        title: "Ödeme Başarılı",
        message: `Taksit ödemesi (${paidAmount.toFixed(2)} TL) başarıyla alındı.`,
        type: "payment",
      }).catch(() => {}); // Notifications table may not exist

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

    // iyzico expects 200 for successful callback processing
    return new Response("OK", { status: 200 });
  } catch (err: any) {
    console.error("iyzico-payment-callback error:", err);
    return new Response("Internal error", { status: 500 });
  }
});

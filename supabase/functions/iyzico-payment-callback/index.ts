// iyzico CheckoutForm callback handler — supports installments,
// quick payment requests, AND case_listing_fees (Phase 2).
//
// Iyzico calls this endpoint after the user completes 3DS payment.
// We retrieve the payment result server-to-server (anti-tampering)
// and update the corresponding domain row idempotently.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const IYZICO_BASE_URL =
  Deno.env.get("IYZICO_BASE_URL") ?? "https://sandbox-api.iyzipay.com";

async function retrievePaymentResult(token: string) {
  const apiKey = (Deno.env.get("IYZICO_API_KEY") ?? Deno.env.get("CLIENT_ID"))!;
  const secretKey = (Deno.env.get("IYZICO_SECRET_KEY") ?? Deno.env.get("CLIENT_SECRET"))!;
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

  const res = await fetch(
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
  return await res.json();
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    /* 1 · Parse callback payload */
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

    /* 2 · Idempotency lock */
    const { data: existing } = await admin
      .from("audit_logs")
      .select("id")
      .eq("resource_type", "webhook_callback")
      .eq("resource_id", token)
      .limit(1);

    if (existing && existing.length > 0) {
      console.log("Webhook already processed for token:", token);
      return new Response("Already processed", { status: 200 });
    }

    await admin.from("audit_logs").insert({
      action: "webhook_received",
      resource_type: "webhook_callback",
      resource_id: token,
      metadata: { source: "iyzico", received_at: new Date().toISOString() },
    });

    /* 3 · Retrieve payment result from iyzico */
    const result = await retrievePaymentResult(token);

    /* 4 · Try installment_payments first */
    const { data: inst } = await admin
      .from("installment_payments")
      .select("id, appointment_id, grand_total, status, client_id, payment_plan_id")
      .eq("transaction_id", token)
      .maybeSingle();

    if (inst) {
      if (inst.status !== "pending") {
        return new Response("Already processed", { status: 200 });
      }

      if (result.status === "success" && result.paymentStatus === "SUCCESS") {
        const paidAmount = parseFloat(result.paidPrice);
        const expectedAmount = inst.grand_total;
        if (Math.abs(paidAmount - expectedAmount) > 0.02) {
          await admin.from("audit_logs").insert({
            action: "payment_amount_mismatch",
            resource_type: "installment_payment",
            resource_id: inst.id,
            metadata: { expected: expectedAmount, paid: paidAmount, token },
          });
          return new Response("Amount mismatch", { status: 400 });
        }

        await admin
          .from("installment_payments")
          .update({
            status: "paid_to_pool",
            paid_at: new Date().toISOString(),
            transaction_id: result.paymentId,
          } as any)
          .eq("id", inst.id);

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

        await admin
          .from("notifications")
          .insert({
            user_id: inst.client_id,
            title: "Ödeme Başarılı",
            message: `Taksit ödemesi (${paidAmount.toFixed(2)} TL) başarıyla alındı.`,
            type: "payment",
          })
          .catch(() => {});
      } else {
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
    }

    /* 5 · Try case_listing_fees (Phase 2) */
    const { data: clf } = await admin
      .from("case_listing_fees")
      .select("id, case_listing_id, client_id, fee_amount, status, specialization")
      .eq("iyzico_token", token)
      .maybeSingle();

    if (clf) {
      if (clf.status === "paid") {
        return new Response("Already processed", { status: 200 });
      }

      if (result.status === "success" && result.paymentStatus === "SUCCESS") {
        const paidAmount = parseFloat(result.paidPrice);
        const expectedAmount = Number(clf.fee_amount);
        if (Math.abs(paidAmount - expectedAmount) > 0.02) {
          await admin.from("audit_logs").insert({
            action: "payment_amount_mismatch",
            resource_type: "case_listing_fee",
            resource_id: clf.id,
            metadata: { expected: expectedAmount, paid: paidAmount, token },
          });
          return new Response("Amount mismatch", { status: 400 });
        }

        // Mark fee as paid; trigger will activate the case_listing
        await admin
          .from("case_listing_fees")
          .update({
            status: "paid",
            paid_at: new Date().toISOString(),
          })
          .eq("id", clf.id);

        await admin.from("payment_transactions").insert({
          client_id: clf.client_id,
          amount: paidAmount,
          transaction_type: "deposit",
          status: "completed",
          description: `Dosya Arşivleme ve Sistem Giriş Bedeli`,
          metadata: {
            case_listing_fee_id: clf.id,
            case_listing_id: clf.case_listing_id,
            iyzico_payment_id: result.paymentId,
            method: "credit_card",
          },
        }).catch((e) => console.error("payment_transactions insert", e));

        await admin.from("notifications").insert({
          user_id: clf.client_id,
          title: "İlanınız Aktifleştirildi",
          message: `Dosya giriş bedeliniz (${paidAmount.toFixed(2)} TL) alındı. İlanınız artık avukatlarımıza açık.`,
          type: "case_listing",
        }).catch(() => {});

        await admin.from("audit_logs").insert({
          action: "case_listing_fee_paid",
          resource_type: "case_listing_fee",
          resource_id: clf.id,
          metadata: {
            amount: paidAmount,
            iyzico_payment_id: result.paymentId,
            token,
            case_listing_id: clf.case_listing_id,
          },
        });
      } else {
        await admin.from("audit_logs").insert({
          action: "payment_failed",
          resource_type: "case_listing_fee",
          resource_id: clf.id,
          metadata: {
            error_message: result.errorMessage,
            error_code: result.errorCode,
            token,
          },
        });
      }
      return new Response("OK", { status: 200 });
    }

    /* 6 · Try quick payment request */
    const { data: pr } = await admin
      .from("client_payment_requests")
      .select("id, amount, status, client_id, lawyer_id, description")
      .eq("iyzico_token", token)
      .maybeSingle();

    if (pr) {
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

        await admin.from("notifications").insert([
          {
            user_id: pr.client_id,
            title: "Ödeme Başarılı",
            message: `${paidAmount.toFixed(2)} TL ödemeniz başarıyla alındı.`,
            type: "payment",
          },
        ]).catch(() => {});
      } else {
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

    /* 7 · Try urgent_consultations (Phase 3 — 999 TL Express) */
    const { data: urg } = await admin
      .from("urgent_consultations")
      .select("id, client_id, grand_total, payment_status, status, specialization")
      .eq("iyzico_token", token)
      .maybeSingle();

    if (urg) {
      if (urg.payment_status === "paid") {
        return new Response("Already processed", { status: 200 });
      }

      if (result.status === "success" && result.paymentStatus === "SUCCESS") {
        const paidAmount = parseFloat(result.paidPrice);
        const expectedAmount = Number(urg.grand_total);
        if (Math.abs(paidAmount - expectedAmount) > 0.02) {
          await admin.from("audit_logs").insert({
            action: "payment_amount_mismatch",
            resource_type: "urgent_consultation",
            resource_id: urg.id,
            metadata: { expected: expectedAmount, paid: paidAmount, token },
          });
          return new Response("Amount mismatch", { status: 400 });
        }

        // Mark paid; trigger start_urgent_broadcast_on_paid will start the 30-min countdown
        await admin
          .from("urgent_consultations")
          .update({
            payment_status: "paid",
            paid_at: new Date().toISOString(),
          })
          .eq("id", urg.id);

        await admin.from("payment_transactions").insert({
          client_id: urg.client_id,
          amount: paidAmount,
          transaction_type: "deposit",
          status: "completed",
          description: "Hızlı Erişim ve Teknoloji Bedeli (Acil Danışmanlık)",
          metadata: {
            urgent_consultation_id: urg.id,
            iyzico_payment_id: result.paymentId,
            method: "credit_card",
          },
        }).catch((e) => console.error("payment_transactions insert", e));

        await admin.from("audit_logs").insert({
          action: "urgent_consultation_paid",
          resource_type: "urgent_consultation",
          resource_id: urg.id,
          metadata: {
            amount: paidAmount,
            iyzico_payment_id: result.paymentId,
            token,
            specialization: urg.specialization,
          },
        });
      } else {
        await admin.from("audit_logs").insert({
          action: "payment_failed",
          resource_type: "urgent_consultation",
          resource_id: urg.id,
          metadata: {
            error_message: result.errorMessage,
            error_code: result.errorCode,
            token,
          },
        });
      }
      return new Response("OK", { status: 200 });
    }

    /* 7.5 · Try consultation_deposits (Mahsup Edilebilir Ön Görüşme) */
    const { data: cd } = await admin
      .from("consultation_deposits")
      .select("id, client_id, lawyer_id, case_application_id, case_listing_id, grand_total, consultation_amount, payment_status, status")
      .eq("iyzico_token", token)
      .maybeSingle();

    if (cd) {
      if (cd.payment_status === "paid") {
        return new Response("Already processed", { status: 200 });
      }

      if (result.status === "success" && result.paymentStatus === "SUCCESS") {
        const paidAmount = parseFloat(result.paidPrice);
        const expectedAmount = Number(cd.grand_total);
        if (Math.abs(paidAmount - expectedAmount) > 0.02) {
          await admin.from("audit_logs").insert({
            action: "payment_amount_mismatch",
            resource_type: "consultation_deposit",
            resource_id: cd.id,
            metadata: { expected: expectedAmount, paid: paidAmount, token },
          });
          return new Response("Amount mismatch", { status: 400 });
        }

        await admin
          .from("consultation_deposits")
          .update({
            payment_status: "paid",
            status: "paid",
            paid_at: new Date().toISOString(),
          })
          .eq("id", cd.id);

        await admin.from("payment_transactions").insert({
          client_id: cd.client_id,
          amount: paidAmount,
          transaction_type: "deposit",
          status: "completed",
          description: "Ön Analiz ve Görüşme Bedeli (mahsup edilebilir)",
          metadata: {
            consultation_deposit_id: cd.id,
            case_application_id: cd.case_application_id,
            case_listing_id: cd.case_listing_id,
            iyzico_payment_id: result.paymentId,
            method: "credit_card",
          },
        }).catch((e) => console.error("payment_transactions insert", e));

        // Notify lawyer
        const { data: lawyer } = await admin
          .from("lawyers")
          .select("user_id")
          .eq("id", cd.lawyer_id)
          .single();

        if (lawyer) {
          await admin.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "💚 Ön Görüşme Bedeli Ödendi",
            message: `Müvekkil ön görüşme bedelini (${cd.consultation_amount} TL + platform payı) ödedi. Görüşme planlayabilirsiniz.`,
            type: "consultation_deposit_paid",
            related_id: cd.id,
            related_type: "consultation_deposit",
          }).catch(() => {});
        }

        await admin.from("notifications").insert({
          user_id: cd.client_id,
          title: "✅ Ön Görüşme Bedeli Alındı",
          message: `Ödemeniz başarıyla alındı. Anlaşma sağlanırsa ${cd.consultation_amount} TL toplam dava ücretinizden mahsup edilecektir.`,
          type: "consultation_deposit_paid",
          related_id: cd.id,
          related_type: "consultation_deposit",
        }).catch(() => {});

        await admin.from("audit_logs").insert({
          action: "consultation_deposit_paid",
          resource_type: "consultation_deposit",
          resource_id: cd.id,
          metadata: {
            amount: paidAmount,
            iyzico_payment_id: result.paymentId,
            token,
            case_application_id: cd.case_application_id,
          },
        });
      } else {
        await admin.from("audit_logs").insert({
          action: "payment_failed",
          resource_type: "consultation_deposit",
          resource_id: cd.id,
          metadata: {
            error_message: result.errorMessage,
            error_code: result.errorCode,
            token,
          },
        });
      }
      return new Response("OK", { status: 200 });
    }

    /* 8 · Try micro_service_requests (Phase 5B — fixed-fee fast services) */
    const { data: ms } = await admin
      .from("micro_service_requests")
      .select("id, client_id, lawyer_id, grand_total, payment_status, status, service_type")
      .eq("iyzico_token", token)
      .maybeSingle();

    if (ms) {
      if (ms.payment_status === "paid") {
        return new Response("Already processed", { status: 200 });
      }

      if (result.status === "success" && result.paymentStatus === "SUCCESS") {
        const paidAmount = parseFloat(result.paidPrice);
        const expectedAmount = Number(ms.grand_total);
        if (Math.abs(paidAmount - expectedAmount) > 0.02) {
          await admin.from("audit_logs").insert({
            action: "payment_amount_mismatch",
            resource_type: "micro_service_request",
            resource_id: ms.id,
            metadata: { expected: expectedAmount, paid: paidAmount, token },
          });
          return new Response("Amount mismatch", { status: 400 });
        }

        // Trigger notify_lawyer_on_micro_service_paid will fire on this update
        await admin
          .from("micro_service_requests")
          .update({ payment_status: "paid" })
          .eq("id", ms.id);

        await admin.from("payment_transactions").insert({
          client_id: ms.client_id,
          amount: paidAmount,
          transaction_type: "session_payment",
          status: "completed",
          description: `Hızlı Hizmet (${ms.service_type})`,
          metadata: {
            micro_service_id: ms.id,
            iyzico_payment_id: result.paymentId,
            method: "credit_card",
          },
        }).catch((e) => console.error("payment_transactions insert", e));

        await admin.from("audit_logs").insert({
          action: "micro_service_paid",
          resource_type: "micro_service_request",
          resource_id: ms.id,
          metadata: {
            amount: paidAmount,
            iyzico_payment_id: result.paymentId,
            token,
            service_type: ms.service_type,
            lawyer_id: ms.lawyer_id,
          },
        });
      } else {
        await admin.from("audit_logs").insert({
          action: "payment_failed",
          resource_type: "micro_service_request",
          resource_id: ms.id,
          metadata: {
            error_message: result.errorMessage,
            error_code: result.errorCode,
            token,
          },
        });
      }
      return new Response("OK", { status: 200 });
    }

    console.error("No matching record for token:", token);
    return new Response("Not found", { status: 404 });
  } catch (err: any) {
    console.error("iyzico-payment-callback error:", err);
    await admin
      .from("audit_logs")
      .insert({
        action: "webhook_processing_error",
        resource_type: "webhook_callback",
        metadata: { error: err.message, stack: err.stack?.slice(0, 500) },
      })
      .catch(() => {});
    return new Response("Internal error", { status: 500 });
  }
});

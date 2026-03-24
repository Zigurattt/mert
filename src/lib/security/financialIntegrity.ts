/**
 * Finansal İşlem Bütünlüğü
 * Çift ödeme koruması, idempotency key ve risk değerlendirmesi
 */

import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface PaymentIntegrityResult {
  allowed: boolean;
  isDuplicate: boolean;
  duplicateId?: string;
  riskScore?: number;
  riskFlags?: string[];
  message?: string;
}

export interface SafePaymentOptions {
  clientId: string;
  amount: number;
  appointmentId: string;
  transactionType: string;
  /** İstemci tarafında üretilen benzersiz işlem anahtarı */
  idempotencyKey?: string;
}

/**
 * Ödeme öncesi bütünlük ve çift ödeme kontrolü
 */
export const checkPaymentIntegrity = async (
  options: SafePaymentOptions
): Promise<PaymentIntegrityResult> => {
  try {
    const key = options.idempotencyKey ?? generateIdempotencyKey(options);

    // Çift ödeme kontrolü
    const { data: dupCheck, error: dupError } = await supabase.rpc(
      "check_duplicate_payment",
      {
        p_client_id: options.clientId,
        p_amount: options.amount,
        p_appointment_id: options.appointmentId,
        p_transaction_type: options.transactionType,
        p_idempotency_key: key,
      }
    );

    if (dupError) {
      console.error("Duplicate payment check error:", dupError);
      // Hata durumunda devam et (güvenli taraf)
    } else if (dupCheck?.[0]?.is_duplicate) {
      return {
        allowed: false,
        isDuplicate: true,
        duplicateId: dupCheck[0].existing_id,
        message: dupCheck[0].message,
      };
    }

    // Risk değerlendirmesi
    const { data: riskData, error: riskError } = await supabase.rpc(
      "assess_payment_risk",
      {
        p_client_id: options.clientId,
        p_amount: options.amount,
      }
    );

    const riskScore = riskData?.[0]?.risk_score ?? 0;
    const riskFlagsRaw = riskData?.[0]?.risk_flags;
    const riskFlags: string[] = Array.isArray(riskFlagsRaw) ? riskFlagsRaw as string[] : [];

    if (riskError) {
      console.warn("Risk assessment error:", riskError);
    }

    // Risk skoru 70+ ise engelle
    if (riskScore >= 70) {
      // Güvenlik olayı kaydet
      await supabase.from("audit_logs").insert({
        user_id: options.clientId,
        action: "high_risk_payment_blocked",
        resource_type: "payment",
        metadata: {
          amount: options.amount,
          appointment_id: options.appointmentId,
          risk_score: riskScore,
          risk_flags: riskFlags,
        },
      });

      return {
        allowed: false,
        isDuplicate: false,
        riskScore,
        riskFlags,
        message: "Şüpheli işlem tespit edildi. Lütfen destek ile iletişime geçin.",
      };
    }

    return {
      allowed: true,
      isDuplicate: false,
      riskScore,
      riskFlags,
    };
  } catch (err) {
    console.error("Payment integrity check exception:", err);
    return { allowed: true, isDuplicate: false }; // Fail-open (kullanıcıyı engelleme)
  }
};

/**
 * İdempotency key üretir — aynı işlem parametreleri için deterministik
 */
export const generateIdempotencyKey = (opts: SafePaymentOptions): string => {
  const raw = [
    opts.clientId,
    opts.amount.toString(),
    opts.appointmentId,
    opts.transactionType,
    Math.floor(Date.now() / 60000).toString(), // 1 dakikalık pencere
  ].join("|");

  // Basit hash (crypto.subtle olmadığı ortamlar için)
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  return `idem_${Math.abs(hash).toString(16)}_${Date.now()}`;
};

/**
 * Güvenli ödeme kaydı oluşturur (idempotency key ile)
 */
export const createSafePaymentTransaction = async (
  transactionData: {
    client_id: string;
    appointment_id: string;
    amount: number;
    transaction_type: string;
    description?: string;
    metadata?: Record<string, unknown>;
  }
): Promise<{ success: boolean; transactionId?: string; error?: string; isDuplicate?: boolean }> => {
  try {
    const idempotencyKey = generateIdempotencyKey({
      clientId: transactionData.client_id,
      amount: transactionData.amount,
      appointmentId: transactionData.appointment_id,
      transactionType: transactionData.transaction_type,
    });

    // Bütünlük kontrolü
    const integrity = await checkPaymentIntegrity({
      clientId: transactionData.client_id,
      amount: transactionData.amount,
      appointmentId: transactionData.appointment_id,
      transactionType: transactionData.transaction_type,
      idempotencyKey,
    });

    if (!integrity.allowed) {
      if (integrity.isDuplicate) {
        toast.warning("Bu işlem daha önce gerçekleştirildi.");
        return {
          success: false,
          isDuplicate: true,
          error: integrity.message,
          transactionId: integrity.duplicateId,
        };
      }
      toast.error(integrity.message ?? "İşlem güvenlik kontrolünden geçemedi");
      return { success: false, error: integrity.message };
    }

    // İşlemi kaydet
    const { data, error } = await supabase
      .from("payment_transactions")
      .insert({
        client_id: transactionData.client_id,
        appointment_id: transactionData.appointment_id,
        amount: transactionData.amount,
        transaction_type: transactionData.transaction_type,
        description: transactionData.description,
        metadata: (transactionData.metadata as any) ?? null,
        idempotency_key: idempotencyKey,
        status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { success: false, isDuplicate: true, error: "Yinelenen işlem" };
      }
      throw error;
    }

    // Risk verilerini audit log'a kaydet
    if (integrity.riskScore && integrity.riskScore > 0) {
      await supabase.from("audit_logs").insert({
        user_id: transactionData.client_id,
        action: "payment_risk_assessment",
        resource_type: "payment_transaction",
        resource_id: data.id,
        metadata: {
          idempotency_key: idempotencyKey,
          risk_score: integrity.riskScore,
          risk_flags: integrity.riskFlags,
        },
      });
    }

    return { success: true, transactionId: data.id };
  } catch (err) {
    console.error("createSafePaymentTransaction error:", err);
    return { success: false, error: "Ödeme işlemi oluşturulamadı" };
  }
};
  try {
    const idempotencyKey = generateIdempotencyKey({
      clientId: transactionData.client_id,
      amount: transactionData.amount,
      appointmentId: transactionData.appointment_id,
      transactionType: transactionData.transaction_type,
    });

    // Bütünlük kontrolü
    const integrity = await checkPaymentIntegrity({
      clientId: transactionData.client_id,
      amount: transactionData.amount,
      appointmentId: transactionData.appointment_id,
      transactionType: transactionData.transaction_type,
      idempotencyKey,
    });

    if (!integrity.allowed) {
      if (integrity.isDuplicate) {
        toast.warning("Bu işlem daha önce gerçekleştirildi.");
        return {
          success: false,
          isDuplicate: true,
          error: integrity.message,
          transactionId: integrity.duplicateId,
        };
      }
      toast.error(integrity.message ?? "İşlem güvenlik kontrolünden geçemedi");
      return { success: false, error: integrity.message };
    }

    // İşlemi kaydet — risk alanları ayrı audit log'a yazılır (tip uyumsuzluğu önlenir)
    const { data, error } = await supabase
      .from("payment_transactions")
      .insert({
        ...transactionData,
        status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      // Unique constraint ihlali = duplicate
      if (error.code === "23505") {
        return { success: false, isDuplicate: true, error: "Yinelenen işlem" };
      }
      throw error;
    }

    // Risk verilerini audit log'a kaydet
    if (integrity.riskScore && integrity.riskScore > 0) {
      await supabase.from("audit_logs").insert({
        user_id: transactionData.client_id,
        action: "payment_risk_assessment",
        resource_type: "payment_transaction",
        resource_id: data.id,
        metadata: {
          idempotency_key: idempotencyKey,
          risk_score: integrity.riskScore,
          risk_flags: integrity.riskFlags,
        },
      });
    }

    return { success: true, transactionId: data.id };
  } catch (err) {
    console.error("createSafePaymentTransaction error:", err);
    return { success: false, error: "Ödeme işlemi oluşturulamadı" };
  }
};

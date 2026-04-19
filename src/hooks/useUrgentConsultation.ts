import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface UrgentConsultation {
  id: string;
  client_id: string;
  specialization: string;
  description: string | null;
  lawyer_net_amount: number;
  platform_fee: number;
  bank_fee: number;
  grand_total: number;
  payment_status: string;
  status: string;
  broadcast_started_at: string | null;
  expires_at: string | null;
  matched_lawyer_id: string | null;
  matched_at: string | null;
  appointment_id: string | null;
  created_at: string;
}

/**
 * Active urgent consultation for the current client (if any).
 * Subscribes to realtime updates so the countdown / matched state stay in sync.
 */
export function useActiveUrgentConsultation(clientId: string | null) {
  const [data, setData] = useState<UrgentConsultation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clientId) {
      setData(null);
      setLoading(false);
      return;
    }

    let channel: ReturnType<typeof supabase.channel> | null = null;

    const fetchActive = async () => {
      const { data: rows } = await supabase
        .from("urgent_consultations")
        .select("*")
        .eq("client_id", clientId)
        .in("status", ["awaiting_payment", "broadcasting", "matched"])
        .order("created_at", { ascending: false })
        .limit(1);
      setData((rows?.[0] as UrgentConsultation) ?? null);
      setLoading(false);
    };

    fetchActive();

    channel = supabase
      .channel(`urgent-${clientId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "urgent_consultations", filter: `client_id=eq.${clientId}` },
        () => fetchActive(),
      )
      .subscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [clientId]);

  return { data, loading };
}

/**
 * Initiates checkout for a 999 TL urgent consultation.
 * Opens Iyzico 3DS form in a new tab on success.
 */
export async function startUrgentConsultationCheckout(input: {
  specialization: string;
  description?: string;
  lawyer_net_amount: number;
}) {
  const { data, error } = await supabase.functions.invoke("urgent-consultation-checkout", {
    body: input,
  });

  if (error) {
    toast.error(error.message ?? "Ödeme başlatılamadı.");
    return null;
  }

  if (data?.payment_page_url) {
    window.open(data.payment_page_url, "_blank", "noopener");
  }

  return data;
}

/**
 * Lawyer-side: accept an urgent broadcast atomically.
 */
export async function acceptUrgentConsultation(urgentId: string) {
  const { data, error } = await supabase.rpc("accept_urgent_consultation", {
    p_urgent_id: urgentId,
  });

  if (error) {
    toast.error(error.message);
    return false;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (row?.success) {
    toast.success(row.message ?? "Talep kabul edildi.");
    return true;
  }
  toast.error(row?.message ?? "Talep alınamadı.");
  return false;
}

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type ConsultationRequestStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "expired"
  | "withdrawn";

export interface ConsultationRequest {
  id: string;
  case_listing_id: string;
  client_id: string;
  lawyer_id: string;
  status: ConsultationRequestStatus;
  client_message: string | null;
  lawyer_response: string | null;
  created_at: string;
  responded_at: string | null;
  expires_at: string;
  // joined
  case?: {
    title: string;
    description: string;
    specialization: string;
  } | null;
  lawyer?: {
    id: string;
    name: string;
    specialization: string;
    location: string;
    profile_image?: string | null;
  } | null;
  client?: {
    id: string;
    name: string;
  } | null;
}

interface UseConsultationRequestsOptions {
  /**
   * 'client' → fetches requests created by the current client.
   * 'lawyer' → fetches requests directed at the current lawyer.
   */
  side: "client" | "lawyer";
  status?: ConsultationRequestStatus | "all";
}

export function useConsultationRequests({
  side,
  status = "all",
}: UseConsultationRequestsOptions) {
  const { user } = useAuth();
  const [items, setItems] = useState<ConsultationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from("consultation_requests")
        .select(
          `id, case_listing_id, client_id, lawyer_id, status, client_message,
           lawyer_response, created_at, responded_at, expires_at,
           case:case_listings ( title, description, specialization ),
           lawyer:lawyers ( id, name, specialization, location, profile_image ),
           client:clients ( id, name )`
        )
        .order("created_at", { ascending: false });

      if (status !== "all") {
        query = query.eq("status", status);
      }

      const { data, error: err } = await query;
      if (err) throw err;
      setItems((data ?? []) as unknown as ConsultationRequest[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user, status]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Realtime
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`consultation_requests_${side}_${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "consultation_requests" },
        () => fetchAll()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, side, fetchAll]);

  const respond = useCallback(
    async (id: string, decision: "accepted" | "declined", note?: string) => {
      const { error: err } = await supabase
        .from("consultation_requests")
        .update({
          status: decision,
          lawyer_response: note ?? null,
        })
        .eq("id", id);
      if (err) throw err;
      await fetchAll();
    },
    [fetchAll]
  );

  const withdraw = useCallback(
    async (id: string) => {
      const { error: err } = await supabase
        .from("consultation_requests")
        .update({ status: "withdrawn" })
        .eq("id", id);
      if (err) throw err;
      await fetchAll();
    },
    [fetchAll]
  );

  return { items, loading, error, refetch: fetchAll, respond, withdraw };
}

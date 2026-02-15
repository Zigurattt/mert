import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

type TableName =
  | "case_listings"
  | "case_applications"
  | "lawyers"
  | "lawyer_services"
  | "appointments"
  | "lawyer_availability"
  | "lawyer_case_files"
  | "case_file_steps"
  | "client_balances"
  | "bank_transfer_receipts"
  | "installment_payments"
  | "lawyer_payment_plans"
  | "notifications"
  | "messages"
  | "shared_documents"
  | "message_reactions";

interface UseRealtimeOptions {
  table: TableName;
  filter?: string; // e.g. "client_id=eq.xxx"
  onInsert?: (payload: any) => void;
  onUpdate?: (payload: any) => void;
  onDelete?: (payload: any) => void;
  onChange?: () => void; // simple refetch trigger
  enabled?: boolean;
}

export function useCaseRealtime({
  table,
  filter,
  onInsert,
  onUpdate,
  onDelete,
  onChange,
  enabled = true,
}: UseRealtimeOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const channelName = `${table}-${filter || "all"}-${Date.now()}`;

    const pgChangesFilter: any = {
      event: "*",
      schema: "public",
      table,
    };

    if (filter) {
      pgChangesFilter.filter = filter;
    }

    const channel = supabase
      .channel(channelName)
      .on("postgres_changes", pgChangesFilter, (payload) => {
        if (payload.eventType === "INSERT") {
          onInsert?.(payload.new);
        } else if (payload.eventType === "UPDATE") {
          onUpdate?.(payload.new);
        } else if (payload.eventType === "DELETE") {
          onDelete?.(payload.old);
        }
        onChange?.();
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [table, filter, enabled]);
}

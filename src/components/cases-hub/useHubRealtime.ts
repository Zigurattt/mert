import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isSupabaseBackend, type HubTable } from "./supabaseStorage";

/**
 * Subscribe to realtime postgres_changes on a hub table for the
 * given appointment context. Calls onChange whenever any row changes.
 *
 * Falls back to no-op when storage backend is local.
 */
export function useHubRealtime(
  table: HubTable,
  appointmentId: string | "all" | null | undefined,
  onChange: () => void,
) {
  useEffect(() => {
    if (!isSupabaseBackend()) return;

    const channelName = `hub:${table}:${appointmentId ?? "none"}:${Math.random()
      .toString(36)
      .slice(2, 8)}`;

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table,
          ...(appointmentId && appointmentId !== "all"
            ? { filter: `appointment_id=eq.${appointmentId}` }
            : {}),
        },
        () => onChange(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, appointmentId, onChange]);
}

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  consumeStoredReferralIfAny,
  getStoredReferralToken,
} from "@/lib/pairing/referral";
import { supabase } from "@/integrations/supabase/client";

interface PairingEvent {
  pairing_id: string;
  paired_at: string;
  source: "referral" | "code" | "realtime";
}

/**
 * Auto-consume any pending pairing referral token after the user lands on
 * their dashboard. Also subscribes to realtime pairing INSERT events so the
 * UI can show an instant status badge without a manual refresh.
 *
 * Returns the latest pairing event (if any) so callers can render a banner.
 */
export function usePairingAutoConsume(opts: { userId?: string | null; role: "client" | "lawyer" }) {
  const { userId, role } = opts;
  const [latestPairing, setLatestPairing] = useState<PairingEvent | null>(null);
  const [consumed, setConsumed] = useState(false);

  // 1) Consume stored ?ref token (clients only — server enforces role)
  useEffect(() => {
    if (!userId || role !== "client") return;
    if (consumed) return;
    if (!getStoredReferralToken()) return;

    let cancelled = false;
    (async () => {
      const result = await consumeStoredReferralIfAny();
      if (cancelled || !result) return;
      setConsumed(true);
      if (result.success) {
        toast.success("✅ Avukatınızla eşleştiniz", {
          description: result.message,
          duration: 6000,
        });
        if (result.pairing_id) {
          setLatestPairing({
            pairing_id: result.pairing_id,
            paired_at: new Date().toISOString(),
            source: "referral",
          });
        }
      } else {
        toast.error("Davet bağlantısı kullanılamadı", {
          description: result.message,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, role, consumed]);

  // 2) Realtime: notify when a new pairing row touches this user
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`pairing-events-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "lawyer_client_pairings",
        },
        async (payload) => {
          const row = payload.new as any;
          if (!row?.id) return;

          // Verify this pairing belongs to the current user (cheap re-fetch
          // with the user's JWT so RLS filters out unrelated rows).
          const { data } = await supabase
            .from("lawyer_client_pairings")
            .select("id, paired_at")
            .eq("id", row.id)
            .maybeSingle();

          if (!data) return;
          setLatestPairing({
            pairing_id: data.id,
            paired_at: data.paired_at,
            source: "realtime",
          });
          toast.success(
            role === "lawyer"
              ? "🤝 Yeni müvekkil panelinize eklendi"
              : "🤝 Avukatınız panelinize eklendi",
            { duration: 5000 },
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, role]);

  return { latestPairing, dismiss: () => setLatestPairing(null) };
}

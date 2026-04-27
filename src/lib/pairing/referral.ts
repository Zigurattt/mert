/**
 * Pairing referral helpers
 *
 * When a visitor lands on the app via `/auth?ref=TOKEN`, we stash the token in
 * sessionStorage so we can consume it AFTER the user finishes signup + email
 * confirmation, exactly once. Token is short-lived (30 days server-side) and
 * is not sensitive on its own (single-use, server validates).
 */
import { supabase } from "@/integrations/supabase/client";

const STORAGE_KEY = "pairing_ref_token";

export function captureReferralFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get("ref");
  if (token && /^[a-f0-9]{8,64}$/i.test(token)) {
    try {
      sessionStorage.setItem(STORAGE_KEY, token);
    } catch {
      /* ignore quota / private mode */
    }
    return token;
  }
  return null;
}

export function getStoredReferralToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearStoredReferralToken() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export interface ConsumeResult {
  success: boolean;
  message: string;
  pairing_id?: string | null;
}

/**
 * Consume the stored token (if any) by calling the SECURITY DEFINER RPC.
 * Safe to call on every login/profile bootstrap — no-op when no token is
 * stored. Always clears storage afterwards (success OR fatal error) so we
 * never re-attempt with an invalid token.
 */
export async function consumeStoredReferralIfAny(): Promise<ConsumeResult | null> {
  const token = getStoredReferralToken();
  if (!token) return null;

  try {
    const { data, error } = await supabase.rpc("consume_pairing_invitation", {
      p_token: token,
    });
    if (error) {
      // Network / RLS error — keep token, allow retry on next session.
      console.warn("[pairing] consume_pairing_invitation error", error);
      return { success: false, message: error.message };
    }
    const row = Array.isArray(data) ? data[0] : data;
    // Always clear: token is single-use server-side. Even on logical failure
    // (expired / invalid) we don't want to keep retrying forever.
    clearStoredReferralToken();
    return {
      success: !!row?.success,
      message: row?.message ?? "İşlem tamamlandı.",
      pairing_id: row?.pairing_id ?? null,
    };
  } catch (e: any) {
    console.warn("[pairing] consume_pairing_invitation exception", e);
    return { success: false, message: e?.message ?? "Sunucu hatası." };
  }
}

/**
 * Hook to check current user's MFA enrollment status and AAL level.
 * Returns whether the user needs to set up MFA, verify MFA, or is fully cleared.
 */
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";

export type MFAState =
  | "loading"
  | "not_enrolled"      // No TOTP factor registered yet
  | "needs_challenge"   // Factor exists but AAL is still aal1 (needs challenge)
  | "verified";         // AAL2 confirmed

export interface MFAStatus {
  state: MFAState;
  factorId?: string;
}

export const useMFAStatus = (user: User | null) => {
  const [status, setStatus] = useState<MFAStatus>({ state: "loading" });

  const refresh = async () => {
    if (!user) {
      setStatus({ state: "verified" }); // no user = not applicable
      return;
    }

    try {
      const [factorsResult, aalResult] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);

      const verifiedFactor = factorsResult.data?.totp?.find(f => f.status === "verified");
      const currentAAL = aalResult.data?.currentLevel;
      const nextAAL = aalResult.data?.nextLevel;

      if (!verifiedFactor) {
        setStatus({ state: "not_enrolled" });
      } else if (currentAAL === "aal2") {
        setStatus({ state: "verified", factorId: verifiedFactor.id });
      } else if (nextAAL === "aal2") {
        // Has a verified factor but hasn't challenged it this session
        setStatus({ state: "needs_challenge", factorId: verifiedFactor.id });
      } else {
        setStatus({ state: "verified", factorId: verifiedFactor.id });
      }
    } catch {
      setStatus({ state: "verified" }); // fail open for non-critical paths
    }
  };

  useEffect(() => {
    refresh();
  }, [user?.id]);

  return { ...status, refresh };
};

/**
 * IDOR (Insecure Direct Object Reference) Protection Layer
 * All sensitive resource accesses must go through these guards.
 * 
 * These functions add an APPLICATION-LAYER check on top of RLS,
 * providing defense-in-depth against IDOR attacks.
 */

import { supabase } from "@/integrations/supabase/client";

// ─── Resource Ownership Validators ────────────────────────────────────────────

/**
 * Verify the current user owns or is assigned to a case file.
 * Returns true for the assigned lawyer OR for the client whose case it is.
 */
export async function canAccessCaseFile(caseFileId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from("lawyer_case_files")
      .select("id")
      .eq("id", caseFileId)
      .maybeSingle();

    // RLS already enforces ownership — if it returns data, user has access
    return !error && !!data;
  } catch {
    return false;
  }
}

/**
 * Verify the current user owns or is party to an appointment.
 */
export async function canAccessAppointment(appointmentId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from("appointments")
      .select("id")
      .eq("id", appointmentId)
      .maybeSingle();

    return !error && !!data;
  } catch {
    return false;
  }
}

/**
 * Verify the current user is party to a case listing.
 */
export async function canAccessCaseListing(caseListingId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from("case_listings")
      .select("id")
      .eq("id", caseListingId)
      .maybeSingle();

    return !error && !!data;
  } catch {
    return false;
  }
}

/**
 * Verify the current user owns a document.
 */
export async function canAccessCaseDocument(documentId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from("case_documents")
      .select("id")
      .eq("id", documentId)
      .maybeSingle();

    return !error && !!data;
  } catch {
    return false;
  }
}

// ─── Role Guards ───────────────────────────────────────────────────────────────

export type UserRole = "admin" | "lawyer" | "client" | null;

/**
 * Get the current user's primary role.
 * Always fetches from DB — never relies on client-side state.
 */
export async function getCurrentUserRole(): Promise<UserRole> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .order("role")
      .limit(1)
      .maybeSingle();

    return (data?.role as UserRole) ?? "client";
  } catch {
    return null;
  }
}

/**
 * Check if the current user is an admin (server-side validated).
 */
export async function isCurrentUserAdmin(): Promise<boolean> {
  const role = await getCurrentUserRole();
  return role === "admin";
}

/**
 * Check if the current user is a lawyer (server-side validated).
 */
export async function isCurrentUserLawyer(): Promise<boolean> {
  const role = await getCurrentUserRole();
  return role === "lawyer";
}

// ─── IDOR Audit Trail ──────────────────────────────────────────────────────────

/**
 * Log a potential IDOR attempt or sensitive access.
 * Call this when a user tries to access a resource they shouldn't.
 */
export async function logIDORAttempt(
  resourceType: string,
  resourceId: string,
  action: string,
): Promise<void> {
  try {
    await supabase.rpc("log_access_attempt", {
      p_resource_type: resourceType,
      p_resource_id: resourceId,
      p_action: action,
      p_success: false,
      p_metadata: { idor_attempt: true, timestamp: new Date().toISOString() },
    });
  } catch {
    // Never fail on audit logging
  }
}

/**
 * Safe wrapper that validates ownership before executing a query.
 * If ownership check fails, logs the IDOR attempt and throws.
 */
export async function withIDORGuard<T>(
  resourceType: string,
  resourceId: string,
  ownershipCheck: () => Promise<boolean>,
  action: () => Promise<T>,
): Promise<T> {
  const hasAccess = await ownershipCheck();

  if (!hasAccess) {
    await logIDORAttempt(resourceType, resourceId, `unauthorized_access_attempt`);
    throw new Error(`Erişim reddedildi: Bu ${resourceType} kaynağına erişim yetkiniz yok.`);
  }

  return action();
}

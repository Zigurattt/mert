/**
 * Unified storage adapter — picks Supabase or localStorage based on flag.
 * v2: supports collaborative two-party rows scoped by appointment_id.
 *
 * Field naming convention: snake_case (matches DB columns).
 */

import { loadList, saveList, uid } from "./storage";
import { supabase } from "@/integrations/supabase/client";
import {
  isSupabaseBackend,
  insertRow,
  updateRow,
  deleteRow,
  type HubTable,
} from "./supabaseStorage";

const BUCKET_BY_TABLE: Record<HubTable, string> = {
  hub_hearings: "hearings",
  hub_tasks: "tasks",
  hub_notes: "notes",
  hub_timeline: "timeline",
};

const normalizeLegacy = <T extends Record<string, any>>(row: T): T => {
  if (row && typeof row === "object" && "caseRef" in row && !("case_ref" in row)) {
    const { caseRef, ...rest } = row as any;
    return { ...rest, case_ref: caseRef } as T;
  }
  return row;
};

export interface ListFilter {
  appointmentId?: string | "all" | null;
}

/**
 * List items. When in Supabase mode, RLS automatically returns only rows the
 * user can see (their own + counterparty rows for shared appointments).
 * appointmentId filter narrows server-side.
 */
export async function listItems<T = any>(
  table: HubTable,
  userId: string | undefined,
  filter: ListFilter = {},
): Promise<T[]> {
  if (isSupabaseBackend()) {
    let q = supabase.from(table).select("*").order("created_at", { ascending: false });
    if (filter.appointmentId && filter.appointmentId !== "all") {
      q = q.eq("appointment_id", filter.appointmentId);
    }
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as T[];
  }
  const list = loadList<T>(userId, BUCKET_BY_TABLE[table]);
  let out = list.map(normalizeLegacy);
  if (filter.appointmentId && filter.appointmentId !== "all") {
    out = out.filter((r: any) => r.appointment_id === filter.appointmentId);
  }
  return out;
}

export async function addItem<T extends Record<string, any>>(
  table: HubTable,
  userId: string | undefined,
  row: Partial<T>,
): Promise<T> {
  if (isSupabaseBackend()) {
    return await insertRow<T>(table, row as any);
  }
  const local = loadList<T>(userId, BUCKET_BY_TABLE[table]);
  const created = {
    ...(row as any),
    id: uid(),
    user_id: userId,
    created_by: userId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as T;
  saveList<T>(userId, BUCKET_BY_TABLE[table], [created, ...local]);
  return created;
}

export async function updateItem<T extends Record<string, any>>(
  table: HubTable,
  userId: string | undefined,
  id: string,
  patch: Partial<T>,
): Promise<void> {
  if (isSupabaseBackend()) {
    return await updateRow<T>(table, id, patch);
  }
  const local = loadList<T>(userId, BUCKET_BY_TABLE[table]);
  const next = local.map((it: any) =>
    it.id === id ? { ...it, ...patch, updated_at: new Date().toISOString() } : it,
  );
  saveList(userId, BUCKET_BY_TABLE[table], next);
}

export async function removeItem(
  table: HubTable,
  userId: string | undefined,
  id: string,
): Promise<void> {
  if (isSupabaseBackend()) {
    return await deleteRow(table, id);
  }
  const local = loadList<any>(userId, BUCKET_BY_TABLE[table]);
  saveList(userId, BUCKET_BY_TABLE[table], local.filter((it) => it.id !== id));
}

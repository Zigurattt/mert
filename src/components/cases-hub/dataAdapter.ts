/**
 * Unified storage adapter — picks Supabase or localStorage based on flag.
 * Components import { listItems, addItem, updateItem, removeItem } and don't
 * care which backend is in use.
 *
 * Field naming convention: store rows in *snake_case* (matching DB columns).
 * UI components were updated to read snake_case (case_ref, etc.).
 */

import { loadList, saveList, uid } from "./storage";
import {
  isSupabaseBackend,
  fetchAll,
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

/** Convert legacy local rows (camelCase) to snake_case for consistent UI access. */
const normalizeLegacy = <T extends Record<string, any>>(row: T): T => {
  if (row && typeof row === "object" && "caseRef" in row && !("case_ref" in row)) {
    const { caseRef, ...rest } = row as any;
    return { ...rest, case_ref: caseRef } as T;
  }
  return row;
};

export async function listItems<T = any>(
  table: HubTable,
  userId: string | undefined,
): Promise<T[]> {
  if (isSupabaseBackend()) {
    return await fetchAll<T>(table);
  }
  const list = loadList<T>(userId, BUCKET_BY_TABLE[table]);
  return list.map(normalizeLegacy);
}

export async function addItem<T extends Record<string, any>>(
  table: HubTable,
  userId: string | undefined,
  row: Omit<T, "id" | "user_id" | "created_at" | "updated_at">,
): Promise<T> {
  if (isSupabaseBackend()) {
    return await insertRow<T>(table, row);
  }
  const local = loadList<T>(userId, BUCKET_BY_TABLE[table]);
  const created = {
    ...(row as any),
    id: uid(),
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

/**
 * Supabase service layer for cases-hub tabs.
 * Mirrors the localStorage API in storage.ts so components can switch transparently.
 *
 * Usage flag: `localStorage.getItem("cases_hub:backend") === "supabase"`
 *   → use these functions; otherwise fall back to local storage.
 */

import { supabase } from "@/integrations/supabase/client";

export type HubTable = "hub_hearings" | "hub_tasks" | "hub_notes" | "hub_timeline";

const BACKEND_FLAG_KEY = "cases_hub:backend";

export const isSupabaseBackend = () =>
  typeof window !== "undefined" &&
  localStorage.getItem(BACKEND_FLAG_KEY) === "supabase";

export const setSupabaseBackend = (enabled: boolean) => {
  if (typeof window === "undefined") return;
  if (enabled) localStorage.setItem(BACKEND_FLAG_KEY, "supabase");
  else localStorage.removeItem(BACKEND_FLAG_KEY);
};

/** Fetch all rows for the current user from a hub table. */
export async function fetchAll<T = any>(table: HubTable): Promise<T[]> {
  const { data, error } = await supabase.from(table).select("*");
  if (error) throw error;
  return (data ?? []) as T[];
}

/** Insert a single row; user_id is injected from the current session. */
export async function insertRow<T extends Record<string, any>>(
  table: HubTable,
  row: Omit<T, "id" | "user_id" | "created_at" | "updated_at">,
): Promise<T> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Auth required");

  const { data, error } = await supabase
    .from(table)
    .insert({ ...row, user_id: user.id } as any)
    .select()
    .single();
  if (error) throw error;
  return data as unknown as T;
}

export async function updateRow<T extends Record<string, any>>(
  table: HubTable,
  id: string,
  patch: Partial<T>,
): Promise<void> {
  const { error } = await supabase.from(table).update(patch as any).eq("id", id);
  if (error) throw error;
}

export async function deleteRow(table: HubTable, id: string): Promise<void> {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

/**
 * One-shot migration: copy all localStorage rows for the current user
 * into Supabase, then mark the project as Supabase-backed.
 *
 * Returns per-table counts and any errors encountered.
 */
export interface MigrationReport {
  hearings: { inserted: number; failed: number };
  tasks: { inserted: number; failed: number };
  notes: { inserted: number; failed: number };
  timeline: { inserted: number; failed: number };
  errors: string[];
}

export async function migrateLocalToSupabase(userId: string): Promise<MigrationReport> {
  const report: MigrationReport = {
    hearings: { inserted: 0, failed: 0 },
    tasks: { inserted: 0, failed: 0 },
    notes: { inserted: 0, failed: 0 },
    timeline: { inserted: 0, failed: 0 },
    errors: [],
  };

  const NS = "cases_hub";
  const read = <T,>(bucket: string): T[] => {
    try {
      const raw = localStorage.getItem(`${NS}:${userId}:${bucket}`);
      return raw ? (JSON.parse(raw) as T[]) : [];
    } catch {
      return [];
    }
  };

  // --- Hearings ---
  const hearings = read<any>("hearings");
  for (const h of hearings) {
    try {
      await insertRow("hub_hearings", {
        kind: h.kind ?? "hearing",
        title: h.title ?? "(başlıksız)",
        case_ref: h.caseRef ?? null,
        date: h.date,
        time: h.time || null,
        note: h.note ?? null,
        done: !!h.done,
      } as any);
      report.hearings.inserted++;
    } catch (e: any) {
      report.hearings.failed++;
      report.errors.push(`hearings: ${e.message ?? e}`);
    }
  }

  // --- Tasks ---
  const tasks = read<any>("tasks");
  for (const t of tasks) {
    try {
      await insertRow("hub_tasks", {
        title: t.title ?? "(başlıksız)",
        case_ref: t.caseRef ?? null,
        due: t.due || null,
        priority: t.priority ?? "med",
        done: !!t.done,
      } as any);
      report.tasks.inserted++;
    } catch (e: any) {
      report.tasks.failed++;
      report.errors.push(`tasks: ${e.message ?? e}`);
    }
  }

  // --- Notes ---
  const notes = read<any>("notes");
  for (const n of notes) {
    try {
      await insertRow("hub_notes", {
        title: n.title ?? "",
        body: n.body ?? "",
        case_ref: n.caseRef ?? null,
      } as any);
      report.notes.inserted++;
    } catch (e: any) {
      report.notes.failed++;
      report.errors.push(`notes: ${e.message ?? e}`);
    }
  }

  // --- Timeline ---
  const timeline = read<any>("timeline");
  for (const ev of timeline) {
    try {
      await insertRow("hub_timeline", {
        stage: ev.stage ?? "custom",
        title: ev.title ?? "(olay)",
        case_ref: ev.caseRef ?? null,
        date: ev.date,
        note: ev.note ?? null,
      } as any);
      report.timeline.inserted++;
    } catch (e: any) {
      report.timeline.failed++;
      report.errors.push(`timeline: ${e.message ?? e}`);
    }
  }

  setSupabaseBackend(true);
  return report;
}

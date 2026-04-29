/**
 * Local-first storage helper for cases-hub tabs (Hearings, Tasks, Notes, Timeline).
 * Persists per-user under a single namespace; can later be swapped with a Supabase table
 * without changing component APIs.
 */

const NS = "cases_hub";

const key = (userId: string, bucket: string) => `${NS}:${userId}:${bucket}`;

export function loadList<T>(userId: string | undefined, bucket: string): T[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(key(userId, bucket));
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

export function saveList<T>(userId: string | undefined, bucket: string, list: T[]) {
  if (!userId) return;
  try {
    localStorage.setItem(key(userId, bucket), JSON.stringify(list));
  } catch {
    /* quota or unavailable — silently ignore */
  }
}

export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

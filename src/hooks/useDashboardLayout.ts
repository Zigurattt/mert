import { useCallback, useEffect, useMemo, useState } from "react";

export type WidgetSize = "s" | "m" | "l";
export interface WidgetLayout {
  id: string;
  size: WidgetSize;
  visible: boolean;
}
export interface DashboardLayoutState {
  version: 1;
  widgets: WidgetLayout[];
}

const STORAGE_PREFIX = "dashboard:layout:v2";

function storageKey(role: "lawyer" | "client", userId: string | null | undefined) {
  return `${STORAGE_PREFIX}:${role}:${userId || "anon"}`;
}

function reconcile(saved: DashboardLayoutState | null, defaults: WidgetLayout[]): WidgetLayout[] {
  if (!saved || saved.version !== 1 || !Array.isArray(saved.widgets)) return defaults;
  const savedById = new Map(saved.widgets.map((w) => [w.id, w]));
  const defaultIds = new Set(defaults.map((d) => d.id));
  // keep saved order for known ids
  const ordered: WidgetLayout[] = [];
  for (const w of saved.widgets) {
    if (defaultIds.has(w.id)) ordered.push({ ...w });
  }
  // append any new defaults not yet saved
  for (const d of defaults) {
    if (!savedById.has(d.id)) ordered.push({ ...d });
  }
  return ordered;
}

export function useDashboardLayout(
  role: "lawyer" | "client",
  userId: string | null | undefined,
  defaults: WidgetLayout[],
) {
  const key = storageKey(role, userId);
  const [layout, setLayout] = useState<WidgetLayout[]>(() => {
    if (typeof window === "undefined") return defaults;
    try {
      const raw = localStorage.getItem(key);
      return reconcile(raw ? JSON.parse(raw) : null, defaults);
    } catch {
      return defaults;
    }
  });
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      setLayout(reconcile(raw ? JSON.parse(raw) : null, defaults));
    } catch {
      setLayout(defaults);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const persist = useCallback(
    (next: WidgetLayout[]) => {
      setLayout(next);
      try {
        localStorage.setItem(key, JSON.stringify({ version: 1, widgets: next }));
      } catch {
        /* ignore */
      }
    },
    [key],
  );

  const reorder = useCallback(
    (fromId: string, toId: string) => {
      const from = layout.findIndex((w) => w.id === fromId);
      const to = layout.findIndex((w) => w.id === toId);
      if (from < 0 || to < 0 || from === to) return;
      const next = [...layout];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      persist(next);
    },
    [layout, persist],
  );

  const setSize = useCallback(
    (id: string, size: WidgetSize) => {
      persist(layout.map((w) => (w.id === id ? { ...w, size } : w)));
    },
    [layout, persist],
  );

  const remove = useCallback(
    (id: string) => {
      persist(layout.map((w) => (w.id === id ? { ...w, visible: false } : w)));
    },
    [layout, persist],
  );

  const add = useCallback(
    (id: string) => {
      persist(layout.map((w) => (w.id === id ? { ...w, visible: true } : w)));
    },
    [layout, persist],
  );

  const reset = useCallback(() => {
    persist(defaults);
  }, [defaults, persist]);

  const visible = useMemo(() => layout.filter((w) => w.visible), [layout]);
  const hidden = useMemo(() => layout.filter((w) => !w.visible), [layout]);

  return {
    layout,
    visible,
    hidden,
    editMode,
    setEditMode,
    reorder,
    setSize,
    remove,
    add,
    reset,
  };
}

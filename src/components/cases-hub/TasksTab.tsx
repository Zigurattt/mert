import { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Circle, Trash2, Plus, ListTodo, AlertCircle, User2, Briefcase } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { listItems, addItem, updateItem, removeItem } from "./dataAdapter";
import { useHubRealtime } from "./useHubRealtime";
import { cn } from "@/lib/utils";

type Priority = "low" | "med" | "high";
type Assignee = "lawyer" | "client" | "both";

interface Task {
  id: string;
  title: string;
  case_ref?: string | null;
  due?: string | null;
  priority: Priority;
  done: boolean;
  appointment_id?: string | null;
  assigned_to?: Assignee;
  requires_client_approval?: boolean;
  created_by?: string | null;
  lawyer_user_id?: string | null;
  client_user_id?: string | null;
}

const PRIO: Record<Priority, { label: string; tone: string }> = {
  low: { label: "Düşük", tone: "border-muted-foreground/40 text-muted-foreground" },
  med: { label: "Orta", tone: "border-amber-500/40 text-amber-600 dark:text-amber-400" },
  high: { label: "Yüksek", tone: "border-destructive/40 text-destructive" },
};

const ASSIGNEE_LABEL: Record<Assignee, string> = {
  lawyer: "Avukatta",
  client: "Müvekkilde",
  both: "Birlikte",
};

interface Props {
  viewerRole: "lawyer" | "client";
  appointmentId?: string | "all" | null;
}

export const TasksTab = ({ viewerRole, appointmentId = "all" }: Props) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "open" | "done" | "mine" | "theirs">("open");
  const [draft, setDraft] = useState<Task>({
    id: "", title: "", priority: "med", done: false,
    assigned_to: viewerRole === "lawyer" ? "client" : "lawyer",
  });

  const refresh = useCallback(async () => {
    setTasks(await listItems<Task>("hub_tasks", user?.id, { appointmentId }));
  }, [user?.id, appointmentId]);

  useEffect(() => { refresh(); }, [refresh]);
  useHubRealtime("hub_tasks", appointmentId ?? null, refresh);

  const add = async () => {
    if (!draft.title.trim()) return;
    const payload: any = {
      title: draft.title,
      case_ref: draft.case_ref || null,
      due: draft.due || null,
      priority: draft.priority,
      done: false,
      assigned_to: draft.assigned_to ?? "both",
      requires_client_approval: !!draft.requires_client_approval,
    };
    if (appointmentId && appointmentId !== "all") payload.appointment_id = appointmentId;
    await addItem<Task>("hub_tasks", user?.id, payload);
    setDraft({
      id: "", title: "", priority: "med", done: false,
      assigned_to: viewerRole === "lawyer" ? "client" : "lawyer",
    });
    await refresh();
  };

  const toggle = async (t: Task) => {
    await updateItem<Task>("hub_tasks", user?.id, t.id, { done: !t.done });
    await refresh();
  };
  const remove = async (id: string) => { await removeItem("hub_tasks", user?.id, id); await refresh(); };

  const list = useMemo(() => {
    let out = [...tasks];
    if (filter === "open") out = out.filter((t) => !t.done);
    if (filter === "done") out = out.filter((t) => t.done);
    if (filter === "mine") out = out.filter((t) => {
      if (t.assigned_to === "both") return true;
      return (viewerRole === "lawyer" && t.assigned_to === "lawyer") ||
             (viewerRole === "client" && t.assigned_to === "client");
    });
    if (filter === "theirs") out = out.filter((t) => {
      return (viewerRole === "lawyer" && t.assigned_to === "client") ||
             (viewerRole === "client" && t.assigned_to === "lawyer");
    });
    return out.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      const prioRank = { high: 0, med: 1, low: 2 } as const;
      if (prioRank[a.priority] !== prioRank[b.priority]) return prioRank[a.priority] - prioRank[b.priority];
      return (a.due ?? "9999").localeCompare(b.due ?? "9999");
    });
  }, [tasks, filter, viewerRole]);

  const openCount = tasks.filter((t) => !t.done).length;
  const today = new Date().toISOString().slice(0, 10);
  const contextDisabled = appointmentId === "all";

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_140px_120px_140px_auto] gap-2">
          <Input
            className="h-9"
            placeholder={viewerRole === "lawyer" ? "Görev (ör. Cevap dilekçesi hazırla)" : "Görev (ör. Nüfus kaydı ekle)"}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <Input type="date" className="h-9" value={draft.due ?? ""} onChange={(e) => setDraft({ ...draft, due: e.target.value })} />
          <Select value={draft.priority} onValueChange={(v) => setDraft({ ...draft, priority: v as Priority })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="high">Yüksek</SelectItem>
              <SelectItem value="med">Orta</SelectItem>
              <SelectItem value="low">Düşük</SelectItem>
            </SelectContent>
          </Select>
          <Select value={draft.assigned_to ?? "both"} onValueChange={(v) => setDraft({ ...draft, assigned_to: v as Assignee })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="lawyer">Avukatta</SelectItem>
              <SelectItem value="client">Müvekkilde</SelectItem>
              <SelectItem value="both">Birlikte</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" className="h-9 gap-1.5" onClick={add} disabled={contextDisabled}>
            <Plus className="w-4 h-4" /> Ekle
          </Button>
        </div>
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <Input
            className="h-9 flex-1 min-w-[200px]"
            placeholder="Dava/dosya referansı (opsiyonel)"
            value={draft.case_ref ?? ""}
            onChange={(e) => setDraft({ ...draft, case_ref: e.target.value })}
          />
          {viewerRole === "lawyer" && (
            <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <input
                type="checkbox"
                checked={!!draft.requires_client_approval}
                onChange={(e) => setDraft({ ...draft, requires_client_approval: e.target.checked })}
              />
              Müvekkil onayı gerekli
            </label>
          )}
        </div>
        {contextDisabled && (
          <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1.5">
            <Briefcase className="w-3 h-3" /> Yeni görev eklemek için yukarıdan bir dava bağlamı seçin.
          </p>
        )}
      </Card>

      <div className="flex items-center gap-1.5 flex-wrap">
        <ListTodo className="w-4 h-4 text-muted-foreground" />
        {(["open", "all", "done", "mine", "theirs"] as const).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="h-7 px-2.5 text-[11px]"
            onClick={() => setFilter(f)}
          >
            {f === "open" ? `Açık (${openCount})`
              : f === "done" ? `Tamamlanan (${tasks.length - openCount})`
              : f === "mine" ? "Bende"
              : f === "theirs" ? (viewerRole === "lawyer" ? "Müvekkilde" : "Avukatta")
              : `Tümü (${tasks.length})`}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        {list.length === 0 && <Card className="p-8 text-center text-sm text-muted-foreground">Bu filtrede görev yok.</Card>}
        {list.map((t) => {
          const overdue = !t.done && t.due && t.due < today;
          const addedByOpposite =
            (viewerRole === "lawyer" && t.created_by && t.created_by === t.client_user_id) ||
            (viewerRole === "client" && t.created_by && t.created_by === t.lawyer_user_id);
          return (
            <Card key={t.id} className={cn("p-3 flex items-start gap-3", t.done && "opacity-60", overdue && "border-destructive/40")}>
              <button onClick={() => toggle(t)} className="mt-0.5 shrink-0">
                {t.done ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={cn("font-medium text-sm leading-tight", t.done && "line-through")}>{t.title}</p>
                  <Badge variant="outline" className={cn("text-[10px]", PRIO[t.priority].tone)}>{PRIO[t.priority].label}</Badge>
                  {t.assigned_to && (
                    <Badge variant="secondary" className="text-[10px]">{ASSIGNEE_LABEL[t.assigned_to]}</Badge>
                  )}
                  {t.requires_client_approval && (
                    <Badge variant="outline" className="text-[10px]">Müvekkil onayı</Badge>
                  )}
                  {overdue && <Badge variant="destructive" className="text-[10px]"><AlertCircle className="w-3 h-3 mr-1" /> Gecikmiş</Badge>}
                  {addedByOpposite && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <User2 className="w-3 h-3" />
                      {viewerRole === "lawyer" ? "Müvekkil ekledi" : "Avukat ekledi"}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t.due ? `Son tarih: ${new Date(t.due).toLocaleDateString("tr-TR")}` : "Süresiz"}
                  {t.case_ref && ` · ${t.case_ref}`}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => remove(t.id)} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default TasksTab;

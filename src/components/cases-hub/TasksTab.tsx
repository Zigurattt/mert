import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Circle, Trash2, Plus, ListTodo, AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { loadList, saveList, uid } from "./storage";
import { cn } from "@/lib/utils";

type Priority = "low" | "med" | "high";

interface Task {
  id: string;
  title: string;
  caseRef?: string;
  due?: string;
  priority: Priority;
  done: boolean;
  createdAt: number;
}

const PRIO: Record<Priority, { label: string; tone: string }> = {
  low: { label: "Düşük", tone: "border-muted-foreground/40 text-muted-foreground" },
  med: { label: "Orta", tone: "border-amber-500/40 text-amber-600 dark:text-amber-400" },
  high: { label: "Yüksek", tone: "border-destructive/40 text-destructive" },
};

export const TasksTab = ({ viewerRole }: { viewerRole: "lawyer" | "client" }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "open" | "done">("open");
  const [draft, setDraft] = useState<Task>({
    id: "",
    title: "",
    priority: "med",
    done: false,
    createdAt: 0,
  });

  useEffect(() => {
    setTasks(loadList<Task>(user?.id, "tasks"));
  }, [user?.id]);

  const persist = (next: Task[]) => {
    setTasks(next);
    saveList(user?.id, "tasks", next);
  };

  const add = () => {
    if (!draft.title.trim()) return;
    persist([{ ...draft, id: uid(), createdAt: Date.now() }, ...tasks]);
    setDraft({ id: "", title: "", priority: "med", done: false, createdAt: 0 });
  };

  const toggle = (id: string) =>
    persist(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id: string) => persist(tasks.filter((t) => t.id !== id));

  const list = useMemo(() => {
    let out = [...tasks];
    if (filter === "open") out = out.filter((t) => !t.done);
    if (filter === "done") out = out.filter((t) => t.done);
    return out.sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      const prioRank = { high: 0, med: 1, low: 2 };
      if (prioRank[a.priority] !== prioRank[b.priority])
        return prioRank[a.priority] - prioRank[b.priority];
      return (a.due ?? "9999").localeCompare(b.due ?? "9999");
    });
  }, [tasks, filter]);

  const openCount = tasks.filter((t) => !t.done).length;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_140px_120px_auto] gap-2">
          <Input
            className="h-9"
            placeholder={
              viewerRole === "lawyer"
                ? "Görev (ör. Cevap dilekçesi hazırla)"
                : "Görev (ör. Nüfus kaydı ekle)"
            }
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <Input
            type="date"
            className="h-9"
            value={draft.due ?? ""}
            onChange={(e) => setDraft({ ...draft, due: e.target.value })}
          />
          <Select
            value={draft.priority}
            onValueChange={(v) => setDraft({ ...draft, priority: v as Priority })}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="high">Yüksek</SelectItem>
              <SelectItem value="med">Orta</SelectItem>
              <SelectItem value="low">Düşük</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" className="h-9 gap-1.5" onClick={add}>
            <Plus className="w-4 h-4" /> Ekle
          </Button>
        </div>
        <Input
          className="h-9 mt-2"
          placeholder="Dava/dosya referansı (opsiyonel)"
          value={draft.caseRef ?? ""}
          onChange={(e) => setDraft({ ...draft, caseRef: e.target.value })}
        />
      </Card>

      <div className="flex items-center gap-1.5">
        <ListTodo className="w-4 h-4 text-muted-foreground" />
        {(["open", "all", "done"] as const).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className="h-7 px-2.5 text-[11px]"
            onClick={() => setFilter(f)}
          >
            {f === "open"
              ? `Açık (${openCount})`
              : f === "done"
                ? `Tamamlanan (${tasks.length - openCount})`
                : `Tümü (${tasks.length})`}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        {list.length === 0 && (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Bu filtrede görev yok.
          </Card>
        )}
        {list.map((t) => {
          const overdue = !t.done && t.due && t.due < today;
          return (
            <Card
              key={t.id}
              className={cn("p-3 flex items-start gap-3", t.done && "opacity-60", overdue && "border-destructive/40")}
            >
              <button onClick={() => toggle(t.id)} className="mt-0.5 shrink-0">
                {t.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Circle className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className={cn("font-medium text-sm leading-tight", t.done && "line-through")}>
                    {t.title}
                  </p>
                  <Badge variant="outline" className={cn("text-[10px]", PRIO[t.priority].tone)}>
                    {PRIO[t.priority].label}
                  </Badge>
                  {overdue && (
                    <Badge variant="destructive" className="text-[10px]">
                      <AlertCircle className="w-3 h-3 mr-1" /> Gecikmiş
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t.due ? `Son tarih: ${new Date(t.due).toLocaleDateString("tr-TR")}` : "Süresiz"}
                  {t.caseRef && ` · ${t.caseRef}`}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => remove(t.id)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              >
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

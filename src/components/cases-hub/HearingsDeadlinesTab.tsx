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
import {
  CalendarClock,
  AlarmClock,
  FileText,
  Trash2,
  Plus,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { loadList, saveList, uid } from "./storage";
import { cn } from "@/lib/utils";

type Kind = "hearing" | "deadline" | "service";

interface Item {
  id: string;
  kind: Kind;
  title: string;
  caseRef?: string;
  date: string; // ISO yyyy-mm-dd
  time?: string; // HH:mm
  note?: string;
  done?: boolean;
}

const KIND_META: Record<Kind, { label: string; icon: any; tone: string }> = {
  hearing: { label: "Duruşma", icon: CalendarClock, tone: "border-blue-500/40 text-blue-600 dark:text-blue-400" },
  deadline: { label: "Hak Düşürücü Süre", icon: AlarmClock, tone: "border-destructive/40 text-destructive" },
  service: { label: "Tebligat", icon: FileText, tone: "border-amber-500/40 text-amber-600 dark:text-amber-400" },
};

export const HearingsDeadlinesTab = ({ viewerRole }: { viewerRole: "lawyer" | "client" }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState<Item>({
    id: "",
    kind: "hearing",
    title: "",
    date: "",
  });

  useEffect(() => {
    setItems(loadList<Item>(user?.id, "hearings"));
  }, [user?.id]);

  const persist = (next: Item[]) => {
    setItems(next);
    saveList(user?.id, "hearings", next);
  };

  const add = () => {
    if (!draft.title.trim() || !draft.date) return;
    persist([{ ...draft, id: uid() }, ...items]);
    setDraft({ id: "", kind: draft.kind, title: "", date: "" });
  };

  const toggleDone = (id: string) =>
    persist(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

  const remove = (id: string) => persist(items.filter((i) => i.id !== id));

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return `${a.date}${a.time ?? ""}`.localeCompare(`${b.date}${b.time ?? ""}`);
    });
  }, [items]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      {/* Add bar */}
      <Card className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-[140px_1fr_140px_110px_auto] gap-2">
          <Select
            value={draft.kind}
            onValueChange={(v) => setDraft({ ...draft, kind: v as Kind })}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="hearing">Duruşma</SelectItem>
              <SelectItem value="deadline">Hak Düşürücü Süre</SelectItem>
              <SelectItem value="service">Tebligat</SelectItem>
            </SelectContent>
          </Select>
          <Input
            className="h-9"
            placeholder={
              viewerRole === "lawyer"
                ? "Başlık (ör. Boşanma davası — 2. duruşma)"
                : "Başlık (ör. Boşanma davam — duruşma günü)"
            }
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <Input
            type="date"
            className="h-9"
            value={draft.date}
            onChange={(e) => setDraft({ ...draft, date: e.target.value })}
          />
          <Input
            type="time"
            className="h-9"
            value={draft.time ?? ""}
            onChange={(e) => setDraft({ ...draft, time: e.target.value })}
          />
          <Button onClick={add} size="sm" className="h-9 gap-1.5">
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

      {/* List */}
      <div className="space-y-2">
        {sorted.length === 0 && (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Henüz duruşma veya süre eklenmedi. Yukarıdan ilk kaydınızı oluşturun.
          </Card>
        )}
        {sorted.map((it) => {
          const meta = KIND_META[it.kind];
          const Icon = meta.icon;
          const overdue = !it.done && it.date < today;
          const dueSoon =
            !it.done &&
            !overdue &&
            (new Date(it.date).getTime() - new Date(today).getTime()) /
              (1000 * 60 * 60 * 24) <=
              3;
          return (
            <Card
              key={it.id}
              className={cn(
                "p-3 flex items-start gap-3",
                it.done && "opacity-60",
                overdue && "border-destructive/40",
              )}
            >
              <button
                onClick={() => toggleDone(it.id)}
                className="mt-0.5 shrink-0"
                title={it.done ? "Geri al" : "Tamamlandı işaretle"}
              >
                <CheckCircle2
                  className={cn(
                    "w-5 h-5",
                    it.done ? "text-emerald-600" : "text-muted-foreground",
                  )}
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={cn("gap-1", meta.tone)}>
                    <Icon className="w-3 h-3" />
                    {meta.label}
                  </Badge>
                  <p
                    className={cn(
                      "font-medium text-sm leading-tight",
                      it.done && "line-through",
                    )}
                  >
                    {it.title}
                  </p>
                  {overdue && (
                    <Badge variant="destructive" className="text-[10px]">
                      <AlertTriangle className="w-3 h-3 mr-1" /> Geçti
                    </Badge>
                  )}
                  {dueSoon && (
                    <Badge variant="secondary" className="text-[10px]">
                      Yaklaşıyor
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(it.date).toLocaleDateString("tr-TR")}
                  {it.time && ` · ${it.time}`}
                  {it.caseRef && ` · ${it.caseRef}`}
                </p>
                {it.note && <p className="text-xs mt-1">{it.note}</p>}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => remove(it.id)}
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

export default HearingsDeadlinesTab;

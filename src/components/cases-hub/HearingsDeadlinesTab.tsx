import { useCallback, useEffect, useMemo, useState } from "react";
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
  User2,
  Briefcase,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { listItems, addItem, updateItem, removeItem } from "./dataAdapter";
import { useHubRealtime } from "./useHubRealtime";
import { cn } from "@/lib/utils";

type Kind = "hearing" | "deadline" | "service";

interface Item {
  id: string;
  kind: Kind;
  title: string;
  case_ref?: string | null;
  date: string;
  time?: string | null;
  note?: string | null;
  done?: boolean;
  appointment_id?: string | null;
  created_by?: string | null;
  lawyer_user_id?: string | null;
  client_user_id?: string | null;
  confirmed_by_client?: boolean;
}

const KIND_META: Record<Kind, { label: string; icon: any; tone: string }> = {
  hearing: { label: "Duruşma", icon: CalendarClock, tone: "border-blue-500/40 text-blue-600 dark:text-blue-400" },
  deadline: { label: "Hak Düşürücü Süre", icon: AlarmClock, tone: "border-destructive/40 text-destructive" },
  service: { label: "Tebligat", icon: FileText, tone: "border-amber-500/40 text-amber-600 dark:text-amber-400" },
};

interface Props {
  viewerRole: "lawyer" | "client";
  appointmentId?: string | "all" | null;
}

export const HearingsDeadlinesTab = ({ viewerRole, appointmentId = "all" }: Props) => {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState<Item>({ id: "", kind: "hearing", title: "", date: "" });

  const refresh = useCallback(async () => {
    setItems(await listItems<Item>("hub_hearings", user?.id, { appointmentId }));
  }, [user?.id, appointmentId]);

  useEffect(() => { refresh(); }, [refresh]);
  useHubRealtime("hub_hearings", appointmentId ?? null, refresh);

  const add = async () => {
    if (!draft.title.trim() || !draft.date) return;
    const payload: any = {
      kind: draft.kind,
      title: draft.title,
      case_ref: draft.case_ref || null,
      date: draft.date,
      time: draft.time || null,
      note: draft.note || null,
      done: false,
    };
    if (appointmentId && appointmentId !== "all") payload.appointment_id = appointmentId;
    await addItem<Item>("hub_hearings", user?.id, payload);
    setDraft({ id: "", kind: draft.kind, title: "", date: "" });
    await refresh();
  };

  const toggleDone = async (it: Item) => {
    await updateItem<Item>("hub_hearings", user?.id, it.id, { done: !it.done });
    await refresh();
  };

  const confirmByClient = async (it: Item) => {
    await updateItem<Item>("hub_hearings", user?.id, it.id, {
      confirmed_by_client: !it.confirmed_by_client,
    });
    await refresh();
  };

  const remove = async (id: string) => {
    await removeItem("hub_hearings", user?.id, id);
    await refresh();
  };

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1;
      return `${a.date}${a.time ?? ""}`.localeCompare(`${b.date}${b.time ?? ""}`);
    });
  }, [items]);

  const today = new Date().toISOString().slice(0, 10);
  const contextDisabled = appointmentId === "all";

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-[140px_1fr_140px_110px_auto] gap-2">
          <Select value={draft.kind} onValueChange={(v) => setDraft({ ...draft, kind: v as Kind })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="hearing">Duruşma</SelectItem>
              <SelectItem value="deadline">Hak Düşürücü Süre</SelectItem>
              <SelectItem value="service">Tebligat</SelectItem>
            </SelectContent>
          </Select>
          <Input
            className="h-9"
            placeholder={viewerRole === "lawyer" ? "Başlık (ör. Boşanma davası — 2. duruşma)" : "Başlık (ör. Boşanma davam — duruşma günü)"}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <Input type="date" className="h-9" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          <Input type="time" className="h-9" value={draft.time ?? ""} onChange={(e) => setDraft({ ...draft, time: e.target.value })} />
          <Button onClick={add} size="sm" className="h-9 gap-1.5" disabled={contextDisabled}>
            <Plus className="w-4 h-4" /> Ekle
          </Button>
        </div>
        <Input
          className="h-9 mt-2"
          placeholder="Dava/dosya referansı (opsiyonel)"
          value={draft.case_ref ?? ""}
          onChange={(e) => setDraft({ ...draft, case_ref: e.target.value })}
        />
        {contextDisabled && (
          <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1.5">
            <Briefcase className="w-3 h-3" /> Yeni kayıt eklemek için yukarıdan bir dava bağlamı seçin.
          </p>
        )}
      </Card>

      <div className="space-y-2">
        {sorted.length === 0 && (
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Bu dava için henüz duruşma veya süre eklenmedi.
          </Card>
        )}
        {sorted.map((it) => {
          const meta = KIND_META[it.kind];
          const Icon = meta.icon;
          const overdue = !it.done && it.date < today;
          const dueSoon =
            !it.done && !overdue &&
            (new Date(it.date).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24) <= 3;
          const addedByOpposite =
            (viewerRole === "lawyer" && it.created_by && it.created_by === it.client_user_id) ||
            (viewerRole === "client" && it.created_by && it.created_by === it.lawyer_user_id);
          return (
            <Card key={it.id} className={cn("p-3 flex items-start gap-3", it.done && "opacity-60", overdue && "border-destructive/40")}>
              <button onClick={() => toggleDone(it)} className="mt-0.5 shrink-0" title={it.done ? "Geri al" : "Tamamlandı işaretle"}>
                <CheckCircle2 className={cn("w-5 h-5", it.done ? "text-emerald-600" : "text-muted-foreground")} />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={cn("gap-1", meta.tone)}>
                    <Icon className="w-3 h-3" />{meta.label}
                  </Badge>
                  <p className={cn("font-medium text-sm leading-tight", it.done && "line-through")}>{it.title}</p>
                  {overdue && <Badge variant="destructive" className="text-[10px]"><AlertTriangle className="w-3 h-3 mr-1" /> Geçti</Badge>}
                  {dueSoon && <Badge variant="secondary" className="text-[10px]">Yaklaşıyor</Badge>}
                  {addedByOpposite && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <User2 className="w-3 h-3" />
                      {viewerRole === "lawyer" ? "Müvekkil ekledi" : "Avukat ekledi"}
                    </Badge>
                  )}
                  {it.confirmed_by_client && (
                    <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-600">
                      Müvekkil onayladı
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(it.date).toLocaleDateString("tr-TR")}
                  {it.time && ` · ${it.time}`}
                  {it.case_ref && ` · ${it.case_ref}`}
                </p>
                {it.note && <p className="text-xs mt-1">{it.note}</p>}
                {viewerRole === "client" && !it.confirmed_by_client && (
                  <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] mt-1" onClick={() => confirmByClient(it)}>
                    Haberim var, onaylıyorum
                  </Button>
                )}
              </div>
              <Button size="sm" variant="ghost" onClick={() => remove(it.id)} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive">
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

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Plus, Trash2, FileSignature, CreditCard, Gavel, CalendarCheck, CheckCircle2, Sparkles, Bot, Briefcase,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { listItems, addItem, removeItem } from "./dataAdapter";
import { useHubRealtime } from "./useHubRealtime";
import { cn } from "@/lib/utils";

type Stage = "created" | "payment" | "petition" | "hearing" | "decision" | "custom";

interface Event {
  id: string;
  stage: Stage;
  title: string;
  case_ref?: string | null;
  date: string;
  note?: string | null;
  appointment_id?: string | null;
  actor_role?: "lawyer" | "client" | "system";
  auto_generated?: boolean;
  created_by?: string | null;
  lawyer_user_id?: string | null;
  client_user_id?: string | null;
}

const STAGE: Record<Stage, { label: string; icon: any; tone: string }> = {
  created: { label: "Oluşturuldu", icon: Sparkles, tone: "text-blue-500" },
  payment: { label: "Ödeme", icon: CreditCard, tone: "text-emerald-500" },
  petition: { label: "Dilekçe", icon: FileSignature, tone: "text-violet-500" },
  hearing: { label: "Duruşma", icon: Gavel, tone: "text-amber-500" },
  decision: { label: "Karar", icon: CheckCircle2, tone: "text-primary" },
  custom: { label: "Diğer", icon: CalendarCheck, tone: "text-muted-foreground" },
};

interface Props {
  viewerRole: "lawyer" | "client";
  appointmentId?: string | "all" | null;
}

export const TimelineTab = ({ viewerRole, appointmentId = "all" }: Props) => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [draft, setDraft] = useState<Event>({ id: "", stage: "created", title: "", date: "" });

  const refresh = useCallback(async () => {
    setEvents(await listItems<Event>("hub_timeline", user?.id, { appointmentId }));
  }, [user?.id, appointmentId]);

  useEffect(() => { refresh(); }, [refresh]);
  useHubRealtime("hub_timeline", appointmentId ?? null, refresh);

  const add = async () => {
    if (!draft.title.trim() || !draft.date) return;
    const payload: any = {
      stage: draft.stage,
      title: draft.title,
      case_ref: draft.case_ref || null,
      date: draft.date,
      note: draft.note || null,
      actor_role: viewerRole,
      auto_generated: false,
    };
    if (appointmentId && appointmentId !== "all") payload.appointment_id = appointmentId;
    await addItem<Event>("hub_timeline", user?.id, payload);
    setDraft({ id: "", stage: draft.stage, title: "", date: "" });
    await refresh();
  };
  const remove = async (id: string) => { await removeItem("hub_timeline", user?.id, id); await refresh(); };

  const sorted = useMemo(() => [...events].sort((a, b) => b.date.localeCompare(a.date)), [events]);
  const contextDisabled = appointmentId === "all";

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-[160px_1fr_140px_auto] gap-2">
          <Select value={draft.stage} onValueChange={(v) => setDraft({ ...draft, stage: v as Stage })}>
            <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(STAGE).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            className="h-9"
            placeholder={viewerRole === "lawyer" ? "Olay (ör. Cevap dilekçesi sunuldu)" : "Olay (ör. Avukata vekalet verildi)"}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <Input type="date" className="h-9" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          <Button size="sm" className="h-9 gap-1.5" onClick={add} disabled={contextDisabled}>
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
            <Briefcase className="w-3 h-3" /> Yeni olay eklemek için yukarıdan bir dava bağlamı seçin.
          </p>
        )}
      </Card>

      {sorted.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">Bu dava için henüz bir olay eklenmedi.</Card>
      ) : (
        <div className="relative pl-6">
          <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
          <div className="space-y-3">
            {sorted.map((ev) => {
              const meta = STAGE[ev.stage];
              const Icon = meta.icon;
              const isSystem = ev.auto_generated || ev.actor_role === "system";
              return (
                <div key={ev.id} className="relative">
                  <div className={cn("absolute -left-[18px] top-2 w-3 h-3 rounded-full bg-background border-2", meta.tone.replace("text-", "border-"))} />
                  <Card className={cn("p-3 flex items-start gap-3", isSystem && "bg-muted/30")}>
                    <Icon className={cn("w-4 h-4 shrink-0 mt-0.5", meta.tone)} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-[10px]">{meta.label}</Badge>
                        <p className="font-medium text-sm leading-tight">{ev.title}</p>
                        {isSystem && (
                          <Badge variant="secondary" className="text-[10px] gap-1">
                            <Bot className="w-3 h-3" /> Sistem
                          </Badge>
                        )}
                        {!isSystem && ev.actor_role && (
                          <Badge variant="outline" className="text-[10px]">
                            {ev.actor_role === "lawyer" ? "Avukat" : "Müvekkil"}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(ev.date).toLocaleDateString("tr-TR")}
                        {ev.case_ref && ` · ${ev.case_ref}`}
                      </p>
                      {ev.note && <p className="text-xs mt-1">{ev.note}</p>}
                    </div>
                    {!isSystem && (
                      <Button size="sm" variant="ghost" onClick={() => remove(ev.id)} className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default TimelineTab;

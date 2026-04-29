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
  Plus,
  Trash2,
  FileSignature,
  CreditCard,
  Gavel,
  CalendarCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { loadList, saveList, uid } from "./storage";
import { cn } from "@/lib/utils";

type Stage =
  | "created"
  | "payment"
  | "petition"
  | "hearing"
  | "decision"
  | "custom";

interface Event {
  id: string;
  stage: Stage;
  title: string;
  caseRef?: string;
  date: string;
  note?: string;
}

const STAGE: Record<Stage, { label: string; icon: any; tone: string }> = {
  created: { label: "Oluşturuldu", icon: Sparkles, tone: "text-blue-500" },
  payment: { label: "Ödeme", icon: CreditCard, tone: "text-emerald-500" },
  petition: { label: "Dilekçe", icon: FileSignature, tone: "text-violet-500" },
  hearing: { label: "Duruşma", icon: Gavel, tone: "text-amber-500" },
  decision: { label: "Karar", icon: CheckCircle2, tone: "text-primary" },
  custom: { label: "Diğer", icon: CalendarCheck, tone: "text-muted-foreground" },
};

export const TimelineTab = ({ viewerRole }: { viewerRole: "lawyer" | "client" }) => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [draft, setDraft] = useState<Event>({
    id: "",
    stage: "created",
    title: "",
    date: "",
  });

  useEffect(() => {
    setEvents(loadList<Event>(user?.id, "timeline"));
  }, [user?.id]);

  const persist = (next: Event[]) => {
    setEvents(next);
    saveList(user?.id, "timeline", next);
  };

  const add = () => {
    if (!draft.title.trim() || !draft.date) return;
    persist([{ ...draft, id: uid() }, ...events]);
    setDraft({ id: "", stage: draft.stage, title: "", date: "" });
  };
  const remove = (id: string) => persist(events.filter((e) => e.id !== id));

  const sorted = useMemo(
    () => [...events].sort((a, b) => b.date.localeCompare(a.date)),
    [events],
  );

  return (
    <div className="space-y-4">
      <Card className="p-3">
        <div className="grid grid-cols-1 md:grid-cols-[160px_1fr_140px_auto] gap-2">
          <Select
            value={draft.stage}
            onValueChange={(v) => setDraft({ ...draft, stage: v as Stage })}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STAGE).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            className="h-9"
            placeholder={
              viewerRole === "lawyer"
                ? "Olay (ör. Cevap dilekçesi sunuldu)"
                : "Olay (ör. Avukata vekalet verildi)"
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

      {sorted.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Henüz bir olay eklenmedi. Davalarınızın kronolojisini buradan oluşturun.
        </Card>
      ) : (
        <div className="relative pl-6">
          <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
          <div className="space-y-3">
            {sorted.map((ev) => {
              const meta = STAGE[ev.stage];
              const Icon = meta.icon;
              return (
                <div key={ev.id} className="relative">
                  <div
                    className={cn(
                      "absolute -left-[18px] top-2 w-3 h-3 rounded-full bg-background border-2",
                      meta.tone.replace("text-", "border-"),
                    )}
                  />
                  <Card className="p-3 flex items-start gap-3">
                    <Icon className={cn("w-4 h-4 shrink-0 mt-0.5", meta.tone)} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-[10px]">
                          {meta.label}
                        </Badge>
                        <p className="font-medium text-sm leading-tight">{ev.title}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(ev.date).toLocaleDateString("tr-TR")}
                        {ev.caseRef && ` · ${ev.caseRef}`}
                      </p>
                      {ev.note && <p className="text-xs mt-1">{ev.note}</p>}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => remove(ev.id)}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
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

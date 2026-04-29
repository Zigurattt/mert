import { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StickyNote, Trash2, Plus, Search, Lock, Eye, User2, Pin, Briefcase } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { listItems, addItem, updateItem, removeItem } from "./dataAdapter";
import { useHubRealtime } from "./useHubRealtime";
import { cn } from "@/lib/utils";

type Visibility = "shared" | "private_lawyer" | "private_client";

interface Note {
  id: string;
  title: string;
  body: string;
  case_ref?: string | null;
  updated_at: string;
  appointment_id?: string | null;
  visibility?: Visibility;
  pinned?: boolean;
  created_by?: string | null;
  lawyer_user_id?: string | null;
  client_user_id?: string | null;
}

interface Props {
  viewerRole: "lawyer" | "client";
  appointmentId?: string | "all" | null;
}

export const NotesTab = ({ viewerRole, appointmentId = "all" }: Props) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Note>({
    id: "", title: "", body: "", updated_at: "", visibility: "shared",
  });

  const refresh = useCallback(async () => {
    setNotes(await listItems<Note>("hub_notes", user?.id, { appointmentId }));
  }, [user?.id, appointmentId]);

  useEffect(() => { refresh(); }, [refresh]);
  useHubRealtime("hub_notes", appointmentId ?? null, refresh);

  const add = async () => {
    if (!draft.title.trim() && !draft.body.trim()) return;
    const payload: any = {
      title: draft.title,
      body: draft.body,
      case_ref: draft.case_ref || null,
      visibility: draft.visibility ?? "shared",
      pinned: !!draft.pinned,
    };
    if (appointmentId && appointmentId !== "all") payload.appointment_id = appointmentId;
    await addItem<Note>("hub_notes", user?.id, payload);
    setDraft({ id: "", title: "", body: "", updated_at: "", visibility: "shared" });
    await refresh();
  };

  const remove = async (id: string) => { await removeItem("hub_notes", user?.id, id); await refresh(); };
  const togglePin = async (n: Note) => {
    await updateItem<Note>("hub_notes", user?.id, n.id, { pinned: !n.pinned });
    await refresh();
  };

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...notes]
      .filter((n) => !term || n.title.toLowerCase().includes(term) || n.body.toLowerCase().includes(term) || (n.case_ref ?? "").toLowerCase().includes(term))
      .sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return (b.updated_at ?? "").localeCompare(a.updated_at ?? "");
      });
  }, [notes, q]);

  const contextDisabled = appointmentId === "all";

  return (
    <div className="space-y-4">
      <Card className="p-3 space-y-2">
        <Input
          className="h-9"
          placeholder={viewerRole === "lawyer" ? "Not başlığı (ör. Boşanma — strateji görüşmesi özeti)" : "Not başlığı (ör. Avukatımla görüşme notu)"}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <Textarea rows={3} placeholder="Not içeriği…" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
        <div className="flex flex-col md:flex-row gap-2 items-stretch md:items-center">
          <Input
            className="h-9 flex-1"
            placeholder="Dava/dosya referansı (opsiyonel)"
            value={draft.case_ref ?? ""}
            onChange={(e) => setDraft({ ...draft, case_ref: e.target.value })}
          />
          {viewerRole === "lawyer" && (
            <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <input
                type="checkbox"
                checked={draft.visibility === "private_lawyer"}
                onChange={(e) => setDraft({ ...draft, visibility: e.target.checked ? "private_lawyer" : "shared" })}
              />
              Yalnızca bana özel
            </label>
          )}
          <Button size="sm" className="h-9 gap-1.5" onClick={add} disabled={contextDisabled}>
            <Plus className="w-4 h-4" /> Not ekle
          </Button>
        </div>
        {contextDisabled && (
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <Briefcase className="w-3 h-3" /> Yeni not eklemek için yukarıdan bir dava bağlamı seçin.
          </p>
        )}
      </Card>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input className="h-9 pl-9" placeholder="Notlarda ara…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {list.length === 0 && <Card className="p-8 text-center text-sm text-muted-foreground md:col-span-2">Bu davada henüz not yok.</Card>}
        {list.map((n) => {
          const isPrivate = n.visibility === "private_lawyer" || n.visibility === "private_client";
          const addedByOpposite =
            (viewerRole === "lawyer" && n.created_by && n.created_by === n.client_user_id) ||
            (viewerRole === "client" && n.created_by && n.created_by === n.lawyer_user_id);
          return (
            <Card key={n.id} className={cn("p-3 space-y-1.5", n.pinned && "border-primary/40")}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <StickyNote className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="font-medium text-sm leading-tight truncate">{n.title || "(Başlıksız)"}</p>
                  {isPrivate ? (
                    <Badge variant="outline" className="text-[10px] gap-1"><Lock className="w-3 h-3" /> Özel</Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px] gap-1"><Eye className="w-3 h-3" /> Paylaşımlı</Badge>
                  )}
                  {addedByOpposite && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <User2 className="w-3 h-3" />
                      {viewerRole === "lawyer" ? "Müvekkil" : "Avukat"}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  <Button size="sm" variant="ghost" onClick={() => togglePin(n)} className="h-7 w-7 p-0" title="Sabitle">
                    <Pin className={cn("w-4 h-4", n.pinned ? "text-primary" : "text-muted-foreground")} />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(n.id)} className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              {n.body && <p className="text-xs whitespace-pre-wrap text-foreground/80">{n.body}</p>}
              <p className="text-[10px] text-muted-foreground">
                {n.updated_at ? new Date(n.updated_at).toLocaleString("tr-TR") : ""}
                {n.case_ref && ` · ${n.case_ref}`}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default NotesTab;

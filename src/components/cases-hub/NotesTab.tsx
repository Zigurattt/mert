import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StickyNote, Trash2, Plus, Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { listItems, addItem, removeItem } from "./dataAdapter";

interface Note {
  id: string;
  title: string;
  body: string;
  case_ref?: string | null;
  updated_at: string;
}

export const NotesTab = ({ viewerRole }: { viewerRole: "lawyer" | "client" }) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState<Note>({ id: "", title: "", body: "", updated_at: "" });

  const refresh = async () => setNotes(await listItems<Note>("hub_notes", user?.id));
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [user?.id]);

  const add = async () => {
    if (!draft.title.trim() && !draft.body.trim()) return;
    await addItem<Note>("hub_notes", user?.id, {
      title: draft.title,
      body: draft.body,
      case_ref: draft.case_ref || null,
    });
    setDraft({ id: "", title: "", body: "", updated_at: "" });
    await refresh();
  };

  const remove = async (id: string) => { await removeItem("hub_notes", user?.id, id); await refresh(); };

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...notes]
      .filter((n) => !term || n.title.toLowerCase().includes(term) || n.body.toLowerCase().includes(term) || (n.case_ref ?? "").toLowerCase().includes(term))
      .sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? ""));
  }, [notes, q]);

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
        <div className="flex flex-col md:flex-row gap-2">
          <Input
            className="h-9 flex-1"
            placeholder="Dava/dosya referansı (opsiyonel)"
            value={draft.case_ref ?? ""}
            onChange={(e) => setDraft({ ...draft, case_ref: e.target.value })}
          />
          <Button size="sm" className="h-9 gap-1.5" onClick={add}><Plus className="w-4 h-4" /> Not ekle</Button>
        </div>
      </Card>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input className="h-9 pl-9" placeholder="Notlarda ara…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {list.length === 0 && <Card className="p-8 text-center text-sm text-muted-foreground md:col-span-2">Henüz not yok. İlk notunuzu yukarıdan ekleyin.</Card>}
        {list.map((n) => (
          <Card key={n.id} className="p-3 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <StickyNote className="w-4 h-4 text-amber-500 shrink-0" />
                <p className="font-medium text-sm leading-tight truncate">{n.title || "(Başlıksız)"}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => remove(n.id)} className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            {n.body && <p className="text-xs whitespace-pre-wrap text-foreground/80">{n.body}</p>}
            <p className="text-[10px] text-muted-foreground">
              {n.updated_at ? new Date(n.updated_at).toLocaleString("tr-TR") : ""}
              {n.case_ref && ` · ${n.case_ref}`}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default NotesTab;

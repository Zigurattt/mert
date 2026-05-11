// AI'dan rol önerileri al, avukat segment-bazlı onaylasın ve uygulansın.

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { HearingSegment } from "@/lib/hearing/exportHearing";
import type { SpeakerRole } from "@/lib/hearing/roles";

interface Suggestion { id: string; role: string; confidence: number; reason: string }

interface Props {
  open: boolean;
  onClose: () => void;
  segments: HearingSegment[];
  roles: SpeakerRole[];
  onApply: (mapping: Record<string, string>) => void;
}

const RoleSuggestDialog = ({ open, onClose, segments, roles, onApply }: Props) => {
  const [loading, setLoading] = useState(false);
  const [sugg, setSugg] = useState<Suggestion[]>([]);
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});

  const segMap = useMemo(() => {
    const m = new Map<string, HearingSegment>();
    segments.forEach((s) => m.set(s.id, s));
    return m;
  }, [segments]);

  const roleMap = useMemo(() => {
    const m = new Map<string, SpeakerRole>();
    roles.forEach((r) => m.set(r.id, r));
    return m;
  }, [roles]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      if (segments.length === 0) { toast.error("Önce konuşma kaydedin."); return; }
      setLoading(true);
      setSugg([]);
      setAccepted({});
      try {
        const { data, error } = await supabase.functions.invoke("hearing-role-suggest", {
          body: {
            segments: segments.map((s) => ({ id: s.id, text: s.text, t: s.t, role: s.role })),
            roles: roles.map((r) => ({ id: r.id, label: r.label })),
          },
        });
        if (error) throw error;
        if ((data as any)?.error) throw new Error((data as any).error);
        if (cancelled) return;
        const list: Suggestion[] = (data as any).suggestions || [];
        setSugg(list);
        // Yüksek güvenli (>=0.7) önerileri varsayılan onaylı işaretle
        const init: Record<string, boolean> = {};
        list.forEach((s) => { init[s.id] = s.confidence >= 0.7 && segMap.get(s.id)?.role !== s.role; });
        setAccepted(init);
      } catch (e) {
        toast.error(`Öneri alınamadı: ${(e as Error).message}`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const apply = () => {
    const mapping: Record<string, string> = {};
    sugg.forEach((s) => { if (accepted[s.id]) mapping[s.id] = s.role; });
    if (Object.keys(mapping).length === 0) { toast.info("Onaylı öneri yok."); return; }
    onApply(mapping);
    toast.success(`${Object.keys(mapping).length} segment güncellendi.`);
    onClose();
  };

  const acceptedCount = Object.values(accepted).filter(Boolean).length;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto bg-background border-foreground/20">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Sparkles className="h-5 w-5" /> Rol Önerileri
          </DialogTitle>
          <DialogDescription>
            AI her segment için bir konuşmacı önerdi. İstediklerinizi onaylayıp tek seferde uygulayın.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-12 text-center text-foreground/70 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Öneriler hazırlanıyor…
          </div>
        ) : sugg.length === 0 ? (
          <p className="py-8 text-center text-foreground/60 text-sm">Henüz öneri yok.</p>
        ) : (
          <ScrollArea className="h-[420px] pr-3">
            <div className="space-y-2">
              {sugg.map((s) => {
                const seg = segMap.get(s.id);
                if (!seg) return null;
                const cur = roleMap.get(seg.role)?.label || seg.role;
                const next = roleMap.get(s.role)?.label || s.role;
                const same = seg.role === s.role;
                return (
                  <label
                    key={s.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      accepted[s.id]
                        ? "bg-foreground text-background border-foreground"
                        : "bg-background text-foreground border-foreground/25 hover:bg-foreground/5"
                    }`}
                  >
                    <Checkbox
                      checked={!!accepted[s.id]}
                      onCheckedChange={(v) => setAccepted((p) => ({ ...p, [s.id]: !!v }))}
                      disabled={same}
                      className="mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide opacity-80">
                        <span>{cur}</span>
                        <span>→</span>
                        <span className="font-semibold">{next}</span>
                        <span>·</span>
                        <span>%{Math.round(s.confidence * 100)} güven</span>
                        {same && <span className="opacity-60">(değişiklik yok)</span>}
                      </div>
                      <p className="text-sm mt-1 leading-relaxed line-clamp-3">{seg.text}</p>
                      {s.reason && (
                        <p className="text-[11px] opacity-70 mt-1 italic">{s.reason}</p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </ScrollArea>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>İptal</Button>
          <Button
            onClick={apply}
            disabled={loading || acceptedCount === 0}
            className="gap-1.5 bg-foreground text-background hover:bg-foreground/90"
          >
            <CheckCircle2 className="h-4 w-4" /> {acceptedCount} Öneriyi Uygula
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RoleSuggestDialog;

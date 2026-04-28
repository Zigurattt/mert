import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  User as UserIcon,
  CheckCircle,
  XCircle,
  CreditCard,
  FileText,
  Link2,
  MessageCircle,
  ChevronRight,
  CalendarClock,
  StickyNote,
  Tag as TagIcon,
  Send,
  Pin,
  Trash2,
  ExternalLink,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

/* ---------------- Types ---------------- */

export interface SmartAppointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  consultation_type: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  status: string;
  workflow_status: string;
  payment_status: string;
  meet_link: string | null;
  notes: string | null;
  client: { id: string; name: string; email: string; phone: string | null };
  __isDemo?: boolean;
}

interface InternalNote {
  id: string;
  note: string;
  pinned: boolean;
  created_at: string;
}

interface AppointmentTag {
  id: string;
  label: string;
  color: string;
}

interface Props {
  apt: SmartAppointment;
  stageInfo?: { stage: number; total: number; stageLabel: string };
  statusLabel: string;
  onAction: (id: string, action: string) => void;
  onOpenClient?: (clientId: string) => void;
}

/* --------------- Theme helpers --------------- */

const TAG_COLOR_CLASS: Record<string, string> = {
  bordo: "bg-bordo/20 text-bordo border-bordo/40",
  amber: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  green: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  blue: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  gray: "bg-muted text-muted-foreground border-border",
  red: "bg-red-500/15 text-red-400 border-red-500/30",
};

/* ---------------- Component ---------------- */

export const SmartAppointmentCard = ({
  apt,
  stageInfo,
  statusLabel,
  onAction,
  onOpenClient,
}: Props) => {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);

  // Side panels
  const [openReschedule, setOpenReschedule] = useState(false);
  const [openDocReq, setOpenDocReq] = useState(false);
  const [openNotes, setOpenNotes] = useState(false);
  const [openTag, setOpenTag] = useState(false);

  // Reschedule form
  const [rDate, setRDate] = useState("");
  const [rStart, setRStart] = useState("");
  const [rEnd, setREnd] = useState("");
  const [rReason, setRReason] = useState("");

  // Document request
  const [docMsg, setDocMsg] = useState(
    "Merhaba, dosyanız için aşağıdaki belgeleri tarafıma iletir misiniz: kimlik fotokopisi, vekaletname, ilgili sözleşme/yazışmalar."
  );

  // Internal notes / tags
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [tags, setTags] = useState<AppointmentTag[]>([]);
  const [newTagLabel, setNewTagLabel] = useState("");
  const [newTagColor, setNewTagColor] = useState("bordo");

  const isDemo = !!apt.__isDemo;

  /* ---------- data load (skip in demo) ---------- */
  useEffect(() => {
    if (!expanded || isDemo) return;
    (async () => {
      const [{ data: nData }, { data: tData }] = await Promise.all([
        supabase
          .from("appointment_internal_notes")
          .select("id, note, pinned, created_at")
          .eq("appointment_id", apt.id)
          .order("pinned", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("appointment_tags")
          .select("id, label, color")
          .eq("appointment_id", apt.id),
      ]);
      setNotes((nData as InternalNote[]) || []);
      setTags((tData as AppointmentTag[]) || []);
    })();
  }, [expanded, apt.id, isDemo]);

  /* ---------- Smart actions ---------- */

  const submitReschedule = async () => {
    if (!rDate || !rStart || !rEnd) {
      toast({ title: "Eksik bilgi", description: "Tarih ve saatleri doldurun.", variant: "destructive" });
      return;
    }
    if (isDemo) {
      toast({ title: "Demo modu", description: "Yeni tarih önerisi simüle edildi." });
      setOpenReschedule(false);
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.rpc("request_appointment_reschedule", {
      p_appointment_id: apt.id,
      p_proposed_date: rDate,
      p_proposed_start: rStart,
      p_proposed_end: rEnd,
      p_reason: rReason || null,
    });
    setBusy(false);
    if (error) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Gönderildi", description: (data as any)?.[0]?.message || "Müvekkile iletildi." });
    setOpenReschedule(false);
    setRDate(""); setRStart(""); setREnd(""); setRReason("");
  };

  const submitDocRequest = async () => {
    if (!docMsg.trim()) return;
    if (isDemo) {
      toast({ title: "Demo modu", description: "Belge talebi simüle edildi." });
      setOpenDocReq(false);
      return;
    }
    setBusy(true);
    const { error } = await supabase.rpc("request_documents_from_client", {
      p_appointment_id: apt.id,
      p_message: docMsg,
    });
    setBusy(false);
    if (error) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "İletildi", description: "Belge talebi müvekkile gönderildi." });
    setOpenDocReq(false);
  };

  const addNote = async () => {
    if (!newNote.trim() || isDemo) {
      if (isDemo) toast({ title: "Demo modu", description: "Not simüle edildi." });
      setNewNote("");
      return;
    }
    const { data: lawyerRow } = await supabase
      .from("lawyers").select("id").eq("user_id", (await supabase.auth.getUser()).data.user?.id).maybeSingle();
    if (!lawyerRow) return;
    const { data, error } = await supabase
      .from("appointment_internal_notes")
      .insert({ appointment_id: apt.id, lawyer_id: lawyerRow.id, note: newNote })
      .select("id, note, pinned, created_at")
      .single();
    if (error) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
      return;
    }
    setNotes((prev) => [data as InternalNote, ...prev]);
    setNewNote("");
  };

  const togglePin = async (n: InternalNote) => {
    if (isDemo) return;
    await supabase
      .from("appointment_internal_notes")
      .update({ pinned: !n.pinned })
      .eq("id", n.id);
    setNotes((prev) =>
      prev
        .map((x) => (x.id === n.id ? { ...x, pinned: !x.pinned } : x))
        .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    );
  };

  const removeNote = async (id: string) => {
    if (isDemo) return;
    await supabase.from("appointment_internal_notes").delete().eq("id", id);
    setNotes((prev) => prev.filter((x) => x.id !== id));
  };

  const addTag = async () => {
    if (!newTagLabel.trim() || isDemo) {
      if (isDemo) toast({ title: "Demo modu", description: "Etiket simüle edildi." });
      setNewTagLabel("");
      return;
    }
    const { data: lawyerRow } = await supabase
      .from("lawyers").select("id").eq("user_id", (await supabase.auth.getUser()).data.user?.id).maybeSingle();
    if (!lawyerRow) return;
    const { data, error } = await supabase
      .from("appointment_tags")
      .insert({ appointment_id: apt.id, lawyer_id: lawyerRow.id, label: newTagLabel, color: newTagColor })
      .select("id, label, color")
      .single();
    if (error) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
      return;
    }
    setTags((prev) => [...prev, data as AppointmentTag]);
    setNewTagLabel("");
    setOpenTag(false);
  };

  const removeTag = async (id: string) => {
    if (isDemo) return;
    await supabase.from("appointment_tags").delete().eq("id", id);
    setTags((prev) => prev.filter((x) => x.id !== id));
  };

  const copyMeetLink = async () => {
    if (!apt.meet_link) return;
    await navigator.clipboard.writeText(apt.meet_link);
    toast({ title: "Kopyalandı", description: "Toplantı linki panoya alındı." });
  };

  /* ---------- Derived UI ---------- */

  const stagePct = stageInfo
    ? Math.max(8, Math.round((stageInfo.stage / stageInfo.total) * 100))
    : 0;

  const ws = apt.workflow_status;
  const isCompleted = ws === "completed";
  const isCancelled = ws === "cancelled";

  return (
    <div
      className="group relative overflow-hidden rounded-xl border border-bordo/30 bg-gradient-to-br from-[hsl(0,0%,5%)] via-[hsl(0,0%,7%)] to-[hsl(0,30%,8%)] shadow-[0_4px_24px_-12px_hsl(var(--bordo)/0.6)] transition-all duration-300 hover:border-bordo/60 hover:shadow-[0_8px_32px_-8px_hsl(var(--bordo)/0.5)] animate-fade-in"
    >
      {/* Bordo left accent */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-bordo via-bordo/70 to-bordo/30" aria-hidden="true" />

      {/* Bordo glow on hover */}
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_top_right,hsl(var(--bordo)/0.12),transparent_60%)]" aria-hidden="true" />

      {/* ============ STICKY SUMMARY (TOP) ============ */}
      <div className="relative px-4 pt-4 pb-3 border-b border-bordo/15">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          {/* Client */}
          <button
            type="button"
            onClick={() => apt.client?.id && onOpenClient?.(apt.client.id)}
            className="group/btn flex items-center gap-3 text-left min-w-0"
          >
            <div className="w-10 h-10 rounded-lg bg-bordo/15 border border-bordo/30 flex items-center justify-center shrink-0 group-hover/btn:bg-bordo/25 transition-colors">
              <UserIcon className="w-5 h-5 text-bordo" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-semibold text-foreground truncate">
                <span className="underline decoration-dotted decoration-bordo/50 underline-offset-4 group-hover/btn:text-bordo transition-colors">
                  {apt.client?.name}
                </span>
                {isDemo && <span className="text-[10px] text-amber-500 font-medium">(Demo)</span>}
                <ChevronRight className="w-4 h-4 text-bordo/70 group-hover/btn:translate-x-0.5 transition-transform" />
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(apt.appointment_date), "d MMM yyyy", { locale: tr })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {apt.start_time?.slice(0, 5)}-{apt.end_time?.slice(0, 5)}
                </span>
                <span className="inline-flex items-center gap-1">
                  {apt.consultation_type === "video" ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                  {apt.consultation_type === "video" ? "Online" : "Yüz yüze"}
                </span>
              </div>
            </div>
          </button>

          {/* Status + price */}
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <Badge className="bg-bordo/15 text-bordo border-bordo/40 border">
              <Sparkles className="w-3 h-3 mr-1" />
              {statusLabel}
            </Badge>
            <span className="text-base font-bold text-foreground tabular-nums">
              {(apt.grand_total ?? apt.lawyer_net_amount)?.toLocaleString("tr-TR")} ₺
            </span>
          </div>
        </div>

        {/* Stage progress */}
        {stageInfo && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px] font-medium text-muted-foreground mb-1">
              <span className="uppercase tracking-wider">{stageInfo.stageLabel}</span>
              <span className="text-bordo">{stagePct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-bordo/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-bordo via-bordo/80 to-bordo/60 transition-all duration-700 ease-out"
                style={{ width: `${stagePct}%` }}
              />
            </div>
          </div>
        )}

        {/* Tags (always visible) */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {tags.map((t) => (
              <Badge
                key={t.id}
                className={`${TAG_COLOR_CLASS[t.color] || TAG_COLOR_CLASS.bordo} border text-[10px] py-0 px-1.5 gap-1`}
              >
                <TagIcon className="w-2.5 h-2.5" />
                {t.label}
                {!isDemo && (
                  <button
                    onClick={(e) => { e.stopPropagation(); removeTag(t.id); }}
                    className="ml-0.5 opacity-60 hover:opacity-100"
                    aria-label="Etiketi kaldır"
                  >
                    <XCircle className="w-2.5 h-2.5" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* ============ EXPANDABLE WORKFLOW DETAIL ============ */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-2 text-left text-xs font-medium text-bordo/80 hover:text-bordo hover:bg-bordo/5 transition-colors flex items-center justify-between"
        aria-expanded={expanded}
      >
        <span className="inline-flex items-center gap-1.5">
          <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-300 ${expanded ? "rotate-90" : ""}`} />
          İş Akışı & İç Notlar
        </span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {expanded ? "Kapat" : "Detay"}
        </span>
      </button>

      <div
        className={`grid transition-all duration-300 ease-out ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-3 space-y-3 border-t border-bordo/15">
            {apt.notes && (
              <div className="text-xs text-muted-foreground italic pt-2 border-l-2 border-bordo/40 pl-2">
                "{apt.notes}"
              </div>
            )}

            {/* Internal notes */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-bordo flex items-center gap-1">
                  <StickyNote className="w-3 h-3" />
                  İç Notlar (sadece siz)
                </span>
              </div>
              <div className="flex gap-1.5 mb-2">
                <Input
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Hızlı not ekle..."
                  className="h-8 text-xs bg-background/40 border-bordo/20 focus-visible:ring-bordo"
                  onKeyDown={(e) => e.key === "Enter" && addNote()}
                />
                <Button size="sm" onClick={addNote} className="h-8 bg-bordo hover:bg-bordo/90 text-white">
                  <Send className="w-3 h-3" />
                </Button>
              </div>
              {notes.length > 0 ? (
                <ul className="space-y-1 max-h-40 overflow-y-auto pr-1">
                  {notes.map((n) => (
                    <li
                      key={n.id}
                      className={`text-xs px-2 py-1.5 rounded-md border flex items-start gap-2 transition-colors ${
                        n.pinned ? "bg-bordo/10 border-bordo/40" : "bg-background/30 border-border/40"
                      }`}
                    >
                      <button onClick={() => togglePin(n)} className="text-bordo/70 hover:text-bordo shrink-0 mt-0.5">
                        <Pin className={`w-3 h-3 ${n.pinned ? "fill-bordo" : ""}`} />
                      </button>
                      <span className="flex-1 break-words">{n.note}</span>
                      <button onClick={() => removeNote(n.id)} className="text-muted-foreground hover:text-red-400 shrink-0">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-muted-foreground italic">Henüz iç not yok.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============ SMART ACTION BAR (BOTTOM) ============ */}
      {!isCancelled && (
        <div className="relative px-3 py-2.5 bg-black/40 border-t border-bordo/20 flex flex-wrap gap-1.5">
          {/* Workflow-specific primary actions */}
          {ws === "awaiting_lawyer_response" && (
            <>
              <Button size="sm" onClick={() => onAction(apt.id, "accept")} className="h-8 bg-bordo hover:bg-bordo/90 text-white">
                <CheckCircle className="w-3.5 h-3.5 mr-1" /> Kabul Et
              </Button>
              <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "reject")} className="h-8 border-bordo/40 text-bordo hover:bg-bordo/10">
                <XCircle className="w-3.5 h-3.5 mr-1" /> Reddet
              </Button>
            </>
          )}
          {ws === "awaiting_payment_plan" && (
            <Button size="sm" onClick={() => onAction(apt.id, "payment_plan")} className="h-8 bg-bordo hover:bg-bordo/90 text-white">
              <CreditCard className="w-3.5 h-3.5 mr-1" /> Ödeme Planı
            </Button>
          )}
          {ws === "awaiting_payment_plan_revision" && (
            <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "view_negotiation")} className="h-8 border-bordo/40 text-bordo hover:bg-bordo/10">
              <MessageCircle className="w-3.5 h-3.5 mr-1" /> Notları Gör
            </Button>
          )}
          {ws === "awaiting_documents" && (
            <Button size="sm" onClick={() => onAction(apt.id, "upload_documents")} className="h-8 bg-bordo hover:bg-bordo/90 text-white">
              <FileText className="w-3.5 h-3.5 mr-1" /> Belge Yükle
            </Button>
          )}
          {ws === "awaiting_document_correction" && (
            <Button size="sm" variant="destructive" onClick={() => onAction(apt.id, "fix_documents")} className="h-8">
              <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Belge Düzelt
            </Button>
          )}

          {/* Universal smart actions */}
          {!isCompleted && (
            <Button size="sm" variant="ghost" onClick={() => setOpenReschedule(true)} className="h-8 text-foreground/80 hover:text-bordo hover:bg-bordo/10">
              <CalendarClock className="w-3.5 h-3.5 mr-1" /> Yeniden Planla
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setOpenDocReq(true)} className="h-8 text-foreground/80 hover:text-bordo hover:bg-bordo/10">
            <Send className="w-3.5 h-3.5 mr-1" /> Belge İste
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setOpenTag(true)} className="h-8 text-foreground/80 hover:text-bordo hover:bg-bordo/10">
            <TagIcon className="w-3.5 h-3.5 mr-1" /> Etiket
          </Button>

          {/* Meeting */}
          {apt.consultation_type === "video" && apt.status === "confirmed" && !apt.meet_link && (
            <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "generate_meeting_link")} className="h-8 border-bordo/40 text-bordo hover:bg-bordo/10">
              <Link2 className="w-3.5 h-3.5 mr-1" /> Link Oluştur
            </Button>
          )}
          {apt.meet_link && (
            <>
              <Button size="sm" variant="outline" asChild className="h-8 border-bordo/40 text-bordo hover:bg-bordo/10">
                <a href={apt.meet_link} target="_blank" rel="noopener noreferrer">
                  <Video className="w-3.5 h-3.5 mr-1" /> Katıl
                </a>
              </Button>
              <Button size="sm" variant="ghost" onClick={copyMeetLink} className="h-8 text-foreground/80 hover:text-bordo hover:bg-bordo/10" title="Linki kopyala">
                <Link2 className="w-3.5 h-3.5" />
              </Button>
            </>
          )}

          {/* Details */}
          <Button size="sm" variant="ghost" onClick={() => onAction(apt.id, "details")} className="h-8 ml-auto text-muted-foreground hover:text-foreground" title="Detaylar">
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}

      {/* ============ DIALOGS ============ */}

      {/* Reschedule */}
      <Dialog open={openReschedule} onOpenChange={setOpenReschedule}>
        <DialogContent className="bg-[hsl(0,0%,7%)] border-bordo/30">
          <DialogHeader>
            <DialogTitle className="text-bordo flex items-center gap-2">
              <CalendarClock className="w-4 h-4" /> Yeni Tarih Öner
            </DialogTitle>
            <DialogDescription>
              Müvekkile yeni bir tarih/saat önerisi gönderin. Müvekkil kabul ederse randevu otomatik güncellenir.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-3 sm:col-span-1">
                <label className="text-xs text-muted-foreground">Tarih</label>
                <Input type="date" value={rDate} onChange={(e) => setRDate(e.target.value)} className="bg-background/40 border-bordo/20" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Başlangıç</label>
                <Input type="time" value={rStart} onChange={(e) => setRStart(e.target.value)} className="bg-background/40 border-bordo/20" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Bitiş</label>
                <Input type="time" value={rEnd} onChange={(e) => setREnd(e.target.value)} className="bg-background/40 border-bordo/20" />
              </div>
            </div>
            <Textarea
              value={rReason}
              onChange={(e) => setRReason(e.target.value)}
              placeholder="Açıklama (opsiyonel)"
              className="bg-background/40 border-bordo/20"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpenReschedule(false)}>Vazgeç</Button>
            <Button onClick={submitReschedule} disabled={busy} className="bg-bordo hover:bg-bordo/90 text-white">
              <Send className="w-3.5 h-3.5 mr-1" /> Öneriyi Gönder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document request */}
      <Dialog open={openDocReq} onOpenChange={setOpenDocReq}>
        <DialogContent className="bg-[hsl(0,0%,7%)] border-bordo/30">
          <DialogHeader>
            <DialogTitle className="text-bordo flex items-center gap-2">
              <FileText className="w-4 h-4" /> Müvekkilden Belge / Bilgi İste
            </DialogTitle>
            <DialogDescription>
              Mesajınız müvekkile bildirim olarak iletilecek.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={docMsg}
            onChange={(e) => setDocMsg(e.target.value)}
            rows={5}
            className="bg-background/40 border-bordo/20"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpenDocReq(false)}>Vazgeç</Button>
            <Button onClick={submitDocRequest} disabled={busy} className="bg-bordo hover:bg-bordo/90 text-white">
              <Send className="w-3.5 h-3.5 mr-1" /> Gönder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tag */}
      <Dialog open={openTag} onOpenChange={setOpenTag}>
        <DialogContent className="bg-[hsl(0,0%,7%)] border-bordo/30">
          <DialogHeader>
            <DialogTitle className="text-bordo flex items-center gap-2">
              <TagIcon className="w-4 h-4" /> Etiket Ekle
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              value={newTagLabel}
              onChange={(e) => setNewTagLabel(e.target.value)}
              placeholder="örn: Acil, Beklemede, Takipte"
              className="bg-background/40 border-bordo/20"
            />
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(TAG_COLOR_CLASS).map((c) => (
                <button
                  key={c}
                  onClick={() => setNewTagColor(c)}
                  className={`px-2 py-1 rounded-md text-[10px] border transition-all ${TAG_COLOR_CLASS[c]} ${
                    newTagColor === c ? "ring-2 ring-bordo scale-105" : "opacity-70"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpenTag(false)}>Vazgeç</Button>
            <Button onClick={addTag} className="bg-bordo hover:bg-bordo/90 text-white">
              Ekle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SmartAppointmentCard;

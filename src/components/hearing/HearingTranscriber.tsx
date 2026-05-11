// Duruşma Dinleyici — avukatın canlı duruşma transkripsiyon modülü.
// Web Speech API + manuel rol etiketleme + AI özet + PDF/DOCX/TXT/ses dışa aktarım.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Mic, MicOff, Square, Plus, Trash2, Pencil, FileDown, FileText, FileType2,
  AlertTriangle, Sparkles, Save, RotateCcw, AudioLines, Pause, Play, Loader2,
  Wand2,
} from "lucide-react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useHearingRecorder } from "@/hooks/useHearingRecorder";
import { FIXED_ROLES, makeCustomRole, type SpeakerRole, findRole } from "@/lib/hearing/roles";
import {
  exportHearing, exportHearingTxt, downloadAudio, type HearingSegment,
} from "@/lib/hearing/exportHearing";
import { supabase } from "@/integrations/supabase/client";
import HearingDocumentDraftDialog from "./HearingDocumentDraftDialog";
import RoleSuggestDialog from "./RoleSuggestDialog";

const STORAGE_KEY = "hearing-transcriber:autosave-v1";

interface AutoSaveSnapshot {
  title: string;
  segments: HearingSegment[];
  customRoles: SpeakerRole[];
  startedAt: number | null;
  durationSeconds: number;
}

function fmtTime(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(ss)}` : `${pad(m)}:${pad(ss)}`;
}

interface Props {
  /** Belirtilirse her kayıt otomatik olarak bu dava dosyasına bağlanır. */
  caseFileId?: string;
}

const HearingTranscriber = ({ caseFileId }: Props) => {
  const [title, setTitle] = useState("");
  const [customRoles, setCustomRoles] = useState<SpeakerRole[]>([]);
  const [activeRoleId, setActiveRoleId] = useState<string>("hakim");
  const [segments, setSegments] = useState<HearingSegment[]>([]);
  const [interim, setInterim] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number>(Date.now());
  const [showAddRole, setShowAddRole] = useState(false);
  const [newRoleLabel, setNewRoleLabel] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState("");
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [docSuggestions, setDocSuggestions] = useState<string[]>([]);
  const [roadmap, setRoadmap] = useState<string[]>([]);
  const [hearingDate, setHearingDate] = useState<string>(new Date().toISOString());
  const [showDraft, setShowDraft] = useState(false);
  const [showRoleSuggest, setShowRoleSuggest] = useState(false);

  const allRoles = useMemo<SpeakerRole[]>(() => [...FIXED_ROLES, ...customRoles], [customRoles]);
  const activeRoleIdRef = useRef(activeRoleId);
  useEffect(() => { activeRoleIdRef.current = activeRoleId; }, [activeRoleId]);
  const startedAtRef = useRef<number | null>(null);
  useEffect(() => { startedAtRef.current = startedAt; }, [startedAt]);

  const audio = useHearingRecorder();

  const handleFinal = useCallback((text: string) => {
    if (!text.trim()) return;
    const t = startedAtRef.current ? Math.floor((Date.now() - startedAtRef.current) / 1000) : 0;
    setSegments((prev) => {
      // Aynı rol ardışıksa son segmente ekle (1.5sn pencere — karmaşıklık için basit tutuyoruz)
      const last = prev[prev.length - 1];
      if (last && last.role === activeRoleIdRef.current && t - last.t < 4) {
        const updated = [...prev];
        updated[updated.length - 1] = { ...last, text: `${last.text} ${text}`.trim() };
        return updated;
      }
      return [
        ...prev,
        {
          id: `seg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          t,
          role: activeRoleIdRef.current,
          text: text.trim(),
        },
      ];
    });
    setInterim("");
  }, []);

  const handleInterim = useCallback((text: string) => setInterim(text), []);
  const handleSpeechError = useCallback((err: string) => toast.error(`Ses tanıma: ${err}`), []);

  const speech = useSpeechRecognition({
    lang: "tr-TR",
    onFinal: handleFinal,
    onInterim: handleInterim,
    onError: handleSpeechError,
  });

  // Süre sayacı
  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  // Otomatik kayıt (10sn)
  useEffect(() => {
    const id = setInterval(() => {
      try {
        const snap: AutoSaveSnapshot = {
          title, segments, customRoles, startedAt,
          durationSeconds: startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
      } catch { /* noop */ }
    }, 10000);
    return () => clearInterval(id);
  }, [title, segments, customRoles, startedAt]);

  // İlk açılış: snapshot kurtarma
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const snap = JSON.parse(raw) as AutoSaveSnapshot;
      if (snap?.segments?.length) {
        setTitle(snap.title || "");
        setSegments(snap.segments);
        setCustomRoles(snap.customRoles || []);
        toast.info(`Önceki oturum kurtarıldı (${snap.segments.length} kayıt). "Sıfırla" ile temizleyebilirsiniz.`);
      }
    } catch { /* noop */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Klavye kısayolları (1-9 = rol seç)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const r = allRoles.find((x) => x.shortcut === e.key);
      if (r) {
        e.preventDefault();
        setActiveRoleId(r.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [allRoles]);

  const handleStart = async () => {
    if (!speech.isSupported) {
      toast.error("Tarayıcınız ses tanımayı desteklemiyor. Chrome veya Edge ile açın.");
      return;
    }
    try {
      setStartedAt(Date.now());
      setHearingDate(new Date().toISOString());
      await audio.start();
      speech.start();
      toast.success("Kayıt başladı. Konuşan kişiyi seçmeyi unutmayın.");
    } catch (e) {
      toast.error(`Mikrofon erişimi reddedildi: ${(e as Error).message}`);
      setStartedAt(null);
    }
  };

  const handlePause = () => speech.stop();
  const handleResume = () => speech.start();

  const handleStop = () => {
    speech.stop();
    audio.stop();
    setStartedAt(null);
    setShowSummary(true);
  };

  const handleReset = () => {
    if (!confirm("Tüm transkript ve ses kaydı silinecek. Emin misiniz?")) return;
    speech.stop();
    audio.stop();
    audio.reset();
    setSegments([]);
    setSummary(""); setActionItems([]); setDocSuggestions([]); setRoadmap([]);
    setStartedAt(null);
    setTitle("");
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
    toast.success("Sıfırlandı.");
  };

  const handleAddRole = () => {
    if (!newRoleLabel.trim()) return;
    const role = makeCustomRole(newRoleLabel, customRoles.length);
    setCustomRoles((prev) => [...prev, role]);
    setActiveRoleId(role.id);
    setNewRoleLabel("");
    setShowAddRole(false);
  };

  const startEditSegment = (seg: HearingSegment) => {
    setEditingId(seg.id);
    setEditText(seg.text);
  };

  const saveEdit = () => {
    setSegments((prev) => prev.map((s) => (s.id === editingId ? { ...s, text: editText } : s)));
    setEditingId(null);
    setEditText("");
  };

  const deleteSegment = (id: string) => {
    setSegments((prev) => prev.filter((s) => s.id !== id));
  };

  const setSegmentRole = (id: string, roleId: string) => {
    setSegments((prev) => prev.map((s) => (s.id === id ? { ...s, role: roleId } : s)));
  };

  const duration = startedAt ? Math.floor((now - startedAt) / 1000) : 0;
  const finalDuration = useMemo(() => {
    if (segments.length === 0) return 0;
    return Math.max(...segments.map((s) => s.t), 0);
  }, [segments]);

  const buildPayload = () => ({
    title: title || `Duruşma ${new Date(hearingDate).toLocaleString("tr-TR")}`,
    hearingDate,
    durationSeconds: finalDuration || duration,
    roles: allRoles,
    segments,
    summary,
    actionItems,
    documentSuggestions: docSuggestions,
    roadmap,
  });

  const handleGenerateSummary = async () => {
    if (segments.length === 0) {
      toast.error("Özet için önce konuşma kaydedin.");
      return;
    }
    setSummarizing(true);
    try {
      const roleLabel = (id: string) => findRole(allRoles, id)?.label || id;
      const { data, error } = await supabase.functions.invoke("hearing-summary", {
        body: {
          title: title || "Duruşma",
          segments: segments.map((s) => ({ role: roleLabel(s.role), text: s.text, t: s.t })),
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setSummary((data as any).summary || "");
      setActionItems((data as any).action_items || []);
      setDocSuggestions((data as any).document_suggestions || []);
      setRoadmap((data as any).roadmap || []);
      toast.success("Özet ve yol haritası hazır.");
    } catch (e) {
      toast.error(`Özet alınamadı: ${(e as Error).message}`);
    } finally {
      setSummarizing(false);
    }
  };

  const handleSaveToDb = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error("Giriş yapmanız gerekiyor."); return; }
      const { error } = await supabase.from("case_file_hearings").insert({
        lawyer_id: user.id,
        case_file_id: caseFileId ?? null,
        title: title || `Duruşma ${new Date(hearingDate).toLocaleDateString("tr-TR")}`,
        hearing_date: hearingDate,
        duration_seconds: finalDuration || duration,
        segments: segments as any,
        roles: customRoles as any,
        summary: summary || null,
        action_items: actionItems as any,
        document_suggestions: docSuggestions as any,
        roadmap: roadmap as any,
      });
      if (error) throw error;
      toast.success("Duruşma kaydı veritabanına eklendi.");
    } catch (e) {
      toast.error(`Kaydedilemedi: ${(e as Error).message}`);
    }
  };

  const isRecording = !!startedAt && speech.isListening;

  return (
    <div className="space-y-4">
      {/* Browser uyarısı */}
      {!speech.isSupported && (
        <Card className="bg-background border-foreground/30">
          <CardContent className="pt-4 flex items-start gap-3 text-foreground">
            <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong>Tarayıcı desteklemiyor.</strong> Canlı transkripsiyon için lütfen Google Chrome,
              Microsoft Edge veya Safari kullanın.
            </div>
          </CardContent>
        </Card>
      )}

      {/* KVKK uyarısı */}
      <Card className="bg-foreground text-background border-foreground">
        <CardContent className="pt-4 flex items-start gap-3 text-xs">
          <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Gizlilik:</strong> Ses kaydı ve transkript yalnızca cihazınızda işlenir.
            Sunucuya yalnızca siz "Kaydı Sakla" derseniz yüklenir. Mahkeme salonunda kayıt için
            <strong> CMK m. 183</strong> uyarınca duruşma başkanından izin alınız.
          </div>
        </CardContent>
      </Card>

      {/* Başlık + kontrol bar */}
      <Card className="bg-background border-foreground/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <CardTitle className="text-lg text-foreground">Duruşma Dinleyici</CardTitle>
              <CardDescription className="text-xs text-foreground/70">
                Tek mikrofonla canlı Türkçe transkripsiyon · Konuşmacıyı tıklayarak veya 1-9 tuşlarıyla seçin
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {!isRecording && !startedAt && (
                <Button
                  onClick={handleStart}
                  className="gap-2 bg-foreground text-background hover:bg-foreground/90"
                  disabled={!speech.isSupported}
                >
                  <Mic className="h-4 w-4" /> Kaydı Başlat
                </Button>
              )}
              {startedAt && speech.isListening && (
                <Button onClick={handlePause} variant="outline" className="gap-2 bg-background text-foreground border-foreground/30">
                  <Pause className="h-4 w-4" /> Duraklat
                </Button>
              )}
              {startedAt && !speech.isListening && (
                <Button onClick={handleResume} variant="outline" className="gap-2 bg-background text-foreground border-foreground/30">
                  <Play className="h-4 w-4" /> Devam
                </Button>
              )}
              {startedAt && (
                <Button onClick={handleStop} className="gap-2 bg-foreground text-background hover:bg-foreground/90">
                  <Square className="h-4 w-4" /> Bitir
                </Button>
              )}
              <Button onClick={handleReset} variant="ghost" size="icon" title="Sıfırla" className="text-foreground hover:bg-foreground/10">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="Duruşma başlığı (ör. 2024/123 E. – 1. Celse)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-sm bg-background text-foreground border-foreground/30 placeholder:text-foreground/40"
          />
          <div className="flex items-center gap-3 text-xs text-foreground/70 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isRecording ? "bg-foreground animate-pulse" : "bg-foreground/30"}`} />
              {isRecording ? "Dinleniyor" : startedAt ? "Duraklatıldı" : "Hazır"}
            </span>
            <span>⏱ {fmtTime(duration)}</span>
            <span>📝 {segments.length} kayıt</span>
            {audio.audioBlob && <span>🎙 {(audio.audioBlob.size / 1024 / 1024).toFixed(1)} MB ses</span>}
          </div>
        </CardContent>
      </Card>

      {/* Konuşmacı seçim bar */}
      <Card className="bg-background border-foreground/20">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="text-sm text-foreground">Şu an konuşan</CardTitle>
              <CardDescription className="text-[11px] text-foreground/70">
                Klavye kısayolları: 1-9. Yeni rol eklemek için "+ Rol Ekle".
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRoleSuggest(true)}
              disabled={segments.length === 0}
              className="gap-1.5 bg-background text-foreground border-foreground/30 hover:bg-foreground/5"
            >
              <Wand2 className="h-3.5 w-3.5" /> Rol Öner
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {allRoles.map((r) => {
              const active = r.id === activeRoleId;
              return (
                <button
                  key={r.id}
                  onClick={() => setActiveRoleId(r.id)}
                  className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                    active
                      ? "bg-foreground text-background border-foreground"
                      : "bg-background text-foreground border-foreground/30 hover:bg-foreground/5"
                  }`}
                >
                  <span className="font-bold">{r.badge}</span>
                  <span>{r.label}</span>
                  {r.shortcut && (
                    <kbd className={`ml-1 px-1 py-0.5 text-[10px] rounded border ${
                      active ? "border-background/40 bg-background/15" : "border-foreground/30 bg-background"
                    }`}>{r.shortcut}</kbd>
                  )}
                  {!r.fixed && (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCustomRoles((prev) => prev.filter((x) => x.id !== r.id));
                        if (activeRoleId === r.id) setActiveRoleId("hakim");
                      }}
                      className="ml-1 opacity-70 hover:opacity-100"
                      title="Rolü sil"
                    >
                      ×
                    </span>
                  )}
                </button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddRole(true)}
              className="gap-1 h-auto py-1.5 px-3 text-xs bg-background text-foreground border-foreground/30 hover:bg-foreground/5"
            >
              <Plus className="h-3.5 w-3.5" /> Rol Ekle
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transkript */}
      <Card className="bg-background border-foreground/20">
        <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-sm flex items-center gap-2 text-foreground">
              <AudioLines className="h-4 w-4" /> Canlı Transkript
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={segments.length === 0}
              onClick={() => setShowDraft(true)}
              className="gap-1.5 bg-background text-foreground border-foreground/30 hover:bg-foreground/5"
            >
              <FileText className="h-3.5 w-3.5" /> Belge Üret
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[420px] pr-3">
            <div className="space-y-2">
              {segments.length === 0 && !interim && (
                <div className="text-center text-foreground/60 text-sm py-12">
                  Henüz kayıt yok. <strong>Kaydı Başlat</strong> butonuna tıklayın ve konuşmaya başlayın.
                </div>
              )}
              {segments.map((seg) => {
                const role = findRole(allRoles, seg.role);
                const editing = editingId === seg.id;
                return (
                  <div key={seg.id} className="group rounded-lg border border-foreground/20 bg-background p-2.5 text-foreground">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 text-[11px] text-foreground/70">
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-sm bg-foreground text-background text-[10px] font-bold">
                          {role?.badge || "?"}
                        </span>
                        <select
                          value={seg.role}
                          onChange={(e) => setSegmentRole(seg.id, e.target.value)}
                          className="bg-background border-none text-xs font-medium cursor-pointer hover:underline text-foreground"
                        >
                          {allRoles.map((r) => (
                            <option key={r.id} value={r.id} className="bg-background text-foreground">{r.label}</option>
                          ))}
                        </select>
                        <span className="opacity-60">·</span>
                        <span className="font-mono">{fmtTime(seg.t)}</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-foreground hover:bg-foreground/10" onClick={() => startEditSegment(seg)} title="Düzenle">
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-foreground hover:bg-foreground/10" onClick={() => deleteSegment(seg.id)} title="Sil">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {editing ? (
                      <div className="mt-1.5 space-y-1.5">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full min-h-[60px] rounded border border-foreground/30 bg-background text-foreground p-2 text-sm"
                        />
                        <div className="flex gap-1.5">
                          <Button size="sm" onClick={saveEdit} className="bg-foreground text-background hover:bg-foreground/90">Kaydet</Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>İptal</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm mt-1 leading-relaxed text-foreground">{seg.text}</p>
                    )}
                  </div>
                );
              })}
              {interim && (
                <div className="rounded-lg border border-dashed border-foreground/30 bg-background p-2.5 italic text-sm text-foreground/70">
                  <span className="text-[11px] font-bold">{findRole(allRoles, activeRoleId)?.badge}</span>{" "}
                  {interim}…
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Add role dialog */}
      <Dialog open={showAddRole} onOpenChange={setShowAddRole}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Rol Ekle</DialogTitle>
            <DialogDescription>Örn. "2. Karşı Avukat", "Tercüman", "Müşteki Vekili"</DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Rol adı"
            value={newRoleLabel}
            onChange={(e) => setNewRoleLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddRole()}
            autoFocus
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowAddRole(false)}>İptal</Button>
            <Button onClick={handleAddRole}>Ekle</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Summary dialog */}
      <Dialog open={showSummary} onOpenChange={setShowSummary}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" /> Duruşma Bitti — Özet & Çıktı
            </DialogTitle>
            <DialogDescription>
              {segments.length} kayıt · {fmtTime(finalDuration)} süre. AI özet ücretsiz olarak bir kez üretilir.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!summary ? (
              <div className="rounded-lg border border-border bg-muted/20 p-4 text-center">
                <Button onClick={handleGenerateSummary} disabled={summarizing} className="gap-2">
                  {summarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {summarizing ? "Üretiliyor…" : "AI Özet & Yol Haritası Üret"}
                </Button>
                <p className="text-[11px] text-muted-foreground mt-2">
                  Özet, yapılacaklar listesi, belge önerileri ve sonraki celse yol haritası tek istekte gelir.
                </p>
              </div>
            ) : (
              <>
                <section>
                  <h4 className="text-sm font-semibold mb-1">Özet</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">{summary}</p>
                </section>
                {actionItems.length > 0 && (
                  <section>
                    <h4 className="text-sm font-semibold mb-1">Yapılacaklar</h4>
                    <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                      {actionItems.map((a, i) => <li key={i}>{a}</li>)}
                    </ol>
                  </section>
                )}
                {docSuggestions.length > 0 && (
                  <section>
                    <h4 className="text-sm font-semibold mb-1">Belge Önerileri</h4>
                    <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                      {docSuggestions.map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                  </section>
                )}
                {roadmap.length > 0 && (
                  <section>
                    <h4 className="text-sm font-semibold mb-1">Yol Haritası</h4>
                    <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                      {roadmap.map((a, i) => <li key={i}>{a}</li>)}
                    </ol>
                  </section>
                )}
              </>
            )}

            <div className="border-t border-border pt-3">
              <h4 className="text-sm font-semibold mb-2">İndir & Sakla</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                <Button variant="outline" size="sm" onClick={() => exportHearing(buildPayload(), "pdf")} className="gap-1.5">
                  <FileType2 className="h-4 w-4" /> PDF
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportHearing(buildPayload(), "docx")} className="gap-1.5">
                  <FileText className="h-4 w-4" /> DOCX
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportHearingTxt(buildPayload())} className="gap-1.5">
                  <FileDown className="h-4 w-4" /> TXT
                </Button>
                {audio.audioBlob && (
                  <Button variant="outline" size="sm" onClick={() => downloadAudio(audio.audioBlob!, title || "durusma")} className="gap-1.5 col-span-2">
                    <AudioLines className="h-4 w-4" /> Ses Kaydını İndir (.webm)
                  </Button>
                )}
                <Button size="sm" onClick={handleSaveToDb} className="gap-1.5 col-span-full">
                  <Save className="h-4 w-4" /> Duruşmayı Kaydet (Veritabanı)
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowSummary(false)}>Kapat</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Belge taslağı üretimi */}
      <HearingDocumentDraftDialog
        open={showDraft}
        onClose={() => setShowDraft(false)}
        title={title || `Duruşma ${new Date(hearingDate).toLocaleDateString("tr-TR")}`}
        segments={segments}
        roleLabel={(id) => findRole(allRoles, id)?.label || id}
      />

      {/* Rol önerisi */}
      <RoleSuggestDialog
        open={showRoleSuggest}
        onClose={() => setShowRoleSuggest(false)}
        segments={segments}
        roles={allRoles}
        onApply={(mapping) => {
          setSegments((prev) => prev.map((s) => (mapping[s.id] ? { ...s, role: mapping[s.id] } : s)));
        }}
      />
    </div>
  );
};

export default HearingTranscriber;

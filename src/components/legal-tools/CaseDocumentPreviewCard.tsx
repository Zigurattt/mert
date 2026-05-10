// Müvekkil 360 — Dava biletinin altında: iş akışına göre üretilecek/yüklenecek belgeleri
// iki sütunlu (AI ile Üretilecek / Sisteme Yüklenecek) listele. Her sütunda bağımsız sıralama,
// checklist (üretildi/yüklendi) durumu ve tamamlanma yüzdesi.
import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Sparkles, Save, CheckCircle2, ListChecks, Upload, HelpCircle, Eye, Circle, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { CASE_TYPES, CASE_SUBTYPES, getWorkflowForCase, getCaseTypeLabel, getCaseSubtypeLabel } from "@/constants/caseWorkflows";
import { getAllTemplates, type DocumentTemplate, compareTemplates } from "@/constants/documentTemplates";
import DocumentWizard from "./DocumentWizard";
import TemplatePreviewDialog from "./TemplatePreviewDialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Module-level cache: tüm şablonları bir kez tara, spec→[], spec→sub→[] indekslerini oluştur.
// 6400+ şablon olduğu için her render'da getAllTemplates().filter() çağırmak ciddi kasma yaratıyor.
let _SPEC_INDEX: { specs: string[]; bySpec: Map<string, DocumentTemplate[]>; subBySpec: Map<string, string[]> } | null = null;
function getSpecIndex() {
  if (_SPEC_INDEX) return _SPEC_INDEX;
  const all = getAllTemplates();
  const bySpec = new Map<string, DocumentTemplate[]>();
  const subSetBySpec = new Map<string, Set<string>>();
  for (const t of all) {
    if (!t.specialization) continue;
    let arr = bySpec.get(t.specialization);
    if (!arr) { arr = []; bySpec.set(t.specialization, arr); }
    arr.push(t);
    if (t.subSpecialization) {
      let s = subSetBySpec.get(t.specialization);
      if (!s) { s = new Set(); subSetBySpec.set(t.specialization, s); }
      s.add(t.subSpecialization);
    }
  }
  for (const arr of bySpec.values()) arr.sort(compareTemplates);
  const subBySpec = new Map<string, string[]>();
  for (const [k, s] of subSetBySpec) {
    subBySpec.set(k, Array.from(s).sort((a, b) => a.localeCompare(b, "tr-TR")));
  }
  const specs = Array.from(bySpec.keys()).sort((a, b) => a.localeCompare(b, "tr-TR"));
  _SPEC_INDEX = { specs, bySpec, subBySpec };
  return _SPEC_INDEX;
}


interface Props {
  caseFile: { id: string; title: string; case_type: string; case_subtype?: string | null };
  clientId: string;
  isDemo?: boolean;
  onUpdated?: () => void;
}

// Spesifik dava türü → varsayılan hukuk uzmanlık alanı (eski case_type'dan göç için)
const CASE_TO_SPECIALIZATIONS: Record<string, string[]> = {
  civil_case: ["Aile Hukuku", "Borçlar Hukuku", "Tüketici Hukuku", "Miras Hukuku", "Gayrimenkul Hukuku", "İş Hukuku", "Kira Hukuku"],
  execution: ["İcra ve İflas Hukuku", "İcra İflas Hukuku"],
  criminal: ["Ceza Hukuku"],
  administrative: ["İdare Hukuku", "Vergi Hukuku"],
  mediation: ["İş Hukuku", "Aile Hukuku", "Ticaret Hukuku", "Tüketici Hukuku"],
  reconciliation: ["Ceza Hukuku"],
};

// Hukuk uzmanlık alanı → DB için case_type karşılığı (Davaya Kaydet için)
const SPEC_TO_CASE_TYPE: Record<string, string> = {
  "Aile Hukuku": "civil_case",
  "Borçlar Hukuku": "civil_case",
  "Tüketici Hukuku": "civil_case",
  "Miras Hukuku": "civil_case",
  "Gayrimenkul Hukuku": "civil_case",
  "İş Hukuku": "civil_case",
  "Kira Hukuku": "civil_case",
  "Ticaret Hukuku": "civil_case",
  "Medeni Hukuku": "civil_case",
  "Sağlık Hukuku": "civil_case",
  "Sigorta Hukuku": "civil_case",
  "İnşaat Hukuku": "civil_case",
  "Bilişim Hukuku": "civil_case",
  "Bankacılık Hukuku": "civil_case",
  "Finans Hukuku": "civil_case",
  "Marka Hukuku": "civil_case",
  "Patent Hukuku": "civil_case",
  "Telif Hukuku": "civil_case",
  "Rekabet Hukuku": "civil_case",
  "Spor Hukuku": "civil_case",
  "Çevre Hukuku": "civil_case",
  "Enerji Hukuku": "civil_case",
  "Ulaştırma Hukuku": "civil_case",
  "Denizcilik Hukuku": "civil_case",
  "Havacılık Hukuku": "civil_case",
  "Gümrük Hukuku": "administrative",
  "İcra İflas Hukuku": "execution",
  "İcra ve İflas Hukuku": "execution",
  "Ceza Hukuku": "criminal",
  "İdare Hukuku": "administrative",
  "Vergi Hukuku": "administrative",
  "Anayasa Hukuku": "administrative",
  "İnsan Hakları": "administrative",
  "Arabuluculuk": "mediation",
  "Uzlaştırma": "reconciliation",
};

type Status = { ready: boolean; createdAt?: string; fileName?: string };
type Row = {
  name: string;
  order: number;
  template?: DocumentTemplate;
  mode: "ai" | "upload";
  status: Status;
};

function tr(s: string) { return s.toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim(); }

function matchTemplate(name: string, pool: DocumentTemplate[]): DocumentTemplate | undefined {
  const n = tr(name);
  let m = pool.find((t) => tr(t.title) === n);
  if (m) return m;
  m = pool.find((t) => tr(t.title).includes(n) || n.includes(tr(t.title)));
  if (m) return m;
  m = pool.find((t) => (t.tags || []).some((g) => n.includes(tr(g))));
  return m;
}

export const CaseDocumentPreviewCard = ({ caseFile, clientId, isDemo, onUpdated }: Props) => {
  // Tüm şablonlardan mevcut hukuk uzmanlık alanları (modül-seviyesi cache)
  const SPEC_INDEX = getSpecIndex();
  const allSpecs = SPEC_INDEX.specs;

  // Başlangıç uzmanlık alanı: case_type'tan türet
  const initialSpec = useMemo(() => {
    const candidates = CASE_TO_SPECIALIZATIONS[caseFile.case_type] || [];
    return candidates.find((s) => allSpecs.includes(s)) || allSpecs[0] || "";
  }, [caseFile.case_type, allSpecs]);

  const [specialization, setSpecialization] = useState<string>(initialSpec);
  const [subSpecialization, setSubSpecialization] = useState<string>("");
  const [aiPage, setAiPage] = useState(1);
  const [upPage, setUpPage] = useState(1);
  const PAGE_SIZE = 5;

  const [saving, setSaving] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [presetSpec, setPresetSpec] = useState<string | undefined>();
  const [presetSub, setPresetSub] = useState<string | undefined>();
  const [presetCat, setPresetCat] = useState<string | undefined>();
  const [presetTpl, setPresetTpl] = useState<string | undefined>();
  const [presetMode, setPresetMode] = useState<"ai" | "upload">("ai");
  const [previewTpl, setPreviewTpl] = useState<DocumentTemplate | null>(null);
  const [dirty, setDirty] = useState(false);
  const [showOnlyMissing, setShowOnlyMissing] = useState(false);
  const [statusMap, setStatusMap] = useState<Record<string, Status>>({});

  // Seçilen uzmanlık için alt alanlar (cache'ten)
  const subSpecs = useMemo(() => {
    if (!specialization) return [];
    return SPEC_INDEX.subBySpec.get(specialization) || [];
  }, [specialization, SPEC_INDEX]);

  // Türetilen case_type (iş akışı + DB için)
  const derivedCaseType = useMemo(() => {
    return SPEC_TO_CASE_TYPE[specialization] || caseFile.case_type || "civil_case";
  }, [specialization, caseFile.case_type]);

  const workflow = useMemo(() => getWorkflowForCase(derivedCaseType, ""), [derivedCaseType]);

  // Mevcut belge durumlarını çek
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (isDemo || !caseFile.id) return;
      try {
        const { data, error } = await supabase
          .from("lawyer_case_documents" as any)
          .select("template_id, production_mode, file_name, created_at")
          .eq("case_file_id", caseFile.id);
        if (error || cancelled) return;
        const map: Record<string, Status> = {};
        for (const r of (data || []) as any[]) {
          if (!r.template_id) continue;
          map[r.template_id] = { ready: true, createdAt: r.created_at, fileName: r.file_name };
        }
        setStatusMap(map);
      } catch { /* sessiz */ }
    })();
    return () => { cancelled = true; };
  }, [caseFile.id, isDemo, wizardOpen]);

  const { aiRows, uploadRows } = useMemo(() => {
    // 1) Cache'ten doğrudan al (her renderda 6400+ tarama YOK)
    const base = SPEC_INDEX.bySpec.get(specialization) || [];
    const pool = subSpecialization
      ? base.filter((t) => t.subSpecialization === subSpecialization)
      : base;

    const ai: Row[] = [];
    const up: Row[] = [];
    const seenTplIds = new Set<string>();
    const seenNames = new Set<string>();

    // 2) Şablon havuzundan satırları üret
    for (const tpl of pool) {
      if (seenTplIds.has(tpl.id)) continue;
      seenTplIds.add(tpl.id);
      seenNames.add(tr(tpl.title));
      const mode = (tpl.productionMode || "ai") as "ai" | "upload";
      const status = statusMap[tpl.id] || { ready: false };
      const row: Row = { name: tpl.title, order: 0, template: tpl, mode, status };
      (mode === "upload" ? up : ai).push(row);
    }

    // 3) İş akışından gelen ek "gerekli belgeler" — şablon havuzunda yoksa eksik olarak ekle
    for (const step of workflow) {
      for (const docName of step.requiredDocuments) {
        const key = tr(docName);
        if (seenNames.has(key)) continue;
        const tpl = matchTemplate(docName, pool);
        if (tpl && seenTplIds.has(tpl.id)) continue;
        seenNames.add(key);
        const looksLikeUpload = /vekaletname|nüfus|tapu|fatura|dekont|sgk|tebligat|rapor|belge|kimlik|sözleşme örneği|noter|tebliğ/i.test(docName);
        const mode: "ai" | "upload" = tpl ? (tpl.productionMode || "ai") : (looksLikeUpload ? "upload" : "ai");
        const status = (tpl && statusMap[tpl.id]) || { ready: false };
        if (tpl) seenTplIds.add(tpl.id);
        const row: Row = { name: docName, order: 0, template: tpl, mode, status };
        (mode === "upload" ? up : ai).push(row);
      }
    }

    ai.forEach((r, i) => (r.order = i + 1));
    up.forEach((r, i) => (r.order = i + 1));
    return { aiRows: ai, uploadRows: up };
  }, [specialization, subSpecialization, workflow, statusMap, SPEC_INDEX]);

  // Filtre/uzmanlık değişince sayfayı sıfırla
  useEffect(() => { setAiPage(1); setUpPage(1); }, [specialization, subSpecialization, showOnlyMissing]);


  const aiDone = aiRows.filter((r) => r.status.ready).length;
  const upDone = uploadRows.filter((r) => r.status.ready).length;
  const total = aiRows.length + uploadRows.length;
  const totalDone = aiDone + upDone;
  const pct = total ? Math.round((totalDone / total) * 100) : 0;

  const save = async () => {
    if (isDemo) { toast.info("Demo modunda dava türü değiştirilemez"); setDirty(false); return; }
    setSaving(true);
    try {
      const newCaseType = SPEC_TO_CASE_TYPE[specialization] || caseFile.case_type || "civil_case";
      const newSubtype = subSpecialization || null;
      const { error } = await supabase
        .from("lawyer_case_files" as any)
        .update({ case_type: newCaseType, case_subtype: newSubtype })
        .eq("id", caseFile.id);
      if (error) throw error;
      toast.success("Hukuk alanı güncellendi");
      setDirty(false);
      onUpdated?.();
    } catch (e: any) { toast.error("Güncellenemedi: " + (e?.message || "")); }
    finally { setSaving(false); }
  };

  const open = (row: Row, mode: "ai" | "upload") => {
    setPresetSpec(row.template?.specialization);
    setPresetSub(row.template?.subSpecialization);
    setPresetCat(row.template?.category);
    setPresetTpl(row.template?.id);
    setPresetMode(mode);
    setWizardOpen(true);
  };

  const Column = ({
    title, icon, rows, mode, done, accent, emptyText, page, setPage,
  }: { title: string; icon: React.ReactNode; rows: Row[]; mode: "ai" | "upload"; done: number; accent: string; emptyText: string; page: number; setPage: (n: number) => void }) => {
    const visible = showOnlyMissing ? rows.filter((r) => !r.status.ready) : rows;
    const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    const pageRows = visible.slice(start, start + PAGE_SIZE);
    return (
      <div className="rounded-md border bg-background/60 p-2 flex flex-col min-h-[140px]">
        <div className="flex items-center gap-1.5 px-1 pb-1.5 mb-1.5 border-b">
          {icon}
          <span className="text-[11px] font-semibold">{title}</span>
          <Badge variant="outline" className={`ml-auto text-[9px] h-4 px-1 ${accent}`}>{done}/{rows.length} hazır</Badge>
        </div>
        {rows.length > 0 && (
          <Progress value={rows.length ? (done / rows.length) * 100 : 0} className="h-1 mb-2" />
        )}
        {visible.length === 0 ? (
          <p className="text-[11px] text-muted-foreground text-center py-3">
            {rows.length === 0 ? emptyText : "Eksik kalan belge yok 🎉"}
          </p>
        ) : (
          <>
            <ul className="space-y-1">
              {pageRows.map((r) => (
                <li key={`${r.order}-${r.name}`} className={`flex items-center justify-between gap-2 px-1.5 py-1 rounded transition-colors ${r.status.ready ? "bg-emerald-500/5" : "hover:bg-muted/40"}`}>
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-[10px] text-muted-foreground tabular-nums w-5 shrink-0 font-mono">{r.order}.</span>
                    {r.status.ready
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      : r.template
                        ? <Circle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        : <HelpCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    <div className="min-w-0 flex-1">
                      <div className={`text-[11px] truncate ${r.status.ready ? "line-through text-muted-foreground" : ""}`} title={r.name}>{r.name}</div>
                      {r.status.ready && r.status.fileName && (
                        <div className="text-[9px] text-emerald-700 truncate">✓ {r.status.fileName}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    {r.template && (
                      <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setPreviewTpl(r.template!)} title="Önizle">
                        <Eye className="w-3 h-3" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant={r.status.ready ? "outline" : (r.template ? "default" : "outline")}
                      className="h-6 text-[10px] px-2"
                      onClick={() => open(r, mode)}
                    >
                      {mode === "ai" ? <Sparkles className="w-3 h-3 mr-1" /> : <Upload className="w-3 h-3 mr-1" />}
                      {r.status.ready ? "Yeniden" : (mode === "ai" ? "Üret" : "Yükle")}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t">
                <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft className="w-3 h-3" />
                </Button>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {start + 1}-{Math.min(start + PAGE_SIZE, visible.length)} / {visible.length}
                </span>
                <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px]" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                  <ChevronRight className="w-3 h-3" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <Card className="p-3 bg-gradient-to-br from-primary/5 via-transparent to-transparent border-primary/20">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground">Otomatik Belge Üretim Önizlemesi</div>
            <div className="text-[10px] text-muted-foreground truncate">
              {specialization}{subSpecialization && ` · ${subSpecialization}`} · {totalDone}/{total} belge hazır
            </div>
          </div>
        </div>
        <Badge variant={pct === 100 ? "default" : "outline"} className="text-[10px]">%{pct} tamam</Badge>
      </div>

      {/* Genel ilerleme */}
      <Progress value={pct} className="h-1.5 mb-2" />

      {/* Ana hukuk alanı + alt alan seçici */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 mb-3 p-2 bg-background/60 rounded-md border">
        <div>
          <Label className="text-[10px] text-muted-foreground">Ana hukuk alanı</Label>
          <Select value={specialization} onValueChange={(v) => { setSpecialization(v); setSubSpecialization(""); setDirty(true); }}>
            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Hukuk alanı seçin" /></SelectTrigger>
            <SelectContent className="max-h-72">
              {allSpecs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-[10px] text-muted-foreground">Alt alan</Label>
          <Select
            value={subSpecialization || "none"}
            onValueChange={(v) => { setSubSpecialization(v === "none" ? "" : v); setDirty(true); }}
            disabled={subSpecs.length === 0}
          >
            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder={subSpecs.length === 0 ? "—" : "Tümü"} /></SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value="none">Tümü</SelectItem>
              {subSpecs.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end">
          <Button size="sm" className="h-8 text-xs w-full md:w-auto" onClick={save} disabled={saving || !dirty}>
            <Save className="w-3.5 h-3.5 mr-1" /> {saving ? "Kaydediliyor…" : "Davaya Kaydet"}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-1.5 mb-2 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <ListChecks className="w-3.5 h-3.5" />
          İş akışı sırasına göre — solda AI, sağda yüklenecek. Her sütun bağımsız sıralı.
        </div>
        <Button size="sm" variant={showOnlyMissing ? "default" : "ghost"} className="h-6 text-[10px] gap-1" onClick={() => setShowOnlyMissing((v) => !v)}>
          <Filter className="w-3 h-3" />
          {showOnlyMissing ? "Tümü" : "Sadece eksikler"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Column
          title="AI ile Üretilecek"
          icon={<Sparkles className="w-3.5 h-3.5 text-primary" />}
          rows={aiRows}
          mode="ai"
          done={aiDone}
          accent="border-primary/40 text-primary"
          emptyText="Bu dava türü için AI ile üretilecek belge yok."
          page={aiPage}
          setPage={setAiPage}
        />
        <Column
          title="Sisteme Yüklenecek"
          icon={<Upload className="w-3.5 h-3.5 text-amber-600" />}
          rows={uploadRows}
          mode="upload"
          done={upDone}
          accent="border-amber-500/40 text-amber-700"
          emptyText="Bu dava türü için yüklenecek dış belge yok."
          page={upPage}
          setPage={setUpPage}
        />
      </div>

      <div className="mt-3 pt-2 border-t flex justify-between items-center">
        <span className="text-[10px] text-muted-foreground inline-flex items-center gap-1">
          <FileText className="w-3 h-3" /> ✓ tamamlanan · ○ bekleyen · ? eşleşmeyen
        </span>
        <Button size="sm" onClick={() => { setPresetSpec(undefined); setPresetSub(undefined); setPresetCat(undefined); setPresetTpl(undefined); setPresetMode("ai"); setWizardOpen(true); }} className="h-7 text-[11px]">
          <Sparkles className="w-3.5 h-3.5 mr-1" /> Belge Sihirbazını Aç
        </Button>
      </div>

      <DocumentWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        clientId={clientId}
        caseFileId={caseFile.id}
        defaultSpecialization={presetSpec}
        defaultSubSpecialization={presetSub}
        defaultCategory={presetCat}
        defaultTemplateId={presetTpl}
        defaultMode={presetMode}
      />

      <TemplatePreviewDialog
        open={!!previewTpl}
        onOpenChange={(o) => { if (!o) setPreviewTpl(null); }}
        template={previewTpl}
        onGenerate={(tpl) => {
          setPresetSpec(tpl.specialization);
          setPresetSub(tpl.subSpecialization);
          setPresetCat(tpl.category);
          setPresetTpl(tpl.id);
          setPresetMode((tpl.productionMode || "ai") as any);
          setPreviewTpl(null);
          setWizardOpen(true);
        }}
      />
    </Card>
  );
};

export default CaseDocumentPreviewCard;

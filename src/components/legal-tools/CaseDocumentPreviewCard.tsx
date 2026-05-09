// Müvekkil 360 — Dava biletinin altında: iş akışına göre üretilecek/yüklenecek belgeleri
// iki sütunlu (AI ile Üretilecek / Sisteme Yüklenecek) listele. Avukat dava türünü/alt türünü
// buradan değiştirebilir, tek tıkla belge sihirbazını ilgili şablonla açabilir.
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Sparkles, Save, CheckCircle2, ListChecks, Upload, HelpCircle } from "lucide-react";
import { CASE_TYPES, CASE_SUBTYPES, getWorkflowForCase, getCaseTypeLabel, getCaseSubtypeLabel } from "@/constants/caseWorkflows";
import { getAllTemplates, type DocumentTemplate } from "@/constants/documentTemplates";
import DocumentWizard from "./DocumentWizard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  caseFile: { id: string; title: string; case_type: string; case_subtype?: string | null };
  clientId: string;
  isDemo?: boolean;
  onUpdated?: () => void;
}

// Dava türü → şablon uzmanlık alanı eşlemesi
const CASE_TO_SPECIALIZATIONS: Record<string, string[]> = {
  civil_case: ["Aile Hukuku", "Borçlar Hukuku", "Tüketici Hukuku", "Miras Hukuku", "Gayrimenkul Hukuku", "İş Hukuku", "Kira Hukuku"],
  execution: ["İcra ve İflas Hukuku"],
  criminal: ["Ceza Hukuku"],
  administrative: ["İdare Hukuku", "Vergi Hukuku"],
  mediation: ["İş Hukuku", "Aile Hukuku", "Ticaret Hukuku", "Tüketici Hukuku"],
  reconciliation: ["Ceza Hukuku"],
};

type Row = {
  name: string;
  stepOrder: number;
  template?: DocumentTemplate;
  mode: "ai" | "upload" | "unknown";
};

function tr(s: string) { return s.toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim(); }

function matchTemplate(name: string, pool: DocumentTemplate[]): DocumentTemplate | undefined {
  const n = tr(name);
  // önce başlık birebir/contains
  let m = pool.find((t) => tr(t.title) === n);
  if (m) return m;
  m = pool.find((t) => tr(t.title).includes(n) || n.includes(tr(t.title)));
  if (m) return m;
  // tag eşleşmesi
  m = pool.find((t) => (t.tags || []).some((g) => n.includes(tr(g))));
  return m;
}

export const CaseDocumentPreviewCard = ({ caseFile, clientId, isDemo, onUpdated }: Props) => {
  const [type, setType] = useState(caseFile.case_type);
  const [subtype, setSubtype] = useState(caseFile.case_subtype || "");
  const [saving, setSaving] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [presetSpec, setPresetSpec] = useState<string | undefined>(undefined);
  const [presetTpl, setPresetTpl] = useState<string | undefined>(undefined);
  const [presetMode, setPresetMode] = useState<"ai" | "upload">("ai");
  const [dirty, setDirty] = useState(false);

  const workflow = useMemo(() => getWorkflowForCase(type, subtype), [type, subtype]);

  const { aiRows, uploadRows } = useMemo(() => {
    const allTpls = getAllTemplates();
    const specs = CASE_TO_SPECIALIZATIONS[type] || [];
    const inSpec = specs.length ? allTpls.filter((t) => specs.includes(t.specialization)) : allTpls;

    const ai: Row[] = [];
    const up: Row[] = [];
    let order = 0;
    const seen = new Set<string>();

    for (const step of workflow) {
      for (const docName of step.requiredDocuments) {
        const key = tr(docName);
        if (seen.has(key)) continue;
        seen.add(key);
        const tpl = matchTemplate(docName, inSpec);
        // Belge adından upload mu AI mı tahmin et
        const looksLikeUpload = /vekaletname|nüfus|tapu|fatura|dekont|sgk|tebligat|rapor|belge|kimlik|sözleşme örneği|noter/i.test(docName);
        const mode: Row["mode"] = tpl ? (tpl.productionMode || "ai") : (looksLikeUpload ? "upload" : "ai");
        const row: Row = { name: docName, stepOrder: order++, template: tpl, mode };
        if (mode === "upload") up.push(row); else ai.push(row);
      }
    }
    return { aiRows: ai, uploadRows: up };
  }, [type, workflow]);

  const subtypes = CASE_SUBTYPES[type] || [];

  const save = async () => {
    if (isDemo) { toast.info("Demo modunda dava türü değiştirilemez"); setDirty(false); return; }
    setSaving(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_files" as any)
        .update({ case_type: type, case_subtype: subtype || null })
        .eq("id", caseFile.id);
      if (error) throw error;
      toast.success("Dava türü güncellendi");
      setDirty(false);
      onUpdated?.();
    } catch (e: any) { toast.error("Güncellenemedi: " + (e?.message || "")); }
    finally { setSaving(false); }
  };

  const open = (row: Row, mode: "ai" | "upload") => {
    setPresetSpec(row.template?.specialization);
    setPresetTpl(row.template?.id);
    setPresetMode(mode);
    setWizardOpen(true);
  };

  const Column = ({
    title, icon, rows, mode, emptyText,
  }: { title: string; icon: React.ReactNode; rows: Row[]; mode: "ai" | "upload"; emptyText: string }) => (
    <div className="rounded-md border bg-background/60 p-2 flex flex-col min-h-[120px]">
      <div className="flex items-center gap-1.5 px-1 pb-1.5 mb-1.5 border-b">
        {icon}
        <span className="text-[11px] font-semibold">{title}</span>
        <Badge variant="outline" className="ml-auto text-[9px] h-4 px-1">{rows.length}</Badge>
      </div>
      {rows.length === 0 ? (
        <p className="text-[11px] text-muted-foreground text-center py-3">{emptyText}</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-2 px-1.5 py-1 rounded hover:bg-muted/40">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[10px] text-muted-foreground tabular-nums w-4 shrink-0">{r.stepOrder + 1}.</span>
                {r.template ? <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" /> : <HelpCircle className="w-3 h-3 text-muted-foreground shrink-0" />}
                <span className="text-[11px] truncate" title={r.name}>{r.name}</span>
                {r.template && r.mode === "unknown" && <Badge variant="secondary" className="text-[9px] h-4">eşleşti</Badge>}
              </div>
              <Button
                size="sm"
                variant={r.template ? "default" : "outline"}
                className="h-6 text-[10px] px-2 shrink-0"
                onClick={() => open(r, mode)}
              >
                {mode === "ai" ? <Sparkles className="w-3 h-3 mr-1" /> : <Upload className="w-3 h-3 mr-1" />}
                {mode === "ai" ? "Üret" : "Yükle"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const total = aiRows.length + uploadRows.length;

  return (
    <Card className="p-3 bg-gradient-to-br from-primary/5 via-transparent to-transparent border-primary/20">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground">Otomatik Belge Üretim Önizlemesi</div>
            <div className="text-[10px] text-muted-foreground truncate">
              {getCaseTypeLabel(type)}{subtype && ` · ${getCaseSubtypeLabel(type, subtype)}`} · {total} belge
            </div>
          </div>
        </div>
      </div>

      {/* Ana hukuk alanı + alt alan seçici — her zaman görünür */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 mb-3 p-2 bg-background/60 rounded-md border">
        <div>
          <Label className="text-[10px] text-muted-foreground">Ana hukuk alanı</Label>
          <Select value={type} onValueChange={(v) => { setType(v); setSubtype(""); setDirty(true); }}>
            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CASE_TYPES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-[10px] text-muted-foreground">Alt alan</Label>
          <Select value={subtype || "none"} onValueChange={(v) => { setSubtype(v === "none" ? "" : v); setDirty(true); }}>
            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Tümü" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Tümü</SelectItem>
              {subtypes.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end">
          <Button size="sm" className="h-8 text-xs w-full md:w-auto" onClick={save} disabled={saving || !dirty}>
            <Save className="w-3.5 h-3.5 mr-1" /> {saving ? "Kaydediliyor…" : "Davaya Kaydet"}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mb-2 text-[11px] text-muted-foreground">
        <ListChecks className="w-3.5 h-3.5" />
        İş akışı sırasına göre — soldakiler AI ile, sağdakiler kaynaktan yüklenecek.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Column
          title="AI ile Üretilecek"
          icon={<Sparkles className="w-3.5 h-3.5 text-primary" />}
          rows={aiRows}
          mode="ai"
          emptyText="Bu dava türü için AI ile üretilecek belge yok."
        />
        <Column
          title="Sisteme Yüklenecek"
          icon={<Upload className="w-3.5 h-3.5 text-amber-600" />}
          rows={uploadRows}
          mode="upload"
          emptyText="Bu dava türü için yüklenecek dış belge yok."
        />
      </div>

      <div className="mt-3 pt-2 border-t flex justify-between items-center">
        <span className="text-[10px] text-muted-foreground inline-flex items-center gap-1">
          <FileText className="w-3 h-3" /> Eşleşmeyen belgeler için sihirbazda manuel arayın.
        </span>
        <Button size="sm" onClick={() => { setPresetSpec(undefined); setPresetTpl(undefined); setPresetMode("ai"); setWizardOpen(true); }} className="h-7 text-[11px]">
          <Sparkles className="w-3.5 h-3.5 mr-1" /> Belge Sihirbazını Aç
        </Button>
      </div>

      <DocumentWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        clientId={clientId}
        caseFileId={caseFile.id}
        defaultSpecialization={presetSpec}
        defaultTemplateId={presetTpl}
        defaultMode={presetMode}
      />
    </Card>
  );
};

export default CaseDocumentPreviewCard;

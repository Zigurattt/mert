// Müvekkil 360 — Dava biletinin altında: iş akışına göre üretilecek belgeleri listele,
// avukat dava türünü/alt türünü buradan değiştirebilsin, tek tıkla belge sihirbazını açsın.
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Sparkles, Pencil, Save, CheckCircle2, ListChecks } from "lucide-react";
import { CASE_TYPES, CASE_SUBTYPES, getWorkflowForCase, getCaseTypeLabel, getCaseSubtypeLabel } from "@/constants/caseWorkflows";
import { getAllTemplates } from "@/constants/documentTemplates";
import DocumentWizard from "./DocumentWizard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  caseFile: { id: string; title: string; case_type: string; case_subtype?: string | null };
  clientId: string;
  isDemo?: boolean;
  onUpdated?: () => void;
}

// Dava türü → şablon uzmanlık alanı eşlemesi (geniş)
const CASE_TO_SPECIALIZATIONS: Record<string, string[]> = {
  civil_case: ["Aile Hukuku", "Borçlar Hukuku", "Tüketici Hukuku", "Miras Hukuku", "Gayrimenkul Hukuku", "İş Hukuku"],
  execution: ["İcra ve İflas Hukuku"],
  criminal: ["Ceza Hukuku"],
  administrative: ["İdare Hukuku", "Vergi Hukuku"],
  mediation: ["İş Hukuku", "Aile Hukuku", "Ticaret Hukuku", "Tüketici Hukuku"],
  reconciliation: ["Ceza Hukuku"],
};

export const CaseDocumentPreviewCard = ({ caseFile, clientId, isDemo, onUpdated }: Props) => {
  const [editing, setEditing] = useState(false);
  const [type, setType] = useState(caseFile.case_type);
  const [subtype, setSubtype] = useState(caseFile.case_subtype || "");
  const [saving, setSaving] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [presetSpec, setPresetSpec] = useState<string | undefined>(undefined);

  const workflow = useMemo(() => getWorkflowForCase(type, subtype), [type, subtype]);

  // İş akışındaki gerekli belgeleri AI şablonlarımızla eşleştir
  const matchedTemplates = useMemo(() => {
    const allTpls = getAllTemplates();
    const specs = CASE_TO_SPECIALIZATIONS[type] || [];
    const inSpec = allTpls.filter((t) => specs.includes(t.specialization));
    const docNames = workflow.flatMap((s) => s.requiredDocuments);
    const matches = new Map<string, { name: string; template?: any }>();
    for (const name of docNames) {
      const norm = name.toLocaleLowerCase("tr-TR");
      const tpl = inSpec.find((t) => t.title.toLocaleLowerCase("tr-TR").includes(norm) || norm.includes(t.title.toLocaleLowerCase("tr-TR").slice(0, 12)));
      matches.set(name, { name, template: tpl });
    }
    return Array.from(matches.values());
  }, [type, workflow]);

  const subtypes = CASE_SUBTYPES[type] || [];

  const save = async () => {
    if (isDemo) { toast.info("Demo modunda dava türü değiştirilemez"); setEditing(false); return; }
    setSaving(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_files" as any)
        .update({ case_type: type, case_subtype: subtype || null })
        .eq("id", caseFile.id);
      if (error) throw error;
      toast.success("Dava türü güncellendi");
      setEditing(false);
      onUpdated?.();
    } catch (e: any) { toast.error("Güncellenemedi: " + (e?.message || "")); }
    finally { setSaving(false); }
  };

  const openWizard = (spec?: string) => { setPresetSpec(spec); setWizardOpen(true); };

  return (
    <Card className="p-3 bg-gradient-to-br from-primary/5 via-transparent to-transparent border-primary/20">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-foreground">Otomatik Belge Üretim Önizlemesi</div>
            <div className="text-[10px] text-muted-foreground truncate">
              {getCaseTypeLabel(type)}{subtype && ` · ${getCaseSubtypeLabel(type, subtype)}`} iş akışı
            </div>
          </div>
        </div>
        <Button size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => setEditing((e) => !e)}>
          <Pencil className="w-3 h-3 mr-1" /> {editing ? "İptal" : "Dava türünü değiştir"}
        </Button>
      </div>

      {editing && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-3 p-2 bg-background/60 rounded-md border">
          <Select value={type} onValueChange={(v) => { setType(v); setSubtype(""); }}>
            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {CASE_TYPES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={subtype} onValueChange={setSubtype}>
            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alt tür (ops.)" /></SelectTrigger>
            <SelectContent>
              {subtypes.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button size="sm" className="h-8 text-xs" onClick={save} disabled={saving}>
            <Save className="w-3.5 h-3.5 mr-1" /> {saving ? "Kaydediliyor…" : "Kaydet"}
          </Button>
        </div>
      )}

      <div className="flex items-center gap-1.5 mb-2 text-[11px] text-muted-foreground">
        <ListChecks className="w-3.5 h-3.5" />
        Bu dava için iş akışında üretilecek <strong className="text-foreground">{matchedTemplates.length}</strong> belge tespit edildi.
      </div>

      <ul className="space-y-1.5">
        {matchedTemplates.map((m, i) => (
          <li key={i} className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-background/50 border border-border/50">
            <div className="flex items-center gap-2 min-w-0">
              {m.template ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
              <span className="text-xs truncate">{m.name}</span>
              {m.template && <Badge variant="secondary" className="text-[9px] hidden sm:inline-flex">AI hazır</Badge>}
            </div>
            <Button
              size="sm" variant={m.template ? "default" : "outline"}
              className="h-6 text-[10px] px-2"
              onClick={() => openWizard(m.template?.specialization)}
            >
              <Sparkles className="w-3 h-3 mr-1" /> Üret
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-3 pt-2 border-t flex justify-end">
        <Button size="sm" onClick={() => openWizard()} className="h-7 text-[11px]">
          <Sparkles className="w-3.5 h-3.5 mr-1" /> Belge Sihirbazını Aç
        </Button>
      </div>

      <DocumentWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        clientId={clientId}
        caseFileId={caseFile.id}
        defaultSpecialization={presetSpec}
      />
    </Card>
  );
};

export default CaseDocumentPreviewCard;

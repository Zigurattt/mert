import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, Loader2, FileText, Download, ExternalLink, AlertTriangle, CheckCircle2, FileType2, FileCode2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DocumentTemplate, getAllTemplates, getTemplatesBySpecialization } from "@/constants/documentTemplates";
import "@/constants/documentTemplates"; // register
import { exportDocument, type ExportFormat } from "@/lib/documents/exportService";
import { plainTextToDocModel, type DocModel } from "@/lib/documents/docModel";
import { validateDocModel, type ValidationIssue } from "@/lib/documents/docModelSchema";
import DocumentPreviewPager from "./DocumentPreviewPager";

interface DocumentWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseListingId?: string;
  caseFileId?: string;
  appointmentId?: string;
  clientId?: string;
  defaultSpecialization?: string;
  prefilledFields?: Record<string, string>;
}

export const DocumentWizard = ({
  open,
  onOpenChange,
  caseListingId,
  caseFileId,
  appointmentId,
  clientId,
  defaultSpecialization,
  prefilledFields = {},
}: DocumentWizardProps) => {
  const [step, setStep] = useState<"select" | "fill" | "result">("select");
  const [specFilter, setSpecFilter] = useState<string>(defaultSpecialization || "all");
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(prefilledFields);
  const [tone, setTone] = useState<"kisa" | "teknik" | "akademik">("teknik");
  const [generating, setGenerating] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState<string>("");
  const [generatedDocId, setGeneratedDocId] = useState<string>("");
  const [docModel, setDocModel] = useState<DocModel | null>(null);
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [warnings, setWarnings] = useState<ValidationIssue[]>([]);
  const [showWarnings, setShowWarnings] = useState(false);
  const [previewMode, setPreviewMode] = useState<"pager" | "scroll">("pager");

  const templates = useMemo(() => {
    if (specFilter === "all") return getAllTemplates();
    return getTemplatesBySpecialization(specFilter);
  }, [specFilter]);

  const specializations = useMemo(() => {
    const set = new Set(getAllTemplates().map((t) => t.specialization));
    return Array.from(set);
  }, []);

  const handleSelect = (tpl: DocumentTemplate) => {
    setSelectedTemplate(tpl);
    // pre-fill from prefilledFields where keys match
    const preset: Record<string, string> = {};
    for (const f of tpl.requiredFields) {
      if (prefilledFields[f.key]) preset[f.key] = prefilledFields[f.key];
    }
    setFieldValues(preset);
    setStep("fill");
  };

  const handleGenerate = async () => {
    if (!selectedTemplate) return;
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-case-document", {
        body: {
          templateId: selectedTemplate.id,
          templateTitle: selectedTemplate.title,
          templateCategory: selectedTemplate.category,
          specialization: selectedTemplate.specialization,
          caseListingId,
          caseFileId,
          appointmentId,
          clientId,
          fieldValues,
          sectionsBlueprint: selectedTemplate.sections,
          legalBasis: selectedTemplate.legalBasis,
          aiPromptHint: selectedTemplate.aiPromptHint,
          tone,
        },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Üretim başarısız");
      setGeneratedHtml(data.html);
      setGeneratedDocId(data.document?.id || "");
      const dm: DocModel = data.docModel ?? plainTextToDocModel(data.markdown || "", selectedTemplate.title);
      setDocModel(dm);
      // Sunucu doğrulaması + istemci tarafı çapraz kontrol
      const serverWarnings: ValidationIssue[] = [
        ...(data.validation?.issues || []),
        ...(data.validation?.warnings || []),
      ];
      const local = validateDocModel(dm);
      const localIssues: ValidationIssue[] = local.ok === true ? local.warnings : (local as any).issues;
      setWarnings([...serverWarnings, ...localIssues]);
      setStep("result");
      toast.success("Belge taslağı oluşturuldu");
    } catch (e: any) {
      toast.error(e.message || "Belge üretilemedi");
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = async (format: ExportFormat) => {
    if (!docModel) {
      toast.error("Belge modeli yüklenemedi");
      return;
    }
    setExporting(format);
    try {
      await exportDocument(docModel, format);
      if (generatedDocId) {
        // Best-effort indirme kaydı (RLS lawyer-only)
        await supabase.from("document_downloads" as any).insert({
          document_id: generatedDocId,
          format,
          downloaded_by: (await supabase.auth.getUser()).data.user?.id ?? null,
        });
      }
      toast.success(`${format.toUpperCase()} indirildi`);
    } catch (e: any) {
      toast.error(e?.message || `${format.toUpperCase()} dışa aktarımı başarısız`);
    } finally {
      setExporting(null);
    }
  };

  const reset = () => {
    setStep("select");
    setSelectedTemplate(null);
    setFieldValues({});
    setGeneratedHtml("");
    setGeneratedDocId("");
    setDocModel(null);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Otomatik Dava Belgesi Üretici
          </DialogTitle>
          <DialogDescription>
            {step === "select" && "Üretmek istediğiniz belge türünü seçin."}
            {step === "fill" && "Belgenin alanlarını doldurun. Boş bırakılan alanlar AI tarafından [ALAN: ...] olarak işaretlenir."}
            {step === "result" && "Belge taslağınız hazır. AI çıktısı taslaktır — incelemeden imzalamayın."}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-2">
          {step === "select" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Label className="text-xs">Uzmanlık alanı:</Label>
                <Select value={specFilter} onValueChange={setSpecFilter}>
                  <SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    {specializations.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {templates.map((tpl) => (
                  <Card key={tpl.id} className="p-4 cursor-pointer hover:border-primary transition-colors" onClick={() => handleSelect(tpl)}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-medium text-sm">{tpl.title}</h3>
                      <Badge variant="outline" className="text-[10px]">{tpl.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{tpl.description}</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="secondary" className="text-[10px]">{tpl.specialization}</Badge>
                      {tpl.legalBasis.slice(0, 2).map((lb) => (
                        <Badge key={lb} variant="outline" className="text-[10px]">{lb}</Badge>
                      ))}
                    </div>
                  </Card>
                ))}
                {templates.length === 0 && <p className="text-sm text-muted-foreground col-span-2 text-center py-8">Bu uzmanlık alanı için henüz şablon yok.</p>}
              </div>
            </div>
          )}

          {step === "fill" && selectedTemplate && (
            <div className="space-y-4">
              {selectedTemplate.externalDocuments.length > 0 && (
                <Card className="p-3 bg-amber-500/5 border-amber-500/30">
                  <div className="flex items-start gap-2">
                    <ExternalLink className="w-4 h-4 text-amber-600 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-medium mb-1">Aşağıdaki belgeler AI tarafından üretilmez — kaynaktan alınmalı:</p>
                      <ul className="space-y-0.5">
                        {selectedTemplate.externalDocuments.map((d, i) => (
                          <li key={i}>• <strong>{d.name}</strong> <span className="text-muted-foreground">({d.source.toUpperCase()})</span></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedTemplate.requiredFields.map((f) => (
                  <div key={f.key} className={f.type === "textarea" || f.type === "multiline_list" ? "md:col-span-2" : ""}>
                    <Label className="text-xs flex items-center gap-1">
                      {f.label}
                      {f.required && <span className="text-destructive">*</span>}
                      <Badge variant="outline" className="text-[9px] ml-auto">
                        {f.source === "lawyer" ? "Avukat" : f.source === "client" ? "Müvekkil" : f.source.toUpperCase()}
                      </Badge>
                    </Label>
                    {f.type === "textarea" || f.type === "multiline_list" ? (
                      <Textarea value={fieldValues[f.key] || ""} onChange={(e) => setFieldValues((p) => ({ ...p, [f.key]: e.target.value }))} placeholder={f.example || f.helpText} rows={3} className="text-sm" />
                    ) : f.type === "select" ? (
                      <Select value={fieldValues[f.key] || ""} onValueChange={(v) => setFieldValues((p) => ({ ...p, [f.key]: v }))}>
                        <SelectTrigger><SelectValue placeholder="Seçin" /></SelectTrigger>
                        <SelectContent>{f.options?.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                      </Select>
                    ) : (
                      <Input
                        type={f.type === "date" ? "date" : f.type === "number" || f.type === "currency" ? "number" : "text"}
                        value={fieldValues[f.key] || ""}
                        onChange={(e) => setFieldValues((p) => ({ ...p, [f.key]: e.target.value }))}
                        placeholder={f.example}
                        className="text-sm"
                      />
                    )}
                    {f.helpText && <p className="text-[10px] text-muted-foreground mt-0.5">{f.helpText}</p>}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-2 border-t">
                <Label className="text-xs">Üslup:</Label>
                <Select value={tone} onValueChange={(v: any) => setTone(v)}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kisa">Kısa</SelectItem>
                    <SelectItem value="teknik">Teknik</SelectItem>
                    <SelectItem value="akademik">Akademik</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === "result" && (
            <div className="space-y-3">
              <Card className="p-3 bg-amber-500/10 border-amber-500/30 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
                <p className="text-xs">Bu çıktı AI taslağıdır. KVKK, TBB Reklam Yasağı ve dava özelliklerine uyum açısından mutlaka inceleyip düzenleyin. İmzalı evraka dönüştürmeden önce avukat denetimi zorunludur.</p>
              </Card>

              {warnings.length > 0 && (
                <Alert variant={warnings.some((w) => w.severity === "error") ? "destructive" : "default"}>
                  <ShieldAlert className="w-4 h-4" />
                  <AlertTitle className="flex items-center justify-between">
                    <span>Şema doğrulama: {warnings.length} uyarı</span>
                    <Button size="sm" variant="ghost" className="h-6 text-[11px]" onClick={() => setShowWarnings((s) => !s)}>
                      {showWarnings ? "Gizle" : "Detay"}
                    </Button>
                  </AlertTitle>
                  {showWarnings && (
                    <AlertDescription>
                      <ul className="text-[11px] space-y-1 mt-1 max-h-40 overflow-auto">
                        {warnings.map((w, i) => (
                          <li key={i}>
                            <code className="text-[10px] bg-muted px-1 rounded">{w.path}</code>{" "}
                            <Badge variant="outline" className="text-[9px]">{w.severity}</Badge>{" "}
                            {w.message}
                            {w.hint && <div className="text-muted-foreground italic">{w.hint}</div>}
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  )}
                </Alert>
              )}

              <div className="flex items-center justify-end gap-1">
                <Label className="text-[11px] text-muted-foreground mr-1">Önizleme:</Label>
                <Button size="sm" variant={previewMode === "pager" ? "default" : "outline"} onClick={() => setPreviewMode("pager")}>A4 Sayfalı</Button>
                <Button size="sm" variant={previewMode === "scroll" ? "default" : "outline"} onClick={() => setPreviewMode("scroll")}>Düz</Button>
              </div>

              {previewMode === "pager" && docModel ? (
                <DocumentPreviewPager model={docModel} />
              ) : (
                <div className="border rounded-lg p-4 bg-white" dangerouslySetInnerHTML={{ __html: generatedHtml }} />
              )}
            </div>
          )}
        </ScrollArea>

        <div className="flex justify-between items-center pt-3 border-t">
          <Button variant="ghost" onClick={() => { if (step === "fill") setStep("select"); else if (step === "result") setStep("fill"); else onOpenChange(false); }}>
            {step === "select" ? "Kapat" : "Geri"}
          </Button>
          <div className="flex gap-2">
            {step === "fill" && (
              <Button onClick={handleGenerate} disabled={generating} className="gap-2">
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {generating ? "AI üretiyor..." : "AI ile Üret"}
              </Button>
            )}
            {step === "result" && (
              <>
                <Button variant="outline" disabled={!docModel || exporting !== null} onClick={() => handleExport("docx")} className="gap-2">
                  {exporting === "docx" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileType2 className="w-4 h-4" />}
                  Word (.docx)
                </Button>
                <Button variant="outline" disabled={!docModel || exporting !== null} onClick={() => handleExport("pdf")} className="gap-2">
                  {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  PDF
                </Button>
                <Button variant="outline" disabled={!docModel || exporting !== null} onClick={() => handleExport("udf")} className="gap-2" title="UYAP Doküman Formatı (deneysel)">
                  {exporting === "udf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCode2 className="w-4 h-4" />}
                  UDF (UYAP)
                </Button>
                <Button onClick={() => onOpenChange(false)} className="gap-2"><CheckCircle2 className="w-4 h-4" />Kapat</Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentWizard;

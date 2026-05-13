import { useState, useMemo, useEffect, useRef, useDeferredValue } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Sparkles, Loader2, FileText, Download, ExternalLink, AlertTriangle, CheckCircle2, FileType2, FileCode2, ShieldAlert, Upload, Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DocumentTemplate, getAllTemplates, compareTemplates } from "@/constants/documentTemplates";
import RegenerateBar from "./RegenerateBar";
import "@/constants/documentTemplates"; // register
import { exportDocument, type ExportFormat } from "@/lib/documents/exportService";
import { plainTextToDocModel, type DocModel } from "@/lib/documents/docModel";
import { validateDocModel, type ValidationIssue } from "@/lib/documents/docModelSchema";
import DocumentPreviewPager from "./DocumentPreviewPager";
import RichDocEditor from "./RichDocEditor";
import DocumentUploadPanel from "./DocumentUploadPanel";
import TemplatePreviewDialog from "./TemplatePreviewDialog";
import AiGenerationProgress from "./AiGenerationProgress";
import AiGenerationSuccess from "./AiGenerationSuccess";
import PrecedentContextStep, { type PrecedentChoice } from "./PrecedentContextStep";
import ContextHubPanel from "./ContextHubPanel";
import DocumentNeuralGraph from "./DocumentNeuralGraph";
import ClientImportPanel from "./ClientImportPanel";
import { categoryLabel } from "@/constants/documentTemplates/categoryLabels";

// ── Module-scope arama yardımcıları (her render'da yeniden tanımlanmasın) ──
const normalizeTr = (s: string) =>
  s.toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i").replace(/İ/g, "i")
    .replace(/ç/g, "c").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o")
    .replace(/[^a-z0-9\s]/g, " ");

const SYNONYMS: Record<string, string[]> = {
  bosanma: ["ayrilik", "tmk166", "anlasmali"],
  tahliye: ["cikarma", "tahliye", "kira"],
  kira: ["kiraci", "kiralayan", "ev sahibi"],
  icra: ["takip", "haciz", "iik"],
  tazminat: ["alacak", "zarar", "manevi", "maddi"],
  ihtarname: ["uyari", "ihtar", "noter"],
  vekalet: ["vekaletname", "vekil", "noter"],
  nafaka: ["yoksulluk", "istirak", "tedbir"],
  sikayet: ["suc duyurusu", "ihbar", "savcilik"],
  itiraz: ["temyiz", "istinaf", "karara"],
  sozlesme: ["protokol", "akit", "kontrat"],
  tutanak: ["zabt", "tespit"],
};

// Şablon başına normalize edilmiş "haystack"i bir kez hesapla, WeakMap'te cache'le.
const haystackCache = new WeakMap<DocumentTemplate, string>();
const getHaystack = (t: DocumentTemplate): string => {
  let h = haystackCache.get(t);
  if (h === undefined) {
    h = normalizeTr(
      [t.title, t.description, t.specialization, t.subSpecialization || "", t.category, (t.legalBasis || []).join(" ")].join(" ")
    );
    haystackCache.set(t, h);
  }
  return h;
};

interface DocumentWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseListingId?: string;
  caseFileId?: string;
  appointmentId?: string;
  clientId?: string;
  defaultSpecialization?: string;
  defaultSubSpecialization?: string;
  defaultCategory?: string;
  defaultTemplateId?: string;
  defaultMode?: "ai" | "upload";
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
  defaultSubSpecialization,
  defaultCategory,
  defaultTemplateId,
  defaultMode = "ai",
  prefilledFields = {},
}: DocumentWizardProps) => {
  const [step, setStep] = useState<"select" | "fill" | "precedents" | "result" | "upload">("select");
  const [selectedPrecedents, setSelectedPrecedents] = useState<PrecedentChoice[]>([]);
  const [mode, setMode] = useState<"ai" | "upload">(defaultMode);
  const [specFilter, setSpecFilter] = useState<string>(defaultSpecialization || "all");
  const [subFilter, setSubFilter] = useState<string>(defaultSubSpecialization || "all");
  const [categoryFilter, setCategoryFilter] = useState<string>(defaultCategory || "all");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;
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
  const [previewMode, setPreviewMode] = useState<"pager" | "scroll" | "edit">("edit");
  const [previewTpl, setPreviewTpl] = useState<DocumentTemplate | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const all = useMemo(() => getAllTemplates(), []);

  const specializations = useMemo(() => {
    return Array.from(new Set(all.map((t) => t.specialization))).sort((a, b) => a.localeCompare(b, "tr-TR"));
  }, [all]);

  const subSpecializations = useMemo(() => {
    if (specFilter === "all") return [];
    const subs = all.filter((t) => t.specialization === specFilter).map((t) => t.subSpecialization).filter(Boolean) as string[];
    return Array.from(new Set(subs)).sort((a, b) => a.localeCompare(b, "tr-TR"));
  }, [all, specFilter]);

  const availableCategories = useMemo(() => {
    const cats = all.filter((t) => (t.productionMode || "ai") === mode).map((t) => t.category).filter(Boolean) as string[];
    return Array.from(new Set(cats)).sort((a, b) => categoryLabel(a).localeCompare(categoryLabel(b), "tr-TR"));
  }, [all, mode]);

  // Önce filtreleri uygula (ucuz), sonra arama (pahalı) sadece daraltılmış liste üzerinde çalışsın.
  const baseFiltered = useMemo(() => {
    let list = all.filter((t) => (t.productionMode || "ai") === mode);
    if (specFilter !== "all") list = list.filter((t) => t.specialization === specFilter);
    if (subFilter !== "all") list = list.filter((t) => t.subSpecialization === subFilter);
    if (categoryFilter !== "all") list = list.filter((t) => t.category === categoryFilter);
    return list;
  }, [all, mode, specFilter, subFilter, categoryFilter]);

  const filteredTemplates = useMemo(() => {
    const q = deferredQuery.trim();
    if (!q) return [...baseFiltered].sort(compareTemplates);

    const tokens = normalizeTr(q).split(/\s+/).filter((t) => t.length >= 2);
    if (tokens.length === 0) return [...baseFiltered].sort(compareTemplates);

    const expand = new Set<string>(tokens);
    tokens.forEach((t) => SYNONYMS[t]?.forEach((s) => expand.add(s)));
    const expandArr = Array.from(expand);
    const normQ = normalizeTr(q);

    const scored: { t: DocumentTemplate; score: number }[] = [];
    for (const t of baseFiltered) {
      const hay = getHaystack(t);
      let score = 0;
      for (const tk of expandArr) {
        if (hay.includes(tk)) score += tk.length >= 4 ? 3 : 2;
      }
      if (score > 0) {
        if (hay.includes(normQ)) score += 5;
        scored.push({ t, score });
      }
    }
    scored.sort((a, b) => b.score - a.score || compareTemplates(a.t, b.t));
    return scored.map((x) => x.t);
  }, [baseFiltered, deferredQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTemplates.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedTemplates = useMemo(
    () => filteredTemplates.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filteredTemplates, currentPage]
  );
  useEffect(() => { setPage(1); }, [mode, specFilter, subFilter, categoryFilter, deferredQuery]);

  // Diyalog her açıldığında preset'i uygula (Üret/Yükle butonundan gelen şablona göre)
  useEffect(() => {
    if (!open) return;
    setMode(defaultMode);
    if (defaultTemplateId) {
      const tpl = all.find((t) => t.id === defaultTemplateId);
      if (tpl) {
        setSpecFilter(tpl.specialization || "all");
        setSubFilter(tpl.subSpecialization || "all");
        setCategoryFilter(tpl.category || "all");
        setSelectedTemplate(tpl);
        const m = (tpl.productionMode || "ai");
        setMode(m);
        setStep(m === "upload" ? "upload" : "fill");
        return;
      }
    }
    if (defaultSpecialization) setSpecFilter(defaultSpecialization);
    if (defaultSubSpecialization) setSubFilter(defaultSubSpecialization);
    if (defaultCategory) setCategoryFilter(defaultCategory);
    setStep("select");
  }, [open, defaultTemplateId, defaultSpecialization, defaultSubSpecialization, defaultCategory, defaultMode, all]);

  const handleSelect = (tpl: DocumentTemplate) => {
    setSelectedTemplate(tpl);
    if ((tpl.productionMode || "ai") === "upload") {
      setStep("upload");
      return;
    }
    const preset: Record<string, string> = {};
    for (const f of tpl.requiredFields) {
      if (prefilledFields[f.key]) preset[f.key] = prefilledFields[f.key];
    }
    setFieldValues(preset);
    setStep("fill");
  };

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [step]);

  const handleGenerate = async (overrideTemplate?: DocumentTemplate) => {
    const tpl = overrideTemplate || selectedTemplate;
    if (!tpl) return;
    if (overrideTemplate) setSelectedTemplate(overrideTemplate);
    setGenerating(true); setGenError(null); setShowSuccess(false);
    try {
      const { data, error } = await supabase.functions.invoke("generate-case-document", {
        body: {
          templateId: tpl.id,
          templateTitle: tpl.title,
          templateCategory: tpl.category,
          specialization: tpl.specialization,
          caseListingId, caseFileId, appointmentId, clientId,
          fieldValues,
          sectionsBlueprint: tpl.sections,
          legalBasis: tpl.legalBasis,
          aiPromptHint: tpl.aiPromptHint,
          tone,
          selectedPrecedents,
        },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Üretim başarısız");
      setGeneratedHtml(data.html);
      setGeneratedDocId(data.document?.id || "");
      const dm: DocModel = data.docModel ?? plainTextToDocModel(data.markdown || "", tpl.title);
      setDocModel(dm);
      const serverWarnings: ValidationIssue[] = [
        ...(data.validation?.issues || []),
        ...(data.validation?.warnings || []),
      ];
      const local = validateDocModel(dm);
      const localIssues: ValidationIssue[] = local.ok === true ? local.warnings : (local as any).issues;
      setWarnings([...serverWarnings, ...localIssues]);
      setStep("result");
      setShowSuccess(true);
      toast.success(overrideTemplate ? `Şablon değiştirildi: ${tpl.title}` : "Belge taslağı oluşturuldu");
    } catch (e: any) {
      setGenError(e?.message || "Belge üretilemedi");
      toast.error(e.message || "Belge üretilemedi");
    } finally { setGenerating(false); }
  };

  const handleExport = async (format: ExportFormat) => {
    if (!docModel) { toast.error("Belge modeli yüklenemedi"); return; }
    setExporting(format);
    try {
      await exportDocument(docModel, format);
      if (generatedDocId) {
        await supabase.from("document_downloads" as any).insert({
          document_id: generatedDocId,
          format,
          downloaded_by: (await supabase.auth.getUser()).data.user?.id ?? null,
        });
      }
      toast.success(`${format.toUpperCase()} indirildi`);
    } catch (e: any) {
      toast.error(e?.message || `${format.toUpperCase()} dışa aktarımı başarısız`);
    } finally { setExporting(null); }
  };

  const reset = () => {
    setStep("select"); setSelectedTemplate(null); setFieldValues({});
    setGeneratedHtml(""); setGeneratedDocId(""); setDocModel(null); setWarnings([]);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="!max-w-[1600px] w-[92vw] md:!max-h-[92vh] md:!h-[92vh] md:!overflow-hidden flex flex-col p-0 gap-0 rounded-2xl">
        <DialogHeader className="px-8 pt-6 pb-4 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-primary" />
            Otomatik Dava Belgesi Üretici
          </DialogTitle>
          <DialogDescription>
            {step === "select" && "Üretmek istediğiniz belgeyi seçin. AI ile üretebilir ya da kaynaktan alınanları sisteme yükleyebilirsiniz."}
            {step === "fill" && "Belgenin alanlarını doldurun. Boş alanlar AI tarafından [ALAN: ...] olarak işaretlenir."}
            {step === "precedents" && "İçtihat bağlamı: belgenize atıf yapılacak emsal kararları seçin (önerilen 3-5 karar)."}
            {step === "upload" && "Bu belge AI ile üretilemez — kaynaktan alıp sisteme yükleyin."}
            {step === "result" && "Belge taslağınız hazır. AI çıktısı taslaktır — incelemeden imzalamayın."}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable middle */}
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-8 py-6">
          {step === "select" && (
            <Tabs value={mode} onValueChange={(v) => { setMode(v as any); setSelectedTemplate(null); }}>
              <TabsList className="mb-4">
                <TabsTrigger value="ai" className="gap-1.5"><Sparkles className="w-4 h-4" /> AI ile Üret</TabsTrigger>
                <TabsTrigger value="upload" className="gap-1.5"><Upload className="w-4 h-4" /> Sisteme Yükle</TabsTrigger>
              </TabsList>

              {/* Modern arama çubuğu */}
              <div className="mb-4 rounded-2xl border bg-gradient-to-r from-primary/5 via-background to-primary/5 p-4 shadow-sm">
                <div className="relative">
                  <Sparkles className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-primary pointer-events-none" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Akıllı arama — doğal cümle yazın: 'ev sahibi tahliye', 'TBK 138 uyarlama', 'kıdem ihtarı'…"
                    className="h-12 text-sm pl-11 pr-24 rounded-xl bg-background border-2 focus-visible:ring-2 focus-visible:ring-primary/50"
                  />
                  {query && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 px-2 text-xs"
                    >Temizle</Button>
                  )}
                </div>
                <div className="flex items-center justify-between mt-2.5 px-1 flex-wrap gap-2">
                  <p className="text-[11px] text-muted-foreground">
                    🔎 RAG-benzeri skorlama · Türkçe normalizasyon · sinonim genişletme · kanun maddesi eşleşmesi
                  </p>
                  <Badge variant="secondary" className="text-[10px]">{filteredTemplates.length} sonuç</Badge>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Ana Hukuk Alanı:</Label>
                  <Select value={specFilter} onValueChange={(v) => { setSpecFilter(v); setSubFilter("all"); }}>
                    <SelectTrigger className="h-9 w-56 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      {specializations.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {specFilter !== "all" && subSpecializations.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Label className="text-xs">Alt Alan:</Label>
                    <Select value={subFilter} onValueChange={setSubFilter}>
                      <SelectTrigger className="h-9 w-48 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        {subSpecializations.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Label className="text-xs">Belge Türü:</Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-9 w-48 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      {availableCategories.map((c) => (
                        <SelectItem key={c} value={c}>{categoryLabel(c)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <TabsContent value="ai" className="m-0">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {pagedTemplates.map((tpl) => (
                    <Card key={tpl.id} className="p-4 hover:border-primary transition-colors flex flex-col">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-medium text-sm cursor-pointer hover:text-primary line-clamp-2" onClick={() => handleSelect(tpl)}>{tpl.title}</h3>
                        <Badge variant="outline" className="text-[10px] shrink-0">{categoryLabel(tpl.category)}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 cursor-pointer line-clamp-2" onClick={() => handleSelect(tpl)}>{tpl.description}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        <Badge variant="secondary" className="text-[10px]">{tpl.specialization}</Badge>
                        {tpl.subSpecialization && <Badge variant="outline" className="text-[10px]">{tpl.subSpecialization}</Badge>}
                      </div>
                      <div className="flex gap-2 mt-auto pt-2 border-t">
                        <Button size="sm" variant="outline" className="flex-1 h-8 text-xs gap-1.5" onClick={(e) => { e.stopPropagation(); setPreviewTpl(tpl); }}>
                          <Eye className="w-3.5 h-3.5" /> Görüntüle
                        </Button>
                        <Button size="sm" className="flex-1 h-8 text-xs gap-1.5" onClick={(e) => { e.stopPropagation(); handleSelect(tpl); }}>
                          <Sparkles className="w-3.5 h-3.5" /> Üret
                        </Button>
                      </div>
                    </Card>
                  ))}
                  {filteredTemplates.length === 0 && <p className="text-sm text-muted-foreground col-span-2 text-center py-8">Bu filtre için şablon yok.</p>}
                </div>
                {totalPages > 1 && (
                  <PaginationBar page={currentPage} totalPages={totalPages} total={filteredTemplates.length} pageSize={PAGE_SIZE} onChange={setPage} />
                )}
              </TabsContent>

              <TabsContent value="upload" className="m-0">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {pagedTemplates.map((tpl) => (
                    <Card key={tpl.id} className="p-4 hover:border-primary transition-colors flex flex-col">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-medium text-sm flex items-start gap-1.5 cursor-pointer hover:text-primary line-clamp-2" onClick={() => handleSelect(tpl)}>
                          <Upload className="w-3.5 h-3.5 mt-0.5 shrink-0" /><span>{tpl.title}</span>
                        </h3>
                        {tpl.uploadHints?.source && <Badge variant="outline" className="text-[10px] shrink-0">{tpl.uploadHints.source}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground cursor-pointer line-clamp-2" onClick={() => handleSelect(tpl)}>{tpl.description}</p>
                      {tpl.uploadHints?.whereToGet && <p className="text-[10px] text-primary mt-1">Kaynak: {tpl.uploadHints.whereToGet}</p>}
                      <div className="flex gap-2 mt-auto pt-3 border-t mt-3">
                        <Button size="sm" variant="outline" className="flex-1 h-8 text-xs gap-1.5" onClick={(e) => { e.stopPropagation(); setPreviewTpl(tpl); }}>
                          <Eye className="w-3.5 h-3.5" /> Görüntüle
                        </Button>
                        <Button size="sm" className="flex-1 h-8 text-xs gap-1.5" onClick={(e) => { e.stopPropagation(); handleSelect(tpl); }}>
                          <Upload className="w-3.5 h-3.5" /> Yükle
                        </Button>
                      </div>
                    </Card>
                  ))}
                  {filteredTemplates.length === 0 && <p className="text-sm text-muted-foreground col-span-2 text-center py-8">Bu filtre için yüklenecek belge yok.</p>}
                </div>
                {totalPages > 1 && (
                  <PaginationBar page={currentPage} totalPages={totalPages} total={filteredTemplates.length} pageSize={PAGE_SIZE} onChange={setPage} />
                )}
              </TabsContent>
            </Tabs>
          )}

          {step === "upload" && selectedTemplate && (
            <DocumentUploadPanel template={selectedTemplate} caseFileId={caseFileId} appointmentId={appointmentId} onUploaded={() => { toast.success("Yükleme tamamlandı"); onOpenChange(false); }} />
          )}

          {step === "fill" && selectedTemplate && (
            <div className="space-y-4">
              {/* 🧠 Katmanlı Bağlam Merkezi — içtihat + duruşma + önceki belge + not */}
              <ContextHubPanel
                template={selectedTemplate}
                fieldValues={fieldValues}
                caseFileId={caseFileId}
                clientId={clientId}
                selected={selectedPrecedents}
                onSelectedChange={setSelectedPrecedents}
              />

              {(generating || genError) && (
                <AiGenerationProgress active={generating} error={genError} />
              )}

              {/* 👤 Müvekkil bilgilerini hızlı aktarım + demo — kaynak uyarısının hemen üstünde */}
              <ClientImportPanel
                currentClientId={clientId}
                fieldKeys={selectedTemplate.requiredFields.map((f) => f.key)}
                onApply={(patch) => setFieldValues((p) => ({ ...p, ...patch }))}
              />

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

          {step === "precedents" && selectedTemplate && (
            <PrecedentContextStep
              initialQuery={(selectedTemplate.title || "").trim()}
              initialSelected={selectedPrecedents}
              onChange={setSelectedPrecedents}
            />
          )}

          {step === "result" && (
            <div className="space-y-3">
              {selectedTemplate && (
                <RegenerateBar
                  currentTemplate={selectedTemplate}
                  generating={generating}
                  contextCount={selectedPrecedents.length}
                  onRegenerateSame={() => handleGenerate()}
                  onPickTemplate={(t) => handleGenerate(t)}
                />
              )}
              {selectedPrecedents.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
                    Bu belge kimlerle bağlantılı — nöral bağlam haritası
                  </p>
                  <DocumentNeuralGraph
                    selected={selectedPrecedents}
                    documentTitle={selectedTemplate?.title || "Üretilen Belge"}
                    height={220}
                  />
                </div>
              )}
              {showSuccess && selectedTemplate && (
                <AiGenerationSuccess
                  title={selectedTemplate.title}
                  pageCount={docModel?.blocks ? Math.max(1, Math.ceil(docModel.blocks.length / 18)) : undefined}
                  warningCount={warnings.length}
                  onClose={() => setShowSuccess(false)}
                />
              )}
              {warnings.length > 0 && (
                <Alert variant={warnings.some((w) => w.severity === "error") ? "destructive" : "default"}>
                  <ShieldAlert className="w-4 h-4" />
                  <AlertTitle className="flex items-center justify-between">
                    <span>Şema doğrulama: {warnings.length} uyarı</span>
                    <Button size="sm" variant="ghost" className="h-6 text-[11px]" onClick={() => setShowWarnings((s) => !s)}>{showWarnings ? "Gizle" : "Detay"}</Button>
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
                <Button size="sm" variant={previewMode === "edit" ? "default" : "outline"} onClick={() => setPreviewMode("edit" as any)}>Düzenle</Button>
                <Button size="sm" variant={previewMode === "pager" ? "default" : "outline"} onClick={() => setPreviewMode("pager")}>A4 Sayfalı</Button>
                <Button size="sm" variant={previewMode === "scroll" ? "default" : "outline"} onClick={() => setPreviewMode("scroll")}>Düz</Button>
              </div>

              {previewMode === "edit" && docModel ? (
                <RichDocEditor model={docModel} onChange={setDocModel} />
              ) : previewMode === "pager" && docModel ? (
                <DocumentPreviewPager model={docModel} />
              ) : (
                <div className="border rounded-lg p-4 bg-white" dangerouslySetInnerHTML={{ __html: generatedHtml }} />
              )}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center px-6 py-3 border-t shrink-0 bg-background">
          <Button variant="ghost" onClick={() => {
            if (step === "fill" || step === "upload") setStep("select");
            else if (step === "precedents") setStep("fill");
            else if (step === "result") setStep("precedents");
            else onOpenChange(false);
          }}>
            {step === "select" ? "Kapat" : "Geri"}
          </Button>
          <div className="flex gap-2">
            {step === "fill" && (
              <Button onClick={() => setStep("precedents")} className="gap-2">
                <Sparkles className="w-4 h-4" /> İçtihat Bağlamına Geç
              </Button>
            )}
            {step === "precedents" && (
              <Button onClick={() => handleGenerate()} disabled={generating} className="gap-2">
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {generating ? "AI üretiyor..." : `AI ile Üret${selectedPrecedents.length ? ` (${selectedPrecedents.length} emsal)` : ""}`}
              </Button>
            )}
            {step === "result" && (
              <>
                <Button variant="outline" disabled={!docModel || exporting !== null} onClick={() => handleExport("docx")} className="gap-2">
                  {exporting === "docx" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileType2 className="w-4 h-4" />}
                  Word
                </Button>
                <Button variant="outline" disabled={!docModel || exporting !== null} onClick={() => handleExport("pdf")} className="gap-2">
                  {exporting === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  PDF
                </Button>
                <Button variant="outline" disabled={!docModel || exporting !== null} onClick={() => handleExport("udf")} className="gap-2">
                  {exporting === "udf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCode2 className="w-4 h-4" />}
                  UDF
                </Button>
                <Button onClick={() => onOpenChange(false)} className="gap-2"><CheckCircle2 className="w-4 h-4" />Kapat</Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
      <TemplatePreviewDialog
        open={!!previewTpl}
        onOpenChange={(o) => { if (!o) setPreviewTpl(null); }}
        template={previewTpl}
        onGenerate={(tpl) => { handleSelect(tpl); }}
      />
    </Dialog>
  );
};

const PaginationBar: React.FC<{ page: number; totalPages: number; total: number; pageSize: number; onChange: (p: number) => void }> = ({ page, totalPages, total, pageSize, onChange }) => {
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const pages: (number | "…")[] = [];
  const push = (n: number | "…") => { if (pages[pages.length - 1] !== n) pages.push(n); };
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) push(i);
    else if (Math.abs(i - page) === 2) push("…");
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t">
      <p className="text-[11px] text-muted-foreground">
        {start}-{end} / {total} şablon · Sayfa {page}/{totalPages}
      </p>
      <div className="flex items-center gap-1">
        <Button size="sm" variant="outline" className="h-8 px-2 text-xs" disabled={page <= 1} onClick={() => onChange(page - 1)}>Önceki</Button>
        {pages.map((p, idx) => p === "…" ? (
          <span key={`e${idx}`} className="px-1.5 text-xs text-muted-foreground">…</span>
        ) : (
          <Button key={p} size="sm" variant={p === page ? "default" : "outline"} className="h-8 min-w-8 px-2 text-xs" onClick={() => onChange(p as number)}>{p}</Button>
        ))}
        <Button size="sm" variant="outline" className="h-8 px-2 text-xs" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Sonraki</Button>
      </div>
    </div>
  );
};

export default DocumentWizard;

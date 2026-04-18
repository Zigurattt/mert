import { useState, useEffect } from "react";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoCaseFileDetail } from "@/utils/demoDataGenerator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ArrowLeft,
  Save,
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  User,
  Briefcase,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  getCaseTypeLabel,
  getLawyerRoleLabel,
  getCaseSubtypeLabel,
} from "@/constants/caseWorkflows";
import { CaseFileStep } from "./CaseFileStep";
import { AddManualStep } from "./AddManualStep";

interface CaseFile {
  id: string;
  title: string;
  file_number: string | null;
  description: string | null;
  lawyer_role: string;
  case_type: string;
  case_subtype: string | null;
  status: string;
  progress_percentage: number;
  general_notes: string | null;
  created_at: string;
  updated_at: string;
}

interface Step {
  id: string;
  step_order: number;
  title: string;
  description: string | null;
  required_documents: string[] | null;
  is_completed: boolean;
  completed_at: string | null;
  is_manual: boolean;
  is_optional: boolean;
  lawyer_notes: string | null;
}

interface StepDocument {
  id: string;
  step_id: string | null;
  file_name: string;
  file_path: string;
  file_size: number;
  document_label: string | null;
  uploaded_at: string;
}

interface CaseFileDetailProps {
  caseFileId: string;
  clientName: string;
  onBack?: () => void;
  demoCaseFile?: CaseFile | null;
  /** When true, hides the top header/back button — used when embedded inside another panel (e.g. Müvekkil 360°). */
  embedded?: boolean;
}

export const CaseFileDetail = ({
  caseFileId,
  clientName,
  onBack,
  demoCaseFile,
  embedded = false,
}: CaseFileDetailProps) => {
  const { isTestMode } = useTestMode();
  const isDemo = isTestMode || caseFileId.startsWith("demo-");

  const [caseFile, setCaseFile] = useState<CaseFile | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [documents, setDocuments] = useState<StepDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [generalNotes, setGeneralNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [showAddStep, setShowAddStep] = useState(false);

  useEffect(() => {
    if (isDemo) {
      loadDemoData();
    } else {
      fetchData();
    }
  }, [caseFileId, isDemo]);

  const loadDemoData = () => {
    setLoading(true);
    // Use passed demoCaseFile or create a placeholder
    const demoFileMeta: CaseFile = demoCaseFile || {
      id: caseFileId,
      title: "Demo Dava Dosyası",
      file_number: `2025/001`,
      description: "Bu bir demo dosyasıdır.",
      lawyer_role: "davacı_vekili",
      case_type: "civil",
      case_subtype: null,
      status: "active",
      progress_percentage: 60,
      general_notes: "Demo modu notları burada görünür.",
      created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    };
    setCaseFile(demoFileMeta);
    setGeneralNotes(demoFileMeta.general_notes || "");

    const { steps: demoSteps, documents: demoDocs } = generateDemoCaseFileDetail(caseFileId, {
      title: demoFileMeta.title,
      case_type: demoFileMeta.case_type,
      case_subtype: demoFileMeta.case_subtype,
      lawyer_role: demoFileMeta.lawyer_role,
      progress_percentage: demoFileMeta.progress_percentage,
      status: demoFileMeta.status,
      file_number: demoFileMeta.file_number,
      general_notes: demoFileMeta.general_notes || undefined,
    });
    setSteps(demoSteps as any);
    setDocuments(demoDocs as any);
    setLoading(false);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: fileData, error: fileError } = await supabase
        .from("lawyer_case_files")
        .select("*")
        .eq("id", caseFileId)
        .single();

      if (fileError) throw fileError;
      setCaseFile(fileData);
      setGeneralNotes(fileData.general_notes || "");

      const { data: stepsData, error: stepsError } = await supabase
        .from("case_file_steps")
        .select("*")
        .eq("case_file_id", caseFileId)
        .order("step_order", { ascending: true });

      if (stepsError) throw stepsError;
      setSteps(stepsData || []);

      const { data: docsData, error: docsError } = await supabase
        .from("case_file_documents")
        .select("*")
        .eq("case_file_id", caseFileId)
        .order("uploaded_at", { ascending: false });

      if (!docsError) {
        setDocuments(docsData || []);
      }
    } catch (error) {
      console.error("Error fetching case file:", error);
      toast.error("Dosya bilgileri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGeneralNotes = async () => {
    if (isDemo) {
      toast.success("Demo modunda notlar kaydedildi (simülasyon)");
      return;
    }
    setSavingNotes(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_files")
        .update({
          general_notes: generalNotes.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", caseFileId);

      if (error) throw error;
      toast.success("Notlar kaydedildi");
    } catch (error) {
      console.error("Error saving notes:", error);
      toast.error("Notlar kaydedilemedi");
    } finally {
      setSavingNotes(false);
    }
  };

  const getDocumentsForStep = (stepId: string) => {
    return documents.filter((doc) => doc.step_id === stepId);
  };

  const completedSteps = steps.filter((s) => s.is_completed).length;
  const totalSteps = steps.length;
  const currentStep = steps.find((s) => !s.is_completed);
  const lastCompletedStep = [...steps].reverse().find((s) => s.is_completed);
  const nextStep = steps.find((s) => !s.is_completed);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!caseFile) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Dosya bulunamadı</p>
        {onBack && (
          <Button variant="outline" onClick={onBack} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri Dön
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header — embedded modunda gizlenir */}
      {!embedded && (
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{caseFile.title}</h2>
            {caseFile.file_number && (
              <p className="text-muted-foreground">
                Dosya No: {caseFile.file_number}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Uyarı Banner */}
      <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center gap-2">
        <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
        <p className="text-sm text-amber-700 dark:text-amber-300">
          Bu panel, avukatın kendi iç takibi içindir. Tüm resmî işlemler UYAP
          üzerinden gerçekleştirilir.
        </p>
      </div>

      {/* Özet Panel */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Dosya Özeti</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Müvekkil</p>
                <p className="text-sm font-medium">{clientName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Dosya Türü</p>
                <p className="text-sm font-medium">
                  {getCaseTypeLabel(caseFile.case_type)}
                  {caseFile.case_subtype && (
                    <span className="text-muted-foreground">
                      {" "}
                      / {getCaseSubtypeLabel(caseFile.case_type, caseFile.case_subtype)}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Rol</p>
                <p className="text-sm font-medium">
                  {getLawyerRoleLabel(caseFile.lawyer_role)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Oluşturulma</p>
                <p className="text-sm font-medium">
                  {format(new Date(caseFile.created_at), "dd MMM yyyy", {
                    locale: tr,
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* İlerleme */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>İlerleme</span>
              <span className="font-medium">
                {completedSteps} / {totalSteps} adım tamamlandı (
                {caseFile.progress_percentage}%)
              </span>
            </div>
            <Progress value={caseFile.progress_percentage} className="h-2" />
          </div>

          {/* Durum Bilgileri */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
            {lastCompletedStep && (
              <div className="p-3 bg-green-500/10 rounded-lg">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-xs font-medium">Son Tamamlanan</span>
                </div>
                <p className="text-sm mt-1">{lastCompletedStep.title}</p>
              </div>
            )}
            {currentStep && (
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <Circle className="h-4 w-4" />
                  <span className="text-xs font-medium">Mevcut Adım</span>
                </div>
                <p className="text-sm mt-1">{currentStep.title}</p>
              </div>
            )}
            {nextStep && nextStep !== currentStep && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Circle className="h-4 w-4" />
                  <span className="text-xs font-medium">Sonraki Adım</span>
                </div>
                <p className="text-sm mt-1">{nextStep.title}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Genel Notlar */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Genel Dosya Notları</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Bu dosya hakkında genel notlarınızı yazın..."
            value={generalNotes}
            onChange={(e) => setGeneralNotes(e.target.value)}
            rows={4}
          />
          <Button
            variant="outline"
            onClick={handleSaveGeneralNotes}
            disabled={savingNotes || generalNotes === (caseFile.general_notes || "")}
          >
            <Save className="h-4 w-4 mr-2" />
            {savingNotes ? "Kaydediliyor..." : "Notları Kaydet"}
          </Button>
        </CardContent>
      </Card>

      {/* İş Akışı */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <CardTitle className="text-lg">İş Akışı / Checklist</CardTitle>
              <p className="text-xs text-muted-foreground">
                İşte{" "}
                <span className="font-semibold text-foreground">
                  {getCaseTypeLabel(caseFile.case_type)}
                </span>
                {caseFile.case_subtype && (
                  <>
                    {" / "}
                    <span className="font-semibold text-primary">
                      {getCaseSubtypeLabel(caseFile.case_type, caseFile.case_subtype)}
                    </span>
                  </>
                )}{" "}
                için özelleştirilmiştir
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowAddStep(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Adım Ekle
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {steps.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Henüz adım eklenmemiş. Yeni adım ekleyerek başlayın.
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-0">
                {steps.map((step) => (
                  <CaseFileStep
                    key={step.id}
                    step={step}
                    documents={getDocumentsForStep(step.id)}
                    caseFileId={caseFileId}
                    onUpdate={fetchData}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Manuel Adım Ekleme Modal */}
      <AddManualStep
        isOpen={showAddStep}
        onClose={() => setShowAddStep(false)}
        caseFileId={caseFileId}
        currentMaxOrder={steps.length > 0 ? Math.max(...steps.map((s) => s.step_order)) : 0}
        onCreated={fetchData}
      />
    </div>
  );
};

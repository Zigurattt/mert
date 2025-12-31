import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ChevronDown,
  ChevronUp,
  Upload,
  FileText,
  Trash2,
  Save,
  Download,
  Eye,
  User,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface StepDocument {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  document_label: string | null;
  uploaded_at: string;
}

interface CaseFileStepProps {
  step: {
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
  };
  documents: StepDocument[];
  caseFileId: string;
  onUpdate: () => void;
  onDelete?: (stepId: string) => void;
}

export const CaseFileStep = ({
  step,
  documents,
  caseFileId,
  onUpdate,
  onDelete,
}: CaseFileStepProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState(step.lawyer_notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documentLabel, setDocumentLabel] = useState("");
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDeleteStep = async () => {
    if (!step.is_manual) return;
    
    setDeleting(true);
    try {
      // Önce adıma ait belgeleri sil
      if (documents.length > 0) {
        const paths = documents.map((d) => d.file_path);
        await supabase.storage.from("case-file-documents").remove(paths);
        
        await supabase
          .from("case_file_documents")
          .delete()
          .eq("step_id", step.id);
      }

      // Adımı sil
      const { error } = await supabase
        .from("case_file_steps")
        .delete()
        .eq("id", step.id);

      if (error) throw error;

      toast.success("Adım silindi");
      onDelete?.(step.id);
      onUpdate();
    } catch (error) {
      console.error("Error deleting step:", error);
      toast.error("Adım silinemedi");
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleComplete = async () => {
    try {
      const { error } = await supabase
        .from("case_file_steps")
        .update({
          is_completed: !step.is_completed,
          completed_at: !step.is_completed ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", step.id);

      if (error) throw error;
      onUpdate();
    } catch (error) {
      console.error("Error toggling step:", error);
      toast.error("Adım güncellenirken hata oluştu");
    }
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      const { error } = await supabase
        .from("case_file_steps")
        .update({
          lawyer_notes: notes.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", step.id);

      if (error) throw error;
      toast.success("Not kaydedildi");
    } catch (error) {
      console.error("Error saving notes:", error);
      toast.error("Not kaydedilemedi");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Sadece PDF ve görseller
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Sadece PDF ve görsel dosyalar yüklenebilir");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dosya boyutu 10MB'dan küçük olmalıdır");
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${caseFileId}/${step.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("case-file-documents")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase
        .from("case_file_documents")
        .insert({
          case_file_id: caseFileId,
          step_id: step.id,
          file_name: file.name,
          file_path: fileName,
          file_size: file.size,
          mime_type: file.type,
          document_label: documentLabel.trim() || null,
        });

      if (dbError) throw dbError;

      toast.success("Belge yüklendi");
      setDocumentLabel("");
      onUpdate();
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Dosya yüklenirken hata oluştu");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDownload = async (doc: StepDocument) => {
    try {
      const { data, error } = await supabase.storage
        .from("case-file-documents")
        .download(doc.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Dosya indirilemedi");
    }
  };

  const handleDeleteDocument = async (docId: string, filePath: string) => {
    try {
      await supabase.storage.from("case-file-documents").remove([filePath]);

      const { error } = await supabase
        .from("case_file_documents")
        .delete()
        .eq("id", docId);

      if (error) throw error;

      toast.success("Belge silindi");
      onUpdate();
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error("Belge silinemedi");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-border" />

      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <div className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full bg-background border-2 border-border">
            <Checkbox
              checked={step.is_completed}
              onCheckedChange={handleToggleComplete}
              className="h-5 w-5"
            />
          </div>

          {/* Content */}
          <div className="flex-1 pb-6">
            <CollapsibleTrigger asChild>
              <div
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors",
                  step.is_completed
                    ? "bg-muted/50 border-muted"
                    : "bg-card hover:bg-accent/50"
                )}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={cn(
                        "font-medium",
                        step.is_completed && "line-through text-muted-foreground"
                      )}
                    >
                      {step.step_order}. {step.title}
                    </span>
                    {step.is_optional && (
                      <Badge variant="outline" className="text-xs">
                        Opsiyonel
                      </Badge>
                    )}
                    {step.is_manual && (
                      <Badge variant="secondary" className="text-xs">
                        <User className="h-3 w-3 mr-1" />
                        Manuel
                      </Badge>
                    )}
                    {step.is_completed && (
                      <Badge className="bg-green-500 text-xs">Tamamlandı</Badge>
                    )}
                    {documents.length > 0 && (
                      <Badge variant="outline" className="text-xs">
                        <FileText className="h-3 w-3 mr-1" />
                        {documents.length} belge
                      </Badge>
                    )}
                  </div>
                  {step.description && (
                    <p
                      className={cn(
                        "text-sm mt-1",
                        step.is_completed
                          ? "text-muted-foreground line-through"
                          : "text-muted-foreground"
                      )}
                    >
                      {step.description}
                    </p>
                  )}
                  {step.completed_at && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Tamamlandı:{" "}
                      {format(new Date(step.completed_at), "dd MMM yyyy HH:mm", {
                        locale: tr,
                      })}
                    </p>
                  )}
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
            </CollapsibleTrigger>

            <CollapsibleContent className="mt-3 space-y-4">
              {/* Gerekli Belgeler */}
              {step.required_documents && step.required_documents.length > 0 && (
                <div className="p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm font-medium mb-2">Gerekli Belgeler:</p>
                  <div className="flex flex-wrap gap-2">
                    {step.required_documents.map((doc, i) => (
                      <Badge key={i} variant="outline">
                        {doc}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Belge Yükleme */}
              <div className="p-3 border rounded-lg space-y-3">
                <p className="text-sm font-medium">Belge Yükle</p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Belge etiketi (örn: Cevap Dilekçesi)"
                    value={documentLabel}
                    onChange={(e) => setDocumentLabel(e.target.value)}
                    className="flex-1"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id={`file-${step.id}`}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? "Yükleniyor..." : "Yükle"}
                  </Button>
                </div>

                {/* Yüklenen Belgeler */}
                {documents.length > 0 && (
                  <div className="space-y-2 mt-3">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-2 bg-muted/50 rounded"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="h-4 w-4 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {doc.document_label || doc.file_name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(doc.file_size)} •{" "}
                              {format(new Date(doc.uploaded_at), "dd MMM yyyy", {
                                locale: tr,
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleDownload(doc)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() =>
                              handleDeleteDocument(doc.id, doc.file_path)
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Avukat Notları */}
              <div className="p-3 border rounded-lg space-y-2">
                <p className="text-sm font-medium">Avukat Notları</p>
                <Textarea
                  placeholder="Bu adım hakkında notlarınızı yazın..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSaveNotes}
                  disabled={savingNotes || notes === (step.lawyer_notes || "")}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {savingNotes ? "Kaydediliyor..." : "Notu Kaydet"}
                </Button>
              </div>

              {/* Manuel Adım Silme */}
              {step.is_manual && (
                <div className="p-3 border border-destructive/30 bg-destructive/5 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-destructive">Adımı Sil</p>
                      <p className="text-xs text-muted-foreground">
                        Bu manuel adım ve içeriği kalıcı olarak silinecektir
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={handleDeleteStep}
                      disabled={deleting}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {deleting ? "Siliniyor..." : "Adımı Sil"}
                    </Button>
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </div>
        </div>
      </Collapsible>
    </div>
  );
};

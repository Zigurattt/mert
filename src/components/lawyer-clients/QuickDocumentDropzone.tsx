import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, FileText, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CaseFile {
  id: string;
  title: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  caseFiles: CaseFile[];
  isDemo?: boolean;
  onUploaded?: () => void;
}

export const QuickDocumentDropzone = ({
  open,
  onClose,
  caseFiles,
  isDemo,
  onUploaded,
}: Props) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(caseFiles[0]?.id || "");
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    if (!selectedCaseId) {
      toast.error("Önce bir dava dosyası seçin");
      return;
    }
    if (isDemo) {
      toast.success("Demo: belge yüklendi (simülasyon)");
      onClose();
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${selectedCaseId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("case-file-documents")
        .upload(path, file, { contentType: file.type });
      if (upErr) throw upErr;

      const { error: dbErr } = await supabase.from("case_file_documents").insert({
        case_file_id: selectedCaseId,
        file_name: file.name,
        file_path: path,
        file_size: file.size,
        mime_type: file.type || "application/octet-stream",
        document_label: "UYAP Belgesi",
      });
      if (dbErr) throw dbErr;

      toast.success("UYAP belgesi yüklendi");
      onUploaded?.();
      onClose();
    } catch (e: any) {
      toast.error("Yükleme başarısız: " + (e?.message || ""));
    } finally {
      setUploading(false);
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || !files.length) return;
    upload(files[0]);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary" /> UYAP Belgesi Ekle
          </DialogTitle>
          <DialogDescription>
            UYAP'tan indirdiğiniz evrakı sürükleyip bırakın — ilgili dava dosyasına eklensin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label className="text-xs">Dava Dosyası</Label>
            <Select value={selectedCaseId} onValueChange={setSelectedCaseId}>
              <SelectTrigger>
                <SelectValue placeholder="Dosya seçin" />
              </SelectTrigger>
              <SelectContent>
                {caseFiles.map((cf) => (
                  <SelectItem key={cf.id} value={cf.id}>
                    {cf.title}
                  </SelectItem>
                ))}
                {!caseFiles.length && (
                  <div className="px-2 py-1.5 text-xs text-muted-foreground">
                    Henüz dava dosyası yok
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all",
              dragOver
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/50 hover:bg-muted/30",
              uploading && "opacity-50 pointer-events-none",
            )}
          >
            {uploading ? (
              <Loader2 className="w-10 h-10 mx-auto text-primary animate-spin" />
            ) : (
              <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
            )}
            <p className="text-sm font-medium mt-2">
              {uploading ? "Yükleniyor…" : "Dosyayı buraya bırakın"}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              PDF · DOCX · JPG · PNG (max 20 MB)
            </p>
            <input
              ref={inputRef}
              type="file"
              hidden
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuickDocumentDropzone;

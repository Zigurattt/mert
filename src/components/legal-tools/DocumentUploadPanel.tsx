// Sisteme yüklenecek belgeler için panel — dosya yükler, lawyer_case_documents'e kaydeder.
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Loader2, Upload, FileCheck2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { DocumentTemplate } from "@/constants/documentTemplates";

interface Props {
  template: DocumentTemplate;
  caseFileId?: string;
  appointmentId?: string;
  onUploaded?: () => void;
}

const SOURCE_LABEL: Record<string, string> = {
  uyap: "UYAP",
  edevlet: "e-Devlet",
  noter: "Noter",
  tapu: "Tapu Müd.",
  sgk: "SGK",
  mahkeme: "Mahkeme",
  client: "Müvekkilden",
  banka: "Banka",
  kurum: "İlgili Kurum",
  other: "Diğer",
};

export const DocumentUploadPanel = ({ template, caseFileId, appointmentId, onUploaded }: Props) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const hints = template.uploadHints;

  const handleUpload = async () => {
    if (!file) { toast.error("Lütfen bir dosya seçin"); return; }
    setUploading(true);
    try {
      const { data: userRes } = await supabase.auth.getUser();
      const userId = userRes.user?.id;
      if (!userId) throw new Error("Oturum bulunamadı");

      const { data: lw } = await supabase.from("lawyers").select("id").eq("user_id", userId).maybeSingle();
      if (!lw?.id) throw new Error("Avukat profili bulunamadı");

      const path = `${userId}/${template.id}-${Date.now()}-${file.name.replace(/[^A-Za-z0-9._-]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("case-legal-documents").upload(path, file, { upsert: false });
      if (upErr) throw upErr;

      const { error: dbErr } = await supabase.from("lawyer_case_documents" as any).insert({
        lawyer_id: lw.id,
        case_file_id: caseFileId ?? null,
        appointment_id: appointmentId ?? null,
        template_id: template.id,
        document_type: template.id,
        production_mode: "upload",
        category_label: template.title,
        source_label: hints?.source ?? "other",
        file_name: file.name,
        file_path: path,
        file_size: file.size,
        mime_type: file.type || "application/octet-stream",
        verification_status: "pending",
      });
      if (dbErr) throw dbErr;

      toast.success("Belge yüklendi");
      setFile(null);
      onUploaded?.();
    } catch (e: any) {
      toast.error(e?.message || "Yükleme başarısız");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-sm">{template.title}</h3>
            <Badge variant="outline" className="text-[10px]">Yüklenecek</Badge>
            {hints?.source && <Badge variant="secondary" className="text-[10px]">{SOURCE_LABEL[hints.source]}</Badge>}
          </div>
          <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
          {hints?.whereToGet && (
            <p className="text-[11px] mt-1 flex items-center gap-1 text-primary">
              <ExternalLink className="w-3 h-3" /> Nereden alınır: <strong>{hints.whereToGet}</strong>
            </p>
          )}
        </div>
      </div>

      <div className="border-2 border-dashed border-border/60 rounded-md p-4 text-center bg-muted/30">
        <Input
          type="file"
          accept={hints?.fileTypes?.map((t) => `.${t}`).join(",") || "*"}
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-xs"
        />
        {file && (
          <p className="text-[11px] mt-2 flex items-center justify-center gap-1">
            <FileCheck2 className="w-3 h-3 text-emerald-600" /> {file.name} · {(file.size / 1024).toFixed(1)} KB
          </p>
        )}
      </div>

      <Button onClick={handleUpload} disabled={!file || uploading} className="w-full gap-2">
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {uploading ? "Yükleniyor..." : "Sisteme Yükle"}
      </Button>
    </Card>
  );
};

export default DocumentUploadPanel;

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Upload, FileText, Download, Trash2, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { logSensitiveFileAccess } from "@/lib/security/sensitiveAccessLogger";
import { FileCard, getFileFormat } from "@/components/ui/file-card-collections";

interface CaseDocument {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
  uploaded_by: string;
}

interface CaseDocumentManagerProps {
  caseId: string;
}

export const CaseDocumentManager = ({ caseId }: CaseDocumentManagerProps) => {
  const [documents, setDocuments] = useState<CaseDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, [caseId]);

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from("case_documents")
        .select("*")
        .eq("case_listing_id", caseId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error: any) {
      console.error("Error fetching documents:", error);
      // Silently fail - no toast for expected empty states
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dosya boyutu 10MB'dan küçük olmalıdır");
      return;
    }

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Kullanıcı girişi gerekli");

      // Upload file to storage
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("case-documents")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Save document metadata
      const { error: dbError } = await supabase
        .from("case_documents")
        .insert({
          case_listing_id: caseId,
          uploaded_by: user.id,
          file_name: file.name,
          file_path: fileName,
          file_size: file.size,
          mime_type: file.type,
        });

      if (dbError) throw dbError;

      toast.success("Belge başarıyla yüklendi");
      fetchDocuments();
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error("Belge yüklenirken hata oluştu");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDownload = async (doc: CaseDocument) => {
    try {
      // KVKK uyumlu erişim logu
      logSensitiveFileAccess({
        filePath: doc.file_path,
        bucketName: "case-documents",
        accessType: "download",
        resourceType: "case_document",
        resourceId: doc.id,
        metadata: { file_name: doc.file_name, case_id: caseId },
      });

      const { data, error } = await supabase.storage
        .from("case-documents")
        .download(doc.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("Download error:", error);
      toast.error("Belge indirilirken hata oluştu");
    }
  };

  const handleDelete = async (doc: CaseDocument) => {
    if (!confirm("Bu belgeyi silmek istediğinizden emin misiniz?")) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || doc.uploaded_by !== user.id) {
        toast.error("Bu belgeyi silme yetkiniz yok");
        return;
      }

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from("case-documents")
        .remove([doc.file_path]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from("case_documents")
        .delete()
        .eq("id", doc.id);

      if (dbError) throw dbError;

      toast.success("Belge silindi");
      fetchDocuments();
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error("Belge silinirken hata oluştu");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Dava Belgeleri</h3>
        <div className="relative">
          <Input
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
            id="document-upload"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />
          <label htmlFor="document-upload">
            <Button asChild disabled={uploading}>
              <span className="cursor-pointer">
                {uploading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Belge Yükle
              </span>
            </Button>
          </label>
        </div>
      </div>

      {documents.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
          <p>Henüz belge yüklenmemiş</p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {documents.map((doc) => (
            <Card key={doc.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <FileCard formatFile={getFileFormat(doc.mime_type, doc.file_name)} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{doc.file_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(doc.file_size)} • {formatDistanceToNow(new Date(doc.created_at), {
                        addSuffix: true,
                        locale: tr,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDownload(doc)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(doc)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

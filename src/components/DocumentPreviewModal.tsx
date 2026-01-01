import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, FileText, ZoomIn, ZoomOut, RotateCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: {
    id: string;
    file_name: string;
    file_path: string;
    mime_type: string;
    file_size: number;
  } | null;
  directUrl?: string; // For inline attachments that already have a public URL
}

export const DocumentPreviewModal = ({ isOpen, onClose, document, directUrl }: DocumentPreviewModalProps) => {
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);

  const isImage = document?.mime_type.startsWith("image/");
  const isPdf = document?.mime_type === "application/pdf";

  const loadPreview = async () => {
    if (!document) return;

    // If we have a direct URL (for inline attachments), use it directly
    if (directUrl) {
      setPreviewUrl(directUrl);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.storage
        .from("shared-documents")
        .download(document.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      setPreviewUrl(url);
    } catch (error) {
      console.error("Error loading preview:", error);
      toast.error("Önizleme yüklenemedi");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!document) return;

    try {
      // If we have a direct URL, download from it
      if (directUrl) {
        const response = await fetch(directUrl);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = window.document.createElement("a");
        a.href = url;
        a.download = document.file_name;
        window.document.body.appendChild(a);
        a.click();
        window.document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return;
      }

      const { data, error } = await supabase.storage
        .from("shared-documents")
        .download(document.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = document.file_name;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading:", error);
      toast.error("Dosya indirilemedi");
    }
  };

  // Load preview when modal opens
  useEffect(() => {
    if (isOpen && document) {
      loadPreview();
    }
    
    return () => {
      if (previewUrl && !directUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [isOpen, document?.id, directUrl]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setPreviewUrl(null);
      setZoom(100);
      setRotation(0);
      onClose();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="truncate max-w-[400px]">
              {document?.file_name}
            </DialogTitle>
            <div className="flex items-center gap-2">
              {isImage && (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setZoom((z) => Math.max(25, z - 25))}
                    disabled={zoom <= 25}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm min-w-[60px] text-center">{zoom}%</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setZoom((z) => Math.min(200, z + 25))}
                    disabled={zoom >= 200}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                  >
                    <RotateCw className="h-4 w-4" />
                  </Button>
                </>
              )}
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                İndir
              </Button>
            </div>
          </div>
          {document && document.file_size > 0 && (
            <p className="text-sm text-muted-foreground">
              {formatFileSize(document.file_size)} • {document.mime_type}
            </p>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-auto min-h-[400px] flex items-center justify-center bg-muted/50 rounded-lg">
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="text-sm text-muted-foreground">Yükleniyor...</p>
            </div>
          ) : previewUrl ? (
            isImage ? (
              <div className="overflow-auto max-w-full max-h-full p-4">
                <img
                  src={previewUrl}
                  alt={document?.file_name}
                  className="max-w-full transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                    transformOrigin: "center center",
                  }}
                />
              </div>
            ) : isPdf ? (
              <iframe
                src={previewUrl}
                className="w-full h-[600px] border-0"
                title={document?.file_name}
              />
            ) : (
              <div className="flex flex-col items-center gap-4 p-8">
                <FileText className="h-16 w-16 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Bu dosya türü için önizleme desteklenmiyor
                </p>
                <Button onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Dosyayı İndir
                </Button>
              </div>
            )
          ) : (
            <div className="flex flex-col items-center gap-4 p-8">
              <FileText className="h-16 w-16 text-muted-foreground" />
              <p className="text-muted-foreground">Önizleme yüklenemedi</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentPreviewModal;

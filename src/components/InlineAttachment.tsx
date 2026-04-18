import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, Eye } from "lucide-react";
import DocumentPreviewModal from "./DocumentPreviewModal";
import { AudioWaveform } from "./AudioWaveform";
import { FileCard, getFileFormat } from "@/components/ui/file-card-collections";

interface InlineAttachmentProps {
  url: string;
  type: string;
  name: string;
  isOwnMessage?: boolean;
}

export const InlineAttachment = ({ url, type, name, isOwnMessage }: InlineAttachmentProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = name || "download";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download error:", error);
    }
  };

  // Voice message with waveform visualization
  if (type.startsWith("audio/")) {
    return <AudioWaveform url={url} isOwnMessage={isOwnMessage} />;
  }

  // Image
  if (type.startsWith("image/")) {
    return (
      <>
        <div className="mt-2 rounded-lg overflow-hidden max-w-[250px] relative group">
          <img
            src={url}
            alt={name}
            className={`w-full h-auto cursor-pointer transition-opacity ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
            onClick={() => setShowPreview(true)}
          />
          {!imageLoaded && (
            <div className="w-full h-32 bg-muted animate-pulse rounded-lg" />
          )}
          {imageLoaded && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPreview(true);
                }}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownload();
                }}
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        
        {/* Preview Modal for images */}
        <DocumentPreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          document={{
            id: "inline",
            file_name: name,
            file_path: url,
            mime_type: type,
            file_size: 0,
          }}
          directUrl={url}
        />
      </>
    );
  }

  // PDF Document
  if (type === "application/pdf") {
    return (
      <>
        <div className={`flex items-center gap-3 p-2 rounded-lg mt-2 ${
          isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
        }`}>
          <FileCard formatFile="pdf" size="sm" />
          <span className="text-sm flex-1 truncate">{name}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setShowPreview(true)}
            title="Önizle"
          >
            <Eye className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleDownload}
            title="İndir"
          >
            <Download className="h-3 w-3" />
          </Button>
        </div>
        
        {/* Preview Modal for PDF */}
        <DocumentPreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          document={{
            id: "inline",
            file_name: name,
            file_path: url,
            mime_type: type,
            file_size: 0,
          }}
          directUrl={url}
        />
      </>
    );
  }

  // Other Documents (DOCX, DOC, etc.)
  return (
    <div className={`flex items-center gap-3 p-2 rounded-lg mt-2 ${
      isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
    }`}>
      <FileCard formatFile={getFileFormat(type, name)} size="sm" />
      <span className="text-sm flex-1 truncate">{name}</span>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6"
        onClick={handleDownload}
        title="İndir"
      >
        <Download className="h-3 w-3" />
      </Button>
    </div>
  );
};

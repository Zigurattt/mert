import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Image, Mic, Download, Play, Pause, Eye } from "lucide-react";
import DocumentPreviewModal from "./DocumentPreviewModal";

interface InlineAttachmentProps {
  url: string;
  type: string;
  name: string;
  isOwnMessage?: boolean;
}

export const InlineAttachment = ({ url, type, name, isOwnMessage }: InlineAttachmentProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handleAudioToggle = () => {
    if (!audioElement) {
      const audio = new Audio(url);
      audio.onended = () => setIsPlaying(false);
      setAudioElement(audio);
      audio.play();
      setIsPlaying(true);
    } else {
      if (isPlaying) {
        audioElement.pause();
      } else {
        audioElement.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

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

  const canPreview = type.startsWith("image/") || type === "application/pdf";

  // Voice message
  if (type.startsWith("audio/")) {
    return (
      <div className={`flex items-center gap-2 p-2 rounded-lg mt-2 ${
        isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
      }`}>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={handleAudioToggle}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        <div className="flex items-center gap-2 flex-1">
          <Mic className="h-4 w-4 text-muted-foreground" />
          <div className="h-1 flex-1 bg-muted-foreground/30 rounded-full">
            <div className={`h-full rounded-full transition-all duration-300 ${
              isPlaying ? "bg-primary w-full animate-pulse" : "bg-primary/50 w-0"
            }`} />
          </div>
        </div>
        <span className="text-xs text-muted-foreground">Sesli mesaj</span>
      </div>
    );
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
        <div className={`flex items-center gap-2 p-2 rounded-lg mt-2 ${
          isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
        }`}>
          <FileText className="h-4 w-4 text-red-500" />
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
    <div className={`flex items-center gap-2 p-2 rounded-lg mt-2 ${
      isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
    }`}>
      <FileText className="h-4 w-4 text-blue-500" />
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

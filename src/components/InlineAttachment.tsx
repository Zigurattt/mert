import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Mic, Download, Play, Pause, Eye } from "lucide-react";
import DocumentPreviewModal from "./DocumentPreviewModal";

interface InlineAttachmentProps {
  url: string;
  type: string;
  name: string;
  isOwnMessage?: boolean;
}

export const InlineAttachment = ({ url, type, name, isOwnMessage }: InlineAttachmentProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioProgress, setAudioProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleAudioToggle = async () => {
    try {
      if (!audioRef.current) {
        const audio = new Audio();
        audio.crossOrigin = "anonymous";
        audio.preload = "metadata";
        
        audio.onloadedmetadata = () => {
          setAudioDuration(audio.duration);
        };
        
        audio.ontimeupdate = () => {
          if (audio.duration) {
            setAudioProgress((audio.currentTime / audio.duration) * 100);
          }
        };
        
        audio.onended = () => {
          setIsPlaying(false);
          setAudioProgress(0);
        };
        
        audio.onerror = (e) => {
          console.error("Audio error:", e);
          setIsPlaying(false);
        };
        
        audio.src = url;
        audioRef.current = audio;
        
        await audio.play();
        setIsPlaying(true);
      } else {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          await audioRef.current.play();
          setIsPlaying(true);
        }
      }
    } catch (error) {
      console.error("Audio playback error:", error);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

  // Voice message
  if (type.startsWith("audio/")) {
    return (
      <div className={`flex items-center gap-3 p-3 rounded-lg mt-2 ${
        isOwnMessage ? "bg-primary-foreground/10" : "bg-background/50"
      }`}>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-full bg-primary/10 hover:bg-primary/20"
          onClick={handleAudioToggle}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 text-primary" />
          ) : (
            <Play className="h-5 w-5 text-primary ml-0.5" />
          )}
        </Button>
        <div className="flex flex-col flex-1 gap-1">
          <div className="h-1.5 flex-1 bg-muted-foreground/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-100"
              style={{ width: `${audioProgress}%` }}
            />
          </div>
          <div className="flex items-center justify-between">
            <Mic className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {audioDuration > 0 ? formatDuration(audioDuration) : "Sesli mesaj"}
            </span>
          </div>
        </div>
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

import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Lock, AlertCircle, Sparkles, FolderOpen, Download, FileX, Eye } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { InlineAttachment } from "./InlineAttachment";
import { FileCard, getFileFormat } from "@/components/ui/file-card-collections";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";

interface DemoSecureMessagingProps {
  lawyerName: string;
  lawyerImage?: string | null;
  specialization?: string;
  /** What to call the other party. Defaults to "Avukat" (client side). Set to "Müvekkil" for the lawyer-side demo. */
  counterpartyRole?: "Avukat" | "Müvekkil";
}

interface DemoMessage {
  id: string;
  sender: "me" | "lawyer";
  content: string;
  created_at: string;
  attachment?: { url: string; type: string; name: string; size: number };
}

const DEMO_MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const seedMessages = (counterpartyName: string, role: "Avukat" | "Müvekkil"): DemoMessage[] => {
  const now = Date.now();
  const minutesAgo = (m: number) => new Date(now - m * 60_000).toISOString();
  const isLawyer = role === "Avukat";
  return isLawyer
    ? [
        { id: "d1", sender: "lawyer", content: `Merhaba, ben Av. ${counterpartyName}. Demo görüşmemize hoş geldiniz. Davayla ilgili belgelerinizi buradan paylaşabilirsiniz.`, created_at: minutesAgo(60) },
        { id: "d2", sender: "me", content: "Merhaba, teşekkür ederim. Sözleşme örneğini şimdi yüklüyorum.", created_at: minutesAgo(45) },
        { id: "d3", sender: "lawyer", content: "Harika. İncelemenin ardından geri dönüş yapacağım.", created_at: minutesAgo(30) },
        { id: "d4", sender: "me", content: "Teşekkürler, bekliyorum.", created_at: minutesAgo(20) },
      ]
    : [
        { id: "d1", sender: "lawyer", content: `Merhaba Avukat Bey/Hanım, ben ${counterpartyName}. Davamla ilgili size birkaç belge ileteceğim.`, created_at: minutesAgo(60) },
        { id: "d2", sender: "me", content: "Merhaba, hoş geldiniz. Belgeleri paylaşabilirsiniz, en kısa sürede inceleyip dönüş yapacağım.", created_at: minutesAgo(45) },
        { id: "d3", sender: "lawyer", content: "Sözleşmenin son hâlini ekte yolluyorum, görüşünüzü bekliyorum.", created_at: minutesAgo(30) },
        { id: "d4", sender: "me", content: "Teşekkürler, bugün içinde inceleyip dönüş yapacağım.", created_at: minutesAgo(20) },
      ];
};

const FilesDialog = ({ messages }: { messages: DemoMessage[] }) => {
  const files = messages.filter((m) => m.attachment);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
          <FolderOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Dosyalar</span>
          {files.length > 0 && (
            <Badge variant="secondary" className="h-4 px-1.5 text-[10px] font-semibold">
              {files.length}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-primary" />
            Sohbet Dosyaları
          </DialogTitle>
          <DialogDescription>
            Bu konuşmada paylaşılan tüm dosyalar ({files.length} adet)
          </DialogDescription>
        </DialogHeader>
        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FileX className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <p className="text-sm text-muted-foreground">Henüz dosya paylaşılmamış</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Mesajlaşma sırasında eklenen dosyalar burada listelenecek
            </p>
          </div>
        ) : (
          <ScrollArea className="max-h-[60vh] pr-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {files.map((m) => {
                const att = m.attachment!;
                const fmt = getFileFormat(att.name, att.type);
                return (
                  <div
                    key={m.id}
                    className="group flex items-center gap-3 p-3 rounded-lg border border-border/60 bg-card hover:border-primary/40 hover:bg-accent/30 transition-all"
                  >
                    <div className="flex-shrink-0">
                      <FileCard formatFile={fmt} size="sm" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{att.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                        <span>{formatSize(att.size)}</span>
                        <span>·</span>
                        <span>{m.sender === "me" ? "Siz" : "Karşı taraf"}</span>
                        <span>·</span>
                        <span>{format(new Date(m.created_at), "d MMM HH:mm", { locale: tr })}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title="Görüntüle"
                        onClick={() => window.open(att.url, "_blank", "noopener,noreferrer")}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8" title="İndir">
                        <a href={att.url} download={att.name}>
                          <Download className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};

export const DemoSecureMessaging = ({
  lawyerName,
  lawyerImage,
  specialization,
  counterpartyRole = "Avukat",
}: DemoSecureMessagingProps) => {
  const [messages, setMessages] = useState<DemoMessage[]>(() => seedMessages(lawyerName, counterpartyRole));
  const [input, setInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const msg: DemoMessage = {
      id: `m-${Date.now()}`,
      sender: "me",
      content: trimmed,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg]);
    setInput("");

    // Simulate auto-reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `r-${Date.now()}`,
          sender: "lawyer",
          content: "Demo modda otomatik yanıt: mesajınız kaydedildi.",
          created_at: new Date().toISOString(),
        },
      ]);
    }, 1200);
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > DEMO_MAX_FILE_SIZE) {
      toast.error("Demo modda en fazla 5MB dosya yükleyebilirsiniz.");
      return;
    }
    const url = URL.createObjectURL(file);
    setMessages((prev) => [
      ...prev,
      {
        id: `f-${Date.now()}`,
        sender: "me",
        content: "",
        created_at: new Date().toISOString(),
        attachment: { url, type: file.type || "application/octet-stream", name: file.name, size: file.size },
      },
    ]);
    toast.success("Dosya eklendi (demo)");
  };

  return (
    <div className="space-y-3">
      <Card className="border-amber-500/40 bg-amber-500/5">
        <CardContent className="p-3 flex items-start gap-2">
          <Sparkles className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-amber-600">Demo Modu:</span> Bu konuşma örnek amaçlıdır,
            sunucuya kaydedilmez. Test için en fazla <span className="font-semibold">5MB</span> dosya yükleyebilirsiniz.
            Demo modundan çıktığınızda gerçek, uçtan uca şifreli mesajlaşma kullanılır.
          </p>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center gap-3 p-3 border-b bg-muted/30">
          <Avatar className="h-9 w-9 ring-1 ring-border">
            <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-xs">
              {lawyerName.split(" ").filter(Boolean).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-sm truncate">
                {counterpartyRole === "Avukat" ? `Av. ${lawyerName}` : lawyerName}
              </p>
              <Badge variant="outline" className="text-[10px] h-4 border-border text-muted-foreground font-normal">
                {counterpartyRole}
              </Badge>
              <Badge variant="outline" className="text-[10px] h-4 border-amber-500/50 text-amber-600 dark:text-amber-400 font-normal">
                DEMO
              </Badge>
            </div>
            {specialization && <p className="text-xs text-muted-foreground truncate">{specialization}</p>}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <FilesDialog messages={messages} />
            <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
              <Lock className="h-3 w-3" />
              E2E
            </div>
          </div>
        </div>

        <ScrollArea className="h-[450px] p-4" ref={scrollRef as any}>
          <div className="space-y-3">
            {messages.map((m) => {
              const mine = m.sender === "me";
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${
                    mine ? "bg-primary text-primary-foreground" : "bg-muted"
                  }`}>
                    {m.content && <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>}
                    {m.attachment && (
                      <InlineAttachment
                        url={m.attachment.url}
                        type={m.attachment.type}
                        name={m.attachment.name}
                        isOwnMessage={mine}
                      />
                    )}
                    <p className={`text-[10px] mt-1 ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      {format(new Date(m.created_at), "HH:mm")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        <div className="border-t p-3 space-y-2 bg-background">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <AlertCircle className="h-3 w-3" />
            Demo dosya limiti: 5MB
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.xls,.xlsx"
              onChange={handleFile}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              title="Dosya ekle (max 5MB)"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Demo mesajınızı yazın..."
              className="flex-1"
            />
            <Button onClick={handleSend} disabled={!input.trim()} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DemoSecureMessaging;

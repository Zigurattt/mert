import { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  FileText,
  Folder,
  FolderPlus,
  Upload,
  Download,
  Eye,
  Trash2,
  Search,
  MoreVertical,
  FolderInput,
  FileImage,
  FileSpreadsheet,
  FileType,
  FileArchive,
  Inbox,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { SharedDocRow, AppointmentRow } from "@/hooks/useClientFullDetails";

interface Props {
  documents: SharedDocRow[];
  appointments: AppointmentRow[];
  lawyerId: string;
  clientId: string;
  isDemo?: boolean;
  onChanged?: () => void;
}

const DEFAULT_FOLDERS = ["Genel", "Sözleşmeler", "UYAP", "Kimlik & Vekalet", "Mahkeme Yazışmaları", "Faturalar"];

const formatSize = (bytes: number) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const getFileIcon = (mime: string, name: string) => {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (mime?.startsWith("image/")) return FileImage;
  if (["xls", "xlsx", "csv"].includes(ext)) return FileSpreadsheet;
  if (["zip", "rar", "7z"].includes(ext)) return FileArchive;
  if (mime === "application/pdf" || ext === "pdf") return FileType;
  return FileText;
};

export const ClientDocumentsTab = ({
  documents,
  appointments,
  lawyerId,
  clientId,
  isDemo = false,
  onChanged,
}: Props) => {
  const [activeFolder, setActiveFolder] = useState<string>("Tümü");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadFolder, setUploadFolder] = useState<string>("Genel");
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [customFolders, setCustomFolders] = useState<string[]>([]);
  const [previewDoc, setPreviewDoc] = useState<{ url: string; name: string; mime: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Default appointment for uploads (latest paid+confirmed, fallback to any)
  const targetAppointment = useMemo(
    () =>
      appointments.find((a) => a.status === "confirmed" && a.payment_status === "paid") ||
      appointments.find((a) => a.status === "confirmed") ||
      appointments[0] ||
      null,
    [appointments],
  );

  // Aggregate folders from existing docs + defaults + custom
  const folders = useMemo(() => {
    const set = new Set<string>(DEFAULT_FOLDERS);
    customFolders.forEach((f) => set.add(f));
    documents.forEach((d) => set.add(d.folder || "Genel"));
    return Array.from(set);
  }, [documents, customFolders]);

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    documents.forEach((d) => {
      const f = d.folder || "Genel";
      counts[f] = (counts[f] || 0) + 1;
    });
    return counts;
  }, [documents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      const f = d.folder || "Genel";
      const folderMatch = activeFolder === "Tümü" || f === activeFolder;
      const searchMatch = !q || d.file_name.toLowerCase().includes(q);
      return folderMatch && searchMatch;
    });
  }, [documents, activeFolder, search]);

  const totalSize = useMemo(
    () => documents.reduce((sum, d) => sum + (d.file_size || 0), 0),
    [documents],
  );

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (isDemo) {
      toast.info("Demo modunda dosya yüklenemez");
      return;
    }
    if (!targetAppointment) {
      toast.error("Önce bu müvekkille onaylı bir randevu olmalı");
      return;
    }
    const { data: userRes } = await supabase.auth.getUser();
    const senderId = userRes?.user?.id;
    if (!senderId) {
      toast.error("Oturum bulunamadı");
      return;
    }

    setUploading(true);
    let ok = 0;
    try {
      for (const file of Array.from(files)) {
        if (file.size > 25 * 1024 * 1024) {
          toast.error(`${file.name} 25 MB sınırını aşıyor`);
          continue;
        }
        const safe = file.name.replace(/[^\w.\-]+/g, "_");
        const path = `${senderId}/${targetAppointment.id}/${Date.now()}_${safe}`;
        const { error: upErr } = await supabase.storage
          .from("shared-documents")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) {
          toast.error(`${file.name}: ${upErr.message}`);
          continue;
        }
        const { error: insErr } = await supabase.from("shared_documents").insert({
          appointment_id: targetAppointment.id,
          sender_id: senderId,
          file_name: file.name,
          file_path: path,
          file_size: file.size,
          mime_type: file.type || "application/octet-stream",
          folder: uploadFolder,
        } as any);
        if (insErr) {
          toast.error(`${file.name}: kayıt edilemedi`);
          continue;
        }
        ok++;
      }
      if (ok > 0) toast.success(`${ok} dosya yüklendi`);
      onChanged?.();
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const downloadDoc = async (path: string, name: string) => {
    if (isDemo) return toast.info("Demo modunda indirilemez");
    const { data, error } = await supabase.storage.from("shared-documents").download(path);
    if (error || !data) return toast.error("İndirme başarısız");
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const previewFile = async (doc: SharedDocRow) => {
    if (isDemo) return toast.info("Demo modunda önizleme yok");
    const { data, error } = await supabase.storage.from("shared-documents").download(doc.file_path);
    if (error || !data) return toast.error("Önizleme açılamadı");
    setPreviewDoc({
      url: URL.createObjectURL(data),
      name: doc.file_name,
      mime: doc.mime_type,
    });
  };

  const deleteDoc = async (doc: SharedDocRow) => {
    if (isDemo) return toast.info("Demo modunda silinemez");
    if (!confirm(`"${doc.file_name}" silinsin mi?`)) return;
    const { error: stErr } = await supabase.storage.from("shared-documents").remove([doc.file_path]);
    if (stErr) console.warn("storage delete:", stErr.message);
    const { error } = await supabase.from("shared_documents").delete().eq("id", doc.id);
    if (error) return toast.error("Silinemedi");
    toast.success("Belge silindi");
    onChanged?.();
  };

  const moveDoc = async (doc: SharedDocRow, newFolder: string) => {
    if (isDemo) return toast.info("Demo modunda taşınamaz");
    const { error } = await supabase
      .from("shared_documents")
      .update({ folder: newFolder } as any)
      .eq("id", doc.id);
    if (error) return toast.error("Taşınamadı");
    toast.success(`"${newFolder}" klasörüne taşındı`);
    onChanged?.();
  };

  const addCustomFolder = () => {
    const name = newFolderName.trim();
    if (!name) return;
    if (folders.includes(name)) {
      toast.info("Bu klasör zaten var");
      return;
    }
    setCustomFolders((p) => [...p, name]);
    setActiveFolder(name);
    setNewFolderOpen(false);
    setNewFolderName("");
    toast.success(`"${name}" klasörü eklendi`);
  };

  return (
    <div className="space-y-4">
      {/* Üst başlık + aksiyonlar */}
      <Card className="bg-card/60 backdrop-blur-sm border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Belgeler
                <Badge variant="outline" className="text-[10px]">
                  {documents.length} dosya
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {formatSize(totalSize)}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Mesajlaşmadan paylaşılan, UYAP ve manuel yüklediğiniz tüm belgeler tek yerde · Klasörlere ayırabilirsiniz
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={uploadFolder} onValueChange={setUploadFolder}>
                <SelectTrigger className="w-[180px] h-9">
                  <SelectValue placeholder="Yükleme klasörü" />
                </SelectTrigger>
                <SelectContent>
                  {folders.map((f) => (
                    <SelectItem key={f} value={f}>
                      <div className="flex items-center gap-2">
                        <Folder className="w-3.5 h-3.5" /> {f}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || (!targetAppointment && !isDemo)}
              >
                <Upload className="w-4 h-4 mr-1.5" />
                {uploading ? "Yükleniyor…" : "Belge Yükle"}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setNewFolderOpen(true)}>
                <FolderPlus className="w-4 h-4 mr-1.5" /> Yeni Klasör
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                onChange={(e) => handleUpload(e.target.files)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Arama */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Dosya adına göre ara…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>

          {/* Klasör chip'leri */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveFolder("Tümü")}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-all ${
                activeFolder === "Tümü"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border hover:border-primary/40"
              }`}
            >
              <Inbox className="w-3.5 h-3.5" /> Tümü
              <span className="text-[10px] opacity-70">{documents.length}</span>
            </button>
            {folders.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFolder(f)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-all ${
                  activeFolder === f
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:border-primary/40"
                }`}
              >
                <Folder className="w-3.5 h-3.5" /> {f}
                <span className="text-[10px] opacity-70">{folderCounts[f] || 0}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Belgeler listesi */}
      <Card>
        <CardContent className="p-3">
          {filtered.length === 0 ? (
            <div className="text-center py-10">
              <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm font-medium">
                {documents.length === 0
                  ? "Henüz belge paylaşılmamış"
                  : "Bu klasörde / aramada eşleşen belge yok"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Üstteki "Belge Yükle" butonu ile dosya ekleyebilirsiniz
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {filtered.map((d) => {
                const Icon = getFileIcon(d.mime_type, d.file_name);
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-md border border-border/50 hover:border-primary/30 hover:bg-muted/30 transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{d.file_name}</p>
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <Badge variant="outline" className="text-[9px] py-0 h-4">
                            <Folder className="w-2.5 h-2.5 mr-0.5" />
                            {d.folder || "Genel"}
                          </Badge>
                          <span>{formatSize(d.file_size)}</span>
                          <span>·</span>
                          <span>
                            {format(parseISO(d.created_at), "d MMM yyyy HH:mm", { locale: tr })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => previewFile(d)}
                        title="Önizle"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => downloadDoc(d.file_path, d.file_name)}
                        title="İndir"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8">
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuLabel className="text-xs flex items-center gap-1.5">
                            <FolderInput className="w-3.5 h-3.5" /> Klasöre Taşı
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {folders
                            .filter((f) => f !== (d.folder || "Genel"))
                            .map((f) => (
                              <DropdownMenuItem key={f} onClick={() => moveDoc(d, f)}>
                                <Folder className="w-3.5 h-3.5 mr-2" /> {f}
                              </DropdownMenuItem>
                            ))}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => deleteDoc(d)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Sil
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Yeni klasör dialog */}
      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="w-4 h-4" /> Yeni Klasör
            </DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Örn: İcra Dosyaları"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCustomFolder()}
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFolderOpen(false)}>
              İptal
            </Button>
            <Button onClick={addCustomFolder} disabled={!newFolderName.trim()}>
              Ekle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Önizleme dialog */}
      <Dialog
        open={!!previewDoc}
        onOpenChange={(o) => {
          if (!o && previewDoc) {
            URL.revokeObjectURL(previewDoc.url);
            setPreviewDoc(null);
          }
        }}
      >
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-sm truncate pr-8">{previewDoc?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 min-h-0 bg-muted/30 rounded-md overflow-hidden">
            {previewDoc?.mime?.startsWith("image/") ? (
              <img src={previewDoc.url} alt={previewDoc.name} className="w-full h-full object-contain" />
            ) : previewDoc?.mime === "application/pdf" ? (
              <iframe src={previewDoc.url} className="w-full h-full" title={previewDoc.name} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
                <FileText className="w-12 h-12" />
                <p className="text-sm">Bu dosya türü tarayıcıda önizlenemiyor</p>
                <Button
                  onClick={() => previewDoc && downloadDoc("", previewDoc.name)}
                  variant="outline"
                  size="sm"
                  asChild
                >
                  <a href={previewDoc?.url} download={previewDoc?.name}>
                    <Download className="w-4 h-4 mr-1.5" /> İndir
                  </a>
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientDocumentsTab;

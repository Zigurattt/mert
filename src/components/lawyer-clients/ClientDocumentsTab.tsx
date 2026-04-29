import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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
  Calendar as CalIcon,
  X,
  Filter,
  CalendarClock,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { format, parseISO, isAfter, isBefore, startOfDay, endOfDay } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { SharedDocRow, AppointmentRow } from "@/hooks/useClientFullDetails";
import { cn } from "@/lib/utils";
import DocumentSuggestionsPanel from "@/components/documents/DocumentSuggestionsPanel";

interface Props {
  documents: SharedDocRow[];
  appointments: AppointmentRow[];
  lawyerId: string;
  clientId: string;
  isDemo?: boolean;
  onChanged?: () => void;
  /** Görüntüleyen kişi avukat mı yoksa müvekkil mi (varsayılan: avukat – bu komponent avukat panelinde) */
  viewerRole?: "lawyer" | "client";
  /** Belge önerileri için ana uzmanlık alanı / dava türü */
  specialization?: string | null;
  /** Alt uzmanlık alanı / dava alt türü */
  subSpecialization?: string | null;
}

const DEFAULT_FOLDERS = ["Genel", "Sözleşmeler", "UYAP", "Kimlik & Vekalet", "Mahkeme Yazışmaları", "Faturalar"];

const TYPE_FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "Tüm türler" },
  { value: "image", label: "Görseller" },
  { value: "pdf", label: "PDF" },
  { value: "doc", label: "Word/Metin" },
  { value: "sheet", label: "Excel/CSV" },
  { value: "other", label: "Diğer" },
];

const formatSize = (bytes: number) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const classifyType = (mime: string, name: string): string => {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (mime?.startsWith("image/")) return "image";
  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (["xls", "xlsx", "csv"].includes(ext)) return "sheet";
  if (["doc", "docx", "txt", "rtf", "odt"].includes(ext)) return "doc";
  return "other";
};

const getFileIcon = (mime: string, name: string) => {
  const t = classifyType(mime, name);
  if (t === "image") return FileImage;
  if (t === "sheet") return FileSpreadsheet;
  if (t === "pdf") return FileType;
  if (name.match(/\.(zip|rar|7z)$/i)) return FileArchive;
  return FileText;
};

export const ClientDocumentsTab = ({
  documents,
  appointments,
  lawyerId,
  clientId,
  isDemo = false,
  onChanged,
  viewerRole = "lawyer",
  specialization = null,
  subSpecialization = null,
}: Props) => {
  const [activeFolder, setActiveFolder] = useState<string>("Tümü");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ name: string; percent: number } | null>(null);
  const [uploadFolder, setUploadFolder] = useState<string>("Genel");
  const [uploadAppointmentId, setUploadAppointmentId] = useState<string>("");
  const [groupByAppointment, setGroupByAppointment] = useState<boolean>(true);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [customFolders, setCustomFolders] = useState<string[]>([]);
  const [previewDoc, setPreviewDoc] = useState<{ url: string; name: string; mime: string } | null>(null);
  const [thumbCache, setThumbCache] = useState<Record<string, string>>({});
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Geçerli kullanıcı (kim sildi/yükledi izinleri için)
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data?.user?.id || null));
  }, []);

  // Yükleme için varsayılan randevu (paid+confirmed → confirmed → ilki)
  const eligibleForUpload = useMemo(
    () => appointments.filter((a) => a.status === "confirmed" && a.payment_status === "paid"),
    [appointments],
  );

  useEffect(() => {
    if (!uploadAppointmentId && eligibleForUpload.length > 0) {
      setUploadAppointmentId(eligibleForUpload[0].id);
    }
  }, [eligibleForUpload, uploadAppointmentId]);

  // Klasörler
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

  // Filtreleme
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const from = dateFrom ? startOfDay(dateFrom) : null;
    const to = dateTo ? endOfDay(dateTo) : null;
    return documents.filter((d) => {
      const f = d.folder || "Genel";
      if (activeFolder !== "Tümü" && f !== activeFolder) return false;
      if (q && !d.file_name.toLowerCase().includes(q)) return false;
      if (typeFilter !== "all" && classifyType(d.mime_type, d.file_name) !== typeFilter) return false;
      const created = parseISO(d.created_at);
      if (from && isBefore(created, from)) return false;
      if (to && isAfter(created, to)) return false;
      return true;
    });
  }, [documents, activeFolder, search, typeFilter, dateFrom, dateTo]);

  // Randevuya göre gruplama
  const groupedByAppointment = useMemo(() => {
    if (!groupByAppointment) return null;
    const map = new Map<string, { appointment: AppointmentRow | null; docs: SharedDocRow[] }>();
    filtered.forEach((d) => {
      const apt = appointments.find((a) => a.id === d.appointment_id) || null;
      const key = d.appointment_id || "orphan";
      if (!map.has(key)) map.set(key, { appointment: apt, docs: [] });
      map.get(key)!.docs.push(d);
    });
    // Randevu tarihine göre sırala (en yeni üstte)
    return Array.from(map.values()).sort((a, b) => {
      const ad = a.appointment?.appointment_date ? new Date(a.appointment.appointment_date).getTime() : 0;
      const bd = b.appointment?.appointment_date ? new Date(b.appointment.appointment_date).getTime() : 0;
      return bd - ad;
    });
  }, [filtered, appointments, groupByAppointment]);

  const totalSize = useMemo(
    () => documents.reduce((sum, d) => sum + (d.file_size || 0), 0),
    [documents],
  );

  // Görsel thumbnail'leri lazy üret (ilk 30 dosya için)
  useEffect(() => {
    if (isDemo) return;
    const imgs = filtered
      .filter((d) => classifyType(d.mime_type, d.file_name) === "image")
      .filter((d) => !thumbCache[d.id])
      .slice(0, 30);
    if (imgs.length === 0) return;
    let cancelled = false;
    (async () => {
      const updates: Record<string, string> = {};
      for (const d of imgs) {
        const { data } = await supabase.storage
          .from("shared-documents")
          .createSignedUrl(d.file_path, 60 * 15); // 15 dk
        if (data?.signedUrl) updates[d.id] = data.signedUrl;
      }
      if (!cancelled && Object.keys(updates).length) {
        setThumbCache((prev) => ({ ...prev, ...updates }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [filtered, isDemo, thumbCache]);

  const canUpload = viewerRole === "lawyer" || viewerRole === "client";
  const canDelete = (doc: SharedDocRow) =>
    !!currentUserId && (doc as any).sender_id ? (doc as any).sender_id === currentUserId : true;

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (isDemo) {
      toast.info("Demo modunda dosya yüklenemez");
      return;
    }
    if (!uploadAppointmentId) {
      toast.error("Önce ödenmiş ve onaylanmış bir randevu olmalı (yükleme için zorunlu)");
      return;
    }
    if (!currentUserId) {
      toast.error("Oturum bulunamadı");
      return;
    }

    setUploading(true);
    let ok = 0;
    try {
      const arr = Array.from(files);
      for (let i = 0; i < arr.length; i++) {
        const file = arr[i];
        if (file.size > 25 * 1024 * 1024) {
          toast.error(`${file.name} 25 MB sınırını aşıyor`);
          continue;
        }
        setUploadProgress({ name: file.name, percent: Math.round(((i + 0.3) / arr.length) * 100) });

        const safe = file.name.replace(/[^\w.\-]+/g, "_");
        const path = `${currentUserId}/${uploadAppointmentId}/${Date.now()}_${safe}`;
        const { error: upErr } = await supabase.storage
          .from("shared-documents")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) {
          toast.error(`${file.name}: ${upErr.message}`);
          continue;
        }
        setUploadProgress({ name: file.name, percent: Math.round(((i + 0.7) / arr.length) * 100) });

        const { error: insErr } = await supabase.from("shared_documents").insert({
          appointment_id: uploadAppointmentId,
          sender_id: currentUserId,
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
        setUploadProgress({ name: file.name, percent: Math.round(((i + 1) / arr.length) * 100) });
      }
      if (ok > 0) toast.success(`${ok} dosya yüklendi · "${uploadFolder}" klasörüne eklendi`);
      onChanged?.();
    } finally {
      setUploading(false);
      setUploadProgress(null);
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
    // Görsel için zaten signed URL cache'inden hızlı aç
    const cached = thumbCache[doc.id];
    if (cached && classifyType(doc.mime_type, doc.file_name) === "image") {
      setPreviewDoc({ url: cached, name: doc.file_name, mime: doc.mime_type });
      return;
    }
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
    if (!canDelete(doc)) {
      toast.error("Bu dosyayı sadece yükleyen kişi silebilir");
      return;
    }
    if (!confirm(`"${doc.file_name}" silinsin mi?`)) return;
    const { error: stErr } = await supabase.storage.from("shared-documents").remove([doc.file_path]);
    if (stErr) console.warn("storage delete:", stErr.message);
    const { error } = await supabase.from("shared_documents").delete().eq("id", doc.id);
    if (error) return toast.error("Silinemedi (yetkiniz olmayabilir)");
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

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setDateFrom(undefined);
    setDateTo(undefined);
    setActiveFolder("Tümü");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    typeFilter !== "all" ||
    !!dateFrom ||
    !!dateTo ||
    activeFolder !== "Tümü";

  const renderDocRow = (d: SharedDocRow) => {
    const Icon = getFileIcon(d.mime_type, d.file_name);
    const type = classifyType(d.mime_type, d.file_name);
    const thumb = thumbCache[d.id];
    const allowDelete = canDelete(d);
    return (
      <div
        key={d.id}
        className="flex items-center justify-between gap-3 p-2.5 rounded-md border border-border/50 hover:border-primary/30 hover:bg-muted/30 transition-all group"
      >
        <button
          onClick={() => previewFile(d)}
          className="flex items-center gap-3 min-w-0 flex-1 text-left"
        >
          {/* Thumbnail (görseller için) veya ikon */}
          {type === "image" && thumb ? (
            <img
              src={thumb}
              alt={d.file_name}
              loading="lazy"
              className="w-11 h-11 rounded-md object-cover border border-border/40 shrink-0"
            />
          ) : (
            <div
              className={cn(
                "w-11 h-11 rounded-md flex items-center justify-center shrink-0",
                type === "pdf" && "bg-destructive/10",
                type === "image" && "bg-blue-500/10",
                type === "sheet" && "bg-emerald-500/10",
                type === "doc" && "bg-blue-500/10",
                (type === "other" || !type) && "bg-primary/10",
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5",
                  type === "pdf" && "text-destructive",
                  type === "image" && "text-blue-500",
                  type === "sheet" && "text-emerald-600",
                  type === "doc" && "text-blue-500",
                  (type === "other" || !type) && "text-primary",
                )}
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{d.file_name}</p>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground flex-wrap">
              <Badge variant="outline" className="text-[9px] py-0 h-4">
                <Folder className="w-2.5 h-2.5 mr-0.5" />
                {d.folder || "Genel"}
              </Badge>
              <span>{formatSize(d.file_size)}</span>
              <span>·</span>
              <span>{format(parseISO(d.created_at), "d MMM yyyy HH:mm", { locale: tr })}</span>
              {(d as any).sender_id === currentUserId && (
                <Badge variant="secondary" className="text-[9px] py-0 h-4">Siz yüklediniz</Badge>
              )}
            </div>
          </div>
        </button>
        <div className="flex items-center gap-0.5 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => previewFile(d)} title="Önizle">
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
                disabled={!allowDelete}
              >
                {allowDelete ? (
                  <Trash2 className="w-3.5 h-3.5 mr-2" />
                ) : (
                  <Lock className="w-3.5 h-3.5 mr-2" />
                )}
                {allowDelete ? "Sil" : "Sadece yükleyen silebilir"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Üst başlık + aksiyonlar */}
      <Card className="bg-card/60 backdrop-blur-sm border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <CardTitle className="text-base flex items-center gap-2 flex-wrap">
                <FileText className="w-4 h-4 text-primary" /> Belgeler
                <Badge variant="outline" className="text-[10px]">{documents.length} dosya</Badge>
                <Badge variant="outline" className="text-[10px]">{formatSize(totalSize)}</Badge>
                <Badge variant="secondary" className="text-[10px] gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {viewerRole === "lawyer" ? "Avukat görünümü" : "Müvekkil görünümü"}
                </Badge>
              </CardTitle>
              <CardDescription className="text-xs mt-1">
                Mesajlaşma, UYAP ve manuel yüklemeler tek yerde · Klasörlere ayır, randevuya göre etiketle, hızlı önizleme
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={uploadFolder} onValueChange={setUploadFolder}>
                <SelectTrigger className="w-[160px] h-9">
                  <SelectValue placeholder="Klasör" />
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
              <Select
                value={uploadAppointmentId}
                onValueChange={setUploadAppointmentId}
                disabled={eligibleForUpload.length === 0}
              >
                <SelectTrigger className="w-[220px] h-9">
                  <SelectValue placeholder="Randevu seç" />
                </SelectTrigger>
                <SelectContent>
                  {eligibleForUpload.length === 0 ? (
                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                      Ödenmiş onaylı randevu yok
                    </div>
                  ) : (
                    eligibleForUpload.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        <div className="flex items-center gap-2">
                          <CalendarClock className="w-3.5 h-3.5" />
                          {a.appointment_date
                            ? format(parseISO(a.appointment_date), "d MMM yyyy", { locale: tr })
                            : "Tarihsiz"}
                          {(a as any).start_time && ` · ${(a as any).start_time?.slice(0, 5)}`}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || !canUpload || (!uploadAppointmentId && !isDemo)}
              >
                <Upload className="w-4 h-4 mr-1.5" />
                {uploading ? "Yükleniyor…" : "Belge Yükle"}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setNewFolderOpen(true)}>
                <FolderPlus className="w-4 h-4 mr-1.5" /> Klasör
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

          {/* Yükleme progress */}
          {uploadProgress && (
            <div className="mt-3 p-2.5 rounded-md bg-muted/40 border border-border/50 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate flex items-center gap-1.5">
                  <Upload className="w-3 h-3 animate-pulse text-primary" />
                  {uploadProgress.name}
                </span>
                <span className="font-medium">{uploadProgress.percent}%</span>
              </div>
              <Progress value={uploadProgress.percent} className="h-1.5" />
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Filtre bar */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Dosya adı ara…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px] h-9">
                <Filter className="w-3.5 h-3.5 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPE_FILTERS.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Tarih aralığı */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1.5">
                  <CalIcon className="w-3.5 h-3.5" />
                  {dateFrom ? format(dateFrom, "d MMM", { locale: tr }) : "Başlangıç"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} locale={tr} />
              </PopoverContent>
            </Popover>
            <span className="text-xs text-muted-foreground">→</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-1.5">
                  <CalIcon className="w-3.5 h-3.5" />
                  {dateTo ? format(dateTo, "d MMM", { locale: tr }) : "Bitiş"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={dateTo} onSelect={setDateTo} locale={tr} />
              </PopoverContent>
            </Popover>
            <Button
              size="sm"
              variant={groupByAppointment ? "default" : "outline"}
              className="h-9"
              onClick={() => setGroupByAppointment((v) => !v)}
              title="Randevuya göre grupla"
            >
              <CalendarClock className="w-3.5 h-3.5 mr-1" />
              Görüşmeye göre
            </Button>
            {hasActiveFilters && (
              <Button size="sm" variant="ghost" className="h-9" onClick={clearFilters}>
                <X className="w-3.5 h-3.5 mr-1" /> Temizle
              </Button>
            )}
          </div>

          {/* Klasör chip'leri */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveFolder("Tümü")}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-all",
                activeFolder === "Tümü"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border hover:border-primary/40",
              )}
            >
              <Inbox className="w-3.5 h-3.5" /> Tümü
              <span className="text-[10px] opacity-70">{documents.length}</span>
            </button>
            {folders.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFolder(f)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-all",
                  activeFolder === f
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:border-primary/40",
                )}
              >
                <Folder className="w-3.5 h-3.5" /> {f}
                <span className="text-[10px] opacity-70">{folderCounts[f] || 0}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Dava türüne özel önerilen belgeler */}
      <DocumentSuggestionsPanel
        specialization={specialization}
        subSpecialization={subSpecialization}
        uploadedFileNames={documents.map((d) => d.file_name)}
        viewerRole={viewerRole}
        defaultOpen={false}
      />

      {/* Belgeler listesi */}
      <Card>
        <CardContent className="p-3">
          {filtered.length === 0 ? (
            <div className="text-center py-10">
              <FileText className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm font-medium">
                {documents.length === 0
                  ? "Henüz belge paylaşılmamış"
                  : "Filtreyle eşleşen belge yok"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {documents.length === 0
                  ? "Üstteki \"Belge Yükle\" butonu ile dosya ekleyebilirsiniz"
                  : "Filtreleri sıfırlamayı deneyin"}
              </p>
            </div>
          ) : groupByAppointment && groupedByAppointment ? (
            <div className="space-y-4">
              {groupedByAppointment.map((g) => (
                <div key={g.appointment?.id || "orphan"} className="space-y-1.5">
                  <div className="flex items-center gap-2 px-1 pb-1 border-b border-border/40">
                    <CalendarClock className="w-3.5 h-3.5 text-primary" />
                    <p className="text-xs font-semibold">
                      {g.appointment?.appointment_date
                        ? format(parseISO(g.appointment.appointment_date), "d MMM yyyy EEEE", {
                            locale: tr,
                          })
                        : "Bağlanmamış"}
                      {(g.appointment as any)?.start_time &&
                        ` · ${(g.appointment as any).start_time.slice(0, 5)}`}
                    </p>
                    <Badge variant="outline" className="text-[10px] ml-auto">
                      {g.docs.length} dosya
                    </Badge>
                  </div>
                  <div className="space-y-1.5">{g.docs.map(renderDocRow)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">{filtered.map(renderDocRow)}</div>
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
            <Button variant="outline" onClick={() => setNewFolderOpen(false)}>İptal</Button>
            <Button onClick={addCustomFolder} disabled={!newFolderName.trim()}>Ekle</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Önizleme dialog */}
      <Dialog
        open={!!previewDoc}
        onOpenChange={(o) => {
          if (!o && previewDoc) {
            // Cache değilse blob URL'i serbest bırak
            if (previewDoc.url.startsWith("blob:")) URL.revokeObjectURL(previewDoc.url);
            setPreviewDoc(null);
          }
        }}
      >
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col max-md:!h-auto max-md:!max-h-[90vh]">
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
                <Button variant="outline" size="sm" asChild>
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

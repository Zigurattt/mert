import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  CheckCircle2,
  Clock,
  FileText,
  Scale,
  GraduationCap,
  AlertTriangle,
  Eye,
  Trash2,
  Timer,
} from "lucide-react";

interface LawyerGraduationDocUploadProps {
  lawyerId: string;
}

const DELETE_WINDOW_MS = 30 * 60 * 1000; // 30 dakika

const LawyerGraduationDocUpload = ({ lawyerId }: LawyerGraduationDocUploadProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [doc, setDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingBar, setUploadingBar] = useState(false);
  const [uploadingGrad, setUploadingGrad] = useState(false);
  const [deletingType, setDeletingType] = useState<"bar" | "graduation" | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    fetchDoc();
  }, [lawyerId]);

  // Sayaç güncellemesi (her 30 sn)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const fetchDoc = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("lawyer_graduation_docs")
      .select("*")
      .eq("lawyer_id", lawyerId)
      .maybeSingle();
    setDoc(data);
    setLoading(false);
  };

  const ensureDocRecord = async () => {
    if (doc) return doc;
    const { data, error } = await supabase
      .from("lawyer_graduation_docs")
      .insert({ lawyer_id: lawyerId, user_id: user!.id })
      .select()
      .single();
    if (!error) {
      setDoc(data);
      return data;
    }
    return null;
  };

  const uploadFile = async (file: File, type: "bar" | "graduation") => {
    if (!user) return;
    const setter = type === "bar" ? setUploadingBar : setUploadingGrad;
    setter(true);

    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${type}_${Date.now()}.${ext}`;
      const { error: storageError } = await supabase.storage
        .from("lawyer-graduation-docs")
        .upload(path, file, { upsert: true });

      if (storageError) throw storageError;

      const record = await ensureDocRecord();
      if (!record) throw new Error("Kayıt oluşturulamadı");

      const uploadedAt = new Date().toISOString();
      const updateData =
        type === "bar"
          ? {
              bar_doc_path: path,
              bar_doc_name: file.name,
              bar_doc_status: "pending",
              bar_doc_uploaded_at: uploadedAt,
            }
          : {
              graduation_doc_path: path,
              graduation_doc_name: file.name,
              graduation_doc_status: "pending",
              graduation_doc_uploaded_at: uploadedAt,
            };

      const { error: dbError } = await supabase
        .from("lawyer_graduation_docs")
        .update(updateData)
        .eq("id", record.id);

      if (dbError) throw dbError;

      toast({
        title: "Yüklendi",
        description: `${type === "bar" ? "Baro sicil belgesi" : "Mezuniyet belgesi"} başarıyla yüklendi. 30 dakika içinde silebilirsiniz.`,
      });
      fetchDoc();
    } catch (err: any) {
      toast({
        title: "Yükleme Hatası",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setter(false);
    }
  };

  const viewFile = async (path: string) => {
    try {
      const { data, error } = await supabase.storage
        .from("lawyer-graduation-docs")
        .createSignedUrl(path, 60);
      if (error) throw error;
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err: any) {
      toast({
        title: "Görüntülenemedi",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const deleteFile = async (type: "bar" | "graduation") => {
    if (!doc) return;
    const path = type === "bar" ? doc.bar_doc_path : doc.graduation_doc_path;
    if (!path) return;
    setDeletingType(type);
    try {
      const { error: storageError } = await supabase.storage
        .from("lawyer-graduation-docs")
        .remove([path]);
      if (storageError) throw storageError;

      const updateData =
        type === "bar"
          ? {
              bar_doc_path: null,
              bar_doc_name: null,
              bar_doc_status: "pending",
              bar_doc_uploaded_at: null,
              bar_rejection_reason: null,
            }
          : {
              graduation_doc_path: null,
              graduation_doc_name: null,
              graduation_doc_status: "pending",
              graduation_doc_uploaded_at: null,
              graduation_rejection_reason: null,
              qr_extracted_code: null,
              qr_raw_data: null,
              qr_verified_at: null,
            };

      const { error: dbError } = await supabase
        .from("lawyer_graduation_docs")
        .update(updateData)
        .eq("id", doc.id);

      if (dbError) throw dbError;

      toast({
        title: "Silindi",
        description: `${type === "bar" ? "Baro sicil belgesi" : "Mezuniyet belgesi"} silindi. Yeniden yükleyebilirsiniz.`,
      });
      fetchDoc();
    } catch (err: any) {
      toast({
        title: "Silme Hatası",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeletingType(null);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "approved") return <Badge className="bg-green-500">Onaylandı ✓</Badge>;
    if (status === "rejected") return <Badge variant="destructive">Reddedildi ✗</Badge>;
    return (
      <Badge variant="secondary">
        <Clock className="h-3 w-3 mr-1" />
        İnceleniyor
      </Badge>
    );
  };

  // Silme penceresi hesapları
  const getDeleteWindow = (uploadedAt: string | null, status: string | null) => {
    if (!uploadedAt) return { canDelete: false, remainingMs: 0 };
    if (status === "approved") return { canDelete: false, remainingMs: 0 };
    const elapsed = now - new Date(uploadedAt).getTime();
    const remaining = DELETE_WINDOW_MS - elapsed;
    return { canDelete: remaining > 0, remainingMs: Math.max(0, remaining) };
  };

  const formatRemaining = (ms: number) => {
    const totalMin = Math.floor(ms / 60_000);
    const sec = Math.floor((ms % 60_000) / 1000);
    return `${totalMin}dk ${sec.toString().padStart(2, "0")}sn`;
  };

  const barWindow = useMemo(
    () => getDeleteWindow(doc?.bar_doc_uploaded_at, doc?.bar_doc_status),
    [doc?.bar_doc_uploaded_at, doc?.bar_doc_status, now]
  );
  const gradWindow = useMemo(
    () => getDeleteWindow(doc?.graduation_doc_uploaded_at, doc?.graduation_doc_status),
    [doc?.graduation_doc_uploaded_at, doc?.graduation_doc_status, now]
  );

  if (loading) return <div className="animate-pulse h-32 bg-muted rounded-lg" />;

  const renderFileActions = (
    type: "bar" | "graduation",
    path: string,
    fileName: string,
    window: { canDelete: boolean; remainingMs: number }
  ) => (
    <div className="flex flex-wrap items-center gap-2 p-2.5 bg-muted/40 border border-border rounded-lg">
      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
      <span className="text-sm font-medium truncate flex-1 min-w-[120px]">{fileName}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 gap-1.5"
        onClick={() => viewFile(path)}
      >
        <Eye className="h-3.5 w-3.5" />
        Görüntüle
      </Button>
      {window.canDelete ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="h-8 gap-1.5"
              disabled={deletingType === type}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Sil
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Belgeyi silmek istiyor musunuz?</AlertDialogTitle>
              <AlertDialogDescription>
                Bu belge silindikten sonra yeniden yüklemeniz gerekir. Silme hakkınız yalnızca yüklemeden
                sonraki ilk 30 dakika içinde geçerlidir.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Vazgeç</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteFile(type)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Evet, sil
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5" disabled>
          <Trash2 className="h-3.5 w-3.5" />
          Sil
        </Button>
      )}
      <div className="basis-full flex items-center gap-1.5 text-xs text-muted-foreground">
        <Timer className="h-3 w-3" />
        {window.canDelete ? (
          <span>
            Silme süresi:{" "}
            <span className="font-medium text-foreground">{formatRemaining(window.remainingMs)}</span>{" "}
            kaldı
          </span>
        ) : (
          <span>Silme süresi doldu — değişiklik için admin ile iletişime geçin.</span>
        )}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Mesleki Belgeler
        </CardTitle>
        <CardDescription>
          Admin onayı için baro sicil kaydınızı ve QR kodlu mezuniyet belgenizi yükleyin. Yüklediğiniz
          belgeleri ilk 30 dakika içinde silip yeniden yükleyebilirsiniz.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {doc?.overall_status === "banned" && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
            <div>
              <p className="font-semibold text-destructive text-sm">Hesabınız Askıya Alındı</p>
              <p className="text-xs text-destructive/80">{doc.ban_reason}</p>
            </div>
          </div>
        )}

        {/* Bar Association Record */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 text-base font-medium">
              <Scale className="h-4 w-4 text-primary" />
              Baro Sicil Belgesi
            </Label>
            {doc?.bar_doc_status && getStatusBadge(doc.bar_doc_status)}
          </div>
          {doc?.bar_doc_path && doc?.bar_doc_name &&
            renderFileActions("bar", doc.bar_doc_path, doc.bar_doc_name, barWindow)}
          {doc?.bar_rejection_reason && (
            <p className="text-xs text-destructive bg-destructive/5 p-2 rounded">
              Red Nedeni: {doc.bar_rejection_reason}
            </p>
          )}
          <div className="flex items-center gap-2">
            <Input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="text-sm"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadFile(file, "bar");
              }}
              disabled={uploadingBar}
            />
            {uploadingBar && (
              <span className="text-xs text-muted-foreground animate-pulse">Yükleniyor...</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">PDF, JPG veya PNG (max 10MB)</p>
        </div>

        <div className="border-t border-border" />

        {/* Graduation Certificate */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 text-base font-medium">
              <GraduationCap className="h-4 w-4 text-primary" />
              Mezuniyet Belgesi (QR Kodlu)
            </Label>
            {doc?.graduation_doc_status && getStatusBadge(doc.graduation_doc_status)}
          </div>
          {doc?.graduation_doc_path && doc?.graduation_doc_name &&
            renderFileActions(
              "graduation",
              doc.graduation_doc_path,
              doc.graduation_doc_name,
              gradWindow
            )}
          {doc?.qr_extracted_code && (
            <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/20 p-2 rounded border border-green-200 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">QR Kodu Doğrulandı</p>
                <code className="text-xs font-mono text-green-700 dark:text-green-400">
                  {doc.qr_extracted_code}
                </code>
              </div>
            </div>
          )}
          {doc?.graduation_rejection_reason && (
            <p className="text-xs text-destructive bg-destructive/5 p-2 rounded">
              Red Nedeni: {doc.graduation_rejection_reason}
            </p>
          )}
          <div className="flex items-center gap-2">
            <Input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="text-sm"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadFile(file, "graduation");
              }}
              disabled={uploadingGrad}
            />
            {uploadingGrad && (
              <span className="text-xs text-muted-foreground animate-pulse">Yükleniyor...</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            📋 Belgenizde QR kod bulunmalıdır. Admin QR kodu tarayarak doğrulama yapacaktır.
          </p>
        </div>

        {doc?.overall_status === "approved" && (
          <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              Tüm belgeleriniz onaylandı! Hesabınız aktif.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LawyerGraduationDocUpload;

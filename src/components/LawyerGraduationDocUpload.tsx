import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Upload, CheckCircle2, Clock, XCircle, FileText, Scale, GraduationCap, AlertTriangle } from "lucide-react";

interface LawyerGraduationDocUploadProps {
  lawyerId: string;
}

const LawyerGraduationDocUpload = ({ lawyerId }: LawyerGraduationDocUploadProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [doc, setDoc] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingBar, setUploadingBar] = useState(false);
  const [uploadingGrad, setUploadingGrad] = useState(false);

  useEffect(() => {
    fetchDoc();
  }, [lawyerId]);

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

  const uploadFile = async (
    file: File,
    type: "bar" | "graduation"
  ) => {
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

      const updateData =
        type === "bar"
          ? { bar_doc_path: path, bar_doc_name: file.name, bar_doc_status: "pending" }
          : { graduation_doc_path: path, graduation_doc_name: file.name, graduation_doc_status: "pending" };

      const { error: dbError } = await supabase
        .from("lawyer_graduation_docs")
        .update(updateData)
        .eq("id", record.id);

      if (dbError) throw dbError;

      toast({
        title: "Yüklendi",
        description: `${type === "bar" ? "Baro sicil belgesi" : "Mezuniyet belgesi"} başarıyla yüklendi`,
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

  const getStatusBadge = (status: string) => {
    if (status === "approved") return <Badge className="bg-green-500">Onaylandı ✓</Badge>;
    if (status === "rejected") return <Badge variant="destructive">Reddedildi ✗</Badge>;
    return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />İnceleniyor</Badge>;
  };

  if (loading) return <div className="animate-pulse h-32 bg-muted rounded-lg" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          Mesleki Belgeler
        </CardTitle>
        <CardDescription>
          Admin onayı için baro sicil kaydınızı ve QR kodlu mezuniyet belgenizi yükleyin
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
          {doc?.bar_doc_name && (
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <FileText className="h-3 w-3" /> {doc.bar_doc_name}
            </p>
          )}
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
            {uploadingBar && <span className="text-xs text-muted-foreground animate-pulse">Yükleniyor...</span>}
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
          {doc?.graduation_doc_name && (
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <FileText className="h-3 w-3" /> {doc.graduation_doc_name}
            </p>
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
            {uploadingGrad && <span className="text-xs text-muted-foreground animate-pulse">Yükleniyor...</span>}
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

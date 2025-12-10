import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  FileCheck,
  Info,
} from "lucide-react";

interface LawyerRequiredDocumentsProps {
  appointmentId?: string;
  caseListingId?: string;
  lawyerId: string;
  onDocumentsComplete?: () => void;
}

interface DocumentRequirement {
  type: "vekalet_kaydi" | "tensip_tutanagi" | "taraf_bilgileri";
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface UploadedDocument {
  id: string;
  document_type: string;
  file_name: string;
  verification_status: string;
  created_at: string;
}

const DOCUMENT_REQUIREMENTS: DocumentRequirement[] = [
  {
    type: "vekalet_kaydi",
    title: "Vekâlet Kaydı",
    description: "UYAP sisteminden alınan vekâlet kaydı belgesi (QR kodlu PDF)",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    type: "tensip_tutanagi",
    title: "Tensip Tutanağı / Dava Açma Belgesi",
    description: "Mahkeme tensip tutanağı veya dava açma belgesi",
    icon: <FileCheck className="h-5 w-5" />,
  },
  {
    type: "taraf_bilgileri",
    title: "Taraf Bilgileri Sorgusu",
    description: "UYAP'tan alınan taraf bilgileri sorgu belgesi",
    icon: <FileText className="h-5 w-5" />,
  },
];

const LawyerRequiredDocuments = ({
  appointmentId,
  caseListingId,
  lawyerId,
  onDocumentsComplete,
}: LawyerRequiredDocumentsProps) => {
  const { user } = useAuth();
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUploadedDocuments();
  }, [appointmentId, caseListingId, lawyerId]);

  const fetchUploadedDocuments = async () => {
    try {
      let query = supabase
        .from("lawyer_case_documents")
        .select("*")
        .eq("lawyer_id", lawyerId);

      if (appointmentId) {
        query = query.eq("appointment_id", appointmentId);
      } else if (caseListingId) {
        query = query.eq("case_listing_id", caseListingId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setUploadedDocuments(data || []);

      // Check if all documents are uploaded and verified
      const allVerified = DOCUMENT_REQUIREMENTS.every((req) =>
        data?.some(
          (doc) =>
            doc.document_type === req.type &&
            doc.verification_status === "verified"
        )
      );

      if (allVerified && onDocumentsComplete) {
        onDocumentsComplete();
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (
    documentType: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (file.type !== "application/pdf") {
      toast.error("Sadece PDF dosyaları kabul edilmektedir");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dosya boyutu 10MB'dan küçük olmalıdır");
      return;
    }

    setUploading(documentType);

    try {
      // Upload to storage
      const fileName = `${lawyerId}/${documentType}_${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from("case-legal-documents")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Check if document already exists and delete it
      const existingDoc = uploadedDocuments.find(
        (doc) => doc.document_type === documentType
      );
      if (existingDoc) {
        await supabase
          .from("lawyer_case_documents")
          .delete()
          .eq("id", existingDoc.id);
      }

      // Save to database
      const { error: dbError } = await supabase
        .from("lawyer_case_documents")
        .insert({
          appointment_id: appointmentId || null,
          case_listing_id: caseListingId || null,
          lawyer_id: lawyerId,
          document_type: documentType,
          file_name: file.name,
          file_path: fileName,
          file_size: file.size,
          mime_type: file.type,
          verification_status: "pending",
        });

      if (dbError) throw dbError;

      toast.success("Belge başarıyla yüklendi");
      fetchUploadedDocuments();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Belge yüklenirken hata oluştu");
    } finally {
      setUploading(null);
    }
  };

  const getDocumentStatus = (documentType: string) => {
    const doc = uploadedDocuments.find((d) => d.document_type === documentType);
    if (!doc) return { status: "missing", label: "Yüklenmedi", color: "destructive" };

    switch (doc.verification_status) {
      case "verified":
        return { status: "verified", label: "Onaylandı", color: "default" };
      case "rejected":
        return { status: "rejected", label: "Reddedildi", color: "destructive" };
      default:
        return { status: "pending", label: "İnceleniyor", color: "secondary" };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "pending":
        return <Clock className="h-4 w-4 text-amber-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const uploadedCount = DOCUMENT_REQUIREMENTS.filter((req) =>
    uploadedDocuments.some((doc) => doc.document_type === req.type)
  ).length;

  const verifiedCount = DOCUMENT_REQUIREMENTS.filter((req) =>
    uploadedDocuments.some(
      (doc) =>
        doc.document_type === req.type && doc.verification_status === "verified"
    )
  ).length;

  const progressPercentage = (uploadedCount / DOCUMENT_REQUIREMENTS.length) * 100;

  if (loading) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Zorunlu Belgeler
        </CardTitle>
        <CardDescription>
          Ödemenin hesabınıza aktarılması için aşağıdaki belgeleri yüklemeniz gerekmektedir
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress indicator */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Yükleme Durumu</span>
            <span className="font-medium">
              {uploadedCount}/{DOCUMENT_REQUIREMENTS.length} belge yüklendi
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
          {verifiedCount === DOCUMENT_REQUIREMENTS.length && (
            <p className="text-sm text-green-500 flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" />
              Tüm belgeler onaylandı - Ödeme aktarılabilir
            </p>
          )}
        </div>

        {/* Info banner */}
        <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-500 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-500">UYAP Belgeleri Hakkında</p>
              <p className="text-muted-foreground text-xs mt-1">
                Tüm belgeler UYAP sisteminden alınmış ve QR kod/barkod içermelidir.
                Sahte veya manipüle edilmiş belgeler tespit edildiğinde hesabınız kalıcı olarak kapatılır.
              </p>
            </div>
          </div>
        </div>

        {/* Document upload cards */}
        <div className="space-y-3">
          {DOCUMENT_REQUIREMENTS.map((requirement) => {
            const statusInfo = getDocumentStatus(requirement.type);
            const existingDoc = uploadedDocuments.find(
              (d) => d.document_type === requirement.type
            );
            const isUploading = uploading === requirement.type;

            return (
              <div
                key={requirement.type}
                className={`p-4 rounded-lg border ${
                  statusInfo.status === "verified"
                    ? "border-green-500/30 bg-green-500/5"
                    : statusInfo.status === "rejected"
                    ? "border-destructive/30 bg-destructive/5"
                    : statusInfo.status === "pending"
                    ? "border-amber-500/30 bg-amber-500/5"
                    : "border-border bg-muted/30"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        statusInfo.status === "verified"
                          ? "bg-green-500/20"
                          : statusInfo.status === "rejected"
                          ? "bg-destructive/20"
                          : statusInfo.status === "pending"
                          ? "bg-amber-500/20"
                          : "bg-muted"
                      }`}
                    >
                      {requirement.icon}
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{requirement.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {requirement.description}
                      </p>
                      {existingDoc && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Yüklenen: {existingDoc.file_name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusInfo.color as any} className="gap-1">
                      {getStatusIcon(statusInfo.status)}
                      {statusInfo.label}
                    </Badge>
                    {statusInfo.status !== "verified" && (
                      <div className="relative">
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={(e) => handleFileUpload(requirement.type, e)}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          disabled={isUploading}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isUploading}
                          className="gap-1"
                        >
                          <Upload className="h-3 w-3" />
                          {isUploading ? "Yükleniyor..." : existingDoc ? "Değiştir" : "Yükle"}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Warning for incomplete documents */}
        {uploadedCount < DOCUMENT_REQUIREMENTS.length && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-500">Eksik Belgeler</p>
                <p className="text-muted-foreground text-xs mt-1">
                  Tüm belgeler yüklenip onaylanana kadar ödeme hesabınıza aktarılmayacaktır.
                  Belgeleri 14 gün içinde yüklemezseniz işlem iptal edilir ve müvekkile iade yapılır.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LawyerRequiredDocuments;

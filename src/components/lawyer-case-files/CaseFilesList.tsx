import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Plus,
  FolderOpen,
  Scale,
  Briefcase,
  Clock,
  ChevronRight,
  Archive,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  getCaseTypeLabel,
  getLawyerRoleLabel,
} from "@/constants/caseWorkflows";
import { CaseFileCreator } from "./CaseFileCreator";
import { CaseFileDetail } from "./CaseFileDetail";
import { CaseFileActions } from "./CaseFileActions";

interface CaseFile {
  id: string;
  title: string;
  file_number: string | null;
  lawyer_role: string;
  case_type: string;
  case_subtype: string | null;
  status: string;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
}

interface CaseFilesListProps {
  lawyerId: string;
  clientId: string;
  clientName: string;
}

export const CaseFilesList = ({
  lawyerId,
  clientId,
  clientName,
}: CaseFilesListProps) => {
  const [caseFiles, setCaseFiles] = useState<CaseFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    fetchCaseFiles();
  }, [lawyerId, clientId]);

  const fetchCaseFiles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("lawyer_case_files")
        .select("*")
        .eq("lawyer_id", lawyerId)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCaseFiles(data || []);
    } catch (error) {
      console.error("Error fetching case files:", error);
      toast.error("Dosyalar yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-blue-500">
            <Scale className="h-3 w-3 mr-1" />
            Aktif
          </Badge>
        );
      case "closed":
        return (
          <Badge className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            Kapalı
          </Badge>
        );
      case "archived":
        return (
          <Badge variant="secondary">
            <Archive className="h-3 w-3 mr-1" />
            Arşiv
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "mediator":
        return <Briefcase className="h-4 w-4 text-purple-500" />;
      case "reconciler":
        return <Briefcase className="h-4 w-4 text-orange-500" />;
      default:
        return <Scale className="h-4 w-4 text-primary" />;
    }
  };

  // Filtreleme
  const filteredFiles = caseFiles.filter((file) => {
    if (showArchived) return true;
    return file.status !== "archived";
  });

  const activeCount = caseFiles.filter((f) => f.status === "active").length;
  const closedCount = caseFiles.filter((f) => f.status === "closed").length;
  const archivedCount = caseFiles.filter((f) => f.status === "archived").length;

  if (selectedFileId) {
    return (
      <CaseFileDetail
        caseFileId={selectedFileId}
        clientName={clientName}
        onBack={() => {
          setSelectedFileId(null);
          fetchCaseFiles();
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4 flex-wrap">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FolderOpen className="h-5 w-5" />
            Dava/Dosya Yönetimi
          </h3>
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline" className="text-blue-600">
              {activeCount} Aktif
            </Badge>
            <Badge variant="outline" className="text-green-600">
              {closedCount} Kapalı
            </Badge>
            {archivedCount > 0 && (
              <Badge variant="outline" className="text-gray-500">
                {archivedCount} Arşiv
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {archivedCount > 0 && (
            <div className="flex items-center gap-2">
              <Switch
                id="show-archived"
                checked={showArchived}
                onCheckedChange={setShowArchived}
              />
              <Label htmlFor="show-archived" className="text-sm cursor-pointer">
                Arşivi Göster
              </Label>
            </div>
          )}
          <Button onClick={() => setShowCreator(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Dosya
          </Button>
        </div>
      </div>

      {filteredFiles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-medium mb-2">
              {caseFiles.length === 0
                ? "Henüz dosya yok"
                : "Görüntülenecek dosya yok"}
            </h4>
            <p className="text-muted-foreground mb-4">
              {caseFiles.length === 0
                ? "Bu müvekkil için dava veya dosya oluşturmaya başlayın"
                : "Arşivlenmiş dosyaları görmek için 'Arşivi Göster' seçeneğini açın"}
            </p>
            {caseFiles.length === 0 && (
              <Button onClick={() => setShowCreator(true)}>
                <Plus className="h-4 w-4 mr-2" />
                İlk Dosyayı Oluştur
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredFiles.map((file) => (
            <Card
              key={file.id}
              className="hover:shadow-md transition-shadow group"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div
                    className="flex-1 min-w-0 cursor-pointer"
                    onClick={() => setSelectedFileId(file.id)}
                  >
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {getRoleIcon(file.lawyer_role)}
                      <h4 className="font-medium truncate">{file.title}</h4>
                      {getStatusBadge(file.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      {file.file_number && (
                        <span>Dosya No: {file.file_number}</span>
                      )}
                      <span>{getCaseTypeLabel(file.case_type)}</span>
                      <span>{getLawyerRoleLabel(file.lawyer_role)}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Progress
                        value={file.progress_percentage}
                        className="h-2 flex-1 max-w-48"
                      />
                      <span className="text-xs text-muted-foreground">
                        %{file.progress_percentage}
                      </span>
                    </div>
                    {file.closed_at && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Kapatıldı:{" "}
                        {format(new Date(file.closed_at), "dd MMM yyyy", {
                          locale: tr,
                        })}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right text-sm hidden md:block">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(file.updated_at), "dd MMM yyyy", {
                          locale: tr,
                        })}
                      </div>
                    </div>
                    <CaseFileActions
                      caseFileId={file.id}
                      currentStatus={file.status}
                      onStatusChange={fetchCaseFiles}
                    />
                    <ChevronRight
                      className="h-5 w-5 text-muted-foreground cursor-pointer"
                      onClick={() => setSelectedFileId(file.id)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CaseFileCreator
        isOpen={showCreator}
        onClose={() => setShowCreator(false)}
        lawyerId={lawyerId}
        clientId={clientId}
        clientName={clientName}
        onCreated={fetchCaseFiles}
      />
    </div>
  );
};

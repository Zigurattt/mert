import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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

  if (selectedFileId) {
    return (
      <CaseFileDetail
        caseFileId={selectedFileId}
        clientName={clientName}
        onBack={() => setSelectedFileId(null)}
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
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <FolderOpen className="h-5 w-5" />
          Dava/Dosya Yönetimi
        </h3>
        <Button onClick={() => setShowCreator(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Yeni Dosya
        </Button>
      </div>

      {caseFiles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-medium mb-2">Henüz dosya yok</h4>
            <p className="text-muted-foreground mb-4">
              Bu müvekkil için dava veya dosya oluşturmaya başlayın
            </p>
            <Button onClick={() => setShowCreator(true)}>
              <Plus className="h-4 w-4 mr-2" />
              İlk Dosyayı Oluştur
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {caseFiles.map((file) => (
            <Card
              key={file.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedFileId(file.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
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
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(file.updated_at), "dd MMM yyyy", {
                          locale: tr,
                        })}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dosya Oluşturma Modal */}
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

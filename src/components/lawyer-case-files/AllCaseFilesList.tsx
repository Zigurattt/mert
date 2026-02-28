import { useState, useEffect } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoAllCaseFiles } from "@/utils/demoDataGenerator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  FolderOpen,
  Scale,
  Briefcase,
  Clock,
  ChevronRight,
  Archive,
  CheckCircle,
  Filter,
  X,
  User,
  Plus,
} from "lucide-react";
import { CreateCaseFileModal } from "./CreateCaseFileModal";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  CASE_TYPES,
  getCaseTypeLabel,
  getLawyerRoleLabel,
} from "@/constants/caseWorkflows";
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
  client_id: string;
  clients?: {
    id: string;
    name: string;
  };
}

interface AllCaseFilesListProps {
  lawyerId: string;
}

export const AllCaseFilesList = ({ lawyerId }: AllCaseFilesListProps) => {
  const [caseFiles, setCaseFiles] = useState<CaseFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [selectedClientName, setSelectedClientName] = useState<string>("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Filtreler
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [caseTypeFilter, setCaseTypeFilter] = useState<string>("all");

  const { isTestMode } = useTestMode();

  useEffect(() => {
    if (isTestMode) {
      setCaseFiles(generateDemoAllCaseFiles() as any);
      setLoading(false);
      return;
    }
    fetchAllCaseFiles();
  }, [lawyerId, isTestMode]);

  const fetchAllCaseFiles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("lawyer_case_files")
        .select(`
          *,
          clients (
            id,
            name
          )
        `)
        .eq("lawyer_id", lawyerId)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      setCaseFiles(data || []);
    } catch (error) {
      console.error("Error fetching case files:", error);
      toast.error("Dosyalar yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  // Realtime: case files and steps changes
  useCaseRealtime({
    table: "lawyer_case_files",
    filter: `lawyer_id=eq.${lawyerId}`,
    onChange: fetchAllCaseFiles,
    enabled: !!lawyerId,
  });

  useCaseRealtime({
    table: "case_file_steps",
    onChange: fetchAllCaseFiles,
    enabled: !!lawyerId,
  });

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
    // Arama
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = file.title.toLowerCase().includes(query);
      const matchesFileNumber = file.file_number?.toLowerCase().includes(query);
      const matchesClient = file.clients?.name.toLowerCase().includes(query);
      if (!matchesTitle && !matchesFileNumber && !matchesClient) return false;
    }

    // Durum filtresi
    if (statusFilter !== "all" && file.status !== statusFilter) return false;

    // Dosya türü filtresi
    if (caseTypeFilter !== "all" && file.case_type !== caseTypeFilter) return false;

    return true;
  });

  const activeCount = caseFiles.filter((f) => f.status === "active").length;
  const closedCount = caseFiles.filter((f) => f.status === "closed").length;
  const archivedCount = caseFiles.filter((f) => f.status === "archived").length;

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCaseTypeFilter("all");
  };

  const hasActiveFilters = searchQuery || statusFilter !== "all" || caseTypeFilter !== "all";

  if (selectedFileId) {
    const demoCF = isTestMode ? caseFiles.find((f) => f.id === selectedFileId) : undefined;
    return (
      <CaseFileDetail
        caseFileId={selectedFileId}
        clientName={selectedClientName}
        demoCaseFile={demoCF as any}
        onBack={() => {
          setSelectedFileId(null);
          setSelectedClientName("");
          if (!isTestMode) fetchAllCaseFiles();
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Başlık ve İstatistikler */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FolderOpen className="h-6 w-6" />
            Tüm Dosyalarım
          </h2>
          <p className="text-muted-foreground">
            Tüm müvekkillere ait dava ve dosyalarınız
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Badge variant="outline" className="text-blue-600 px-3 py-1">
            {activeCount} Aktif
          </Badge>
          <Badge variant="outline" className="text-green-600 px-3 py-1">
            {closedCount} Kapalı
          </Badge>
          <Badge variant="outline" className="text-gray-500 px-3 py-1">
            {archivedCount} Arşiv
          </Badge>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Yeni Dosya
          </Button>
        </div>
      </div>

      {/* Arama ve Filtreler */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Dosya adı, numara veya müvekkil ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-3 flex-wrap">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Durum" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Durumlar</SelectItem>
                  <SelectItem value="active">Aktif</SelectItem>
                  <SelectItem value="closed">Kapalı</SelectItem>
                  <SelectItem value="archived">Arşiv</SelectItem>
                </SelectContent>
              </Select>

              <Select value={caseTypeFilter} onValueChange={setCaseTypeFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Dosya Türü" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Türler</SelectItem>
                  {CASE_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button variant="ghost" size="icon" onClick={clearFilters}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sonuçlar */}
      {filteredFiles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-medium mb-2">
              {caseFiles.length === 0
                ? "Henüz dosya yok"
                : "Sonuç bulunamadı"}
            </h4>
            <p className="text-muted-foreground mb-4">
              {caseFiles.length === 0
                ? "Müvekkilleriniz sayfasından dosya oluşturabilirsiniz"
                : "Farklı filtreler deneyin veya arama terimini değiştirin"}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Filtreleri Temizle
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[600px]">
          <div className="grid gap-4 pr-4">
            {filteredFiles.map((file) => (
              <Card
                key={file.id}
                className="hover:shadow-md transition-shadow group"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => {
                        setSelectedFileId(file.id);
                        setSelectedClientName(file.clients?.name || "Müvekkil");
                      }}
                    >
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        {getRoleIcon(file.lawyer_role)}
                        <h4 className="font-medium truncate">{file.title}</h4>
                        {getStatusBadge(file.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {file.clients?.name || "Bilinmiyor"}
                        </span>
                        {file.file_number && (
                          <span>No: {file.file_number}</span>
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
                        onStatusChange={fetchAllCaseFiles}
                      />
                      <ChevronRight
                        className="h-5 w-5 text-muted-foreground cursor-pointer"
                        onClick={() => {
                          setSelectedFileId(file.id);
                          setSelectedClientName(file.clients?.name || "Müvekkil");
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Sonuç sayısı */}
      {filteredFiles.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          {filteredFiles.length} / {caseFiles.length} dosya gösteriliyor
        </p>
      )}

      {/* Yeni Dosya Oluştur Modal */}
      <CreateCaseFileModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        lawyerId={lawyerId}
        onCreated={() => {
          fetchAllCaseFiles();
          setShowCreateModal(false);
        }}
      />
    </div>
  );
};

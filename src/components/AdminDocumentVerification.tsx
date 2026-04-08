import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Download,
  Search,
  AlertTriangle,
  User,
  Calendar,
  CreditCard,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface PendingDocument {
  id: string;
  document_type: string;
  file_name: string;
  file_path: string;
  verification_status: string;
  created_at: string;
  lawyer_id: string;
  appointment_id: string | null;
  case_listing_id: string | null;
  lawyer?: {
    name: string;
    bar_association: string;
    bar_registry_number: string;
  };
  appointment?: {
    appointment_date: string;
    lawyer_net_amount: number;
    grand_total: number;
    client?: {
      name: string;
    };
  };
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  vekalet_kaydi: "Vekâlet Kaydı",
  tensip_tutanagi: "Tensip Tutanağı",
  taraf_bilgileri: "Taraf Bilgileri",
};

const AdminDocumentVerification = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<PendingDocument[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<PendingDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [selectedDocument, setSelectedDocument] = useState<PendingDocument | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    filterDocuments();
  }, [documents, searchTerm, statusFilter]);

  const fetchDocuments = async () => {
    try {
      const { data: docs, error } = await supabase
        .from("lawyer_case_documents")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Enrich with lawyer and appointment data
      if (docs && docs.length > 0) {
        const lawyerIds = [...new Set(docs.map((d) => d.lawyer_id))];
        const appointmentIds = docs
          .filter((d) => d.appointment_id)
          .map((d) => d.appointment_id);

        const [lawyersRes, appointmentsRes] = await Promise.all([
          supabase
            .from("lawyers")
            .select("id, name, bar_association, bar_registry_number")
            .in("id", lawyerIds),
          appointmentIds.length > 0
            ? supabase
                .from("appointments")
                .select("id, appointment_date, lawyer_net_amount, grand_total, client_id")
                .in("id", appointmentIds as string[])
            : Promise.resolve({ data: [] as any[] }),
        ]);

        // Get client names for appointments
        const appointmentsData = appointmentsRes.data || [];
        const clientIds = appointmentsData
          .filter((a) => a.client_id)
          .map((a) => a.client_id);
        
        const clientsRes = clientIds.length > 0
          ? await supabase.from("clients").select("id, name").in("id", clientIds)
          : { data: [] as any[] };

        const lawyersMap = new Map(
          (lawyersRes.data || []).map((l) => [l.id, l])
        );
        const appointmentsMap = new Map(
          appointmentsData.map((a) => [a.id, a])
        );
        const clientsMap = new Map(
          (clientsRes.data || []).map((c) => [c.id, c])
        );

        const enrichedDocs = docs.map((doc) => {
          const appointment = doc.appointment_id ? appointmentsMap.get(doc.appointment_id) : undefined;
          return {
            ...doc,
            lawyer: lawyersMap.get(doc.lawyer_id),
            appointment: appointment
              ? {
                  ...appointment,
                  client: clientsMap.get(appointment.client_id),
                }
              : undefined,
          };
        });

        setDocuments(enrichedDocs);
      } else {
        setDocuments([]);
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
      toast.error("Belgeler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const filterDocuments = () => {
    let filtered = documents;

    if (statusFilter !== "all") {
      filtered = filtered.filter((d) => d.verification_status === statusFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.lawyer?.name?.toLowerCase().includes(term) ||
          d.file_name.toLowerCase().includes(term) ||
          DOCUMENT_TYPE_LABELS[d.document_type]?.toLowerCase().includes(term)
      );
    }

    setFilteredDocuments(filtered);
  };

  const handleViewDocument = async (document: PendingDocument) => {
    try {
      const { data } = await supabase.storage
        .from("case-legal-documents")
        .createSignedUrl(document.file_path, 3600);

      if (data?.signedUrl) {
        window.open(data.signedUrl, "_blank");
      }
    } catch (error) {
      toast.error("Belge açılırken hata oluştu");
    }
  };

  const handleApprove = async (document: PendingDocument) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_documents")
        .update({
          verification_status: "verified",
          verified_at: new Date().toISOString(),
          verified_by: user?.id,
        })
        .eq("id", document.id);

      if (error) throw error;

      // Check if all documents for this appointment are verified
      await checkAndReleasePayment(document);

      toast.success("Belge onaylandı");
      fetchDocuments();
    } catch (error) {
      console.error("Error approving document:", error);
      toast.error("Belge onaylanırken hata oluştu");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedDocument || !rejectReason) return;

    setProcessing(true);
    try {
      const { error } = await supabase
        .from("lawyer_case_documents")
        .update({
          verification_status: "rejected",
          verification_notes: rejectReason,
          verified_at: new Date().toISOString(),
          verified_by: user?.id,
        })
        .eq("id", selectedDocument.id);

      if (error) throw error;

      toast.success("Belge reddedildi");
      setShowRejectModal(false);
      setSelectedDocument(null);
      setRejectReason("");
      fetchDocuments();
    } catch (error) {
      console.error("Error rejecting document:", error);
      toast.error("Belge reddedilirken hata oluştu");
    } finally {
      setProcessing(false);
    }
  };

  const checkAndReleasePayment = async (document: PendingDocument) => {
    if (!document.appointment_id) return;

    try {
      // Check if all 3 document types are verified for this appointment
      const { data: docs } = await supabase
        .from("lawyer_case_documents")
        .select("document_type, verification_status")
        .eq("appointment_id", document.appointment_id);

      const requiredTypes = ["vekalet_kaydi", "tensip_tutanagi", "taraf_bilgileri"];
      const verifiedTypes = docs
        ?.filter((d) => d.verification_status === "verified")
        .map((d) => d.document_type) || [];

      const allVerified = requiredTypes.every((t) => verifiedTypes.includes(t));

      if (allVerified) {
        // Update appointment to release payment
        const { error: appointmentError } = await supabase
          .from("appointments")
          .update({
            documents_verified: true,
            payment_release_status: "released",
          })
          .eq("id", document.appointment_id);

        if (appointmentError) throw appointmentError;

        // Create payment release transaction
        const { data: appointment } = await supabase
          .from("appointments")
          .select("grand_total, lawyer_net_amount, lawyer_id, client_id")
          .eq("id", document.appointment_id)
          .single();

        if (appointment) {
          // Get client record
          const { data: client } = await supabase
            .from("clients")
            .select("id")
            .eq("id", appointment.client_id)
            .single();

          if (client) {
            // Record the payment release
            await supabase.from("payment_transactions").insert({
              client_id: client.id,
              appointment_id: document.appointment_id,
              amount: appointment.grand_total ?? appointment.lawyer_net_amount,
              transaction_type: "lawyer_payment",
              status: "completed",
              description: "Belgeler onaylandı - Avukata ödeme aktarıldı",
            });
          }
        }

        // Send notification to lawyer
        const { data: lawyer } = await supabase
          .from("lawyers")
          .select("user_id")
          .eq("id", document.lawyer_id)
          .single();

        if (lawyer) {
          await supabase.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "Ödeme Aktarıldı",
            message: "Tüm belgeleriniz onaylandı ve ödeme hesabınıza aktarıldı.",
            type: "payment",
            related_id: document.appointment_id,
            related_type: "appointment",
          });
        }

        toast.success("Tüm belgeler onaylandı - Ödeme avukata aktarıldı");
      }
    } catch (error) {
      console.error("Error releasing payment:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return (
          <Badge className="bg-green-500/20 text-green-500 gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Onaylandı
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Reddedildi
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Bekliyor
          </Badge>
        );
    }
  };

  const pendingCount = documents.filter((d) => d.verification_status === "pending").length;

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-muted rounded w-1/3"></div>
        <div className="h-64 bg-muted rounded"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Bekleyen</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/20">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Onaylanan</p>
                <p className="text-2xl font-bold">
                  {documents.filter((d) => d.verification_status === "verified").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/20">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reddedilen</p>
                <p className="text-2xl font-bold">
                  {documents.filter((d) => d.verification_status === "rejected").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Toplam</p>
                <p className="text-2xl font-bold">{documents.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Avukat adı veya belge türü ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={statusFilter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("pending")}
          >
            Bekleyenler ({pendingCount})
          </Button>
          <Button
            variant={statusFilter === "verified" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("verified")}
          >
            Onaylananlar
          </Button>
          <Button
            variant={statusFilter === "rejected" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("rejected")}
          >
            Reddedilenler
          </Button>
          <Button
            variant={statusFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("all")}
          >
            Tümü
          </Button>
        </div>
      </div>

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            UYAP Belge Doğrulama
          </CardTitle>
          <CardDescription>
            Avukatların yüklediği zorunlu belgeleri inceleyin ve onaylayın
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredDocuments.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Gösterilecek belge bulunamadı</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Avukat</TableHead>
                  <TableHead>Belge Türü</TableHead>
                  <TableHead>Dosya</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{doc.lawyer?.name || "Bilinmiyor"}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.lawyer?.bar_association} - {doc.lawyer?.bar_registry_number}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {DOCUMENT_TYPE_LABELS[doc.document_type] || doc.document_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm truncate max-w-[200px]">{doc.file_name}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">
                        {format(new Date(doc.created_at), "dd MMM yyyy HH:mm", { locale: tr })}
                      </p>
                    </TableCell>
                    <TableCell>{getStatusBadge(doc.verification_status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewDocument(doc)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {doc.verification_status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(doc)}
                              disabled={processing}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setSelectedDocument(doc);
                                setShowRejectModal(true);
                              }}
                              disabled={processing}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Reject Modal */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Belgeyi Reddet
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Belge: <strong>{selectedDocument?.file_name}</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                Avukat: <strong>{selectedDocument?.lawyer?.name}</strong>
              </p>
            </div>
            <div>
              <label className="text-sm font-medium">Red Sebebi *</label>
              <Textarea
                placeholder="Belgenin neden reddedildiğini açıklayın..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectModal(false)}>
              İptal
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectReason || processing}
            >
              {processing ? "İşleniyor..." : "Reddet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDocumentVerification;

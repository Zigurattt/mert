import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle2, XCircle, Ban, FileText, QrCode,
  GraduationCap, Scale, Eye, RefreshCw, Shield, AlertTriangle, Search
} from "lucide-react";
import AdminQRScanner from "./AdminQRScanner";
import { DocumentPreviewModal } from "./DocumentPreviewModal";

const REJECTION_CATEGORIES = [
  { value: "inconsistency", label: "Bilgi Uyuşmazlığı", description: "Belge bilgileri avukat profiliyle uyuşmuyor" },
  { value: "fraud", label: "Sahtekârlık Şüphesi", description: "Belge sahte veya tahrif edilmiş görünüyor" },
  { value: "expired", label: "Süresi Dolmuş", description: "Belge geçerlilik süresi dolmuş" },
  { value: "low_quality", label: "Düşük Kalite", description: "Belge okunamayacak kadar düşük kalitede" },
  { value: "wrong_document", label: "Yanlış Belge", description: "Yüklenen belge talep edilen türde değil" },
  { value: "other", label: "Diğer", description: "Başka bir red nedeni" },
];

interface LawyerDoc {
  id: string;
  lawyer_id: string;
  user_id: string;
  bar_doc_path: string | null;
  bar_doc_name: string | null;
  bar_doc_status: string;
  bar_rejection_reason: string | null;
  graduation_doc_path: string | null;
  graduation_doc_name: string | null;
  graduation_doc_status: string;
  graduation_rejection_reason: string | null;
  qr_extracted_code: string | null;
  qr_raw_data: string | null;
  overall_status: string;
  ban_reason: string | null;
  rejection_category: string | null;
  admin_notes: string | null;
  lawyers?: any;
}

const AdminLawyerVerificationPanel = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [docs, setDocs] = useState<LawyerDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState<LawyerDoc | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showBanDialog, setShowBanDialog] = useState(false);
  const [rejectType, setRejectType] = useState<"bar" | "graduation" | "overall">("overall");
  const [rejectionCategory, setRejectionCategory] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [banReason, setBanReason] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("lawyer_graduation_docs")
      .select(`*, lawyers(id, name, email, specialization, experience, approval_status, is_banned)`)
      .order("created_at", { ascending: false });

    if (!error) setDocs(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchDocs();
    // Real-time subscription
    const channel = supabase
      .channel("grad-docs-admin")
      .on("postgres_changes", { event: "*", schema: "public", table: "lawyer_graduation_docs" }, fetchDocs)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchDocs]);

  const filteredDocs = docs.filter(d => {
    const matchesStatus = filterStatus === "all" || d.overall_status === filterStatus;
    const name = d.lawyers?.name || "";
    const matchesSearch = !searchQuery || name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const openDocPreview = async (path: string) => {
    const { data } = await supabase.storage
      .from("lawyer-graduation-docs")
      .createSignedUrl(path, 3600);
    if (data?.signedUrl) {
      setPreviewUrl(data.signedUrl);
      setShowPreview(true);
    }
  };

  const handleApproveDoc = async (docId: string, type: "bar" | "graduation" | "overall") => {
    setActionLoading(true);
    try {
      let updateData: any = {};
      if (type === "bar") updateData = { bar_doc_status: "approved" };
      else if (type === "graduation") updateData = { graduation_doc_status: "approved" };
      else updateData = { overall_status: "approved", reviewed_at: new Date().toISOString(), reviewed_by: user?.id };

      const { error } = await supabase
        .from("lawyer_graduation_docs")
        .update(updateData)
        .eq("id", docId);

      if (error) throw error;

      // If overall approval, also approve lawyer
      if (type === "overall" && selectedDoc) {
        await supabase.from("lawyers").update({
          approval_status: "approved",
          approved_at: new Date().toISOString(),
          approved_by: user?.email,
        }).eq("id", selectedDoc.lawyer_id);
      }

      toast({ title: "✅ Onaylandı", description: "Belge başarıyla onaylandı" });
      fetchDocs();
      if (type === "overall") setShowDetail(false);
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedDoc || !rejectionCategory || !rejectionReason) {
      toast({ title: "Hata", description: "Red nedeni ve kategori seçin", variant: "destructive" });
      return;
    }
    setActionLoading(true);
    try {
      let updateData: any = { rejection_category: rejectionCategory, admin_notes: adminNotes };
      if (rejectType === "bar") {
        updateData.bar_doc_status = "rejected";
        updateData.bar_rejection_reason = rejectionReason;
      } else if (rejectType === "graduation") {
        updateData.graduation_doc_status = "rejected";
        updateData.graduation_rejection_reason = rejectionReason;
      } else {
        updateData.overall_status = "rejected";
        updateData.reviewed_at = new Date().toISOString();
        updateData.reviewed_by = user?.id;
      }

      await supabase.from("lawyer_graduation_docs").update(updateData).eq("id", selectedDoc.id);

      // Update lawyer approval status too
      if (rejectType === "overall") {
        await supabase.from("lawyers").update({
          approval_status: "rejected",
          rejection_reason: rejectionReason,
        }).eq("id", selectedDoc.lawyer_id);
      }

      toast({ title: "Reddedildi", description: "Belge reddedildi ve avukata bildirim gönderildi" });
      setShowRejectDialog(false);
      setRejectionCategory("");
      setRejectionReason("");
      setAdminNotes("");
      fetchDocs();
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleBan = async () => {
    if (!selectedDoc || !banReason) {
      toast({ title: "Hata", description: "Banlama nedeni girin", variant: "destructive" });
      return;
    }
    setActionLoading(true);
    try {
      await supabase.from("lawyer_graduation_docs").update({
        overall_status: "banned",
        ban_reason: banReason,
        banned_at: new Date().toISOString(),
        banned_by: user?.id,
      }).eq("id", selectedDoc.id);

      await supabase.from("lawyers").update({
        is_banned: true,
        ban_reason: banReason,
        banned_at: new Date().toISOString(),
        approval_status: "rejected",
      }).eq("id", selectedDoc.lawyer_id);

      toast({ title: "🚫 Hesap Banlandı", description: "Avukat hesabı başarıyla banlandı", variant: "destructive" });
      setShowBanDialog(false);
      setBanReason("");
      fetchDocs();
      setShowDetail(false);
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleQRCodeExtracted = async (code: string, rawData: string) => {
    if (!selectedDoc) return;
    await supabase.from("lawyer_graduation_docs").update({
      qr_extracted_code: code,
      qr_raw_data: rawData,
      qr_verified_at: new Date().toISOString(),
      qr_verified_by: user?.id,
    }).eq("id", selectedDoc.id);
    toast({ title: "QR Kodu Kaydedildi", description: `Çıkarılan kod: ${code}` });
    fetchDocs();
    // Refresh selected doc
    const updated = docs.find(d => d.id === selectedDoc.id);
    if (updated) setSelectedDoc({ ...updated, qr_extracted_code: code });
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: "Bekliyor", className: "bg-yellow-500" },
      approved: { label: "Onaylandı", className: "bg-green-500" },
      rejected: { label: "Reddedildi", className: "bg-red-500" },
      banned: { label: "Banlı", className: "bg-gray-900" },
    };
    const cfg = map[status] || { label: status, className: "bg-gray-400" };
    return <Badge className={`${cfg.className} text-white text-xs`}>{cfg.label}</Badge>;
  };

  const counts = {
    pending: docs.filter(d => d.overall_status === "pending").length,
    approved: docs.filter(d => d.overall_status === "approved").length,
    rejected: docs.filter(d => d.overall_status === "rejected").length,
    banned: docs.filter(d => d.overall_status === "banned").length,
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Bekleyen", count: counts.pending, color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-950/20", status: "pending" },
          { label: "Onaylanan", count: counts.approved, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/20", status: "approved" },
          { label: "Reddedilen", count: counts.rejected, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/20", status: "rejected" },
          { label: "Banlı", count: counts.banned, color: "text-gray-800 dark:text-gray-200", bg: "bg-gray-50 dark:bg-gray-900/20", status: "banned" },
        ].map(s => (
          <Card
            key={s.status}
            className={`cursor-pointer ${s.bg} border-0 ${filterStatus === s.status ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilterStatus(s.status)}
          >
            <CardContent className="p-3 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Avukat adıyla ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" onClick={() => setFilterStatus("all")} size="sm">Tümü</Button>
        <Button variant="outline" size="sm" onClick={fetchDocs}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Avukat</TableHead>
                <TableHead>Uzmanlık</TableHead>
                <TableHead>Baro Belgesi</TableHead>
                <TableHead>Mezuniyet</TableHead>
                <TableHead>QR Kodu</TableHead>
                <TableHead>Genel Durum</TableHead>
                <TableHead>İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Yükleniyor...
                  </TableCell>
                </TableRow>
              ) : filteredDocs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Bu kategoride belge bulunamadı
                  </TableCell>
                </TableRow>
              ) : filteredDocs.map((doc) => (
                <TableRow key={doc.id} className={doc.overall_status === "banned" ? "opacity-50" : ""}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{doc.lawyers?.name || "—"}</p>
                      {doc.lawyers?.is_banned && (
                        <Badge variant="destructive" className="text-xs">Banlı</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{doc.lawyers?.specialization || "—"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {doc.bar_doc_path ? (
                        getStatusBadge(doc.bar_doc_status)
                      ) : (
                        <Badge variant="outline" className="text-xs">Yüklenmedi</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {doc.graduation_doc_path ? (
                      getStatusBadge(doc.graduation_doc_status)
                    ) : (
                      <Badge variant="outline" className="text-xs">Yüklenmedi</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {doc.qr_extracted_code ? (
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        <code className="text-xs font-mono text-green-600 max-w-[80px] truncate">
                          {doc.qr_extracted_code}
                        </code>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(doc.overall_status)}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setSelectedDoc(doc); setShowDetail(true); }}
                      className="h-7 text-xs"
                    >
                      <Eye className="h-3 w-3 mr-1" /> İncele
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Avukat Belge İnceleme — {selectedDoc?.lawyers?.name}
            </DialogTitle>
            <DialogDescription>
              Baro sicil kaydı, mezuniyet belgesi ve QR kod doğrulama
            </DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="space-y-4">
              {/* Lawyer Info */}
              <Card className="bg-muted/30">
                <CardContent className="p-4 grid grid-cols-3 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Ad:</span> <strong>{selectedDoc.lawyers?.name}</strong></div>
                  <div><span className="text-muted-foreground">Uzmanlık:</span> {selectedDoc.lawyers?.specialization}</div>
                  <div><span className="text-muted-foreground">Deneyim:</span> {selectedDoc.lawyers?.experience} yıl</div>
                  <div><span className="text-muted-foreground">Genel Durum:</span> {getStatusBadge(selectedDoc.overall_status)}</div>
                </CardContent>
              </Card>

              <Tabs defaultValue="bar">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="bar">
                    <Scale className="h-4 w-4 mr-1" /> Baro Sicil
                  </TabsTrigger>
                  <TabsTrigger value="graduation">
                    <GraduationCap className="h-4 w-4 mr-1" /> Mezuniyet
                  </TabsTrigger>
                  <TabsTrigger value="qr">
                    <QrCode className="h-4 w-4 mr-1" /> QR Doğrulama
                  </TabsTrigger>
                </TabsList>

                {/* Bar Document Tab */}
                <TabsContent value="bar" className="space-y-3 mt-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Baro Sicil Belgesi</p>
                      <p className="text-sm text-muted-foreground">{selectedDoc.bar_doc_name || "Henüz yüklenmedi"}</p>
                    </div>
                    {getStatusBadge(selectedDoc.bar_doc_status)}
                  </div>
                  {selectedDoc.bar_doc_path && (
                    <Button variant="outline" size="sm" onClick={() => openDocPreview(selectedDoc.bar_doc_path!)}>
                      <Eye className="h-4 w-4 mr-2" /> Belgeyi Görüntüle
                    </Button>
                  )}
                  {selectedDoc.bar_rejection_reason && (
                    <div className="p-3 bg-destructive/10 rounded text-sm text-destructive">
                      Red Nedeni: {selectedDoc.bar_rejection_reason}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => handleApproveDoc(selectedDoc.id, "bar")}
                      disabled={actionLoading || !selectedDoc.bar_doc_path || selectedDoc.bar_doc_status === "approved"}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Onayla
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => { setRejectType("bar"); setShowRejectDialog(true); }}
                      disabled={actionLoading || !selectedDoc.bar_doc_path}
                    >
                      <XCircle className="h-4 w-4 mr-1" /> Reddet
                    </Button>
                  </div>
                </TabsContent>

                {/* Graduation Document Tab */}
                <TabsContent value="graduation" className="space-y-3 mt-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Mezuniyet Belgesi (QR Kodlu)</p>
                      <p className="text-sm text-muted-foreground">{selectedDoc.graduation_doc_name || "Henüz yüklenmedi"}</p>
                    </div>
                    {getStatusBadge(selectedDoc.graduation_doc_status)}
                  </div>
                  {selectedDoc.graduation_doc_path && (
                    <Button variant="outline" size="sm" onClick={() => openDocPreview(selectedDoc.graduation_doc_path!)}>
                      <Eye className="h-4 w-4 mr-2" /> Belgeyi Görüntüle
                    </Button>
                  )}
                  {selectedDoc.qr_extracted_code && (
                    <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-green-700 dark:text-green-400">QR Kodu Doğrulandı</p>
                        <code className="text-xs font-mono text-green-600">{selectedDoc.qr_extracted_code}</code>
                      </div>
                    </div>
                  )}
                  {selectedDoc.graduation_rejection_reason && (
                    <div className="p-3 bg-destructive/10 rounded text-sm text-destructive">
                      Red Nedeni: {selectedDoc.graduation_rejection_reason}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => handleApproveDoc(selectedDoc.id, "graduation")}
                      disabled={actionLoading || !selectedDoc.graduation_doc_path || selectedDoc.graduation_doc_status === "approved"}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Onayla
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => { setRejectType("graduation"); setShowRejectDialog(true); }}
                      disabled={actionLoading || !selectedDoc.graduation_doc_path}
                    >
                      <XCircle className="h-4 w-4 mr-1" /> Reddet
                    </Button>
                  </div>
                </TabsContent>

                {/* QR Tab */}
                <TabsContent value="qr" className="mt-3">
                  <AdminQRScanner
                    lawyerGradDocId={selectedDoc.id}
                    onCodeExtracted={handleQRCodeExtracted}
                  />
                </TabsContent>
              </Tabs>

              {/* Overall Actions */}
              <div className="border-t pt-4 flex flex-wrap gap-2">
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => handleApproveDoc(selectedDoc.id, "overall")}
                  disabled={actionLoading || selectedDoc.overall_status === "approved"}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Tüm Belgeleri Onayla & Avukatı Aktif Et
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => { setRejectType("overall"); setShowRejectDialog(true); }}
                  disabled={actionLoading}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reddet
                </Button>
                <Button
                  variant="outline"
                  className="border-red-900 text-red-900 dark:border-red-300 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/20"
                  onClick={() => setShowBanDialog(true)}
                  disabled={actionLoading || selectedDoc.overall_status === "banned"}
                >
                  <Ban className="h-4 w-4 mr-2" />
                  Hesabı Banla
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <XCircle className="h-5 w-5" /> Belge Reddet
            </DialogTitle>
            <DialogDescription>
              Red nedeni ve kategorisini belirtin. Bu bilgi avukata iletilecektir.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Red Kategorisi *</Label>
              <Select value={rejectionCategory} onValueChange={setRejectionCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Kategori seçin..." />
                </SelectTrigger>
                <SelectContent>
                  {REJECTION_CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      <div>
                        <p className="font-medium">{cat.label}</p>
                        <p className="text-xs text-muted-foreground">{cat.description}</p>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Red Açıklaması *</Label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Avukata gönderilecek red açıklaması..."
                className="mt-1"
              />
            </div>
            <div>
              <Label>Admin Notları (İç kullanım)</Label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="İç not..."
                className="mt-1 text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>İptal</Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={actionLoading || !rejectionCategory || !rejectionReason}
            >
              {actionLoading ? "İşleniyor..." : "Reddet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ban Dialog */}
      <Dialog open={showBanDialog} onOpenChange={setShowBanDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-900 dark:text-red-300">
              <Ban className="h-5 w-5" /> Hesabı Banla
            </DialogTitle>
            <DialogDescription>
              ⚠️ Bu işlem geri alınamaz. Avukat hesabı kalıcı olarak askıya alınacaktır.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/30 flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">{selectedDoc?.lawyers?.name} — hesap banlanacak</p>
                <p className="text-muted-foreground text-xs">Bu avukat artık platforma erişemeyecek</p>
              </div>
            </div>
            <div>
              <Label>Banlama Nedeni *</Label>
              <Select value={banReason} onValueChange={setBanReason}>
                <SelectTrigger>
                  <SelectValue placeholder="Neden seçin..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sahte belge yüklendi - Sahtekârlık tespit edildi">Sahte belge / Sahtekârlık</SelectItem>
                  <SelectItem value="Kimlik bilgileri uyuşmuyor - Hesap doğrulama başarısız">Kimlik uyuşmazlığı</SelectItem>
                  <SelectItem value="Birden fazla ihlal tespit edildi">Tekrarlayan ihlaller</SelectItem>
                  <SelectItem value="Platform kuralları ağır ihlali">Platform kuralları ihlali</SelectItem>
                  <SelectItem value="Sahte avukatlık belgesi">Sahte avukatlık belgesi</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBanDialog(false)}>İptal</Button>
            <Button
              className="bg-red-900 hover:bg-red-800 text-white"
              onClick={handleBan}
              disabled={actionLoading || !banReason}
            >
              <Ban className="h-4 w-4 mr-2" />
              {actionLoading ? "İşleniyor..." : "Hesabı Banla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document Preview */}
      {showPreview && previewUrl && (
        <DocumentPreviewModal
          isOpen={showPreview}
          onClose={() => { setShowPreview(false); setPreviewUrl(null); }}
          documentUrl={previewUrl}
          documentName="Belge"
        />
      )}
    </div>
  );
};

export default AdminLawyerVerificationPanel;

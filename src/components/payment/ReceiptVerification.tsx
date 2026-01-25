import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileImage,
  CheckCircle,
  XCircle,
  Calendar,
  User,
  Building2,
  Download,
  Shield,
  AlertTriangle,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface Receipt {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  amount: number;
  transfer_date: string | null;
  sender_name: string | null;
  sender_iban: string | null;
  description: string | null;
  status: string;
  lawyer_verified: boolean;
  admin_verified: boolean;
  rejection_reason: string | null;
  created_at: string;
}

interface ReceiptVerificationProps {
  appointmentId: string;
  userRole: "lawyer" | "admin";
  userId: string;
  onVerificationComplete?: () => void;
}

const ReceiptVerification = ({
  appointmentId,
  userRole,
  userId,
  onVerificationComplete,
}: ReceiptVerificationProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchReceipts();
  }, [appointmentId]);

  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("bank_transfer_receipts")
        .select("*")
        .eq("appointment_id", appointmentId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReceipts(data || []);
    } catch (error) {
      console.error("Error fetching receipts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReceipt = async (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    
    try {
      const { data } = await supabase.storage
        .from("case-documents")
        .createSignedUrl(receipt.file_path, 3600);

      if (data?.signedUrl) {
        setPreviewUrl(data.signedUrl);
      }
    } catch (error) {
      console.error("Error getting signed URL:", error);
    }
  };

  const handleApprove = async () => {
    if (!selectedReceipt) return;

    setProcessing(true);
    try {
      const updateData: any = {};

      if (userRole === "lawyer") {
        updateData.lawyer_verified = true;
        updateData.lawyer_verified_at = new Date().toISOString();
        updateData.lawyer_verified_by = userId;
        updateData.status = "lawyer_approved";
      } else if (userRole === "admin") {
        updateData.admin_verified = true;
        updateData.admin_verified_at = new Date().toISOString();
        updateData.admin_verified_by = userId;
        updateData.status = "admin_approved";
      }

      await supabase
        .from("bank_transfer_receipts")
        .update(updateData)
        .eq("id", selectedReceipt.id);

      // If admin approved, complete the payment
      if (userRole === "admin") {
        // Get appointment info
        const { data: appointment } = await supabase
          .from("appointments")
          .select("client_id")
          .eq("id", appointmentId)
          .single();

        if (appointment) {
          // Create completed transaction
          await supabase.from("payment_transactions").insert({
            client_id: appointment.client_id,
            appointment_id: appointmentId,
            amount: selectedReceipt.amount,
            transaction_type: "session_payment",
            status: "completed",
            description: "Havale ödemesi onaylandı",
            metadata: {
              receipt_id: selectedReceipt.id,
              verified_by: "admin",
            },
          });

          // Update appointment status
          await supabase
            .from("appointments")
            .update({
              payment_status: "paid",
              workflow_status: "awaiting_documents",
            })
            .eq("id", appointmentId);
        }

        // Notify client
        const { data: clientData } = await supabase
          .from("appointments")
          .select("clients!inner(user_id)")
          .eq("id", appointmentId)
          .single();

        if (clientData) {
          await supabase.from("notifications").insert({
            user_id: (clientData.clients as any).user_id,
            title: "Ödeme Onaylandı ✓",
            message: "Havale dekontunuz onaylandı. Ödeme başarıyla tamamlandı.",
            type: "payment_confirmed",
            related_id: appointmentId,
            related_type: "appointment",
          });
        }
      } else {
        // Lawyer approved, notify admin
        // Admin notification can be handled separately
      }

      toast({
        title: "Onaylandı",
        description: "Dekont başarıyla onaylandı.",
      });

      setSelectedReceipt(null);
      setPreviewUrl(null);
      fetchReceipts();
      onVerificationComplete?.();
    } catch (error) {
      console.error("Error approving receipt:", error);
      toast({
        title: "Hata",
        description: "Onaylama sırasında bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedReceipt || !rejectionReason.trim()) {
      toast({
        title: "Hata",
        description: "Lütfen red sebebini belirtin.",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      await supabase
        .from("bank_transfer_receipts")
        .update({
          status: "rejected",
          rejection_reason: rejectionReason,
        })
        .eq("id", selectedReceipt.id);

      // Notify client
      const { data: appointment } = await supabase
        .from("appointments")
        .select("clients!inner(user_id)")
        .eq("id", appointmentId)
        .single();

      if (appointment) {
        await supabase.from("notifications").insert({
          user_id: (appointment.clients as any).user_id,
          title: "Dekont Reddedildi",
          message: `Dekontunuz reddedildi: ${rejectionReason}. Lütfen yeni dekont yükleyin.`,
          type: "receipt_rejected",
          related_id: appointmentId,
          related_type: "appointment",
        });
      }

      toast({
        title: "Reddedildi",
        description: "Dekont reddedildi, müvekkile bildirim gönderildi.",
      });

      setSelectedReceipt(null);
      setPreviewUrl(null);
      setRejectionReason("");
      fetchReceipts();
    } catch (error) {
      console.error("Error rejecting receipt:", error);
      toast({
        title: "Hata",
        description: "İşlem sırasında bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (receipt: Receipt) => {
    switch (receipt.status) {
      case "pending":
        return <Badge variant="outline">Beklemede</Badge>;
      case "lawyer_approved":
        return <Badge className="bg-blue-500">Avukat Onayladı</Badge>;
      case "admin_approved":
        return <Badge className="bg-green-500">Onaylandı</Badge>;
      case "rejected":
        return <Badge variant="destructive">Reddedildi</Badge>;
      default:
        return <Badge variant="outline">{receipt.status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const pendingReceipts = receipts.filter((r) => {
    if (userRole === "lawyer") return r.status === "pending";
    if (userRole === "admin") return r.status === "lawyer_approved";
    return false;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Dekont Doğrulama
        </h3>
        {pendingReceipts.length > 0 && (
          <Badge variant="destructive">
            {pendingReceipts.length} bekleyen
          </Badge>
        )}
      </div>

      {receipts.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <FileImage className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Henüz yüklenmiş dekont yok.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {receipts.map((receipt) => (
            <Card key={receipt.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="py-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <FileImage className="h-4 w-4" />
                    {receipt.file_name}
                  </CardTitle>
                  {getStatusBadge(receipt)}
                </div>
              </CardHeader>
              <CardContent className="py-3 pt-0">
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {receipt.transfer_date
                      ? format(new Date(receipt.transfer_date), "d MMM yyyy", { locale: tr })
                      : "Belirtilmedi"}
                  </div>
                  <div className="text-right font-medium">
                    {receipt.amount.toLocaleString("tr-TR")} TL
                  </div>
                  {receipt.sender_name && (
                    <div className="flex items-center gap-1 text-muted-foreground col-span-2">
                      <User className="h-3 w-3" />
                      {receipt.sender_name}
                    </div>
                  )}
                </div>

                {receipt.rejection_reason && (
                  <div className="p-2 bg-red-50 dark:bg-red-950/30 rounded text-xs text-red-600 dark:text-red-400 mb-3">
                    <AlertTriangle className="h-3 w-3 inline mr-1" />
                    {receipt.rejection_reason}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleViewReceipt(receipt)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    İncele
                  </Button>
                  {((userRole === "lawyer" && receipt.status === "pending") ||
                    (userRole === "admin" && receipt.status === "lawyer_approved")) && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        className="flex-1"
                        onClick={() => {
                          setSelectedReceipt(receipt);
                          handleViewReceipt(receipt);
                        }}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Onayla
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Receipt Preview Dialog */}
      <Dialog open={!!selectedReceipt} onOpenChange={() => {
        setSelectedReceipt(null);
        setPreviewUrl(null);
        setRejectionReason("");
      }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileImage className="h-5 w-5" />
              Dekont İnceleme
            </DialogTitle>
            <DialogDescription>
              Dekontu inceleyin ve onaylayın veya reddedin.
            </DialogDescription>
          </DialogHeader>

          {selectedReceipt && (
            <div className="space-y-4 py-4">
              {/* Receipt Image/Preview */}
              {previewUrl && (
                <div className="border rounded-lg overflow-hidden">
                  {selectedReceipt.mime_type === "application/pdf" ? (
                    <iframe
                      src={previewUrl}
                      className="w-full h-96"
                      title="Dekont"
                    />
                  ) : (
                    <img
                      src={previewUrl}
                      alt="Dekont"
                      className="w-full max-h-96 object-contain"
                    />
                  )}
                </div>
              )}

              {/* Receipt Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label className="text-xs text-muted-foreground">Tutar</Label>
                  <p className="font-bold text-lg text-primary">
                    {selectedReceipt.amount.toLocaleString("tr-TR")} TL
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Transfer Tarihi</Label>
                  <p className="font-medium">
                    {selectedReceipt.transfer_date
                      ? format(new Date(selectedReceipt.transfer_date), "d MMMM yyyy", { locale: tr })
                      : "Belirtilmedi"}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Gönderen</Label>
                  <p className="font-medium">{selectedReceipt.sender_name || "Belirtilmedi"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Gönderen IBAN</Label>
                  <p className="font-mono text-sm">{selectedReceipt.sender_iban || "Belirtilmedi"}</p>
                </div>
                {selectedReceipt.description && (
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground">Açıklama</Label>
                    <p className="text-sm">{selectedReceipt.description}</p>
                  </div>
                )}
              </div>

              {/* Verification Status */}
              <div className="flex gap-4 p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-2">
                  {selectedReceipt.lawyer_verified ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2" />
                  )}
                  <span className="text-sm">Avukat Onayı</span>
                </div>
                <div className="flex items-center gap-2">
                  {selectedReceipt.admin_verified ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2" />
                  )}
                  <span className="text-sm">Admin Onayı</span>
                </div>
              </div>

              {/* Rejection Reason Input */}
              {((userRole === "lawyer" && selectedReceipt.status === "pending") ||
                (userRole === "admin" && selectedReceipt.status === "lawyer_approved")) && (
                <div className="space-y-2">
                  <Label>Red Sebebi (Reddetmek için doldurun)</Label>
                  <Textarea
                    placeholder="Dekont neden reddedildi? (örn: Tutar uyuşmuyor, dekont okunamıyor...)"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={2}
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedReceipt(null);
                setPreviewUrl(null);
                setRejectionReason("");
              }}
              disabled={processing}
            >
              Kapat
            </Button>

            {selectedReceipt &&
              ((userRole === "lawyer" && selectedReceipt.status === "pending") ||
                (userRole === "admin" && selectedReceipt.status === "lawyer_approved")) && (
                <>
                  <Button
                    variant="destructive"
                    onClick={handleReject}
                    disabled={processing || !rejectionReason.trim()}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reddet
                  </Button>
                  <Button onClick={handleApprove} disabled={processing}>
                    {processing ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Onayla
                  </Button>
                </>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReceiptVerification;

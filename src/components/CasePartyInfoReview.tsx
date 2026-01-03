import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Check,
  XCircle,
  AlertTriangle,
  Lock,
  Scale,
  User,
  Building2,
  Landmark,
  FileText,
  Eye,
  Edit,
  Send,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import { getCountryLabel } from "@/constants/countries";

interface CasePartyInfoReviewProps {
  appointmentId: string;
  consultationType: string;
  onApprovalSuccess?: () => void;
}

interface CasePartyInfo {
  id: string;
  status: string;
  client_first_name: string | null;
  client_last_name: string | null;
  client_is_foreign: boolean;
  client_tc_no: string | null;
  client_nationality: string | null;
  opponent_type: string | null;
  opponent_first_name: string | null;
  opponent_last_name: string | null;
  opponent_is_foreign: boolean;
  opponent_tc_no: string | null;
  opponent_nationality: string | null;
  opponent_passport_no: string | null;
  opponent_company_name: string | null;
  opponent_company_unknown: boolean;
  opponent_company_document_path: string | null;
  opponent_government_name: string | null;
  opponent_government_unit: string | null;
  opponent_government_description: string | null;
  dispute_amount: string | null;
  icra_dosya_no: string | null;
  icra_dairesi: string | null;
  correction_reason: string | null;
  client_submitted_at: string | null;
  lawyer_reviewed_at: string | null;
  approved_at: string | null;
}

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Bekleniyor", variant: "outline" },
  client_submitted: { label: "Müvekkil Bilgi Girdi", variant: "secondary" },
  lawyer_reviewing: { label: "Avukat İncelemede", variant: "secondary" },
  correction_requested: { label: "Düzeltme İstendi", variant: "destructive" },
  approved: { label: "Onaylandı", variant: "default" },
};

export function CasePartyInfoReview({ appointmentId, consultationType, onApprovalSuccess }: CasePartyInfoReviewProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<CasePartyInfo | null>(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showCorrectionDialog, setShowCorrectionDialog] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [confirmApproval, setConfirmApproval] = useState(false);

  const isAdministrative = consultationType.toLowerCase().includes("idari") || consultationType.toLowerCase().includes("danıştay");
  const isIcra = consultationType.toLowerCase().includes("icra") || consultationType.toLowerCase().includes("iflas");

  useEffect(() => {
    fetchData();
  }, [appointmentId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: partyInfo, error } = await supabase
        .from("case_party_info")
        .select("*")
        .eq("appointment_id", appointmentId)
        .maybeSingle();

      if (error) throw error;
      setData(partyInfo);
    } catch (error) {
      console.error("Error fetching case party info:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCorrection = async () => {
    if (!correctionReason.trim()) {
      toast.error("Düzeltme sebebini yazınız");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("case_party_info")
        .update({
          status: "correction_requested",
          correction_reason: correctionReason.trim(),
          lawyer_reviewed_at: new Date().toISOString(),
        })
        .eq("id", data!.id);

      if (error) throw error;

      // Create notification for client
      const { data: appointment } = await supabase
        .from("appointments")
        .select("client_id, clients!inner(user_id)")
        .eq("id", appointmentId)
        .single();

      if (appointment?.clients?.user_id) {
        await supabase.from("notifications").insert({
          user_id: appointment.clients.user_id,
          title: "Dava Bilgilerinde Düzeltme İstendi",
          message: correctionReason.trim(),
          type: "action_required",
          related_id: appointmentId,
          related_type: "case_party_info",
        });
      }

      toast.success("Düzeltme isteği gönderildi");
      setShowCorrectionDialog(false);
      setCorrectionReason("");
      fetchData();
    } catch (error) {
      console.error("Error requesting correction:", error);
      toast.error("Hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from("case_party_info")
        .update({
          status: "approved",
          approved_at: new Date().toISOString(),
          approved_by: userData.user?.id,
          lawyer_reviewed_at: new Date().toISOString(),
          correction_reason: null,
        })
        .eq("id", data!.id);

      if (error) throw error;

      // Create notification for client
      const { data: appointment } = await supabase
        .from("appointments")
        .select("client_id, clients!inner(user_id)")
        .eq("id", appointmentId)
        .single();

      if (appointment?.clients?.user_id) {
        await supabase.from("notifications").insert({
          user_id: appointment.clients.user_id,
          title: "Dava Bilgileri Onaylandı",
          message: "Dava bilgileriniz avukat tarafından onaylandı. UYAP'ta dava açma işlemi yapılacaktır.",
          type: "info",
          related_id: appointmentId,
          related_type: "case_party_info",
        });
      }

      toast.success("Dava bilgileri onaylandı");
      setShowApprovalDialog(false);
      setConfirmApproval(false);
      onApprovalSuccess?.();
      fetchData();
    } catch (error) {
      console.error("Error approving:", error);
      toast.error("Hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  const downloadDocument = async (path: string) => {
    try {
      const { data, error } = await supabase.storage
        .from("shared-documents")
        .download(path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = path.split("/").pop() || "document";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading document:", error);
      toast.error("Dosya indirilemedi");
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            Müvekkil henüz dava bilgilerini girmedi.
          </p>
        </CardContent>
      </Card>
    );
  }

  const isApproved = data.status === "approved";
  const canReview = data.status === "client_submitted" || data.status === "correction_requested";

  return (
    <div className="space-y-6">
      {/* Status Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Durum:</span>
          <Badge variant={STATUS_LABELS[data.status]?.variant || "outline"}>
            {STATUS_LABELS[data.status]?.label || data.status}
          </Badge>
        </div>
        {data.client_submitted_at && (
          <span className="text-xs text-muted-foreground">
            Gönderilme: {new Date(data.client_submitted_at).toLocaleDateString("tr-TR")}
          </span>
        )}
      </div>

      {/* Approved Lock Message */}
      {isApproved && (
        <Alert className="bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Bu bilgilerle UYAP'ta dava açma işlemi yapılacaktır. Bilgiler kilitlenmiştir.
          </AlertDescription>
        </Alert>
      )}

      {/* Client Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            Müvekkil Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-muted-foreground text-xs">Ad Soyad</Label>
              <p className="font-medium">{data.client_first_name} {data.client_last_name}</p>
            </div>
            <div>
              <Label className="text-muted-foreground text-xs">Uyruk</Label>
              <p className="font-medium">
                {data.client_is_foreign 
                  ? getCountryLabel(data.client_nationality || "") 
                  : "T.C. Vatandaşı"}
              </p>
            </div>
            {!data.client_is_foreign && data.client_tc_no && (
              <div>
                <Label className="text-muted-foreground text-xs">T.C. Kimlik No</Label>
                <p className="font-medium">{data.client_tc_no}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Opponent Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            {data.opponent_type === "person" && <User className="h-5 w-5" />}
            {data.opponent_type === "company" && <Building2 className="h-5 w-5" />}
            {data.opponent_type === "government" && <Landmark className="h-5 w-5" />}
            Karşı Taraf Bilgileri
          </CardTitle>
          <CardDescription>
            {data.opponent_type === "person" && "Gerçek Kişi"}
            {data.opponent_type === "company" && "Şirket"}
            {data.opponent_type === "government" && "Devlet Kurumu"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.opponent_type === "person" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-xs">Ad Soyad</Label>
                <p className="font-medium">{data.opponent_first_name} {data.opponent_last_name}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Uyruk</Label>
                <p className="font-medium">
                  {data.opponent_is_foreign 
                    ? getCountryLabel(data.opponent_nationality || "") 
                    : "T.C. Vatandaşı"}
                </p>
              </div>
              {!data.opponent_is_foreign && data.opponent_tc_no && (
                <div>
                  <Label className="text-muted-foreground text-xs">T.C. Kimlik No</Label>
                  <p className="font-medium">{data.opponent_tc_no}</p>
                </div>
              )}
              {data.opponent_is_foreign && data.opponent_passport_no && (
                <div>
                  <Label className="text-muted-foreground text-xs">Pasaport No</Label>
                  <p className="font-medium">{data.opponent_passport_no}</p>
                </div>
              )}
            </div>
          )}

          {data.opponent_type === "company" && (
            <div className="space-y-3">
              {data.opponent_company_unknown ? (
                <>
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Müvekkil şirket unvanını bilmiyor. Belge yükledi.
                    </AlertDescription>
                  </Alert>
                  {data.opponent_company_document_path && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadDocument(data.opponent_company_document_path!)}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Yüklenen Belgeyi İndir
                    </Button>
                  )}
                </>
              ) : (
                <div>
                  <Label className="text-muted-foreground text-xs">Resmî Şirket Unvanı</Label>
                  <p className="font-medium">{data.opponent_company_name}</p>
                </div>
              )}
            </div>
          )}

          {data.opponent_type === "government" && (
            <div className="space-y-3">
              <div>
                <Label className="text-muted-foreground text-xs">Kurum Adı</Label>
                <p className="font-medium">{data.opponent_government_name}</p>
              </div>
              {data.opponent_government_unit && (
                <div>
                  <Label className="text-muted-foreground text-xs">Birim</Label>
                  <p className="font-medium">{data.opponent_government_unit}</p>
                </div>
              )}
              {data.opponent_government_description && (
                <div>
                  <Label className="text-muted-foreground text-xs">Açıklama</Label>
                  <p className="text-sm">{data.opponent_government_description}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Case Type Specific Fields */}
      {(isAdministrative || isIcra) && (data.dispute_amount || data.icra_dosya_no) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dava Türüne Özel Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isAdministrative && data.dispute_amount && (
              <div>
                <Label className="text-muted-foreground text-xs">Uyuşmazlık Konusu Miktar</Label>
                <p className="font-medium">{data.dispute_amount} TL</p>
              </div>
            )}
            {isIcra && (
              <div className="grid grid-cols-2 gap-4">
                {data.icra_dosya_no && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Dosya No</Label>
                    <p className="font-medium">{data.icra_dosya_no}</p>
                  </div>
                )}
                {data.icra_dairesi && (
                  <div>
                    <Label className="text-muted-foreground text-xs">İcra Dairesi</Label>
                    <p className="font-medium">{data.icra_dairesi}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Legal Notice */}
      <Alert>
        <Scale className="h-4 w-4" />
        <AlertDescription className="text-xs">
          Bu sayfada girilen bilgiler müvekkil beyanına dayalıdır. Resmî taraf tanımlaması ve dava açılışı, avukat tarafından kontrol edilerek UYAP sisteminde gerçekleştirilecektir.
        </AlertDescription>
      </Alert>

      {/* Action Buttons */}
      {canReview && (
        <div className="flex gap-3">
          <Button
            variant="destructive"
            onClick={() => setShowCorrectionDialog(true)}
            className="flex-1"
          >
            <XCircle className="h-4 w-4 mr-2" />
            Düzeltme İste
          </Button>
          <Button
            onClick={() => setShowApprovalDialog(true)}
            className="flex-1"
          >
            <Check className="h-4 w-4 mr-2" />
            Onayla
          </Button>
        </div>
      )}

      {/* Correction Dialog */}
      <Dialog open={showCorrectionDialog} onOpenChange={setShowCorrectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Düzeltme İste</DialogTitle>
            <DialogDescription>
              Müvekkile hangi bilgilerin düzeltilmesi gerektiğini açıklayın.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              value={correctionReason}
              onChange={(e) => setCorrectionReason(e.target.value)}
              placeholder="Düzeltilmesi gereken bilgileri ve sebebini yazınız..."
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCorrectionDialog(false)}>
              İptal
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleRequestCorrection}
              disabled={saving || !correctionReason.trim()}
            >
              {saving ? "Gönderiliyor..." : "Düzeltme İsteği Gönder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approval Dialog */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Onay Onayı
            </DialogTitle>
            <DialogDescription>
              Bu bilgilerin doğru olduğunu ve bu bilgilerle UYAP'ta dava açılacağını onaylıyor musunuz?
            </DialogDescription>
          </DialogHeader>
          
          {!confirmApproval ? (
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApprovalDialog(false)}>
                İptal
              </Button>
              <Button onClick={() => setConfirmApproval(true)}>
                Evet, Onaylıyorum
              </Button>
            </DialogFooter>
          ) : (
            <>
              <Alert variant="destructive" className="bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800 dark:text-amber-200 font-medium">
                  Bu işlem geri alınamaz. Bilgiler kilitlenecek ve UYAP'ta dava açma işlemi başlayacak.
                </AlertDescription>
              </Alert>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setConfirmApproval(false);
                  setShowApprovalDialog(false);
                }}>
                  Vazgeç
                </Button>
                <Button 
                  onClick={handleApprove}
                  disabled={saving}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Onaylanıyor...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Evet, Kesin Olarak Onaylıyorum
                    </>
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CasePartyInfoReview;

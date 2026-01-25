import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Upload,
  FileImage,
  Calendar,
  Building2,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";

interface BankTransferReceiptUploadProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  clientId: string;
  paymentPlanId?: string;
  installmentPaymentId?: string;
  amount: number;
  onUploadComplete: () => void;
}

const BankTransferReceiptUpload = ({
  isOpen,
  onClose,
  appointmentId,
  clientId,
  paymentPlanId,
  installmentPaymentId,
  amount,
  onUploadComplete,
}: BankTransferReceiptUploadProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    transferDate: format(new Date(), "yyyy-MM-dd"),
    senderName: "",
    senderIban: "",
    description: "",
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Geçersiz Dosya",
        description: "Lütfen JPG, PNG, WebP veya PDF dosyası yükleyin.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "Dosya Çok Büyük",
        description: "Maksimum dosya boyutu 10MB olmalıdır.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "Hata",
        description: "Lütfen dekont dosyası seçin.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.senderName || !formData.transferDate) {
      toast({
        title: "Hata",
        description: "Lütfen zorunlu alanları doldurun.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      // Upload file to storage
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${appointmentId}/${Date.now()}.${fileExt}`;
      const filePath = `receipts/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("case-documents")
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // Create receipt record
      const { error: receiptError } = await supabase
        .from("bank_transfer_receipts")
        .insert({
          installment_payment_id: installmentPaymentId || null,
          payment_plan_id: paymentPlanId || null,
          appointment_id: appointmentId,
          client_id: clientId,
          file_name: selectedFile.name,
          file_path: filePath,
          file_size: selectedFile.size,
          mime_type: selectedFile.type,
          amount: amount,
          transfer_date: formData.transferDate,
          sender_name: formData.senderName,
          sender_iban: formData.senderIban || null,
          description: formData.description || null,
          status: "pending",
        });

      if (receiptError) throw receiptError;

      // Notify lawyer about new receipt
      const { data: appointment } = await supabase
        .from("appointments")
        .select("lawyer_id")
        .eq("id", appointmentId)
        .single();

      if (appointment) {
        const { data: lawyer } = await supabase
          .from("lawyers")
          .select("user_id")
          .eq("id", appointment.lawyer_id)
          .single();

        if (lawyer) {
          await supabase.from("notifications").insert({
            user_id: lawyer.user_id,
            title: "Yeni Dekont Yüklendi",
            message: "Müvekkil havale dekontu yükledi. Lütfen onaylayın.",
            type: "receipt_pending",
            related_id: appointmentId,
            related_type: "appointment",
          });
        }
      }

      toast({
        title: "Dekont Yüklendi",
        description: "Dekontunuz avukat onayına gönderildi.",
      });

      onUploadComplete();
      onClose();
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Yükleme Hatası",
        description: "Dekont yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Dekont Yükle
          </DialogTitle>
          <DialogDescription>
            Havale/EFT dekontunuzu yükleyin. Çift onay ile doğrulanacaktır.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Amount Info */}
          <div className="p-3 bg-primary/10 rounded-lg text-center">
            <span className="text-sm text-muted-foreground">Ödeme Tutarı</span>
            <p className="text-2xl font-bold text-primary">
              {amount.toLocaleString("tr-TR")} TL
            </p>
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label>Dekont Dosyası *</Label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
            />
            
            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              >
                <FileImage className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  Dekont dosyasını yüklemek için tıklayın
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  JPG, PNG, WebP veya PDF (max 10MB)
                </p>
              </div>
            ) : (
              <div className="border rounded-lg p-4">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Dekont önizleme"
                    className="max-h-40 mx-auto mb-3 rounded"
                  />
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm truncate max-w-[200px]">
                      {selectedFile.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewUrl(null);
                    }}
                  >
                    Değiştir
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Transfer Details */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Transfer Tarihi *
              </Label>
              <Input
                type="date"
                value={formData.transferDate}
                onChange={(e) =>
                  setFormData({ ...formData, transferDate: e.target.value })
                }
                max={format(new Date(), "yyyy-MM-dd")}
              />
            </div>

            <div className="space-y-2">
              <Label>Gönderen Ad Soyad *</Label>
              <Input
                placeholder="Hesap sahibinin adı soyadı"
                value={formData.senderName}
                onChange={(e) =>
                  setFormData({ ...formData, senderName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Gönderen IBAN (Opsiyonel)
              </Label>
              <Input
                placeholder="TR..."
                value={formData.senderIban}
                onChange={(e) =>
                  setFormData({ ...formData, senderIban: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Açıklama (Opsiyonel)</Label>
              <Textarea
                placeholder="Ek bilgi veya not..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={2}
              />
            </div>
          </div>

          {/* Verification Notice */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
              <div className="text-xs">
                <p className="font-medium text-amber-700 dark:text-amber-300">
                  Çift Aşamalı Doğrulama
                </p>
                <p className="text-muted-foreground mt-1">
                  Dekontunuz önce avukat, sonra admin tarafından onaylanacaktır.
                  Sahte veya manipüle edilmiş dekontlar tespit edilirse hesabınız
                  askıya alınabilir.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={uploading}>
            İptal
          </Button>
          <Button onClick={handleUpload} disabled={uploading || !selectedFile}>
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Yükleniyor...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Dekont Gönder
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BankTransferReceiptUpload;

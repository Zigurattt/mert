import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertTriangle, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface DisputeReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    lawyer_id: string;
    grand_total: number | null;
    lawyer_net_amount: number;
    lawyers?: { name?: string };
  };
  clientId: string;
  onSuccess?: () => void;
}

const DISPUTE_REASONS = [
  { value: "service_not_rendered", label: "Hizmet sağlanmadı" },
  { value: "quality_issue", label: "Hizmet kalite sorunu" },
  { value: "unauthorized_charge", label: "Yetkisiz ücret/fazla ücret" },
  { value: "lawyer_unresponsive", label: "Avukat iletişim kurmadı" },
  { value: "wrong_service", label: "Yanlış/eksik hizmet" },
  { value: "other", label: "Diğer" },
];

const DisputeReportModal = ({ isOpen, onClose, appointment, clientId, onSuccess }: DisputeReportModalProps) => {
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const lawyerName = appointment.lawyers?.name || "Avukat";

  const handleSubmit = async () => {
    if (!reason) {
      toast({ title: "Sebep seçin", description: "Lütfen uyuşmazlık sebebini seçin.", variant: "destructive" });
      return;
    }
    if (description.trim().length < 20) {
      toast({ title: "Açıklama çok kısa", description: "Lütfen en az 20 karakter açıklama girin.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from("payment_disputes" as any).insert({
        appointment_id: appointment.id,
        client_id: clientId,
        lawyer_id: appointment.lawyer_id,
        reason,
        description: description.trim(),
        amount_disputed: appointment.grand_total ?? appointment.lawyer_net_amount,
        status: "open",
      });

      if (error) throw error;

      toast({
        title: "İtiraz İletildi ✓",
        description: "Uyuşmazlık kaydınız admin ekibine iletildi. 24-48 saat içinde incelenecek.",
      });
      onSuccess?.();
      onClose();
      setReason("");
      setDescription("");
    } catch (error: any) {
      toast({ title: "Hata", description: error.message || "İtiraz kaydedilemedi.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Sorun Bildir / İtiraz Et
          </DialogTitle>
          <DialogDescription>
            Av. {lawyerName} ile ilgili ödeme uyuşmazlığınızı bildirin.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Amount info */}
          <div className="p-3 bg-muted/50 rounded-lg flex items-center justify-between text-sm">
            <span className="text-muted-foreground">İtiraz Edilen Tutar</span>
            <span className="font-bold text-foreground">{(appointment.grand_total ?? appointment.lawyer_net_amount).toLocaleString("tr-TR")} ₺</span>
          </div>

          {/* Reason */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">
              Uyuşmazlık Sebebi <span className="text-destructive">*</span>
            </label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Sebep seçin..." />
              </SelectTrigger>
              <SelectContent>
                {DISPUTE_REASONS.map(r => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">
              Açıklama <span className="text-destructive">*</span>
            </label>
            <Textarea
              placeholder="Yaşadığınız sorunu detaylı açıklayın..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="resize-none"
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">{description.length}/1000</p>
          </div>

          {/* Info */}
          <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg flex items-start gap-2">
            <Shield className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-xs text-muted-foreground">
              İtirazınız incelenene kadar ödemeniz <strong className="text-foreground">emanet hesabında</strong> tutulur.
              Admin ekibi, toplantı kayıtları ve mesajları inceleyerek karar verir.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={saving}>Vazgeç</Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={saving || !reason}>
            {saving ? (
              <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />Kaydediliyor...</>
            ) : (
              <><AlertTriangle className="h-4 w-4 mr-2" />İtirazı Gönder</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DisputeReportModal;

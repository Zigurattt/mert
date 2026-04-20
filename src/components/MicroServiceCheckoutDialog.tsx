import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, MessageCircle, Sparkles, Loader2, FlaskConical } from "lucide-react";
import {
  calculateProjectFees,
  formatTRY,
  FIXED_PLATFORM_FEES,
  type ServiceType,
} from "@/lib/marketplace/feeCalculator";

interface MicroServiceCheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lawyerId: string;
  lawyerName: string;
  lawyerNetAmount: number; // Lawyer's quoted price
}

type MicroServiceType = "CONSULTATION_BASIC" | "PETITION";

const SERVICE_META: Record<MicroServiceType, { label: string; icon: any; description: string }> = {
  CONSULTATION_BASIC: {
    label: "Sözlü Danışmanlık (1 Saat)",
    icon: MessageCircle,
    description: "Online video görüşme, hukuki konunuzun değerlendirilmesi",
  },
  PETITION: {
    label: "Dilekçe / İhtarname",
    icon: FileText,
    description: "UYAP uyumlu hukuki belge hazırlama hizmeti",
  },
};

const MicroServiceCheckoutDialog = ({
  open,
  onOpenChange,
  lawyerId,
  lawyerName,
  lawyerNetAmount,
}: MicroServiceCheckoutDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [serviceType, setServiceType] = useState<MicroServiceType>("CONSULTATION_BASIC");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSandbox, setIsSandbox] = useState(false);

  const breakdown = calculateProjectFees(lawyerNetAmount, serviceType);
  const platformFee = FIXED_PLATFORM_FEES[serviceType];

  const handleCheckout = async () => {
    if (!user) {
      toast({
        title: "Giriş gerekli",
        description: "Ödeme yapmak için giriş yapmalısınız.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("micro-service-checkout", {
        body: {
          lawyer_id: lawyerId,
          service_type: serviceType,
          lawyer_net_amount: lawyerNetAmount,
          description,
        },
      });
      if (error) throw error;
      if (data?.is_sandbox) setIsSandbox(true);

      if (data?.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        toast({
          title: "Ödeme başlatıldı",
          description: "Yönlendiriliyorsunuz...",
        });
      }
    } catch (err: any) {
      toast({
        title: "Ödeme başlatılamadı",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const Icon = SERVICE_META[serviceType].icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Hızlı Hizmet Talep Et
            {isSandbox && (
              <Badge variant="secondary" className="ml-auto text-[10px] gap-1">
                <FlaskConical className="h-3 w-3" /> Test Modu
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Av. {lawyerName} ile sabit fiyatlı hızlı bir hukuki hizmet alın.
            Ödemeniz tamamlandığı anda hizmet süreci başlar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label>Hizmet Türü</Label>
            <Select value={serviceType} onValueChange={(v) => setServiceType(v as MicroServiceType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SERVICE_META) as MicroServiceType[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {SERVICE_META[key].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1.5 flex items-start gap-1.5">
              <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {SERVICE_META[serviceType].description}
            </p>
          </div>

          <div>
            <Label htmlFor="desc">Konu / Açıklama</Label>
            <Textarea
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Hukuki konunuzu kısaca açıklayın..."
              rows={3}
            />
          </div>

          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avukat Ücreti</span>
                <span className="font-medium">{formatTRY(breakdown.lawyerGrossAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{breakdown.labelClient}</span>
                <span className="font-medium">
                  {formatTRY(platformFee)}{" "}
                  <Badge variant="outline" className="ml-1 text-[10px]">sabit</Badge>
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Güvenli Ödeme İşlem Bedeli (%2.5)</span>
                <span>{formatTRY(breakdown.bankFee)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="font-semibold">Toplam Ödeme</span>
                <span className="font-bold text-primary text-lg">
                  {formatTRY(breakdown.grandTotal)}
                </span>
              </div>
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground">
            Bu sabit ücret platform yazılım ve altyapı maliyetlerini karşılamak
            içindir; vekâlet ücretiniz değildir. TBB Reklam Yasağı'na uyumlu
            şekilde "Sistem İşletim Bedeli" olarak faturalandırılır.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button onClick={handleCheckout} disabled={loading || !description.trim()}>
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            {formatTRY(breakdown.grandTotal)} Öde
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MicroServiceCheckoutDialog;

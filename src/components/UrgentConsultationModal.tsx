import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, ShieldCheck, Clock, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { specializations } from "@/constants/specializations";
import { startUrgentConsultationCheckout, useActiveUrgentConsultation } from "@/hooks/useUrgentConsultation";
import UrgentCountdownCard from "@/components/UrgentCountdownCard";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PLATFORM_FEE = 999;
const BANK_RATE = 0.025;

export default function UrgentConsultationModal({ open, onOpenChange }: Props) {
  const [clientId, setClientId] = useState<string | null>(null);
  const [specialization, setSpecialization] = useState<string>("");
  const [description, setDescription] = useState("");
  const [lawyerNet, setLawyerNet] = useState<number>(4000);
  const [submitting, setSubmitting] = useState(false);

  const { data: active, loading } = useActiveUrgentConsultation(clientId);

  useEffect(() => {
    if (!open) return;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("clients").select("id").eq("user_id", user.id).single();
      setClientId(data?.id ?? null);
    })();
  }, [open]);

  const breakdown = useMemo(() => {
    const subtotal = lawyerNet + PLATFORM_FEE;
    const grandTotal = Math.round((subtotal / (1 - BANK_RATE)) * 100) / 100;
    const bankFee = Math.round((grandTotal - subtotal) * 100) / 100;
    return { subtotal, grandTotal, bankFee };
  }, [lawyerNet]);

  const handleSubmit = async () => {
    if (!specialization) {
      toast.error("Lütfen uzmanlık alanı seçin.");
      return;
    }
    setSubmitting(true);
    const result = await startUrgentConsultationCheckout({
      specialization,
      description: description.trim() || undefined,
      lawyer_net_amount: lawyerNet,
    });
    setSubmitting(false);
    if (result) {
      toast.success("Ödeme sayfası açıldı. Onay sonrası 30 dakikalık geri sayım başlayacak.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Zap className="w-6 h-6 text-destructive" />
            Acil Danışmanlık — 30 Dakika Garantisi
          </DialogTitle>
          <DialogDescription>
            Ödemeniz onaylandığı an, uzmanlık alanınızdaki tüm aktif avukatlara anlık bildirim gider.
            İlk kabul eden avukat 30 dakika içinde sizinle görüşmeye başlar.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-muted-foreground text-sm">Yükleniyor...</div>
        ) : active ? (
          <UrgentCountdownCard urgent={active} />
        ) : (
          <div className="space-y-5 pt-2">
            <Alert>
              <ShieldCheck className="w-4 h-4" />
              <AlertDescription className="text-sm">
                <strong>İade Garantisi:</strong> 30 dakika içinde uygun avukat bulunmazsa,
                ödediğiniz tutarın <strong>tamamı</strong> otomatik olarak iade edilir.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Uzmanlık Alanı *</Label>
              <Select value={specialization} onValueChange={setSpecialization}>
                <SelectTrigger>
                  <SelectValue placeholder="Hukuki konunuza uygun alanı seçin" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {SPECIALIZATIONS.map((s: string) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Konunuz (kısaca)</Label>
              <Textarea
                placeholder="Örn: Kira sözleşmesinde acil tahliye bildirimine yanıt vermem gerekiyor..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground text-right">{description.length}/500</p>
            </div>

            <div className="space-y-2">
              <Label>Avukat Ücreti (TL)</Label>
              <Input
                type="number"
                min={1000}
                max={50000}
                step={500}
                value={lawyerNet}
                onChange={(e) => setLawyerNet(Number(e.target.value) || 4000)}
              />
              <p className="text-xs text-muted-foreground">
                Avukatın 1 saatlik görüşme karşılığı net hakediş tutarı.
              </p>
            </div>

            <Card className="bg-secondary/40 border-border/60">
              <CardContent className="p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avukat Ücreti</span>
                  <span className="font-medium">{lawyerNet.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Hızlı Erişim ve Teknoloji Bedeli
                    <span className="block text-xs">(TBB uyumlu yazılım altyapı bedeli)</span>
                  </span>
                  <span className="font-medium">{PLATFORM_FEE.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground border-t border-border/60 pt-2">
                  <span>Güvenli Ödeme İşlem Bedeli (%2,5)</span>
                  <span>{breakdown.bankFee.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t border-border pt-2">
                  <span>Toplam</span>
                  <span className="text-destructive">
                    {breakdown.grandTotal.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺
                  </span>
                </div>
              </CardContent>
            </Card>

            <Alert variant="default" className="border-amber-500/40 bg-amber-500/5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <AlertDescription className="text-xs">
                Acil danışmanlık ücreti standart ücretin üstündedir. Bu, avukatın anlık müsaitliği
                ve önceliklendirilmesi karşılığında uygulanır. <strong>Komisyon değildir</strong>;
                yazılım altyapı kullanım bedelidir.
              </AlertDescription>
            </Alert>

            <Button
              className="w-full h-12 text-base font-semibold bg-destructive hover:bg-destructive/90 text-white"
              onClick={handleSubmit}
              disabled={submitting || !specialization}
            >
              <Clock className="w-5 h-5 mr-2" />
              {submitting ? "Ödeme sayfası hazırlanıyor..." : `${breakdown.grandTotal.toLocaleString("tr-TR")} ₺ Öde ve Avukat Ara`}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

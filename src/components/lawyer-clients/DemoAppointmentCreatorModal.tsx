import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Video, Building2, Clock, CheckCircle2, Mail, BellRing, CalendarPlus } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
  clientName: string;
  clientEmail: string;
}

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30",
];

export const DemoAppointmentCreatorModal = ({ open, onClose, clientName, clientEmail }: Props) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState<string>("");
  const [type, setType] = useState<"online" | "office">("online");
  const [duration, setDuration] = useState<string>("60");
  const [notes, setNotes] = useState("");
  const [confirming, setConfirming] = useState(false);

  const reset = () => {
    setStep(1); setDate(undefined); setTime(""); setType("online");
    setDuration("60"); setNotes(""); setConfirming(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const confirm = async () => {
    setConfirming(true);
    // Simulate notification + mail dispatch
    await new Promise((r) => setTimeout(r, 900));
    setConfirming(false);
    setStep(4);
    toast.success("Randevu oluşturuldu (Demo)", {
      description: `${clientName} ve siz bildirim + e-posta ile bilgilendirildiniz.`,
      icon: <CheckCircle2 className="w-4 h-4" />,
    });
  };

  const canNext1 = !!date;
  const canNext2 = !!time;
  const canConfirm = !!date && !!time && !!type;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-primary" />
            Yeni Randevu Oluştur
            <Badge variant="outline" className="ml-2 text-[10px] text-amber-500 border-amber-500/40">DEMO</Badge>
          </DialogTitle>
          <DialogDescription>
            <span className="font-medium text-foreground">{clientName}</span> için randevu planlayın · adım {Math.min(step, 3)}/3
          </DialogDescription>
        </DialogHeader>

        {/* Stepper */}
        <div className="flex items-center gap-2 -mt-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              step >= s ? "bg-primary" : "bg-muted"
            )} />
          ))}
        </div>

        {/* STEP 1 — Tarih */}
        {step === 1 && (
          <div className="space-y-3">
            <Label className="text-sm font-medium">1. Tarih seçin</Label>
            <div className="flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                locale={tr}
                className={cn("p-3 pointer-events-auto rounded-md border")}
              />
            </div>
          </div>
        )}

        {/* STEP 2 — Saat */}
        {step === 2 && (
          <div className="space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Clock className="w-4 h-4" /> 2. Saat seçin
              {date && (
                <Badge variant="outline" className="ml-auto">
                  {format(date, "d MMM yyyy", { locale: tr })}
                </Badge>
              )}
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {TIME_SLOTS.map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={time === t ? "default" : "outline"}
                  onClick={() => setTime(t)}
                  className="h-9"
                >
                  {t}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3 — Tip & Detaylar */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">3. Görüşme tipi</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setType("online")}
                  className={cn(
                    "p-3 rounded-lg border-2 text-left transition-all",
                    type === "online"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <Video className="w-5 h-5 text-primary mb-1.5" />
                  <p className="text-sm font-medium">Online</p>
                  <p className="text-[11px] text-muted-foreground">Video görüşme linki otomatik</p>
                </button>
                <button
                  onClick={() => setType("office")}
                  className={cn(
                    "p-3 rounded-lg border-2 text-left transition-all",
                    type === "office"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <Building2 className="w-5 h-5 text-primary mb-1.5" />
                  <p className="text-sm font-medium">Yüz Yüze</p>
                  <p className="text-[11px] text-muted-foreground">Ofiste fiziksel görüşme</p>
                </button>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-1.5 block">Süre</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 dakika</SelectItem>
                  <SelectItem value="60">60 dakika</SelectItem>
                  <SelectItem value="90">90 dakika</SelectItem>
                  <SelectItem value="120">120 dakika</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium mb-1.5 block">Not (opsiyonel)</Label>
              <Textarea
                placeholder="Görüşme konusu, hazırlanması gereken belgeler..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="rounded-lg bg-muted/50 border border-border/60 p-3 text-xs space-y-1.5">
              <p className="font-medium text-foreground flex items-center gap-1.5">
                <BellRing className="w-3.5 h-3.5" /> Onayladığınızda otomatik gönderilecek:
              </p>
              <p className="text-muted-foreground">• Müvekkile push bildirim + e-posta ({clientEmail})</p>
              <p className="text-muted-foreground">• Size onay bildirimi + takvim daveti</p>
              {type === "online" && <p className="text-muted-foreground">• Video görüşme linki her iki tarafa</p>}
            </div>
          </div>
        )}

        {/* STEP 4 — Başarılı */}
        {step === 4 && (
          <div className="text-center py-6 space-y-3">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-emerald-500" />
            </div>
            <div>
              <h3 className="text-base font-bold">Randevu oluşturuldu!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {date && format(date, "d MMMM yyyy", { locale: tr })} · {time} · {type === "online" ? "Online" : "Yüz Yüze"}
              </p>
            </div>
            <div className="flex flex-col gap-1.5 text-xs text-muted-foreground bg-muted/30 rounded-md p-2.5 mx-auto max-w-sm">
              <span className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> E-posta {clientEmail} adresine gönderildi</span>
              <span className="flex items-center gap-1.5"><BellRing className="w-3 h-3" /> Push bildirim iletildi</span>
            </div>
          </div>
        )}

        {/* Footer */}
        {step !== 4 ? (
          <div className="flex justify-between gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => step === 1 ? handleClose() : setStep((s) => (s - 1) as any)}
              disabled={confirming}
            >
              {step === 1 ? "İptal" : "Geri"}
            </Button>
            {step < 3 ? (
              <Button
                onClick={() => setStep((s) => (s + 1) as any)}
                disabled={(step === 1 && !canNext1) || (step === 2 && !canNext2)}
              >
                İleri
              </Button>
            ) : (
              <Button onClick={confirm} disabled={!canConfirm || confirming}>
                {confirming ? "Gönderiliyor..." : "Randevuyu Onayla"}
              </Button>
            )}
          </div>
        ) : (
          <div className="flex justify-end pt-2">
            <Button onClick={handleClose}>Kapat</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DemoAppointmentCreatorModal;

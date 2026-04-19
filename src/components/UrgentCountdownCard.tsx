import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, AlertCircle, Video, Hourglass } from "lucide-react";
import type { UrgentConsultation } from "@/hooks/useUrgentConsultation";
import { useNavigate } from "react-router-dom";

interface Props {
  urgent: UrgentConsultation;
}

export default function UrgentCountdownCard({ urgent }: Props) {
  const [remaining, setRemaining] = useState<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!urgent.expires_at) return;
    const tick = () => {
      const ms = new Date(urgent.expires_at!).getTime() - Date.now();
      setRemaining(Math.max(0, Math.floor(ms / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [urgent.expires_at]);

  const mm = Math.floor(remaining / 60).toString().padStart(2, "0");
  const ss = (remaining % 60).toString().padStart(2, "0");
  const progress = urgent.expires_at && urgent.broadcast_started_at
    ? Math.min(100, Math.max(0,
        ((Date.now() - new Date(urgent.broadcast_started_at).getTime()) /
        (new Date(urgent.expires_at).getTime() - new Date(urgent.broadcast_started_at).getTime())) * 100,
      ))
    : 0;

  // STATE 1: Awaiting payment
  if (urgent.status === "awaiting_payment") {
    return (
      <Card className="border-amber-500/40 bg-amber-500/5">
        <CardContent className="p-6 text-center space-y-3">
          <Hourglass className="w-12 h-12 mx-auto text-amber-600 animate-pulse" />
          <h3 className="text-lg font-bold">Ödeme Bekleniyor</h3>
          <p className="text-sm text-muted-foreground">
            Açtığımız ödeme sayfasında işleminizi tamamlayın. Ödeme onaylanır onaylanmaz
            avukatlar bilgilendirilecek.
          </p>
          <Badge variant="outline" className="border-amber-500/50 text-amber-700">
            {Number(urgent.grand_total).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺
          </Badge>
        </CardContent>
      </Card>
    );
  }

  // STATE 2: Matched
  if (urgent.status === "matched") {
    return (
      <Card className="border-emerald-500/40 bg-emerald-500/5">
        <CardContent className="p-6 text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-600" />
          <div>
            <h3 className="text-xl font-bold mb-1">Avukat Bulundu! ✅</h3>
            <p className="text-sm text-muted-foreground">
              Bir avukat talebinizi kabul etti. Görüşme bağlantısı hazırlanıyor.
            </p>
          </div>
          {urgent.appointment_id && (
            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => navigate(`/video-meeting/${urgent.appointment_id}`)}
            >
              <Video className="w-4 h-4 mr-2" />
              Görüşmeye Katıl
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  // STATE 3: Broadcasting (countdown)
  return (
    <Card className="border-destructive/40 bg-gradient-to-br from-destructive/5 to-transparent">
      <CardContent className="p-6 space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/10 border border-destructive/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
            </span>
            <span className="text-xs font-semibold text-destructive uppercase">Avukat Aranıyor</span>
          </div>
          <h3 className="text-sm text-muted-foreground">Uzmanlık alanındaki tüm avukatlara bildirim gönderildi</h3>
        </div>

        <div className="text-center">
          <div className="font-mono text-6xl font-bold tabular-nums tracking-tighter text-destructive">
            {mm}:{ss}
          </div>
          <p className="text-xs text-muted-foreground mt-1">kalan süre</p>
        </div>

        <div className="space-y-1">
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-destructive to-orange-500 transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="p-2 rounded-md bg-secondary/50">
            <div className="text-muted-foreground">Uzmanlık</div>
            <div className="font-semibold mt-1">{urgent.specialization}</div>
          </div>
          <div className="p-2 rounded-md bg-secondary/50">
            <div className="text-muted-foreground">Tutar</div>
            <div className="font-semibold mt-1">{Number(urgent.grand_total).toLocaleString("tr-TR")} ₺</div>
          </div>
        </div>

        {remaining === 0 && (
          <div className="flex items-start gap-2 p-3 rounded-md bg-amber-500/10 border border-amber-500/30">
            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700">
              Süre doldu. Sistem ödemenizi otomatik olarak iade ediyor. İşlem birkaç dakika içinde tamamlanır.
            </p>
          </div>
        )}

        <p className="text-[11px] text-muted-foreground text-center">
          <Clock className="w-3 h-3 inline mr-1" />
          Süre dolduğunda ödeme tamamen otomatik olarak iade edilir.
        </p>
      </CardContent>
    </Card>
  );
}

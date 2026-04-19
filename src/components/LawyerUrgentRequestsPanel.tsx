import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Clock, CheckCircle2, AlertTriangle, Loader2, ShieldOff } from "lucide-react";
import { format, parseISO, differenceInSeconds } from "date-fns";
import { tr } from "date-fns/locale";
import LawyerEmergencyToggle from "./LawyerEmergencyToggle";

interface UrgentRequest {
  id: string;
  client_id: string;
  specialization: string;
  description: string | null;
  grand_total: number;
  lawyer_net_amount: number;
  status: string;
  expires_at: string;
  broadcast_started_at: string | null;
  matched_lawyer_id: string | null;
  created_at: string;
}

const LawyerUrgentRequestsPanel = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<UrgentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [isEmergencyReady, setIsEmergencyReady] = useState(false);

  useEffect(() => {
    if (user) load();
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [user]);

  // Realtime: listen for new broadcasts + lawyer ready status changes
  useEffect(() => {
    const channel = supabase
      .channel("urgent-broadcast")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "urgent_consultations" },
        () => load(),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "lawyers" },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data: lawyer } = await supabase
        .from("lawyers")
        .select("id, specialization, is_emergency_ready")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!lawyer) {
        setLoading(false);
        return;
      }

      setIsEmergencyReady(!!lawyer.is_emergency_ready);

      // Sadece nöbetçiyken broadcast göster
      if (!lawyer.is_emergency_ready) {
        setRequests([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("urgent_consultations")
        .select("*")
        .eq("status", "broadcasting")
        .is("matched_lawyer_id", null)
        .gt("expires_at", new Date().toISOString())
        .order("broadcast_started_at", { ascending: true })
        .limit(20);

      if (!error && data) setRequests(data as UrgentRequest[]);
    } finally {
      setLoading(false);
    }
  };

  const accept = async (requestId: string) => {
    setAccepting(requestId);
    try {
      const { data, error } = await supabase.rpc("accept_urgent_consultation", {
        p_urgent_id: requestId,
      });
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      if (result?.success) {
        toast({
          title: "✅ Talep Sizin!",
          description: "Müvekkille görüşmek için yönlendiriliyorsunuz.",
        });
        await load();
      } else {
        toast({
          title: "Talep alınamadı",
          description: result?.message ?? "Bu talep zaten başka bir avukat tarafından alındı.",
          variant: "destructive",
        });
        await load();
      }
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally {
      setAccepting(null);
    }
  };

  const formatRemaining = (expiresAt: string) => {
    const remaining = Math.max(0, differenceInSeconds(parseISO(expiresAt), new Date(now)));
    const min = Math.floor(remaining / 60);
    const sec = remaining % 60;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Nöbet Toggle - panel içinde de erişilebilir (özellikle mobilde) */}
      <div className="lg:hidden">
        <LawyerEmergencyToggle />
      </div>

      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-destructive" />
              <div>
                <CardTitle className="text-destructive">Canlı Acil Talepler</CardTitle>
                <CardDescription>
                  {isEmergencyReady
                    ? "Nöbettesiniz · İlk tıklayan talebi kilitler · 30 dk içinde görüşme"
                    : "Talepleri görmek için Acil Danışmanlık Modu'nu açın"}
                </CardDescription>
              </div>
            </div>
            {isEmergencyReady && (
              <Badge variant="destructive" className="text-base px-3 py-1">
                {requests.length}
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      {!isEmergencyReady ? (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground">
            <ShieldOff className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium text-foreground">Acil Danışmanlık Modu Kapalı</p>
            <p className="text-xs mt-1 max-w-md mx-auto">
              Müvekkil acil talepleri yalnızca o an "nöbette" olan avukatlara iletilir.
              Yukarıdaki şalteri açarak nöbet havuzuna katılabilirsiniz.
            </p>
          </CardContent>
        </Card>
      ) : requests.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <Zap className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Şu anda aktif acil talep yok</p>
            <p className="text-xs mt-1">
              Yeni bir talep geldiğinde burada anında görünecek.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => {
            const remaining = differenceInSeconds(parseISO(r.expires_at), new Date(now));
        <div className="space-y-3">
          {requests.map((r) => {
            const remaining = differenceInSeconds(parseISO(r.expires_at), new Date(now));
            const urgent = remaining < 600; // < 10 min
            return (
              <Card
                key={r.id}
                className={`border-2 ${urgent ? "border-destructive animate-pulse" : "border-amber-500/40"}`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-6 h-6 text-destructive" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="border-primary text-primary">
                            {r.specialization}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(parseISO(r.created_at), "HH:mm", { locale: tr })}
                          </span>
                        </div>
                        {r.description && (
                          <p className="text-sm mt-2 line-clamp-2">{r.description}</p>
                        )}
                        <div className="mt-3 flex items-center gap-4 text-sm">
                          <div>
                            <p className="text-xs text-muted-foreground">Net Hakediş</p>
                            <p className="font-bold text-primary">
                              {Number(r.lawyer_net_amount).toLocaleString("tr-TR")} ₺
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1 justify-end">
                        <Clock className="w-3 h-3" />
                        Kalan süre
                      </div>
                      <p
                        className={`text-2xl font-mono font-bold tabular-nums ${
                          urgent ? "text-destructive" : "text-amber-600"
                        }`}
                      >
                        {formatRemaining(r.expires_at)}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => accept(r.id)}
                    disabled={accepting === r.id || remaining <= 0}
                    className="w-full bg-destructive hover:bg-destructive/90 text-white"
                    size="lg"
                  >
                    {accepting === r.id ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                    )}
                    Talebi Kabul Et
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LawyerUrgentRequestsPanel;

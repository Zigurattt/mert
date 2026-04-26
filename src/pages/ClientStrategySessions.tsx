import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ScaleIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Info,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";

interface StrategySession {
  id: string;
  consultation_amount: number;
  grand_total: number;
  status: string;
  payment_status: string;
  session_mode: string;
  session_format: string;
  paid_at: string | null;
  consulted_at: string | null;
  credited_at: string | null;
  refunded_at: string | null;
  created_at: string;
  case_listing_id: string;
  lawyer_id: string;
  case_listings?: {
    title: string;
    specialization: string;
  } | null;
  lawyers?: {
    name: string;
  } | null;
}

const statusMeta: Record<
  string,
  { label: string; icon: typeof Clock; tone: string }
> = {
  pending: { label: "Ödeme Bekleniyor", icon: Clock, tone: "bg-amber-500/15 text-amber-600 border-amber-500/30" },
  paid: { label: "Ödeme Tamamlandı", icon: CheckCircle2, tone: "bg-blue-500/15 text-blue-600 border-blue-500/30" },
  consulted: { label: "Görüşme Tamamlandı", icon: CheckCircle2, tone: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" },
  credited_to_case: { label: "Davaya Mahsup Edildi", icon: Sparkles, tone: "bg-primary/15 text-primary border-primary/30" },
  refunded: { label: "İade Edildi", icon: XCircle, tone: "bg-rose-500/15 text-rose-600 border-rose-500/30" },
  expired: { label: "Süresi Doldu", icon: AlertCircle, tone: "bg-muted text-muted-foreground border-border" },
};

const ClientStrategySessions = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<StrategySession[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchSessions = async () => {
      setLoading(true);
      try {
        const { data: client } = await supabase
          .from("clients")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!client) {
          setSessions([]);
          return;
        }
        const { data } = await supabase
          .from("consultation_deposits")
          .select(`
            id, consultation_amount, grand_total, status, payment_status,
            session_mode, session_format, paid_at, consulted_at,
            credited_at, refunded_at, created_at,
            case_listing_id, lawyer_id,
            case_listings(title, specialization),
            lawyers(name)
          `)
          .eq("client_id", client.id)
          .order("created_at", { ascending: false });
        setSessions((data as any) ?? []);
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, [user]);

  const formatTl = (n: number) =>
    `${n.toLocaleString("tr-TR")} ₺`;

  const formatDate = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" }) : "-";

  return (
    <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <ScaleIcon className="h-7 w-7 text-primary" />
          Stratejik Görüşmelerim
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Dava Ön Değerlendirme ve Strateji Danışmanlığı kayıtlarınız.
        </p>
      </div>

      <Alert className="mb-6 border-primary/30 bg-primary/5">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription className="text-sm leading-relaxed">
          <strong>Hibrit Mahsup Modeli:</strong> Avukat davayı kabul ederse ödediğiniz strateji bedeli ilk taksitinize otomatik olarak <strong>mahsup edilir</strong>. Aksi durumda bu bedel, avukatın yasal asgari danışmanlık (AAÜT) emeği olarak kalır.
        </AlertDescription>
      </Alert>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <ScaleIcon className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Henüz strateji görüşmesi yok</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Dava ilanı oluşturup başvuru aldığınızda veya bir avukatla yalnızca danışmanlık talebi başlattığınızda burada görünür.
            </p>
            <div className="flex gap-2 justify-center flex-wrap">
              <Button asChild variant="outline">
                <Link to="/hukuki-yol-haritasi">
                  Önce Yol Haritası Oluştur
                </Link>
              </Button>
              <Button asChild>
                <Link to="/musvekkil-avukat-ara">
                  Avukat Ara <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const meta = statusMeta[s.status] ?? statusMeta.pending;
            const Icon = meta.icon;
            const isCreditOption = s.session_mode === "with_credit_option";
            return (
              <Card key={s.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Icon className="h-4 w-4 text-primary" />
                        {s.case_listings?.title ?? "Strateji Görüşmesi"}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">
                        Avukat: <strong>{s.lawyers?.name ?? "—"}</strong> · {s.case_listings?.specialization ?? ""}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline" className={meta.tone}>
                        {meta.label}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {isCreditOption ? "Mahsup Hakkı Var" : "Yalnızca Danışmanlık"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Strateji Bedeli</p>
                      <p className="font-semibold tabular-nums">{formatTl(s.consultation_amount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Toplam Ödenen</p>
                      <p className="font-semibold tabular-nums">{formatTl(s.grand_total)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Ödeme Tarihi</p>
                      <p className="font-medium">{formatDate(s.paid_at)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Görüşme</p>
                      <p className="font-medium">{formatDate(s.consulted_at)}</p>
                    </div>
                  </div>

                  {s.status === "credited_to_case" && (
                    <>
                      <Separator />
                      <div className="flex items-center gap-2 text-xs p-2 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Bu bedel <strong>{formatDate(s.credited_at)}</strong> tarihinde davanızın ilk taksitine mahsup edildi.
                        </span>
                      </div>
                    </>
                  )}

                  {s.status === "consulted" && isCreditOption && (
                    <Alert className="border-amber-500/30 bg-amber-500/5">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <AlertDescription className="text-xs">
                        Görüşme tamamlandı. Avukat 30 gün içinde davanızı kabul ederse bu bedel otomatik olarak mahsup edilecektir.
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientStrategySessions;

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
  Map,
  CreditCard,
  MessageSquare,
  Gavel,
  RotateCcw,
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

/**
 * Mahsup / iade durumlarının her biri için müvekkil ve avukat tarafına ayrı net etiket.
 * UI'de iki sütun olarak gösterilir; böylece her kullanıcı kendi açısından ne anlama
 * geldiğini netçe görür.
 */
const statusMeta: Record<
  string,
  {
    icon: typeof Clock;
    tone: string;
    clientLabel: string;
    lawyerLabel: string;
  }
> = {
  pending: {
    icon: Clock,
    tone: "bg-amber-500/15 text-amber-600 border-amber-500/30",
    clientLabel: "Ödeme Bekleniyor",
    lawyerLabel: "Müvekkil Ödemesi Bekleniyor",
  },
  paid: {
    icon: CheckCircle2,
    tone: "bg-blue-500/15 text-blue-600 border-blue-500/30",
    clientLabel: "Ödeme Tamamlandı · Görüşme Planlanıyor",
    lawyerLabel: "Tahsilat Onaylandı · Görüşme Planlayın",
  },
  consulted: {
    icon: CheckCircle2,
    tone: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    clientLabel: "Görüşme Tamamlandı · Mahsup Bekleniyor",
    lawyerLabel: "Görüşme Yapıldı · İş Kabul Kararı Bekleniyor",
  },
  credited_to_case: {
    icon: Sparkles,
    tone: "bg-primary/15 text-primary border-primary/30",
    clientLabel: "✅ Davaya Mahsup Edildi (Param Yanmadı)",
    lawyerLabel: "✅ Davaya Mahsup Edildi (İlk Taksitten Düşüldü)",
  },
  refunded: {
    icon: RotateCcw,
    tone: "bg-rose-500/15 text-rose-600 border-rose-500/30",
    clientLabel: "💸 İade Edildi",
    lawyerLabel: "İade Tamamlandı (Müvekkile Ödendi)",
  },
  expired: {
    icon: AlertCircle,
    tone: "bg-muted text-muted-foreground border-border",
    clientLabel: "Süresi Doldu",
    lawyerLabel: "Talep Süresi Doldu",
  },
};

type TimelineStep = {
  key: string;
  icon: typeof Clock;
  title: string;
  description: string;
  state: "completed" | "active" | "pending" | "skipped";
  date?: string | null;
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

  /**
   * Müvekkilin uçtan uca süreci görmesi için strateji görüşmesinin yaşam döngüsü.
   * Her aşama, talebin oluşturulması → ödeme → görüşme → mahsup/iade biçiminde net adımlar
   * gösterir.
   */
  const buildTimeline = (s: StrategySession): TimelineStep[] => {
    const isCreditOption = s.session_mode === "with_credit_option";
    const isCredited = s.status === "credited_to_case";
    const isRefunded = s.status === "refunded";
    const isConsulted = s.status === "consulted" || isCredited;
    const isPaid = !!s.paid_at;

    const steps: TimelineStep[] = [
      {
        key: "created",
        icon: MessageSquare,
        title: "1. Talep Oluşturuldu",
        description: "Avukat ön değerlendirme bedeli önerdi, talebiniz sisteme kaydedildi.",
        state: "completed",
        date: s.created_at,
      },
      {
        key: "paid",
        icon: CreditCard,
        title: "2. Strateji Bedeli Ödendi",
        description: `${formatTl(s.consultation_amount)} ödendi · emanet (escrow) altına alındı.`,
        state: isPaid ? "completed" : s.status === "expired" ? "skipped" : "active",
        date: s.paid_at,
      },
      {
        key: "consulted",
        icon: Gavel,
        title: "3. Stratejik Görüşme Yapıldı",
        description: "Avukat dosyanızı değerlendirdi ve hukuki yol haritası verildi.",
        state: isConsulted ? "completed" : isPaid ? "active" : "pending",
        date: s.consulted_at,
      },
      isCreditOption
        ? {
            key: "credited",
            icon: Sparkles,
            title: "4. Davaya Mahsup",
            description: isCredited
              ? `${formatTl(s.consultation_amount)} ilk taksitinizden otomatik düşüldü.`
              : isConsulted
              ? "Avukat işi kabul ederse strateji bedeli ilk taksitten otomatik düşülecektir (30 gün)."
              : "Görüşme sonrası avukat işi kabul ederse otomatik mahsup uygulanır.",
            state: isCredited ? "completed" : isConsulted ? "active" : "pending",
            date: s.credited_at,
          }
        : {
            key: "consultation_only",
            icon: Info,
            title: "4. Yalnızca Danışmanlık (Mahsup Yok)",
            description:
              "Bu mod 'sadece soru sormak istiyorum' tercihinizle başlatıldı; mahsup uygulanmaz.",
            state: isConsulted ? "completed" : "pending",
            date: s.consulted_at,
          },
    ];

    if (isRefunded) {
      steps.push({
        key: "refunded",
        icon: RotateCcw,
        title: "5. İade Edildi",
        description: `${formatTl(s.consultation_amount)} hesabınıza geri iade edildi.`,
        state: "completed",
        date: s.refunded_at,
      });
    }

    return steps;
  };

  const renderTimeline = (steps: TimelineStep[]) => (
    <div className="relative pl-6 space-y-3 mt-3">
      <div className="absolute left-[11px] top-1 bottom-1 w-px bg-border" aria-hidden />
      {steps.map((step) => {
        const Icon = step.icon;
        const dot =
          step.state === "completed"
            ? "bg-primary border-primary text-primary-foreground"
            : step.state === "active"
            ? "bg-amber-500 border-amber-500 text-white animate-pulse"
            : step.state === "skipped"
            ? "bg-muted border-border text-muted-foreground line-through"
            : "bg-background border-border text-muted-foreground";
        return (
          <div key={step.key} className="relative">
            <div
              className={`absolute -left-6 top-0.5 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center ${dot}`}
            >
              <Icon className="h-3 w-3" />
            </div>
            <div
              className={`text-sm leading-snug ${
                step.state === "pending" ? "text-muted-foreground" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-medium">{step.title}</span>
                {step.date && (
                  <span className="text-[10px] text-muted-foreground tabular-nums">
                    {formatDate(step.date)}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <ScaleIcon className="h-7 w-7 text-primary" />
          Stratejik Görüşmelerim
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Dava Ön Değerlendirme ve Strateji Danışmanlığı kayıtlarınız — talep, ödeme, görüşme, mahsup adımları.
        </p>
      </div>

      <Alert className="mb-6 border-primary/30 bg-primary/5">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription className="text-sm leading-relaxed">
          <strong>Hibrit Mahsup Modeli:</strong> Avukat davayı kabul ederse ödediğiniz strateji bedeli ilk taksitinize otomatik <strong>mahsup edilir</strong> (param yanmadı). Aksi halde bu bedel, avukatın yasal asgari danışmanlık (AAÜT) emeği olarak kalır.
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
            <ScaleIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Henüz strateji görüşmesi yok</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Dava ilanı oluşturup başvuru aldığınızda veya bir avukatla yalnızca danışmanlık talebi başlattığınızda burada görünür.
            </p>
            <div className="flex gap-2 justify-center flex-wrap">
              <Button asChild variant="outline">
                <Link to="/hukuki-yol-haritasi">
                  <Map className="h-4 w-4 mr-1" />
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
            const timeline = buildTimeline(s);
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
                        Avukat: <strong>{s.lawyers?.name ?? "—"}</strong>
                        {s.case_listings?.specialization ? ` · ${s.case_listings.specialization}` : ""}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">
                      {isCreditOption ? "🔄 Mahsup Hakkı Var" : "💬 Yalnızca Danışmanlık"}
                    </Badge>
                  </div>

                  {/* Müvekkil & Avukat ayrı net etiketler */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                    <div className={`rounded-md border px-3 py-2 ${meta.tone}`}>
                      <p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                        Müvekkil Görünümü
                      </p>
                      <p className="text-xs font-semibold mt-0.5">{meta.clientLabel}</p>
                    </div>
                    <div className={`rounded-md border px-3 py-2 ${meta.tone}`}>
                      <p className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                        Stratejik Görüşmelerim (Dava Türünü Belirleyip Tüm olay)
                      </p>
                      <p className="text-xs font-semibold mt-0.5">{meta.lawyerLabel}</p>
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

                  <Separator />

                  {/* Uçtan uca süreç timeline */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                      Süreç Adımları
                    </p>
                    {renderTimeline(timeline)}
                  </div>

                  {/* Mahsup / İade Nedeni — müvekkil & avukat tarafına ne yansıdığı */}
                  {(s.status === "credited_to_case" ||
                    s.status === "refunded" ||
                    s.status === "expired") && (
                    <div className="rounded-lg border border-border bg-muted/30 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Info className="h-3.5 w-3.5" />
                        {s.status === "credited_to_case"
                          ? "Mahsup Nedeni & Etkisi"
                          : "İade Nedeni & Etkisi"}
                      </p>

                      {/* Tek satır neden açıklaması */}
                      <p className="text-xs text-foreground mb-2 leading-snug">
                        <strong>Neden: </strong>
                        {s.status === "credited_to_case" &&
                          "Avukat görüşme sonrası davayı kabul etti — strateji bedeli ilk dava taksitinden otomatik düşüldü."}
                        {s.status === "refunded" &&
                          (s.consulted_at
                            ? "Avukat görüşmeden sonra davayı reddetti veya 30 günlük mahsup süresi doldu (zaman aşımı)."
                            : "Görüşme öncesi talep iptal edildi veya avukat reddetti — bedel emanetten serbest bırakıldı.")}
                        {s.status === "expired" &&
                          "30 gün içinde ödeme yapılmadı — talep otomatik olarak süresini doldurdu (zaman aşımı)."}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        <div className="rounded-md border border-blue-500/30 bg-blue-500/5 p-2">
                          <p className="text-[10px] font-semibold uppercase text-blue-600 mb-1">
                            👤 Müvekkile Yansıyan
                          </p>
                          <p className="text-xs text-foreground leading-snug">
                            {s.status === "credited_to_case" &&
                              `${formatTl(s.consultation_amount)} ilk taksitten düşüldü — fiilen iki kez ödemediniz.`}
                            {s.status === "refunded" &&
                              `${formatTl(s.grand_total)} 1-3 iş günü içinde kart/banka hesabınıza iade edilir.`}
                            {s.status === "expired" &&
                              "Ödeme yapılmadığı için herhangi bir tahsilat olmadı, talep arşivlendi."}
                          </p>
                        </div>
                        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-2">
                          <p className="text-[10px] font-semibold uppercase text-emerald-600 mb-1">
                            ⚖️ Avukata Yansıyan
                          </p>
                          <p className="text-xs text-foreground leading-snug">
                            {s.status === "credited_to_case" &&
                              `Strateji bedeli mahsup edildi; avukat dava ücretinin tamamını hak edişe (escrow) ekleyecek.`}
                            {s.status === "refunded" &&
                              (s.consulted_at
                                ? `Görüşme yapılmış ama dava kabul edilmediği için bedel müvekkile iade edildi — avukatın 1 saatlik AAÜT emeği bu işte ücretsiz kaldı.`
                                : `Görüşme yapılmadan iade edildi — avukatın hesabına bir yansıması olmadı.`)}
                            {s.status === "expired" &&
                              "Tahsilat olmadığı için avukatın hesabına bir yansıması olmadı, talep zaman aşımıyla kapandı."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {s.status === "consulted" && isCreditOption && (
                    <Alert className="border-primary/30 bg-primary/5">
                      <Clock className="h-4 w-4 text-primary" />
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

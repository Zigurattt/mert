import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Scale,
  Clock,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  AlertCircle,
  MessageSquare,
  CreditCard,
  Gavel,
  Info,
  XCircle,
  Repeat,
  Sparkle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import PostConsultationDecisionModal from "@/components/PostConsultationDecisionModal";

/**
 * Avukat tarafı stratejik görüşme yaşam döngüsü:
 * Talep → Ödeme/Kabul → Görüşme → Mahsuba Geçiş → Tamamlama
 * Her aşama tarihiyle birlikte gösterilir.
 */
interface StrategySessionRow {
  id: string;
  consultation_amount: number;
  status: string;
  payment_status: string;
  paid_at: string | null;
  consulted_at: string | null;
  credited_at: string | null;
  refunded_at: string | null;
  created_at: string;
  session_mode: string;
  case_listings?: { title: string; specialization: string } | null;
  clients?: { name: string } | null;
}

const lawyerStatusMeta: Record<
  string,
  { label: string; tone: string; icon: typeof Clock }
> = {
  pending: {
    label: "Müvekkil Ödemesi Bekleniyor",
    tone: "bg-amber-500/15 text-amber-600 border-amber-500/30",
    icon: Clock,
  },
  paid: {
    label: "Tahsilat Onaylandı · Görüşme Planlayın",
    tone: "bg-blue-500/15 text-blue-600 border-blue-500/30",
    icon: CheckCircle2,
  },
  consulted: {
    label: "Görüşme Yapıldı · Karar Sizde",
    tone: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30",
    icon: CheckCircle2,
  },
  decision_pending: {
    label: "🎯 Karar Bekleniyor — Şimdi Yansıtın",
    tone: "bg-primary/15 text-primary border-primary/40 animate-pulse",
    icon: Sparkle,
  },
  credited_to_case: {
    label: "Mahsuba Geçirildi · Davaya Aktarıldı",
    tone: "bg-primary/15 text-primary border-primary/30",
    icon: Sparkles,
  },
  closed_no_case: {
    label: "Dava Açılmama Kararı · Dosya Kapatıldı",
    tone: "bg-muted text-muted-foreground border-border",
    icon: XCircle,
  },
  refunded: {
    label: "İade Edildi (Müvekkile Geri Ödendi)",
    tone: "bg-rose-500/15 text-rose-600 border-rose-500/30",
    icon: RotateCcw,
  },
  expired: {
    label: "Talep Süresi Doldu",
    tone: "bg-muted text-muted-foreground border-border",
    icon: AlertCircle,
  },
};

type Step = {
  key: string;
  icon: typeof Clock;
  title: string;
  description: string;
  state: "completed" | "active" | "pending" | "skipped";
  date?: string | null;
};

const formatTl = (n: number) => `${Number(n).toLocaleString("tr-TR")} ₺`;
const formatDate = (d: string | null) =>
  d
    ? new Date(d).toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "-";

const buildLawyerTimeline = (s: StrategySessionRow): Step[] => {
  const isCreditOption = s.session_mode === "with_credit_option";
  const isCredited = s.status === "credited_to_case";
  const isRefunded = s.status === "refunded";
  const isConsulted = s.status === "consulted" || isCredited;
  const isPaid = !!s.paid_at;

  const steps: Step[] = [
    {
      key: "request",
      icon: MessageSquare,
      title: "1. Talep Geldi",
      description: "Müvekkil dosyayı paylaştı, ön değerlendirme bedeli oluşturuldu.",
      state: "completed",
      date: s.created_at,
    },
    {
      key: "accepted",
      icon: CreditCard,
      title: "2. Müvekkil Ödedi (Kabul)",
      description: `${formatTl(s.consultation_amount)} emanete (escrow) alındı — sizin için garantilendi.`,
      state: isPaid ? "completed" : s.status === "expired" ? "skipped" : "active",
      date: s.paid_at,
    },
    {
      key: "consulted",
      icon: Gavel,
      title: "3. Strateji Görüşmesi Yapıldı",
      description: "Müvekkille ön değerlendirme görüşmesini tamamladınız.",
      state: isConsulted ? "completed" : isPaid ? "active" : "pending",
      date: s.consulted_at,
    },
    isCreditOption
      ? {
          key: "credited",
          icon: Sparkles,
          title: "4. Mahsuba Geçiş",
          description: isCredited
            ? `${formatTl(s.consultation_amount)} ilk dava taksitinden düşüldü — net hak edişiniz buna göre güncellendi.`
            : isConsulted
            ? "Davayı 30 gün içinde kabul ederseniz strateji bedeli ilk taksitten otomatik mahsup edilecek."
            : "Görüşme sonrası dava kabul kararınıza bağlı.",
          state: isCredited ? "completed" : isConsulted ? "active" : "pending",
          date: s.credited_at,
        }
      : {
          key: "consultation_only",
          icon: Info,
          title: "4. Yalnızca Danışmanlık (Mahsup Yok)",
          description:
            "Müvekkil 'sadece soru sormak istiyorum' modunu seçtiği için mahsup uygulanmaz; bedel görüşme sonrası size aktarılır.",
          state: isConsulted ? "completed" : "pending",
          date: s.consulted_at,
        },
  ];

  if (isRefunded) {
    steps.push({
      key: "refunded",
      icon: RotateCcw,
      title: "5. İade Edildi",
      description: s.consulted_at
        ? "Görüşme yapıldı ancak dava kabul edilmedi / 30 gün doldu — bedel müvekkile iade edildi."
        : "Görüşme öncesi iptal/red — bedel müvekkile iade edildi.",
      state: "completed",
      date: s.refunded_at,
    });
  } else if (isCredited || (isConsulted && !isCreditOption)) {
    steps.push({
      key: "completed",
      icon: CheckCircle2,
      title: "5. Süreç Tamamlandı",
      description: isCredited
        ? "Mahsup tamamlandı, hakediş havuzunuza yansıtıldı."
        : "Bedel hakediş havuzunuza yansıtıldı.",
      state: "completed",
      date: s.credited_at ?? s.consulted_at,
    });
  }

  return steps;
};

const LawyerStrategySessionsPanel = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<StrategySessionRow[]>([]);
  const [decisionDepositId, setDecisionDepositId] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [refreshKey, setRefreshKey] = useState(0);

  // Deeplink: ?decision=<id> → modali aç
  useEffect(() => {
    const id = searchParams.get("decision");
    if (id) {
      setDecisionDepositId(id);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      try {
        const { data: lawyer } = await supabase
          .from("lawyers")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!lawyer) {
          setSessions([]);
          return;
        }
        const { data } = await supabase
          .from("consultation_deposits")
          .select(
            `id, consultation_amount, status, payment_status, paid_at,
             consulted_at, credited_at, refunded_at, created_at, session_mode,
             case_listings(title, specialization),
             clients(name)`,
          )
          .eq("lawyer_id", lawyer.id)
          .order("created_at", { ascending: false });
        setSessions((data as any) ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, refreshKey]);

  const renderTimeline = (steps: Step[]) => (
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
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Scale className="h-5 w-5 text-primary" />
          Stratejik Görüşmelerim (Avukat Görünümü)
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Talep → Kabul → Görüşme → Mahsuba Geçiş → Tamamlama adımlarını tarih ve durum etiketleriyle takip edin.
        </p>
      </div>

      <Alert className="border-primary/30 bg-primary/5">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription className="text-sm leading-relaxed">
          <strong>Hibrit Mahsup Modeli:</strong> Davayı kabul ederseniz strateji bedeli müvekkilin ilk taksitinden otomatik düşülür ve hakediş havuzunuza dava ücreti üzerinden yansır. Aksi halde 1 saatlik AAÜT emeğiniz olarak emanete bağlanır ve 48 saatlik itiraz süresi sonunda size aktarılır.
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
            <Scale className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Henüz strateji görüşmesi yok</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Bir dava ilanına ön değerlendirme bedeli ile başvuru yaptığınızda burada uçtan uca takip edebilirsiniz.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const meta = lawyerStatusMeta[s.status] ?? lawyerStatusMeta.pending;
            const Icon = meta.icon;
            const timeline = buildLawyerTimeline(s);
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
                        Müvekkil: <strong>{s.clients?.name ?? "—"}</strong>
                        {s.case_listings?.specialization
                          ? ` · ${s.case_listings.specialization}`
                          : ""}
                      </p>
                    </div>
                    <Badge variant="outline" className={`text-[11px] ${meta.tone}`}>
                      {meta.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Strateji Bedeli</p>
                      <p className="font-semibold tabular-nums flex items-center gap-1.5 flex-wrap">
                        {formatTl(s.consultation_amount)}
                        <span
                          className="text-[9.5px] font-bold text-primary px-1 py-0.5 rounded-sm bg-primary/10 border border-primary/20"
                          title="TBB 2026 AAÜT — Sözlü Danışmanlık 1 saat asgari ücreti: 4.000 ₺. Dava açılırsa toplam vekâlet ücretinden mahsup edilir."
                        >
                          TBB AAÜT · 1 saat = {formatTl(4000)}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Talep Tarihi</p>
                      <p className="font-medium">{formatDate(s.created_at)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Ödeme</p>
                      <p className="font-medium">{formatDate(s.paid_at)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Görüşme</p>
                      <p className="font-medium">{formatDate(s.consulted_at)}</p>
                    </div>
                  </div>

                  {(s.status === "consulted" || s.status === "decision_pending") && (
                    <div className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3 flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-2">
                        <Sparkle className="h-4 w-4 text-primary mt-0.5 animate-pulse" />
                        <div>
                          <p className="text-sm font-semibold">Görüşme sonucunu yansıtın</p>
                          <p className="text-xs text-muted-foreground">
                            Karar verildi mi, ek görüşme mi gerekli, yoksa dava açılmayacak mı?
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setDecisionDepositId(s.id)}
                        className="gap-2"
                      >
                        <Gavel className="h-4 w-4" />
                        Karar Ver
                      </Button>
                    </div>
                  )}

                  <Separator />

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                      Süreç Adımları (Avukat Görünümü)
                    </p>
                    {renderTimeline(timeline)}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <PostConsultationDecisionModal
        depositId={decisionDepositId}
        open={!!decisionDepositId}
        onOpenChange={(o) => {
          if (!o) {
            setDecisionDepositId(null);
            // URL'den decision paramını temizle
            const params = new URLSearchParams(searchParams);
            params.delete("decision");
            setSearchParams(params, { replace: true });
          }
        }}
        onCompleted={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
};

export default LawyerStrategySessionsPanel;

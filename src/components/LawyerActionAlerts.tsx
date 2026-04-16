import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useTestMode } from "@/contexts/TestModeContext";
import { motion } from "framer-motion";
import {
  Clock,
  FileSignature,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Zap,
  AlertTriangle,
} from "lucide-react";

interface LawyerActionAlertsProps {
  lawyerId: string | undefined;
  onAction: (tab: string) => void;
}

interface AlertCounts {
  pendingAppointments: number;
  rejectionRemaining: number;
  contractAwaitingClient: number;
  paymentPlanAwaitingClient: number;
  uyapDocsPending: number;
}

const REJECTION_LIMIT_PER_MONTH = 3;

export const LawyerActionAlerts = ({ lawyerId, onAction }: LawyerActionAlertsProps) => {
  const { isTestMode } = useTestMode();
  const [counts, setCounts] = useState<AlertCounts>({
    pendingAppointments: 0,
    rejectionRemaining: REJECTION_LIMIT_PER_MONTH,
    contractAwaitingClient: 0,
    paymentPlanAwaitingClient: 0,
    uyapDocsPending: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isTestMode) {
      setCounts({
        pendingAppointments: 3,
        rejectionRemaining: 2,
        contractAwaitingClient: 2,
        paymentPlanAwaitingClient: 1,
        uyapDocsPending: 4,
      });
      setLoading(false);
      return;
    }

    if (!lawyerId) return;

    const fetchCounts = async () => {
      setLoading(true);
      try {
        const monthYear = new Date().toISOString().slice(0, 7); // YYYY-MM

        const [pendingRes, rejectionRes, contractRes, planRes, uyapRes] = await Promise.all([
          // Bekleyen randevular
          supabase
            .from("appointments")
            .select("id", { count: "exact", head: true })
            .eq("lawyer_id", lawyerId)
            .eq("status", "pending"),
          // Bu ayki ret sayısı
          supabase
            .from("lawyer_rejection_limits" as any)
            .select("rejection_count")
            .eq("lawyer_id", lawyerId)
            .eq("month_year", monthYear)
            .maybeSingle(),
          // Sözleşme: avukat imzaladı, müvekkil bekliyor
          supabase
            .from("service_contracts" as any)
            .select("id", { count: "exact", head: true })
            .eq("lawyer_id", lawyerId)
            .eq("lawyer_signed", true)
            .eq("client_signed", false),
          // Ödeme planı: avukat önerdi, müvekkil onayı bekliyor
          supabase
            .from("lawyer_payment_plans" as any)
            .select("id, appointments!inner(lawyer_id)", { count: "exact", head: true })
            .eq("appointments.lawyer_id", lawyerId)
            .eq("status", "pending"),
          // UYAP belge bekleyen randevular (escrow için): completed + documents_verified=false
          supabase
            .from("appointments")
            .select("id", { count: "exact", head: true })
            .eq("lawyer_id", lawyerId)
            .eq("status", "completed")
            .or("documents_verified.is.null,documents_verified.eq.false"),
        ]);

        const rejCount = (rejectionRes.data as any)?.rejection_count ?? 0;

        setCounts({
          pendingAppointments: pendingRes.count ?? 0,
          rejectionRemaining: Math.max(0, REJECTION_LIMIT_PER_MONTH - rejCount),
          contractAwaitingClient: contractRes.count ?? 0,
          paymentPlanAwaitingClient: planRes.count ?? 0,
          uyapDocsPending: uyapRes.count ?? 0,
        });
      } catch (err) {
        console.error("LawyerActionAlerts fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, [lawyerId, isTestMode]);

  const totalActions =
    counts.pendingAppointments +
    counts.contractAwaitingClient +
    counts.paymentPlanAwaitingClient +
    counts.uyapDocsPending;

  const cards = [
    {
      show: counts.pendingAppointments > 0 || isTestMode,
      icon: Clock,
      title: "Bekleyen Randevu Onayı",
      value: `${counts.pendingAppointments} randevu`,
      sub: `Kalan ret hakkı: ${counts.rejectionRemaining}/${REJECTION_LIMIT_PER_MONTH}`,
      cta: "İncele",
      tab: "appointments",
      color: "text-amber-600",
      bg: "bg-amber-500/10",
      border: "border-amber-200",
      ring: counts.rejectionRemaining <= 1,
    },
    {
      show: counts.contractAwaitingClient + counts.paymentPlanAwaitingClient > 0 || isTestMode,
      icon: FileSignature,
      title: "Müvekkil Onayı Bekleyen",
      value: `${counts.contractAwaitingClient + counts.paymentPlanAwaitingClient} işlem`,
      sub: `${counts.contractAwaitingClient} sözleşme · ${counts.paymentPlanAwaitingClient} ödeme planı`,
      cta: "Hatırlat",
      tab: "cases-hub-clients",
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      border: "border-blue-200",
      ring: false,
    },
    {
      show: counts.uyapDocsPending > 0 || isTestMode,
      icon: ShieldCheck,
      title: "UYAP Belge Bekleyen",
      value: `${counts.uyapDocsPending} dosya`,
      sub: "Escrow serbest bırakma için gerekli",
      cta: "Belge Yükle",
      tab: "profile-hub",
      color: "text-red-600",
      bg: "bg-red-500/10",
      border: "border-red-200",
      ring: counts.uyapDocsPending >= 3,
    },
  ].filter((c) => c.show);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4 h-24" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <motion.div
          className="p-1.5 bg-primary/10 rounded-lg"
          whileHover={{ rotate: 15, scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <Zap className="w-4 h-4 text-primary" />
        </motion.div>
        <h2 className="text-base font-semibold">Bugün Ne Yapmam Gerek?</h2>
        {totalActions > 0 && (
          <Badge variant="destructive" className="text-[10px] h-5">
            {totalActions} aksiyon
          </Badge>
        )}
      </div>

      {cards.length === 0 ? (
        <Card className="border-green-200 bg-green-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <p className="text-sm font-medium text-green-700 dark:text-green-400">
              ✅ Bugün için bekleyen aksiyon yok. Harika gidiyorsunuz!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, type: "spring", stiffness: 220, damping: 22 }}
                whileHover={{ y: -3 }}
              >
                <Card
                  className={`hover:shadow-md transition-all border ${card.border} ${
                    card.ring ? "ring-2 ring-destructive/40" : ""
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${card.bg} flex-shrink-0`}>
                        <Icon className={`w-4 h-4 ${card.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <p className="text-xs font-medium text-muted-foreground">
                            {card.title}
                          </p>
                          {card.ring && (
                            <AlertTriangle className="w-3 h-3 text-destructive" />
                          )}
                        </div>
                        <p className="text-base font-bold text-foreground">{card.value}</p>
                        <p className="text-[11px] text-muted-foreground/80 mt-0.5">
                          {card.sub}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full mt-2 text-xs h-7 justify-between text-primary hover:bg-primary/10"
                      onClick={() => onAction(card.tab)}
                    >
                      {card.cta}
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

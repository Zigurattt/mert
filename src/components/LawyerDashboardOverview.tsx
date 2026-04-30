import { useMemo } from "react";
import { useTestMode } from "@/contexts/TestModeContext";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardGrid, WidgetDefinition } from "@/components/dashboard/DashboardGrid";
import {
  ActionAlertsWidget,
  TodayTasksWidget,
  KpiWidget,
  UpcomingWidget,
  MessagesWidget,
  CasesWidget,
  FinanceWidget,
  ProfileScoreWidget,
  QuickActionsWidget,
} from "@/components/dashboard/widgets/lawyerWidgets";
import {
  Zap, BarChart3, Calendar, MessageSquare, Gavel, CreditCard, Award, AlertTriangle, Sparkles,
} from "lucide-react";

interface OverviewProps {
  lawyerData: any;
  displayStats: {
    totalAppointments: number;
    completedAppointments: number;
    pendingAppointments: number;
    monthlyEarnings: number;
    lastMonthEarnings: number;
    platformFee: number;
    netEarnings: number;
  };
  servicesCount: number;
  onTabChange: (tab: string) => void;
}

export const LawyerDashboardOverview = ({ lawyerData, displayStats, servicesCount, onTabChange }: OverviewProps) => {
  const { isTestMode } = useTestMode();
  const { user } = useAuth();

  const common = { lawyerData, displayStats, servicesCount, onTabChange, isTestMode };

  const widgets: WidgetDefinition[] = useMemo(() => [
    {
      id: "action-alerts",
      title: "Bugün Ne Yapmam Gerek?",
      description: "Acil aksiyon uyarıları",
      icon: AlertTriangle,
      defaultSize: "l",
      render: () => <ActionAlertsWidget {...common} />,
    },
    {
      id: "cases",
      title: "Aktif Davalar",
      description: "Devam eden ve cevap bekleyen dosyalar",
      icon: Gavel,
      defaultSize: "m",
      render: () => <CasesWidget {...common} />,
    },
    {
      id: "finance",
      title: "Finans Özeti",
      description: "Aylık gelir, bekleyen ödemeler",
      icon: CreditCard,
      defaultSize: "m",
      render: () => <FinanceWidget {...common} />,
    },
    {
      id: "upcoming",
      title: "Yaklaşan Randevular",
      description: "Önümüzdeki 7 günün takvimi",
      icon: Calendar,
      defaultSize: "m",
      render: () => <UpcomingWidget {...common} />,
    },
    {
      id: "messages",
      title: "Son Mesajlar",
      description: "Müvekkil yazışmaları",
      icon: MessageSquare,
      defaultSize: "m",
      render: () => <MessagesWidget {...common} />,
    },
    {
      id: "kpi",
      title: "Performans Özeti",
      description: "Operasyonel KPI kartları",
      icon: BarChart3,
      defaultSize: "l",
      render: () => <KpiWidget {...common} />,
    },
    {
      id: "profile-score",
      title: "Profil Güç Skoru",
      description: "Profil tamamlanma rehberi",
      icon: Award,
      defaultSize: "m",
      render: () => <ProfileScoreWidget {...common} />,
    },
    {
      id: "today-tasks",
      title: "Günlük Aksiyon Kartları",
      description: "Bugünkü görevlerin kompakt görünümü",
      icon: Zap,
      defaultSize: "m",
      visibleByDefault: false,
      render: () => <TodayTasksWidget {...common} />,
    },
    {
      id: "quick-actions",
      title: "Hızlı Aksiyonlar",
      description: "Tek tıkla bölümlere git",
      icon: Sparkles,
      defaultSize: "s",
      visibleByDefault: false,
      render: () => <QuickActionsWidget {...common} />,
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [lawyerData, displayStats, servicesCount, isTestMode]);

  return <DashboardGrid role="lawyer" userId={user?.id ?? null} widgets={widgets} />;
};

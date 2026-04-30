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
      id: "today-tasks",
      title: "Bugün Yapılacaklar",
      description: "Günlük aksiyon kartları",
      icon: Zap,
      defaultSize: "m",
      render: () => <TodayTasksWidget {...common} />,
    },
    {
      id: "kpi",
      title: "Performans Özeti",
      description: "KPI kartları",
      icon: BarChart3,
      defaultSize: "l",
      render: () => <KpiWidget {...common} />,
    },
    {
      id: "upcoming",
      title: "Yaklaşan Randevular",
      icon: Calendar,
      defaultSize: "m",
      render: () => <UpcomingWidget {...common} />,
    },
    {
      id: "messages",
      title: "Son Mesajlar",
      icon: MessageSquare,
      defaultSize: "m",
      render: () => <MessagesWidget {...common} />,
    },
    {
      id: "cases",
      title: "Aktif Davalar",
      icon: Gavel,
      defaultSize: "m",
      render: () => <CasesWidget {...common} />,
    },
    {
      id: "finance",
      title: "Finans Özeti",
      icon: CreditCard,
      defaultSize: "m",
      render: () => <FinanceWidget {...common} />,
    },
    {
      id: "profile-score",
      title: "Profil Güç Skoru",
      icon: Award,
      defaultSize: "m",
      render: () => <ProfileScoreWidget {...common} />,
    },
    {
      id: "quick-actions",
      title: "Hızlı Aksiyonlar",
      icon: Sparkles,
      defaultSize: "s",
      visibleByDefault: false,
      render: () => <QuickActionsWidget {...common} />,
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [lawyerData, displayStats, servicesCount, isTestMode]);

  return <DashboardGrid role="lawyer" userId={user?.id ?? null} widgets={widgets} />;
};

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart3, TrendingUp, FileText, Clock, DollarSign, CheckCircle2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface Analytics {
  total: number;
  active: number;
  completed: number;
  cancelled: number;
  totalBudget: number;
  avgCompletionTime: number;
}

export const CaseAnalytics = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics>({
    total: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
    totalBudget: 0,
    avgCompletionTime: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      // Get client ID
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (!client) {
        setLoading(false);
        return;
      }

      // Fetch all cases for analytics
      const { data: cases, error } = await supabase
        .from('case_listings')
        .select('*')
        .eq('client_id', client.id);

      if (error) throw error;

      if (cases) {
        const total = cases.length;
        const active = cases.filter(c => c.status === 'active').length;
        const completed = cases.filter(c => c.status === 'completed').length;
        const cancelled = cases.filter(c => c.status === 'cancelled').length;
        const totalBudget = cases.reduce((sum, c) => sum + Number(c.budget || 0), 0);

        setAnalytics({
          total,
          active,
          completed,
          cancelled,
          totalBudget,
          avgCompletionTime: 0, // Would need additional logic to calculate
        });
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  const completionRate = analytics.total > 0 
    ? (analytics.completed / analytics.total) * 100 
    : 0;

  const stats = [
    {
      title: 'Toplam Dava',
      value: analytics.total,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Aktif Davalar',
      value: analytics.active,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Tamamlanan',
      value: analytics.completed,
      icon: CheckCircle2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Toplam Bütçe',
      value: `₺${analytics.totalBudget.toLocaleString('tr-TR')}`,
      icon: DollarSign,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
    },
  ];

  if (loading) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Dava Analitikleri</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-lg`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card data-private="true">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            🔒 Tamamlanma Oranı
            <span className="text-xs font-normal text-muted-foreground">
              (Operasyonel metrik — yalnızca size özel, müvekkillere gösterilmez)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Tamamlanma Oranı</span>
            <span className="font-semibold">{completionRate.toFixed(1)}%</span>
          </div>
          <Progress value={completionRate} className="h-2" />
          <div className="grid grid-cols-3 gap-4 mt-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground">Aktif</p>
              <p className="text-sm font-semibold text-green-600">{analytics.active}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Tamamlandı</p>
              <p className="text-sm font-semibold text-purple-600">{analytics.completed}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">İptal</p>
              <p className="text-sm font-semibold text-red-600">{analytics.cancelled}</p>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground italic mt-3 leading-relaxed">
            TBB Reklam Yasağı (Madde 7/c) gereği bu metrik public profilde, arama sonuçlarında veya pazarlama materyalinde paylaşılamaz. Yalnızca kendi iş yükünüzü takip etmeniz içindir.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

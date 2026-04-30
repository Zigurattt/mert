import { LawyerActionAlerts } from "@/components/LawyerActionAlerts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar, Clock, MessageSquare, FileText, CreditCard,
  TrendingUp, Users, CheckCircle2,
  ArrowRight, Gavel, Briefcase, Zap,
  BarChart3, Award, Send, Phone, Video, MapPin,
  ArrowUpRight, ArrowDownRight, Activity,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, ResponsiveContainer,
  Tooltip, XAxis, YAxis, CartesianGrid, LineChart, Line,
} from "recharts";

const DEMO_TODAY_TASKS = [
  { icon: Calendar, label: "Bugünkü Randevular", value: "3 randevu", color: "text-bordo", bg: "bg-bordo/10", tab: "appointments-hub", urgent: false },
  { icon: MessageSquare, label: "Okunmamış Mesajlar", value: "7 mesaj", color: "text-bordo", bg: "bg-bordo/10", tab: "clients", urgent: true },
  { icon: FileText, label: "Cevap Bekleyen İlan", value: "2 başvuru", color: "text-charcoal", bg: "bg-charcoal/10", tab: "listings-hub", urgent: true },
  { icon: CreditCard, label: "Ödeme Bekleyen", value: "1 dosya", color: "text-green-500", bg: "bg-green-500/10", tab: "finance", urgent: false },
];

const DEMO_UPCOMING = [
  { time: "10:00", client: "Ayşe Kaya", type: "Ceza Hukuku", mode: "Video", date: "Bugün", icon: Video },
  { time: "14:30", client: "Mehmet Demir", type: "Aile Hukuku", mode: "Ofis", date: "Bugün", icon: MapPin },
  { time: "16:00", client: "Fatma Çelik", type: "İş Hukuku", mode: "Video", date: "Bugün", icon: Video },
  { time: "09:00", client: "Ali Yıldız", type: "Ticaret Hukuku", mode: "Video", date: "Yarın", icon: Video },
  { time: "11:30", client: "Zeynep Arslan", type: "Miras Hukuku", mode: "Ofis", date: "Yarın", icon: MapPin },
  { time: "15:00", client: "Hasan Korkmaz", type: "Telefon", mode: "Telefon", date: "Çar", icon: Phone },
];

const DEMO_MESSAGES = [
  { name: "Ayşe Kaya", msg: "Dava dosyası hakkında bilgi almak istiyorum.", time: "12 dk", unread: true },
  { name: "Mehmet Demir", msg: "Randevu saatini değiştirmek mümkün mü?", time: "1 sa", unread: true },
  { name: "Platform", msg: "Yeni bir ön değerlendirme talebi var.", time: "3 sa", unread: true },
  { name: "Fatma Çelik", msg: "Belgeleri yükledim, incelemenizi bekliyorum.", time: "Dün", unread: false },
  { name: "Ali Yıldız", msg: "Teşekkür ederim, görüşmek üzere.", time: "Dün", unread: false },
];

const DEMO_CASES = [
  { title: "Kaya - Ticaret Hukuku Davası", client: "Ayşe Kaya", lastAction: "2 saat önce", status: "in_progress", statusLabel: "Devam Ediyor", progress: 65, deadline: "5 gün" },
  { title: "Demir - Boşanma Davası", client: "Mehmet Demir", lastAction: "1 gün önce", status: "waiting", statusLabel: "Cevap Bekleniyor", progress: 30, deadline: "12 gün" },
  { title: "Çelik - İşe İade Davası", client: "Fatma Çelik", lastAction: "3 gün önce", status: "in_progress", statusLabel: "Devam Ediyor", progress: 45, deadline: "21 gün" },
  { title: "Yıldız - Miras Davası", client: "Ali Yıldız", lastAction: "5 gün önce", status: "completed", statusLabel: "Tamamlandı", progress: 100, deadline: "—" },
];

const DEMO_FINANCE_TREND = [
  { m: "Kas", gelir: 18500, net: 17400 },
  { m: "Ara", gelir: 22100, net: 20800 },
  { m: "Oca", gelir: 19800, net: 18600 },
  { m: "Şub", gelir: 26400, net: 24800 },
  { m: "Mar", gelir: 31200, net: 29300 },
  { m: "Nis", gelir: 34800, net: 32700 },
];

const DEMO_KPI_TREND = [
  { d: "Pzt", v: 4 }, { d: "Sal", v: 6 }, { d: "Çar", v: 5 },
  { d: "Per", v: 8 }, { d: "Cum", v: 7 }, { d: "Cmt", v: 3 }, { d: "Paz", v: 2 },
];

const QUICK_REPLIES = [
  "Merhaba, en kısa sürede dönüş yapacağım.",
  "Belgeleri inceledim, yarın görüşelim.",
  "Randevu için müsait saatler önerebilirim.",
];

const statusColor = (s: string) => {
  if (s === "in_progress") return "bg-bordo/10 text-bordo border-bordo";
  if (s === "waiting") return "bg-charcoal/10 text-charcoal border-charcoal";
  if (s === "completed") return "bg-green-500/10 text-green-600 border-green-200";
  return "bg-muted text-muted-foreground";
};

const progressColor = (s: string) => {
  if (s === "completed") return "bg-green-500";
  if (s === "waiting") return "bg-charcoal";
  return "bg-bordo";
};

interface CommonProps {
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
  isTestMode: boolean;
}

export function ActionAlertsWidget({ lawyerData, onTabChange }: CommonProps) {
  return <LawyerActionAlerts lawyerId={lawyerData?.id} onAction={onTabChange} />;
}

export function TodayTasksWidget({ onTabChange }: CommonProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-lg"><Zap className="w-4 h-4 text-primary" /></div>
          <CardTitle className="text-sm font-semibold">Bugün Yapılacaklar</CardTitle>
          <Badge variant="destructive" className="text-[10px] h-5">2 acil</Badge>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DEMO_TODAY_TASKS.map((task, i) => (
            <motion.button
              key={i}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onTabChange(task.tab)}
              className="relative text-left p-3 rounded-xl border bg-card hover:shadow-md hover:border-primary/30 transition-colors"
            >
              {task.urgent && <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />}
              <div className={`w-8 h-8 rounded-lg ${task.bg} flex items-center justify-center mb-2`}>
                <task.icon className={`w-4 h-4 ${task.color}`} />
              </div>
              <p className="text-[10px] text-muted-foreground mb-0.5">{task.label}</p>
              <p className="font-semibold text-xs">{task.value}</p>
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiWidget({ displayStats, isTestMode }: CommonProps) {
  // TBB Reklam Yasağı uyumu: tarafsız operasyonel metrikler.
  const kpiCards = [
    { label: "Aktif Davalar", value: isTestMode ? "12" : String(displayStats.totalAppointments), icon: Gavel, color: "text-bordo", bg: "bg-bordo/10", delta: "+2 bu ay", trend: "up" },
    { label: "Toplam Müvekkil", value: isTestMode ? "34" : String(displayStats.completedAppointments), icon: Users, color: "text-bordo", bg: "bg-bordo/10", delta: "+5 bu ay", trend: "up" },
    { label: "Bekleyen Teklif", value: isTestMode ? "4" : String(displayStats.pendingAppointments), icon: FileText, color: "text-charcoal", bg: "bg-charcoal/10", delta: "2 acil", trend: "flat" },
    { label: "Bu Ayki Gelir", value: `${displayStats.monthlyEarnings.toLocaleString('tr-TR')}₺`, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10", delta: displayStats.lastMonthEarnings ? `%${Math.abs(((displayStats.monthlyEarnings - displayStats.lastMonthEarnings) / (displayStats.lastMonthEarnings || 1)) * 100).toFixed(0)} ${displayStats.monthlyEarnings >= displayStats.lastMonthEarnings ? "↑" : "↓"}` : "İlk ay", trend: "up" },
    { label: "Bu Hafta Görüşme", value: isTestMode ? "8" : "—", icon: Calendar, color: "text-primary", bg: "bg-primary/10", delta: "Önümüzdeki 7 gün", trend: "up" },
    { label: "Yanıt Süresi", value: isTestMode ? "2 sa" : "—", icon: Clock, color: "text-charcoal", bg: "bg-charcoal/10", delta: "Ort. yanıt", trend: "flat" },
  ];
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-primary/10 rounded-lg"><BarChart3 className="w-4 h-4 text-primary" /></div>
          <CardTitle className="text-sm font-semibold">Performans Özeti</CardTitle>
        </div>
        <Badge variant="outline" className="text-[10px] h-5 gap-1">
          <Activity className="w-3 h-3" /> Son 7 gün
        </Badge>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {kpiCards.map((card, i) => (
            <motion.div key={i} whileHover={{ y: -2 }} className="p-2.5 rounded-lg border bg-card/50">
              <div className="flex items-start justify-between mb-1.5">
                <div className={`w-7 h-7 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
                </div>
                {card.trend === "up" && <ArrowUpRight className="w-3 h-3 text-green-500" />}
                {card.trend === "down" && <ArrowDownRight className="w-3 h-3 text-destructive" />}
              </div>
              <p className="text-[10px] text-muted-foreground">{card.label}</p>
              <p className="text-base font-bold leading-tight">{card.value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{card.delta}</p>
            </motion.div>
          ))}
        </div>
        <div className="h-20 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DEMO_KPI_TREND} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <XAxis dataKey="d" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="v" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function UpcomingWidget({ onTabChange }: CommonProps) {
  // Mini hafta ısı haritası
  const week = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const heat = [3, 5, 2, 4, 6, 1, 0];
  const max = Math.max(...heat);
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Yaklaşan Randevular</CardTitle>
          <Badge className="h-5 text-[10px] px-1.5">{DEMO_UPCOMING.length}</Badge>
        </div>
        <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("appointments-hub")}>
          Tümü <ArrowRight className="w-3 h-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {/* Hafta ısı haritası */}
        <div className="flex items-end justify-between gap-1 px-1">
          {week.map((d, i) => (
            <div key={d} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-md bg-primary/80 transition-all"
                style={{ height: `${8 + (heat[i] / max) * 28}px`, opacity: 0.3 + (heat[i] / max) * 0.7 }}
                title={`${heat[i]} randevu`}
              />
              <span className="text-[9px] text-muted-foreground">{d}</span>
            </div>
          ))}
        </div>
        {/* Liste */}
        <div className="space-y-1">
          {DEMO_UPCOMING.slice(0, 4).map((apt, i) => {
            const Icon = apt.icon;
            return (
              <div key={i} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <div className={`text-center min-w-[42px] p-1.5 rounded-lg ${apt.date === "Bugün" ? "bg-primary/10" : "bg-muted"}`}>
                  <p className={`text-[9px] font-medium ${apt.date === "Bugün" ? "text-primary" : "text-muted-foreground"}`}>{apt.date}</p>
                  <p className={`text-xs font-bold ${apt.date === "Bugün" ? "text-primary" : ""}`}>{apt.time}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{apt.client}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{apt.type}</p>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0 gap-1">
                  <Icon className="w-2.5 h-2.5" />{apt.mode}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function MessagesWidget({ onTabChange }: CommonProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Son Mesajlar</CardTitle>
          <Badge className="h-5 text-[10px] px-1.5">3 yeni</Badge>
        </div>
        <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("clients")}>
          Tümü <ArrowRight className="w-3 h-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        <div className="space-y-1">
          {DEMO_MESSAGES.slice(0, 4).map((msg, i) => (
            <div key={i} className={`flex items-start gap-2.5 p-2 rounded-lg transition-colors ${msg.unread ? "bg-primary/5" : ""}`}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center shrink-0 mt-0.5 ring-1 ring-primary/10">
                <span className="text-xs font-semibold text-primary">{msg.name[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-medium truncate">{msg.name}</p>
                  {msg.unread && <span className="w-1.5 h-1.5 bg-primary rounded-full shrink-0 animate-pulse" />}
                </div>
                <p className="text-[11px] text-muted-foreground truncate">{msg.msg}</p>
              </div>
              <span className="text-[10px] text-muted-foreground shrink-0">{msg.time}</span>
            </div>
          ))}
        </div>
        {/* Hızlı yanıt şablonları */}
        <div className="pt-2 border-t">
          <p className="text-[10px] text-muted-foreground mb-1.5 flex items-center gap-1">
            <Send className="w-3 h-3" /> Hızlı yanıt şablonları
          </p>
          <div className="flex flex-wrap gap-1">
            {QUICK_REPLIES.map((q, i) => (
              <button
                key={i}
                onClick={() => onTabChange("clients")}
                className="text-[10px] px-2 py-1 rounded-full bg-muted hover:bg-primary/10 hover:text-primary transition-colors truncate max-w-[180px]"
                title={q}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CasesWidget({ onTabChange }: CommonProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Gavel className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Aktif Davalar</CardTitle>
          <Badge className="h-5 text-[10px] px-1.5">{DEMO_CASES.length}</Badge>
        </div>
        <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("cases-hub")}>
          Tümü <ArrowRight className="w-3 h-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-2">
        {DEMO_CASES.map((c, i) => (
          <motion.div
            key={i}
            whileHover={{ x: 2 }}
            className="p-2.5 rounded-lg border bg-card/50 hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer"
            onClick={() => onTabChange("cases-hub")}
          >
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                <Briefcase className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <p className="text-xs font-medium truncate">{c.title}</p>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium shrink-0 ${statusColor(c.status)}`}>
                    {c.statusLabel}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mb-1.5">{c.client} · {c.lastAction} · ⏱ {c.deadline}</p>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${c.progress}%` }}
                    transition={{ duration: 0.6, delay: i * 0.05 }}
                    className={`h-full ${progressColor(c.status)}`}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}

export function FinanceWidget({ displayStats, isTestMode, onTabChange }: CommonProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-primary" />
          <CardTitle className="text-sm font-semibold">Finans Özeti</CardTitle>
        </div>
        <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("finance")}>
          Detay <ArrowRight className="w-3 h-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Bu Ay", value: `${displayStats.monthlyEarnings.toLocaleString('tr-TR')}₺`, color: "text-green-600", bg: "bg-green-500/10" },
            { label: "Bekleyen", value: isTestMode ? "1.200₺" : "—", color: "text-charcoal", bg: "bg-charcoal/10" },
            { label: "Net", value: `${displayStats.netEarnings.toLocaleString('tr-TR')}₺`, color: "text-bordo", bg: "bg-bordo/10" },
          ].map((f, i) => (
            <div key={i} className={`p-2.5 ${f.bg} rounded-xl text-center`}>
              <p className="text-[10px] text-muted-foreground mb-1">{f.label}</p>
              <p className={`text-xs font-bold ${f.color}`}>{f.value}</p>
            </div>
          ))}
        </div>
        {/* Gelir trendi grafiği */}
        <div className="h-32 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DEMO_FINANCE_TREND} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="finGelir" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="finNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(142 71% 45%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                formatter={(v: number) => `${v.toLocaleString('tr-TR')}₺`}
              />
              <Area type="monotone" dataKey="gelir" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#finGelir)" />
              <Area type="monotone" dataKey="net" stroke="hsl(142 71% 45%)" strokeWidth={2} fill="url(#finNet)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between text-xs pt-1 border-t">
          <span className="text-muted-foreground">Geçen ay</span>
          <span className="font-medium">{displayStats.lastMonthEarnings.toLocaleString('tr-TR')}₺</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function ProfileScoreWidget({ lawyerData, servicesCount, isTestMode, onTabChange }: CommonProps) {
  const completionItems = [
    { label: "Profil fotoğrafı", done: !!lawyerData?.profile_image_url },
    { label: "Baro sicil no", done: !!lawyerData?.bar_registration_number },
    { label: "Uzmanlık alanları", done: !!(lawyerData?.specializations?.length) },
    { label: "Hizmetler", done: servicesCount > 0 },
    { label: "Müsaitlik", done: false },
    { label: "Belgeler", done: false },
  ];
  const doneCount = completionItems.filter(i => i.done).length;
  const completionPct = isTestMode ? 67 : Math.round((doneCount / completionItems.length) * 100);

  return (
    <Card className="h-full border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Profil Güç Skoru</CardTitle>
          </div>
          <Button variant="outline" size="sm" className="text-xs h-7 border-primary/30 text-primary" onClick={() => onTabChange("profile")}>
            Düzenle
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
              <circle cx="28" cy="28" r="24" fill="none" stroke="hsl(var(--muted))" strokeWidth="5" />
              <circle cx="28" cy="28" r="24" fill="none" stroke="hsl(var(--primary))" strokeWidth="5" strokeLinecap="round"
                strokeDasharray={`${(completionPct / 100) * 150.8} 150.8`} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{completionPct}%</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium">
              {completionPct < 50 ? "Profiliniz eksik" : completionPct < 80 ? "Birkaç adım kaldı" : "Mükemmel!"}
            </p>
            <p className="text-[11px] text-muted-foreground">Tamamla, müvekkil çek.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {completionItems.map((ci, i) => (
            <div key={i} className={`flex items-center gap-1.5 text-[11px] p-1.5 rounded ${ci.done ? "text-green-600 bg-green-500/10" : "text-muted-foreground bg-muted/40"}`}>
              <CheckCircle2 className={`w-3 h-3 shrink-0 ${ci.done ? "text-green-500" : "text-muted-foreground/30"}`} />
              <span className="truncate">{ci.label}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function QuickActionsWidget({ onTabChange }: CommonProps) {
  const actions = [
    { icon: MessageSquare, label: "Mesaj", tab: "clients" },
    { icon: Calendar, label: "Randevu", tab: "appointments-hub" },
    { icon: FileText, label: "İlanlar", tab: "listings-hub" },
    { icon: CreditCard, label: "Finans", tab: "finance" },
  ];
  return (
    <Card className="h-full">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />Hızlı Aksiyonlar
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="grid grid-cols-2 gap-2">
          {actions.map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.button key={i} onClick={() => onTabChange(a.tab)}
                whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs font-medium">
                <Icon className="w-4 h-4 text-primary" />{a.label}
              </motion.button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

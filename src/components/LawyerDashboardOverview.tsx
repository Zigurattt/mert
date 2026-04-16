import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTestMode } from "@/contexts/TestModeContext";
import {
  Calendar, Clock, MessageSquare, FileText, CreditCard,
  TrendingUp, Users, Star, Eye, CheckCircle2,
  ArrowRight, Gavel, Briefcase, ChevronRight, Zap,
  BarChart3, Award
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { LawyerActionAlerts } from "@/components/LawyerActionAlerts";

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

const DEMO_TODAY_TASKS = [
  { icon: Calendar, label: "Bugünkü Randevular", value: "3 randevu", color: "text-blue-500", bg: "bg-blue-500/10", tab: "appointments-hub", urgent: false },
  { icon: MessageSquare, label: "Okunmamış Mesajlar", value: "7 mesaj", color: "text-purple-500", bg: "bg-purple-500/10", tab: "clients", urgent: true },
  { icon: FileText, label: "Cevap Bekleyen İlan", value: "2 başvuru", color: "text-amber-500", bg: "bg-amber-500/10", tab: "listings-hub", urgent: true },
  { icon: CreditCard, label: "Ödeme Bekleyen", value: "1 dosya", color: "text-green-500", bg: "bg-green-500/10", tab: "finance", urgent: false },
];

const DEMO_UPCOMING = [
  { time: "10:00", client: "Ayşe Kaya", type: "Ceza Hukuku", mode: "Video", date: "Bugün" },
  { time: "14:30", client: "Mehmet Demir", type: "Aile Hukuku", mode: "Ofis", date: "Bugün" },
  { time: "16:00", client: "Fatma Çelik", type: "İş Hukuku", mode: "Video", date: "Bugün" },
  { time: "09:00", client: "Ali Yıldız", type: "Ticaret Hukuku", mode: "Video", date: "Yarın" },
  { time: "11:30", client: "Zeynep Arslan", type: "Miras Hukuku", mode: "Ofis", date: "Yarın" },
];

const DEMO_MESSAGES = [
  { name: "Ayşe Kaya", msg: "Dava dosyası hakkında bilgi almak istiyorum.", time: "12 dk", unread: true },
  { name: "Mehmet Demir", msg: "Randevu saatini değiştirmek mümkün mü?", time: "1 sa", unread: true },
  { name: "Platform Bildirimi", msg: "Yeni bir dava ilanına teklif verebilirsiniz.", time: "3 sa", unread: false },
  { name: "Fatma Çelik", msg: "Belgeleri yükledim, incelemenizi bekliyorum.", time: "Dün", unread: false },
  { name: "Ali Yıldız", msg: "Teşekkür ederim, görüşmek üzere.", time: "Dün", unread: false },
];

const DEMO_CASES = [
  { title: "Kaya - Ticaret Hukuku Davası", client: "Ayşe Kaya", lastAction: "2 saat önce", status: "in_progress", statusLabel: "Devam Ediyor" },
  { title: "Demir - Boşanma Davası", client: "Mehmet Demir", lastAction: "1 gün önce", status: "waiting", statusLabel: "Cevap Bekleniyor" },
  { title: "Çelik - İşe İade Davası", client: "Fatma Çelik", lastAction: "3 gün önce", status: "in_progress", statusLabel: "Devam Ediyor" },
  { title: "Yıldız - Miras Davası", client: "Ali Yıldız", lastAction: "5 gün önce", status: "completed", statusLabel: "Tamamlandı" },
];

const statusColor = (s: string) => {
  if (s === "in_progress") return "bg-blue-500/10 text-blue-600 border-blue-200";
  if (s === "waiting") return "bg-amber-500/10 text-amber-600 border-amber-200";
  if (s === "completed") return "bg-green-500/10 text-green-600 border-green-200";
  return "bg-muted text-muted-foreground";
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 18, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 260, damping: 24 } } };
const slideUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 200, damping: 22 } } };

export const LawyerDashboardOverview = ({ lawyerData, displayStats, servicesCount, onTabChange }: OverviewProps) => {
  const { isTestMode } = useTestMode();
  const { user } = useAuth();

  const completionItems = [
    { label: "Profil fotoğrafı", done: !!lawyerData?.profile_image_url },
    { label: "Baro sicil no", done: !!lawyerData?.bar_registration_number },
    { label: "Uzmanlık alanları", done: !!(lawyerData?.specializations?.length) },
    { label: "Hizmetler eklendi", done: servicesCount > 0 },
    { label: "Müsaitlik takvimi", done: false },
    { label: "Zorunlu belgeler", done: false },
  ];
  const doneCount = completionItems.filter(i => i.done).length;
  const completionPct = isTestMode ? 67 : Math.round((doneCount / completionItems.length) * 100);

  const kpiCards = [
    { label: "Aktif Davalar", value: isTestMode ? "12" : String(displayStats.totalAppointments), icon: Gavel, color: "text-blue-500", bg: "bg-blue-500/10", delta: "+2 bu ay" },
    { label: "Toplam Müvekkil", value: isTestMode ? "34" : String(displayStats.completedAppointments), icon: Users, color: "text-purple-500", bg: "bg-purple-500/10", delta: "+5 bu ay" },
    { label: "Bekleyen Teklif", value: isTestMode ? "4" : String(displayStats.pendingAppointments), icon: FileText, color: "text-amber-500", bg: "bg-amber-500/10", delta: "2 acil" },
    { label: "Bu Ayki Gelir", value: `${displayStats.monthlyEarnings.toLocaleString('tr-TR')}₺`, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10", delta: displayStats.lastMonthEarnings ? `%${Math.abs(((displayStats.monthlyEarnings - displayStats.lastMonthEarnings) / (displayStats.lastMonthEarnings || 1)) * 100).toFixed(0)} ${displayStats.monthlyEarnings >= displayStats.lastMonthEarnings ? "↑" : "↓"}` : "İlk ay" },
    { label: "Ort. Puan", value: isTestMode ? "4.8" : "—", icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10", delta: "18 değerlendirme" },
    { label: "Profil Görüntülenme", value: isTestMode ? "247" : "—", icon: Eye, color: "text-cyan-500", bg: "bg-cyan-500/10", delta: "Son 30 gün" },
  ];

  return (
    <motion.div className="space-y-6" initial="hidden" animate="show" variants={container}>

      {/* 0. Bugün ne yapmam gerek? — Real-time aksiyon uyarıları */}
      <motion.div variants={slideUp}>
        <LawyerActionAlerts lawyerId={lawyerData?.id} onAction={onTabChange} />
      </motion.div>

      {/* 1. Günlük Aksiyon */}
      <motion.div variants={slideUp}>
        <div className="flex items-center gap-2 mb-3">
          <motion.div className="p-1.5 bg-primary/10 rounded-lg" whileHover={{ rotate: 15, scale: 1.1 }} transition={{ type: "spring", stiffness: 400 }}>
            <Zap className="w-4 h-4 text-primary" />
          </motion.div>
          <h2 className="text-base font-semibold">Bugün Yapılacaklar</h2>
          <Badge variant="destructive" className="text-[10px] h-5">2 acil</Badge>
        </div>
        <motion.div className="grid grid-cols-2 lg:grid-cols-4 gap-3" variants={container} initial="hidden" animate="show">
          {DEMO_TODAY_TASKS.map((task, i) => (
            <motion.button
              key={i}
              variants={item}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onTabChange(task.tab)}
              className="relative text-left p-4 rounded-xl border bg-card hover:shadow-md hover:border-primary/30 transition-colors group"
            >
              {task.urgent && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />
              )}
              <motion.div
                className={`w-9 h-9 rounded-lg ${task.bg} flex items-center justify-center mb-3`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <task.icon className={`w-4 h-4 ${task.color}`} />
              </motion.div>
              <p className="text-[11px] text-muted-foreground mb-0.5">{task.label}</p>
              <p className="font-semibold text-sm">{task.value}</p>
              <ChevronRight className="absolute bottom-3 right-3 w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
            </motion.button>
          ))}
        </motion.div>
      </motion.div>

      {/* 2. KPI Kartları */}
      <motion.div variants={slideUp}>
        <div className="flex items-center gap-2 mb-3">
          <motion.div className="p-1.5 bg-primary/10 rounded-lg" whileHover={{ rotate: -15, scale: 1.1 }}>
            <BarChart3 className="w-4 h-4 text-primary" />
          </motion.div>
          <h2 className="text-base font-semibold">Performans Özeti</h2>
        </div>
        <motion.div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3" variants={container} initial="hidden" animate="show">
          {kpiCards.map((card, i) => (
            <motion.div key={i} variants={item} whileHover={{ y: -3 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-3">
                  <motion.div
                    className={`w-7 h-7 rounded-lg ${card.bg} flex items-center justify-center mb-2`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.08, type: "spring", stiffness: 300 }}
                  >
                    <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
                  </motion.div>
                  <p className="text-[10px] text-muted-foreground">{card.label}</p>
                  <p className="text-lg font-bold leading-tight">{card.value}</p>
                  <p className="text-[10px] text-muted-foreground/70 mt-0.5">{card.delta}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* 3. Takvim + Mesajlar */}
      <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-4" variants={slideUp}>
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.2 }}>
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Yaklaşan Randevular</CardTitle>
              </div>
              <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("appointments-hub")}>
                Tümünü Gör <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {DEMO_UPCOMING.slice(0, 5).map((apt, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.06, type: "spring", stiffness: 200 }}
                  whileHover={{ x: 4, backgroundColor: "hsl(var(--muted) / 0.5)" }}
                  className="flex items-center gap-3 p-2.5 rounded-lg transition-colors"
                >
                  <div className={`text-center min-w-[40px] p-1.5 rounded-lg ${apt.date === "Bugün" ? "bg-primary/10" : "bg-muted"}`}>
                    <p className={`text-[10px] font-medium ${apt.date === "Bugün" ? "text-primary" : "text-muted-foreground"}`}>{apt.date}</p>
                    <p className={`text-xs font-bold ${apt.date === "Bugün" ? "text-primary" : ""}`}>{apt.time}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{apt.client}</p>
                    <p className="text-xs text-muted-foreground">{apt.type}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{apt.mode}</Badge>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.25 }}>
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Son Mesajlar</CardTitle>
                <Badge className="h-5 text-[10px] px-1.5">3 yeni</Badge>
              </div>
              <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("clients")}>
                Tümünü Gör <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {DEMO_MESSAGES.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.06, type: "spring", stiffness: 200 }}
                  whileHover={{ x: -4, backgroundColor: "hsl(var(--muted) / 0.5)" }}
                  className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors cursor-pointer ${msg.unread ? "bg-primary/5" : ""}`}
                  onClick={() => onTabChange("clients")}
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs font-semibold text-primary">{msg.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-medium truncate">{msg.name}</p>
                      {msg.unread && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.5 + i * 0.1 }} className="w-1.5 h-1.5 bg-primary rounded-full shrink-0" />}
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate">{msg.msg}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">{msg.time}</span>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* 4. Davalar + Finans */}
      <motion.div className="grid grid-cols-1 lg:grid-cols-2 gap-4" variants={slideUp}>
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", delay: 0.35 }}>
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Gavel className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Aktif Davalar</CardTitle>
              </div>
              <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("cases-hub")}>
                Tümünü Gör <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {DEMO_CASES.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.07, type: "spring", stiffness: 220 }}
                  whileHover={{ scale: 1.01, x: 3 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => onTabChange("cases-hub")}
                >
                  <motion.div
                    className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0"
                    whileHover={{ rotate: 10 }}
                  >
                    <Briefcase className="w-3.5 h-3.5 text-primary" />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{c.title}</p>
                    <p className="text-[11px] text-muted-foreground">{c.client} · {c.lastAction}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium shrink-0 ${statusColor(c.status)}`}>
                    {c.statusLabel}
                  </span>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", delay: 0.4 }}>
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Finans Özeti</CardTitle>
              </div>
              <Button variant="ghost" size="sm" className="text-xs h-7 text-primary" onClick={() => onTabChange("finance")}>
                Detaylar <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Bu Ay", value: `${displayStats.monthlyEarnings.toLocaleString('tr-TR')}₺`, color: "text-green-600", bg: "bg-green-500/10" },
                  { label: "Bekleyen", value: isTestMode ? "1.200₺" : "—", color: "text-amber-600", bg: "bg-amber-500/10" },
                  { label: "Net Kazanç", value: `${displayStats.netEarnings.toLocaleString('tr-TR')}₺`, color: "text-blue-600", bg: "bg-blue-500/10" },
                ].map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.08, type: "spring" }}
                    className={`p-3 ${f.bg} rounded-xl text-center`}
                  >
                    <p className="text-[10px] text-muted-foreground mb-1">{f.label}</p>
                    <p className={`text-sm font-bold ${f.color}`}>{f.value}</p>
                  </motion.div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Platform kesintisi (%15)</span>
                  <span className="font-medium text-destructive">-{displayStats.platformFee.toLocaleString('tr-TR')}₺</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Son ödeme</span>
                  <span className="font-medium text-green-600">{isTestMode ? "3.400₺ (28 Şub)" : "—"}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Geçen ay</span>
                  <span className="font-medium">{displayStats.lastMonthEarnings.toLocaleString('tr-TR')}₺</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* 5. Profil Güç Skoru */}
      <motion.div variants={slideUp}>
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>
                  <Award className="w-4 h-4 text-primary" />
                </motion.div>
                <CardTitle className="text-sm font-semibold">Profil Güç Skoru</CardTitle>
                <Badge variant="secondary" className="text-[10px]">Marketplace</Badge>
              </div>
              <Button variant="outline" size="sm" className="text-xs h-7 border-primary/30 text-primary" onClick={() => onTabChange("profile")}>
                Profili Düzenle
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative w-16 h-16 shrink-0">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
                  <motion.circle
                    cx="32" cy="32" r="28" fill="none" stroke="hsl(var(--primary))" strokeWidth="6"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: "0 175.9" }}
                    animate={{ strokeDasharray: `${(completionPct / 100) * 175.9} 175.9` }}
                    transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{completionPct}%</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium mb-1">
                  {completionPct < 50 ? "Profiliniz eksik — müvekkil kaybediyorsunuz!" :
                   completionPct < 80 ? "İyi gidiyorsunuz, birkaç adım kaldı" :
                   "Mükemmel! Profiliniz tam güçte"}
                </p>
                <p className="text-xs text-muted-foreground">Profil tamamlanma oranı arttıkça daha fazla müvekkile ulaşırsınız.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {completionItems.map((ci, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.07, type: "spring" }}
                  className={`flex items-center gap-2 text-xs p-2 rounded-lg ${ci.done ? "text-green-600 bg-green-500/10" : "text-muted-foreground bg-muted/50"}`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${ci.done ? "text-green-500" : "text-muted-foreground/30"}`} />
                  <span className="truncate">{ci.label}</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

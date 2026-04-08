import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTestMode, MOCK_LAWYER_APPOINTMENTS, MOCK_CASE_FILES } from "@/contexts/TestModeContext";
import { FlaskConical, Calendar, CreditCard, FileText, ArrowRight, ShieldCheck, Clock, CheckCircle, XCircle } from "lucide-react";
import { format, addDays } from "date-fns";
import { tr } from "date-fns/locale";

const MOCK_ESCROW_TRANSACTIONS = [
  {
    id: "esc-1",
    clientName: "Müvekkil Ahmet (Demo)",
    amount: 2500,
    status: "held" as const,
    type: "Danışmanlık Ücreti",
    createdAt: new Date().toISOString(),
    appointmentDate: format(addDays(new Date(), 1), "dd MMM yyyy", { locale: tr }),
  },
  {
    id: "esc-2",
    clientName: "Müvekkil Fatma (Demo)",
    amount: 3500,
    status: "released" as const,
    type: "Dava Takip Ücreti",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    appointmentDate: format(new Date(), "dd MMM yyyy", { locale: tr }),
  },
  {
    id: "esc-3",
    clientName: "Müvekkil Can (Demo)",
    amount: 2000,
    status: "released" as const,
    type: "Danışmanlık Ücreti",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    appointmentDate: format(addDays(new Date(), -2), "dd MMM yyyy", { locale: tr }),
  },
  {
    id: "esc-4",
    clientName: "Müvekkil Zeynep (Demo)",
    amount: 4200,
    status: "pending" as const,
    type: "Arabuluculuk Ücreti",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    appointmentDate: format(addDays(new Date(), 3), "dd MMM yyyy", { locale: tr }),
  },
];

const statusConfig = {
  held: { label: "Emanette", color: "bg-yellow-500", icon: Clock },
  released: { label: "Serbest Bırakıldı", color: "bg-green-500", icon: CheckCircle },
  pending: { label: "Beklemede", color: "bg-blue-500", icon: Clock },
  refunded: { label: "İade Edildi", color: "bg-red-500", icon: XCircle },
};

const LawyerDemoPreview = () => {
  const { isTestMode } = useTestMode();

  if (!isTestMode) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <FlaskConical className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Demo Modu Kapalı</h3>
          <p className="text-muted-foreground">
            Demo önizleme verilerini görmek için Test Modu'nu açın.
          </p>
        </CardContent>
      </Card>
    );
  }

  const upcomingAppointments = MOCK_LAWYER_APPOINTMENTS.filter(a => a.status !== "completed");
  const totalEscrow = MOCK_ESCROW_TRANSACTIONS.filter(t => t.status === "held").reduce((s, t) => s + t.amount, 0);
  const totalReleased = MOCK_ESCROW_TRANSACTIONS.filter(t => t.status === "released").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Demo Notice */}
      <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
        <div className="flex items-center gap-3">
          <FlaskConical className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="font-medium text-amber-700 dark:text-amber-400">Demo Modu Aktif — Sentetik Veri</p>
            <p className="text-xs text-amber-600/80 dark:text-amber-400/70 mt-0.5">
              Bu bölümdeki tüm veriler test amaçlıdır. Gerçek işlem yapılmaz, gerçek veri gösterilmez.
            </p>
          </div>
        </div>
      </div>

      {/* Escrow Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-500/10">
                <ShieldCheck className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Emanetteki Tutar</p>
                <p className="text-lg font-bold">{totalEscrow.toLocaleString("tr-TR")} ₺</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CreditCard className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Serbest Bırakılan</p>
                <p className="text-lg font-bold">{totalReleased.toLocaleString("tr-TR")} ₺</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Calendar className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Yaklaşan Randevu</p>
                <p className="text-lg font-bold">{upcomingAppointments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Escrow Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Escrow İşlemleri
            <span className="text-xs font-normal text-amber-500">(Demo)</span>
          </CardTitle>
          <CardDescription>Emanet ödeme akışını test edin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {MOCK_ESCROW_TRANSACTIONS.map((tx) => {
            const cfg = statusConfig[tx.status];
            const StatusIcon = cfg.icon;
            return (
              <div key={tx.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className={`p-1.5 rounded-full ${cfg.color}/10`}>
                    <StatusIcon className={`w-4 h-4 ${cfg.color === "bg-green-500" ? "text-green-500" : cfg.color === "bg-yellow-500" ? "text-yellow-500" : cfg.color === "bg-blue-500" ? "text-blue-500" : "text-red-500"}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{tx.clientName}</p>
                    <p className="text-xs text-muted-foreground">{tx.type} · {tx.appointmentDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-semibold text-sm">{tx.amount.toLocaleString("tr-TR")} ₺</span>
                  <Badge variant="outline" className={`text-[10px] ${
                    tx.status === "held" ? "border-yellow-500/30 text-yellow-600 dark:text-yellow-400" :
                    tx.status === "released" ? "border-green-500/30 text-green-600 dark:text-green-400" :
                    "border-blue-500/30 text-blue-600 dark:text-blue-400"
                  }`}>
                    {cfg.label}
                  </Badge>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Upcoming Demo Cases */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Yaklaşan Demo Davalar
            <span className="text-xs font-normal text-amber-500">(Demo)</span>
          </CardTitle>
          <CardDescription>Aktif dava dosyalarını önizleyin</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {MOCK_CASE_FILES.map((cf) => (
            <div key={cf.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{cf.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-[10px]">{cf.case_type}</Badge>
                  <span className="text-xs text-muted-foreground">{cf.clients.name}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">İlerleme</p>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${cf.progress_percentage}%` }} />
                    </div>
                    <span className="text-xs font-medium">%{cf.progress_percentage}</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="h-8 px-2">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Upcoming Appointments Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Yaklaşan Randevular
            <span className="text-xs font-normal text-amber-500">(Demo)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingAppointments.map((apt) => (
            <div key={apt.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium text-sm">{apt.clients.name}</p>
                <p className="text-xs text-muted-foreground">
                  {apt.appointment_date} · {apt.start_time}-{apt.end_time} · {apt.consultation_type === "online" ? "Online" : "Ofis"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{(apt.lawyer_net_amount || apt.grand_total || 0).toLocaleString("tr-TR")} ₺</span>
                <Badge variant={apt.status === "confirmed" ? "default" : "outline"} className="text-[10px]">
                  {apt.status === "confirmed" ? "Onaylı" : "Bekliyor"}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerDemoPreview;

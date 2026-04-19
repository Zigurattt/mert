import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Wallet, ArrowRight, Landmark, Clock, CheckCircle2 } from "lucide-react";

export const PaymentFlowInfo = () => {
  const steps = [
    {
      icon: Wallet,
      title: "1. Müvekkil Öder",
      desc: "Para Avukatımdan Güvenli Havuzu'na (escrow) girer — size doğrudan geçmez.",
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/30",
    },
    {
      icon: CheckCircle2,
      title: "2. Aşama Tamamlanır",
      desc: "İlgili dava aşamasını 'tamamlandı' işaretlersiniz. Taksit aktarılabilir hale gelir.",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
    },
    {
      icon: Clock,
      title: "3. 48 Saat İtiraz Süresi",
      desc: "Müvekkil itiraz etmezse, taksit otomatik olarak serbest kalır.",
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/30",
    },
    {
      icon: Landmark,
      title: "4. IBAN'a Aktarım",
      desc: "Net tutar (yazılım ve güvenli ödeme hizmet bedeli düşülmüş) finansal profilinizdeki IBAN'a yatırılır.",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
    },
  ];

  return (
    <Card className="bg-gradient-to-br from-primary/5 via-card/60 to-card/60 backdrop-blur-sm border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ShieldCheck className="w-4 h-4 text-primary" />
          Para Akışı — Bu Taksit Nasıl Size Ulaşır?
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Avukatımdan'ın güvenli emanet (escrow) sistemi sayesinde, müvekkil ödese bile
          para iş tamamlanmadan size aktarılmaz. Bu, hem müvekkili hem sizi korur.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="relative">
                <div
                  className={`rounded-lg border ${s.border} ${s.bg} p-3 h-full`}
                >
                  <div className={`flex items-center gap-2 mb-1.5 ${s.color}`}>
                    <Icon className="w-4 h-4" />
                    <p className="text-xs font-semibold">{s.title}</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {s.desc}
                  </p>
                </div>
                {i < steps.length - 1 && (
                  <ArrowRight className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 z-10" />
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-start gap-2 text-[11px] text-muted-foreground bg-muted/30 rounded-md p-2">
          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
          <p>
            <strong className="text-foreground">Yazılım Lisans ve Sistem İşletim Bedeli:</strong> Platform,
            her taksitte avukattan %5 "Yazılım Lisans ve Altyapı Kullanım Bedeli" keser; müvekkilden ayrıca
            %5 "Sistem İşletim ve Arşivleme Hizmet Bedeli" tahsil eder. Bu bedeller iş getirme veya aracılık
            komisyonu değildir; SaaS yazılım lisans ve dijital altyapı kullanım karşılığıdır.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

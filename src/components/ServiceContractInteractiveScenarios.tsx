import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Handshake,
  UserX,
  Scale,
  Gavel,
  CheckCircle2,
  Clock,
  RefreshCw,
  FileCheck,
  Sparkles,
  Lock,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ScenarioKey =
  | "agreement"
  | "lawyer_cancel"
  | "client_cancel"
  | "dispute"
  | "in_progress";

interface Scenario {
  key: ScenarioKey;
  label: string;
  shortLabel: string;
  icon: typeof Shield;
  color: string;
  bgGradient: string;
  borderColor: string;
  iconBg: string;
  outcome: string;
  details: { icon: typeof Shield; title: string; desc: string }[];
  protection: string;
}

const scenarios: Scenario[] = [
  {
    key: "in_progress",
    label: "Avukat Yanıtı Bekleniyor",
    shortLabel: "Beklemede",
    icon: Clock,
    color: "text-amber-400",
    bgGradient: "from-amber-500/15 via-amber-500/5 to-transparent",
    borderColor: "border-amber-500/40",
    iconBg: "bg-amber-500/20",
    emoji: "",
    outcome: "%100 İade Garantisi",
    details: [
      {
        icon: Shield,
        title: "Paranız Emanette",
        desc: "Ödediğiniz tutar avukata gitmez, Platform emanet hesabında bekler.",
      },
      {
        icon: RefreshCw,
        title: "İstediğiniz Zaman İptal",
        desc: "48 saat sonra avukat yanıt vermezse otomatik %100 iade alırsınız.",
      },
      {
        icon: CheckCircle2,
        title: "Risk Yok",
        desc: "Henüz hizmet başlamadığı için tek kuruş kesinti yapılmaz.",
      },
    ],
    protection: "Paranız %100 güvende, dilediğiniz an iade alabilirsiniz.",
  },
  {
    key: "agreement",
    label: "Anlaşma Sağlandı 🎉",
    shortLabel: "Anlaşma ✓",
    icon: Handshake,
    color: "text-emerald-400",
    bgGradient: "from-emerald-500/20 via-emerald-500/5 to-transparent",
    borderColor: "border-emerald-500/40",
    iconBg: "bg-emerald-500/20",
    emoji: "🤝",
    outcome: "Ön Görüşme Bedeli Mahsup Edilir",
    details: [
      {
        icon: Sparkles,
        title: "Çift Ödeme Yapmazsınız",
        desc: "Ödediğiniz ön görüşme tutarı, avukatın toplam hizmet bedelinden direkt eksiltilir.",
      },
      {
        icon: Shield,
        title: "Avukatın Geliri Sabit",
        desc: "Bu mahsup avukatın gelirinden düşmez — avukat yine talep ettiği ücretin tamamını alır.",
      },
      {
        icon: ArrowRight,
        title: "Esnek Ödeme Seçenekleri",
        desc: "Kalan tutarı kredi kartı taksiti, EFT veya kısmi ödeme ile rahatça ödeyebilirsiniz.",
      },
    ],
    protection: "Hiç bir tutarı iki kez ödemezsiniz. Tam şeffaflık.",
  },
  {
    key: "lawyer_cancel",
    label: "Avukat İptal Etti",
    shortLabel: "Avukat İptal",
    icon: UserX,
    color: "text-blue-400",
    bgGradient: "from-blue-500/15 via-blue-500/5 to-transparent",
    borderColor: "border-blue-500/40",
    iconBg: "bg-blue-500/20",
    emoji: "↩️",
    outcome: "Ön Görüşme Payı Tam İade",
    details: [
      {
        icon: RefreshCw,
        title: "Avukat Payı Geri Sizde",
        desc: "Avukata ayrılmış olan ön görüşme payının tamamı bakiyenize iade edilir.",
      },
      {
        icon: Shield,
        title: "Otomatik Süreç",
        desc: "İade işlemi 48 saat içinde, sizin herhangi bir işlem yapmanıza gerek kalmadan başlatılır.",
      },
      {
        icon: Lock,
        title: "Sistem & Banka Payı",
        desc: "499 TL sistem ücreti ve banka komisyonu iade edilmez (altyapı maliyeti).",
      },
    ],
    protection: "Avukat sizi yarı yolda bıraktıysa, paranız hemen geri döner.",
  },
  {
    key: "client_cancel",
    label: "Müvekkil İptal Etti",
    shortLabel: "Müvekkil İptal",
    icon: Scale,
    color: "text-orange-400",
    bgGradient: "from-orange-500/15 via-orange-500/5 to-transparent",
    borderColor: "border-orange-500/40",
    iconBg: "bg-orange-500/20",
    emoji: "⚖️",
    outcome: "Avukata Danışmanlık Ücreti",
    details: [
      {
        icon: Scale,
        title: "Avukatın Emeği Korunur",
        desc: 'Ön görüşme payı, avukatın ayırdığı 1 saatlik emek karşılığı "hukuki danışmanlık ücreti" olarak avukata ödenir.',
      },
      {
        icon: FileCheck,
        title: "Şeffaf ve Adil",
        desc: "Avukat boşuna mesai harcamamış olur, siz de aldığınız hukuki görüşten faydalanmış olursunuz.",
      },
      {
        icon: Shield,
        title: "Geri Kalan Tutarlar",
        desc: "Kalan ödeme planınız iptal edilir, ileride başka bir avukatla yeniden başvurabilirsiniz.",
      },
    ],
    protection: "Hem avukatın emeği hem sizin haklarınız güvence altında.",
  },
  {
    key: "dispute",
    label: "Anlaşmazlık Çıktı",
    shortLabel: "Uyuşmazlık",
    icon: Gavel,
    color: "text-purple-400",
    bgGradient: "from-purple-500/15 via-purple-500/5 to-transparent",
    borderColor: "border-purple-500/40",
    iconBg: "bg-purple-500/20",
    emoji: "🛡️",
    outcome: "Platform Arabuluculuğu Devrede",
    details: [
      {
        icon: Gavel,
        title: "Ücretsiz Arabuluculuk",
        desc: "Platform uzman ekibi her iki tarafı dinler, delilleri inceler ve adil bir karar verir.",
      },
      {
        icon: Lock,
        title: "Para Hâlâ Emanette",
        desc: "Uyuşmazlık çözülene kadar ödediğiniz tutar avukata aktarılmaz, Platform hesabında bekler.",
      },
      {
        icon: Shield,
        title: "Tüketici Hakem Heyeti",
        desc: "Çözüm bulunamazsa Tüketici Hakem Heyetine başvurma hakkınız saklıdır.",
      },
    ],
    protection: "Yalnız değilsiniz — Platform yanınızda, paranız emanette.",
  },
];

export const ServiceContractInteractiveScenarios = () => {
  const [active, setActive] = useState<ScenarioKey>("agreement");
  const current = scenarios.find((s) => s.key === active)!;

  return (
    <div className="rounded-xl border border-border bg-gradient-to-br from-card to-card/50 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-4 w-4 text-primary animate-pulse" />
          <h3 className="text-sm font-semibold text-foreground">
            Senaryo Seçici — Haklarınızı Görün
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Ön görüşme sonrası farklı durumları seçin, ne olacağını canlı görün.
        </p>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="px-3 pt-3 pb-2 flex flex-wrap gap-1.5">
        {scenarios.map((s) => {
          const isActive = s.key === active;
          const Icon = s.icon;
          return (
            <motion.button
              key={s.key}
              onClick={() => setActive(s.key)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className={cn(
                "relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                "border",
                isActive
                  ? cn("text-foreground", s.borderColor, s.iconBg)
                  : "border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/60"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeScenarioGlow"
                  className={cn(
                    "absolute inset-0 rounded-full opacity-60 blur-md -z-10",
                    s.iconBg
                  )}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className={cn("h-3.5 w-3.5", isActive && s.color)} />
              <span>{s.shortLabel}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Animated Scenario Body */}
      <div className="relative min-h-[280px] p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className={cn(
              "relative rounded-xl border p-4 bg-gradient-to-br",
              current.bgGradient,
              current.borderColor
            )}
          >
            {/* Outcome banner */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
              className="flex items-center gap-3 mb-4"
            >
              <div
                className={cn(
                  "h-12 w-12 rounded-full flex items-center justify-center shadow-lg",
                  current.iconBg
                )}
              >
                <current.icon className={cn("h-6 w-6", current.color)} />
              </div>
              <div className="flex-1">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  Sonuç
                </div>
                <div className={cn("text-base font-bold", current.color)}>
                  {current.outcome}
                </div>
              </div>
            </motion.div>

            {/* Details list with staggered fade */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: { staggerChildren: 0.08, delayChildren: 0.25 },
                },
              }}
              className="space-y-2"
            >
              {current.details.map((d, i) => {
                const DIcon = d.icon;
                return (
                  <motion.div
                    key={i}
                    variants={{
                      hidden: { opacity: 0, x: -10 },
                      visible: {
                        opacity: 1,
                        x: 0,
                        transition: { duration: 0.3 },
                      },
                    }}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-card/60 backdrop-blur-sm border border-border/50"
                  >
                    <div
                      className={cn(
                        "h-7 w-7 rounded-md flex items-center justify-center shrink-0",
                        current.iconBg
                      )}
                    >
                      <DIcon className={cn("h-3.5 w-3.5", current.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-foreground mb-0.5">
                        {d.title}
                      </div>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        {d.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Protection footer */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.4 }}
              className={cn(
                "mt-4 flex items-center gap-2 px-3 py-2 rounded-lg border bg-background/40",
                current.borderColor
              )}
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Shield className={cn("h-4 w-4", current.color)} />
              </motion.div>
              <span className="text-[11px] font-medium text-foreground">
                {current.protection}
              </span>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom dual-protection badge */}
      <div className="px-4 py-3 border-t border-border bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
        <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <Lock className="h-3 w-3 text-primary" />
          <span>
            Her senaryoda <strong className="text-foreground">para emanette</strong>, hem siz hem avukat aynı anda korunur.
          </span>
        </div>
      </div>
    </div>
  );
};

export default ServiceContractInteractiveScenarios;

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  Cell,
} from "recharts";
import {
  Scale, Video, FileText, CreditCard, Search, Users,
  MessageSquare, ShieldCheck, BarChart3, Gavel, Bell,
  ArrowRight, Sparkles, CheckCircle2, Clock, Lock,
  ChevronRight, ChevronDown, Star, TrendingUp, Briefcase, Eye,
  Calendar, Filter, DollarSign, Upload, Wallet, Banknote, Receipt,
  Building2, ArrowDownUp, ListChecks, BookOpen, Circle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import {
  CASE_TYPES,
  CASE_SUBTYPES,
  getWorkflowForCase,
  getCaseTypeLabel,
  getCaseSubtypeLabel,
} from "@/constants/caseWorkflows";

// Hukuk alanı → kaynak mevzuat eşlemesi (checklist'lerin dayandığı kanunlar)
const CASE_TYPE_LEGAL_SOURCE: Record<string, { code: string; label: string }> = {
  civil_case: { code: "HMK", label: "Hukuk Muhakemeleri Kanunu (6100 s.k.)" },
  execution: { code: "İİK", label: "İcra ve İflas Kanunu (2004 s.k.)" },
  criminal: { code: "CMK", label: "Ceza Muhakemesi Kanunu (5271 s.k.)" },
  administrative: { code: "İYUK", label: "İdari Yargılama Usulü Kanunu (2577 s.k.)" },
  mediation: { code: "HUAK", label: "Hukuk Uyuşmazlıklarında Arabuluculuk K. (6325 s.k.)" },
  reconciliation: { code: "CMK m.253-255", label: "Uzlaştırma Hükümleri (CMK)" },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } }
};

// Mock UI Components for visual showcase
const MockDashboardCard = ({ title, value, trend, icon: Icon, color }: any) => (
  <motion.div
    whileHover={{ y: -4, scale: 1.02 }}
    className="bg-card/80  border border-border/30 rounded-xl p-4 flex items-center gap-3"
  >
    <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div className="flex-1">
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className="text-lg font-bold text-foreground">{value}</p>
    </div>
    {trend && (
      <span className="text-xs text-emerald-400 flex items-center gap-0.5">
        <TrendingUp className="w-3 h-3" /> {trend}
      </span>
    )}
  </motion.div>
);

const MockCaseCard = ({ title, status, statusColor, amount, date }: any) => (
  <motion.div
    whileHover={{ x: 4 }}
    className="bg-card/60  border border-border/20 rounded-lg p-3 flex items-center gap-3"
  >
    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
      <Gavel className="w-4 h-4 text-primary" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-foreground truncate">{title}</p>
      <p className="text-xs text-muted-foreground">{date}</p>
    </div>
    <div className="text-right">
      <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColor}`}>{status}</span>
      <p className="text-xs font-semibold text-foreground mt-1">{amount}</p>
    </div>
  </motion.div>
);

const PAYMENT_TIMELINE_DATA = [
  { label: "Depozito Ödendi", done: true, amount: 2500 },
  { label: "Dilekçe Aşaması", done: true, amount: 5000 },
  { label: "Bilirkişi Raporu", done: false, amount: 3500, active: true },
  { label: "Duruşma Ücreti", done: false, amount: 4000 },
];

const formatTRY = (n: number) => `₺${n.toLocaleString("tr-TR")}`;

const MockPaymentTimeline = () => {
  const total = PAYMENT_TIMELINE_DATA.reduce((s, x) => s + x.amount, 0);
  let running = 0;
  const cumulative = PAYMENT_TIMELINE_DATA.map((s) => {
    running += s.amount;
    return { ...s, cum: running, pct: (running / total) * 100 };
  });
  const paid = PAYMENT_TIMELINE_DATA.filter((s) => s.done).reduce((a, b) => a + b.amount, 0);
  const maxAmount = Math.max(...PAYMENT_TIMELINE_DATA.map((d) => d.amount));

  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const handlePointerMove = (clientX: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    const idx = Math.min(
      cumulative.length - 1,
      Math.max(0, Math.round(ratio * (cumulative.length - 1)))
    );
    setHoverIdx(idx);
  };

  return (
    <div className="space-y-3">
      {/* Tablo / Liste */}
      <div className="space-y-2">
        {PAYMENT_TIMELINE_DATA.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            viewport={{ once: true }}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
              hoverIdx === i
                ? "bg-primary/15 border border-primary/40 ring-1 ring-primary/30"
                : step.active
                ? "bg-primary/10 border border-primary/30"
                : "border border-transparent"
            }`}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${step.done ? "bg-emerald-500" : step.active ? "bg-primary animate-pulse" : "bg-muted"}`}>
              {step.done ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> : <Clock className="w-3 h-3 text-white" />}
            </div>
            <span className={`text-xs flex-1 ${step.done ? "text-muted-foreground line-through" : "text-foreground"}`}>{step.label}</span>
            <span className="text-xs font-semibold text-foreground">{formatTRY(step.amount)}</span>
          </motion.div>
        ))}
      </div>

      {/* Kümülatif Grafik */}
      <div className="rounded-lg border border-border/30 bg-card/40 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold text-foreground flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-primary" /> Kümülatif Ödeme
          </p>
          <p className="text-[10px] text-muted-foreground">
            <span className="text-emerald-400 font-semibold">{formatTRY(paid)}</span> / {formatTRY(total)}
          </p>
        </div>

        {/* İnteraktif SVG: sütunlar + alan + çizgi */}
        <div
          className="relative h-28 w-full select-none touch-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 100 50"
            preserveAspectRatio="none"
            className="w-full h-full cursor-crosshair"
            onMouseMove={(e) => handlePointerMove(e.clientX)}
            onTouchStart={(e) => handlePointerMove(e.touches[0].clientX)}
            onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
            onTouchEnd={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="cumFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.4" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.6" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Grid çizgileri */}
            {[0, 25, 50, 75, 100].map((y) => (
              <line key={y} x1="0" y1={50 - (y / 100) * 50} x2="100" y2={50 - (y / 100) * 50} stroke="hsl(var(--border))" strokeWidth="0.2" strokeDasharray="1,1" opacity="0.4" />
            ))}

            {/* Sütun barları (her adımın kendi tutarı) */}
            {cumulative.map((d, i) => {
              const slot = 100 / cumulative.length;
              const barW = slot * 0.55;
              const barX = i * slot + (slot - barW) / 2;
              const barH = (d.amount / maxAmount) * 50;
              const isActive = hoverIdx === i;
              const fillColor = d.done
                ? "hsl(142 71% 45%)"
                : d.active
                ? "hsl(var(--primary))"
                : "hsl(var(--muted-foreground))";
              return (
                <motion.rect
                  key={`bar-${i}`}
                  initial={{ height: 0, y: 50 }}
                  whileInView={{ height: barH, y: 50 - barH }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.6, ease: "easeOut" }}
                  x={barX}
                  width={barW}
                  rx={0.6}
                  fill={isActive ? fillColor : "url(#barFill)"}
                  opacity={isActive ? 0.95 : 0.7}
                  style={{ transition: "opacity 0.2s, fill 0.2s" }}
                />
              );
            })}

            {/* Kümülatif alan dolgusu */}
            <motion.path
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              d={`M 0 50 ${cumulative.map((d, i) => `L ${(i / (cumulative.length - 1)) * 100} ${50 - (d.pct / 100) * 50}`).join(" ")} L 100 50 Z`}
              fill="url(#cumFill)"
            />
            {/* Kümülatif çizgi */}
            <motion.polyline
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              points={cumulative.map((d, i) => `${(i / (cumulative.length - 1)) * 100},${50 - (d.pct / 100) * 50}`).join(" ")}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="0.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {/* Noktalar */}
            {cumulative.map((d, i) => (
              <motion.circle
                key={`dot-${i}`}
                initial={{ r: 0 }}
                whileInView={{ r: hoverIdx === i ? 2 : 1.2 }}
                animate={{ r: hoverIdx === i ? 2.2 : 1.2 }}
                viewport={{ once: true }}
                transition={{ duration: 0.2 }}
                cx={(i / (cumulative.length - 1)) * 100}
                cy={50 - (d.pct / 100) * 50}
                fill={d.done ? "hsl(142 71% 45%)" : d.active ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"}
                stroke="hsl(var(--background))"
                strokeWidth={hoverIdx === i ? 0.5 : 0}
              />
            ))}

            {/* Hover dikey çizgi */}
            {hoverIdx !== null && (
              <line
                x1={(hoverIdx / (cumulative.length - 1)) * 100}
                y1={0}
                x2={(hoverIdx / (cumulative.length - 1)) * 100}
                y2={50}
                stroke="hsl(var(--primary))"
                strokeWidth="0.3"
                strokeDasharray="1,1"
                opacity="0.6"
              />
            )}
          </svg>

          {/* Tooltip */}
          <AnimatePresence>
            {hoverIdx !== null && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  left: `${(hoverIdx / (cumulative.length - 1)) * 100}%`,
                  transform: `translateX(${hoverIdx === 0 ? "0" : hoverIdx === cumulative.length - 1 ? "-100%" : "-50%"})`,
                }}
                className="absolute top-0 z-10 pointer-events-none bg-card border border-primary/40 rounded-md px-2 py-1.5 shadow-lg shadow-primary/20 min-w-[110px]"
              >
                <p className="text-[9px] font-semibold text-foreground truncate">
                  {cumulative[hoverIdx].label}
                </p>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className="text-[8px] text-muted-foreground">Adım:</span>
                  <span className="text-[9px] font-semibold text-foreground">
                    {formatTRY(cumulative[hoverIdx].amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[8px] text-muted-foreground">Toplam:</span>
                  <span className="text-[9px] font-semibold text-primary">
                    {formatTRY(cumulative[hoverIdx].cum)}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Etiketler */}
        <div className="grid grid-cols-4 gap-1">
          {cumulative.map((d, i) => (
            <div
              key={i}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className={`text-center p-1 rounded cursor-pointer transition-colors ${
                hoverIdx === i ? "bg-primary/10" : ""
              }`}
            >
              <p className="text-[8px] text-muted-foreground truncate" title={d.label}>{d.label.split(" ")[0]}</p>
              <p className={`text-[9px] font-semibold ${d.done ? "text-emerald-400" : d.active ? "text-primary" : "text-foreground"}`}>
                {formatTRY(d.cum)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const MockVideoCall = () => (
  <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 aspect-video">
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center"
      >
        <Video className="w-8 h-8 text-primary" />
      </motion.div>
    </div>
    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        <div className="w-6 h-6 rounded-full bg-emerald-500/30 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <span className="text-[10px] text-white/70">Güvenli Görüşme</span>
      </div>
      <div className="flex items-center gap-1">
        <Lock className="w-3 h-3 text-emerald-400" />
        <span className="text-[10px] text-emerald-400">E2E Şifreli</span>
      </div>
    </div>
    <div className="absolute top-2 right-2 w-16 h-12 rounded-lg bg-slate-700/60 border border-white/10 flex items-center justify-center">
      <Users className="w-4 h-4 text-white/50" />
    </div>
  </div>
);

const MockNotification = ({ icon: Icon, text, time, color }: any) => (
  <motion.div
    initial={{ opacity: 0, x: 30 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    whileHover={{ x: -4 }}
    className="flex items-center gap-3 p-2.5 rounded-lg bg-card/50 border border-border/20"
  >
    <div className={`w-7 h-7 rounded-full ${color} flex items-center justify-center`}>
      <Icon className="w-3.5 h-3.5 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-foreground truncate">{text}</p>
      <p className="text-[10px] text-muted-foreground">{time}</p>
    </div>
  </motion.div>
);

// Expandable feature card content — each has a unique animation style

const LawyerDashboardPreview = () => (
  <div className="space-y-3 pt-3">
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
      className="grid grid-cols-2 gap-2"
    >
      <MockDashboardCard title="Aktif Davalar" value="12" trend="+3" icon={Gavel} color="bg-primary" />
      <MockDashboardCard title="Bu Ay Gelir" value="₺47.500" trend="+18%" icon={CreditCard} color="bg-emerald-600" />
    </motion.div>
    <motion.div
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.4 }}
      className="flex items-center gap-2 p-2 rounded-lg bg-card/50 border border-border/20"
    >
      <Calendar className="w-4 h-4 text-primary" />
      <div className="flex-1">
        <p className="text-[10px] text-foreground">Bugün 3 randevu</p>
        <p className="text-[10px] text-muted-foreground">Sonraki: 14:30 - Aile Hukuku</p>
      </div>
      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
    </motion.div>
  </div>
);

const LawyerPaymentPreview = () => (
  <div className="pt-3 space-y-2">
    {[
      { label: "Depozito Ödendi", done: true, amount: "₺2.500" },
      { label: "Dilekçe Aşaması", done: true, amount: "₺5.000" },
      { label: "Bilirkişi Raporu", done: false, amount: "₺3.500", active: true },
      { label: "Duruşma Ücreti", done: false, amount: "₺4.000" },
    ].map((step, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, x: -30, rotateY: -15 }}
        animate={{ opacity: 1, x: 0, rotateY: 0 }}
        transition={{ delay: i * 0.12, duration: 0.5, type: "spring", stiffness: 120 }}
        className={`flex items-center gap-3 p-2 rounded-lg ${step.active ? "bg-primary/10 border border-primary/30" : ""}`}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: i * 0.12 + 0.2, type: "spring", stiffness: 300, damping: 15 }}
          className={`w-6 h-6 rounded-full flex items-center justify-center ${step.done ? "bg-emerald-500" : step.active ? "bg-primary animate-pulse" : "bg-muted"}`}
        >
          {step.done ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> : <Clock className="w-3 h-3 text-white" />}
        </motion.div>
        <span className={`text-xs flex-1 ${step.done ? "text-muted-foreground line-through" : "text-foreground"}`}>{step.label}</span>
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.12 + 0.3 }}
          className="text-xs font-semibold text-foreground"
        >{step.amount}</motion.span>
      </motion.div>
    ))}
  </div>
);

const LawyerVideoPreview = () => (
  <motion.div
    initial={{ scale: 0.7, opacity: 0, borderRadius: 40 }}
    animate={{ scale: 1, opacity: 1, borderRadius: 12 }}
    transition={{ duration: 0.6, type: "spring", stiffness: 150 }}
    className="pt-3"
  >
    <MockVideoCall />
  </motion.div>
);

const LawyerFilePreview = () => (
  <div className="space-y-2 pt-3">
    {[
      { name: "dilekce_v3.pdf", size: "245 KB", status: "Onaylandı", color: "text-emerald-400" },
      { name: "bilirkisi_raporu.pdf", size: "1.2 MB", status: "İnceleniyor", color: "text-amber-400" },
      { name: "vekaletname.pdf", size: "89 KB", status: "Yüklendi", color: "text-blue-400" },
    ].map((file, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: i * 0.15, duration: 0.4, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.03, x: 4 }}
        className="flex items-center gap-3 p-2 rounded-lg bg-card/50 border border-border/20"
      >
        <motion.div
          initial={{ rotate: -45 }}
          animate={{ rotate: 0 }}
          transition={{ delay: i * 0.15 + 0.1, type: "spring" }}
        >
          <FileText className="w-4 h-4 text-primary shrink-0" />
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-medium text-foreground truncate">{file.name}</p>
          <p className="text-[10px] text-muted-foreground">{file.size}</p>
        </div>
        <motion.span
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.15 + 0.3 }}
          className={`text-[10px] font-medium ${file.color}`}
        >{file.status}</motion.span>
      </motion.div>
    ))}
  </div>
);

// İnteraktif Dava İş Akışı / Checklist demo'su
// Hukuk alanı + alt alan seçilince ilgili HMK / İİK / CMK / İYUK / HUAK
// kaynaklı checklist canlı olarak yüklenir.
const LawyerWorkflowPreview = () => {
  const [caseType, setCaseType] = useState<string>("civil_case");
  const [subtype, setSubtype] = useState<string>("divorce");

  const subtypes = CASE_SUBTYPES[caseType] || [];
  const steps = useMemo(() => getWorkflowForCase(caseType, subtype), [caseType, subtype]);
  const source = CASE_TYPE_LEGAL_SOURCE[caseType];
  const visibleSteps = steps.slice(0, 6);

  return (
    <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
      {/* ÜST — Yatay Seçim Alanı */}
      <div className="space-y-2">
        {/* Ana Hukuk Alanı — yatay tek satır */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1 shrink-0">
            <Scale className="w-3 h-3" /> Ana Alan:
          </span>
          <div className="flex flex-wrap gap-1">
            {CASE_TYPES.map((t) => {
              const active = caseType === t.value;
              return (
                <button
                  key={t.value}
                  onClick={() => {
                    setCaseType(t.value);
                    setSubtype(CASE_SUBTYPES[t.value]?.[0]?.value || "");
                  }}
                  className={`text-[9px] px-2 py-0.5 rounded border transition-all ${
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card/40 text-muted-foreground border-border/30 hover:border-primary/40"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Alt Alan — yatay tek satır */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-medium text-muted-foreground flex items-center gap-1 shrink-0">
            <Filter className="w-3 h-3" /> Alt Alan:
          </span>
          <div className="flex flex-wrap gap-1">
            {subtypes.map((s) => {
              const active = subtype === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => setSubtype(s.value)}
                  className={`text-[9px] px-2 py-0.5 rounded border transition-all ${
                    active
                      ? "bg-accent/80 text-accent-foreground border-accent"
                      : "bg-card/40 text-muted-foreground border-border/30 hover:border-accent/40"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Kaynak rozeti — yatay bar */}
        <motion.div
          key={`${caseType}-source`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-1.5 p-1.5 rounded-md bg-emerald-500/5 border border-emerald-500/15"
        >
          <BookOpen className="w-3 h-3 text-emerald-400 shrink-0" />
          <p className="text-[9px] text-muted-foreground leading-snug truncate">
            <span className="text-emerald-400 font-semibold">Kaynak: {source?.code}</span> ·{" "}
            <span className="text-foreground">{getCaseTypeLabel(caseType)}</span> /{" "}
            <span className="text-foreground">{getCaseSubtypeLabel(caseType, subtype)}</span> için özelleştirildi.
          </p>
        </motion.div>
      </div>

      {/* ALT — Checklist (2 sütun grid, kompakt) */}
      <div className="space-y-1.5 pt-1 border-t border-border/20">
        <div className="flex items-center justify-between pt-2">
          <p className="text-[10px] font-semibold text-foreground flex items-center gap-1">
            <ListChecks className="w-3 h-3 text-primary" />
            Otomatik İş Akışı ({steps.length} adım)
          </p>
          {steps.length > visibleSteps.length && (
            <span className="text-[9px] text-muted-foreground">+{steps.length - visibleSteps.length} adım daha</span>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${caseType}-${subtype}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-1"
          >
            {visibleSteps.map((step, i) => (
              <motion.div
                key={`${caseType}-${subtype}-${i}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.2 }}
                className="flex items-start gap-2 p-2 rounded-md bg-card/40 border border-border/20"
              >
                <div className="w-4 h-4 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-[8px] font-bold text-primary">{i + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-[10px] font-semibold text-foreground leading-tight">
                      {step.title}
                    </p>
                    {step.isOptional && (
                      <span className="text-[8px] px-1 rounded bg-amber-500/15 text-amber-400 shrink-0">opt</span>
                    )}
                  </div>
                  <p className="text-[9px] text-muted-foreground leading-snug mt-0.5 line-clamp-2">
                    {step.description}
                  </p>
                  {step.requiredDocuments?.length > 0 && (
                    <div className="flex items-start gap-1 mt-1">
                      <FileText className="w-2.5 h-2.5 text-primary/60 shrink-0 mt-0.5" />
                      <span className="text-[9px] text-muted-foreground/80 leading-snug">
                        {step.requiredDocuments.join(" • ")}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

const ClientSearchPreview = () => (
  <div className="space-y-2 pt-3">
    <motion.div
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: "100%", opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <div className="flex items-center gap-2 p-2 rounded-lg bg-card/50 border border-border/20">
        <Filter className="w-3.5 h-3.5 text-primary" />
        <span className="text-[10px] text-muted-foreground whitespace-nowrap">İstanbul • Aile Hukuku • 5+ yıl deneyim</span>
      </div>
    </motion.div>
    {[
      { name: "Av. Mehmet Yılmaz", spec: "Aile Hukuku", fee: "₺3.500" },
      { name: "Av. Ayşe Demir", spec: "Aile Hukuku", fee: "₺4.200" },
    ].map((lawyer, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 + i * 0.2, type: "spring", stiffness: 150, damping: 15 }}
        whileHover={{ x: 4 }}
        className="flex items-center gap-3 p-2 rounded-lg bg-card/50 border border-border/20"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4 + i * 0.2, type: "spring", stiffness: 300 }}
          className="w-7 h-7 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center"
        >
          <Users className="w-3.5 h-3.5 text-primary" />
        </motion.div>
        <div className="flex-1">
          <p className="text-[10px] font-medium text-foreground">{lawyer.name}</p>
          <p className="text-[10px] text-muted-foreground">{lawyer.spec}</p>
        </div>
        <motion.p
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 + i * 0.2, type: "spring" }}
          className="text-[10px] font-semibold text-primary"
        >{lawyer.fee}</motion.p>
      </motion.div>
    ))}
  </div>
);

const ClientCaseListingPreview = () => (
  <div className="space-y-2 pt-3">
    {[
      { title: "Boşanma Davası", status: "Aktif", statusColor: "bg-emerald-500/20 text-emerald-400", amount: "₺15.000", date: "3 teklif alındı" },
      { title: "İş Hukuku Uyuşmazlığı", status: "İnceleniyor", statusColor: "bg-yellow-500/20 text-yellow-400", amount: "₺8.500", date: "5 teklif alındı" },
    ].map((c, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, rotateX: -20, y: 15 }}
        animate={{ opacity: 1, rotateX: 0, y: 0 }}
        transition={{ delay: i * 0.2, duration: 0.5, type: "spring", stiffness: 120 }}
      >
        <MockCaseCard {...c} />
      </motion.div>
    ))}
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
      className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 border border-primary/20"
    >
      <DollarSign className="w-3.5 h-3.5 text-primary" />
      <span className="text-[10px] text-primary">Ortalama teklif bedeli: ₺11.750</span>
    </motion.div>
  </div>
);

const ClientMessagingPreview = () => (
  <div className="space-y-2 pt-3">
    {[
      { from: "Av. Mehmet Y.", msg: "Dosyanızı inceledim, yarın detaylı...", time: "14:32", sent: false },
      { from: "Siz", msg: "Teşekkürler, belgeleri yükledim.", time: "14:35", sent: true },
    ].map((m, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, x: m.sent ? 30 : -30, scale: 0.85 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: i * 0.25, duration: 0.4, type: "spring", stiffness: 180, damping: 18 }}
        className={`p-2 rounded-lg text-[10px] max-w-[85%] ${m.sent ? "ml-auto bg-primary/20 text-primary" : "bg-card/60 border border-border/20 text-foreground"}`}
      >
        <p className="font-medium mb-0.5">{m.from}</p>
        <p className="text-muted-foreground">{m.msg}</p>
        <p className="text-[9px] text-muted-foreground/60 mt-0.5 text-right">{m.time}</p>
      </motion.div>
    ))}
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="flex items-center gap-1.5 p-1.5 rounded-lg bg-card/30 border border-border/10"
    >
      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
        <Lock className="w-3 h-3 text-emerald-400" />
      </motion.div>
      <span className="text-[9px] text-emerald-400">End-to-end şifreli</span>
      <Upload className="w-3 h-3 text-muted-foreground ml-auto" />
    </motion.div>
  </div>
);

const ClientEscrowPreview = () => (
  <div className="space-y-2 pt-3">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
      className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
    >
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
      >
        <ShieldCheck className="w-5 h-5 text-emerald-400" />
      </motion.div>
      <div>
        <p className="text-[10px] font-medium text-emerald-400">Escrow Koruma Aktif</p>
        <p className="text-[9px] text-emerald-400/70">Ödemeniz hizmet tamamlanana kadar güvende</p>
      </div>
    </motion.div>
    {[
      { label: "Depozito yatırıldı", done: true, amount: "₺2.500" },
      { label: "Hizmet tamamlandı", done: false, amount: "₺12.500", active: true },
      { label: "Ödeme avukata aktarıldı", done: false, amount: "" },
    ].map((step, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 15, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.2 + i * 0.18, type: "spring", stiffness: 150, damping: 14 }}
        className={`flex items-center gap-2 p-1.5 rounded-lg ${step.active ? "bg-primary/10 border border-primary/20" : ""}`}
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3 + i * 0.18, type: "spring", stiffness: 250 }}
          className={`w-5 h-5 rounded-full flex items-center justify-center ${step.done ? "bg-emerald-500" : step.active ? "bg-primary animate-pulse" : "bg-muted"}`}
        >
          {step.done ? <CheckCircle2 className="w-3 h-3 text-white" /> : <Clock className="w-2.5 h-2.5 text-white" />}
        </motion.div>
        <span className={`text-[10px] flex-1 ${step.done ? "text-muted-foreground line-through" : "text-foreground"}`}>{step.label}</span>
        {step.amount && <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 + i * 0.18 }}
          className="text-[10px] font-semibold text-foreground"
        >{step.amount}</motion.span>}
      </motion.div>
    ))}
  </div>
);

// Payment Plan Creator Preview (for lawyers)
const LawyerPaymentPlanPreview = () => {
  const installments = [
    { no: 1, amount: "₺5.000", due: "15 Ocak", method: "Kredi Kartı", status: "Ödendi" },
    { no: 2, amount: "₺5.000", due: "15 Şubat", method: "EFT/Havale", status: "Bekliyor" },
    { no: 3, amount: "₺5.000", due: "15 Mart", method: "—", status: "Planlandı" },
  ];
  return (
    <div className="pt-3 space-y-2.5">
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        className="flex items-center justify-between p-2.5 rounded-xl bg-primary/10 border border-primary/20"
      >
        <div className="flex items-center gap-2">
          <motion.div animate={{ rotateY: [0, 360] }} transition={{ duration: 1.2, delay: 0.3 }}>
            <Wallet className="w-4 h-4 text-primary" />
          </motion.div>
          <div>
            <p className="text-[10px] font-semibold text-primary">Ödeme Planı Oluştur</p>
            <p className="text-[9px] text-muted-foreground">Toplam: ₺15.000 • 3 Taksit</p>
          </div>
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
          className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[9px] text-emerald-400 font-medium"
        >
          Aktif
        </motion.div>
      </motion.div>

      {installments.map((inst, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -25, rotateZ: -2 }}
          animate={{ opacity: 1, x: 0, rotateZ: 0 }}
          transition={{ delay: 0.3 + i * 0.15, type: "spring", stiffness: 160, damping: 16 }}
          whileHover={{ scale: 1.02, x: 4 }}
          className={`flex items-center gap-2.5 p-2 rounded-lg border ${
            inst.status === "Ödendi" ? "border-emerald-500/20 bg-emerald-500/5" :
            inst.status === "Bekliyor" ? "border-amber-500/20 bg-amber-500/5" :
            "border-border/20 bg-card/40"
          }`}
        >
          <motion.div
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.4 + i * 0.15, type: "spring", stiffness: 250 }}
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold ${
              inst.status === "Ödendi" ? "bg-emerald-500 text-white" :
              inst.status === "Bekliyor" ? "bg-amber-500 text-white" :
              "bg-muted text-muted-foreground"
            }`}
          >
            {inst.status === "Ödendi" ? <CheckCircle2 className="w-3 h-3" /> : inst.no}
          </motion.div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-medium text-foreground">{inst.amount}</span>
              <span className="text-[9px] text-muted-foreground">• {inst.due}</span>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              {inst.method === "Kredi Kartı" ? <CreditCard className="w-2.5 h-2.5 text-muted-foreground" /> :
               inst.method === "EFT/Havale" ? <Building2 className="w-2.5 h-2.5 text-muted-foreground" /> :
               <Clock className="w-2.5 h-2.5 text-muted-foreground" />}
              <span className="text-[9px] text-muted-foreground">{inst.method}</span>
            </div>
          </div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.15 }}
            className={`text-[9px] font-medium ${
              inst.status === "Ödendi" ? "text-emerald-400" :
              inst.status === "Bekliyor" ? "text-amber-400" :
              "text-muted-foreground"
            }`}
          >{inst.status}</motion.span>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex items-center gap-2 p-1.5 rounded-lg bg-card/30 border border-border/10"
      >
        <ArrowDownUp className="w-3 h-3 text-primary" />
        <span className="text-[9px] text-muted-foreground">Kredi Kartı veya EFT/Havale ile ödeme</span>
      </motion.div>
    </div>
  );
};

// Payment Plan View Preview (for clients)
const ClientPaymentPlanPreview = () => {
  const steps = [
    { no: 1, amount: "₺5.000", due: "15 Ocak", method: "Kredi Kartı", paid: true },
    { no: 2, amount: "₺5.000", due: "15 Şubat", method: "EFT/Havale", paid: false, active: true },
    { no: 3, amount: "₺5.000", due: "15 Mart", method: "—", paid: false },
  ];
  return (
    <div className="pt-3 space-y-2.5">
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 180 }}
        className="p-3 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 2.5 }}>
              <Receipt className="w-4 h-4 text-primary" />
            </motion.div>
            <span className="text-[10px] font-semibold text-foreground">Ödeme Planınız</span>
          </div>
          <span className="text-[10px] font-bold text-primary">₺15.000</span>
        </div>
        <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "33%" }}
            transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
          />
        </div>
        <p className="text-[9px] text-muted-foreground mt-1">1/3 taksit ödendi</p>
      </motion.div>

      {steps.map((step, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 30, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ delay: 0.3 + i * 0.18, type: "spring", stiffness: 140, damping: 14 }}
          whileHover={{ scale: 1.02 }}
          className={`flex items-center gap-2.5 p-2 rounded-lg border ${
            step.paid ? "border-emerald-500/20 bg-emerald-500/5" :
            step.active ? "border-primary/30 bg-primary/5" :
            "border-border/20 bg-card/30"
          }`}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4 + i * 0.18, type: "spring", stiffness: 280 }}
            className={`w-6 h-6 rounded-full flex items-center justify-center ${
              step.paid ? "bg-emerald-500" : step.active ? "bg-primary animate-pulse" : "bg-muted"
            }`}
          >
            {step.paid ? <CheckCircle2 className="w-3 h-3 text-white" /> :
             <span className="text-[9px] font-bold text-white">{step.no}</span>}
          </motion.div>
          <div className="flex-1">
            <p className="text-[10px] font-medium text-foreground">{step.amount} <span className="text-muted-foreground">• {step.due}</span></p>
            <div className="flex items-center gap-1 mt-0.5">
              {step.method === "Kredi Kartı" ? <CreditCard className="w-2.5 h-2.5 text-muted-foreground" /> :
               step.method === "EFT/Havale" ? <Building2 className="w-2.5 h-2.5 text-muted-foreground" /> :
               <Clock className="w-2.5 h-2.5 text-muted-foreground" />}
              <span className="text-[9px] text-muted-foreground">{step.method}</span>
            </div>
          </div>
          {step.active && (
            <motion.button
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="px-2 py-0.5 rounded-md bg-primary text-[9px] text-primary-foreground font-medium"
            >
              Öde
            </motion.button>
          )}
          {step.paid && (
            <span className="text-[9px] text-emerald-400 font-medium">Ödendi</span>
          )}
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="flex items-center gap-2 p-1.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10"
      >
        <ShieldCheck className="w-3 h-3 text-emerald-400" />
        <span className="text-[9px] text-emerald-400">Ödemeleriniz escrow ile güvende</span>
      </motion.div>
    </div>
  );
};

// Feature tabs for lawyers and clients
const lawyerFeatures = [
  {
    icon: BarChart3,
    title: "Akıllı Kontrol Paneli",
    desc: "Tüm davalarınızı, randevularınızı ve gelirlerinizi tek bir yerden yönetin.",
    preview: LawyerDashboardPreview,
  },
  {
    icon: CreditCard,
    title: "Ödeme Takibi & Taksitlendirme",
    desc: "Dava aşamalarına bağlı otomatik taksit sistemi. Ödemeleriniz güvende.",
    preview: LawyerPaymentPreview,
  },
  {
    icon: Wallet,
    title: "Ödeme Planı Oluşturma",
    desc: "Taksit sayısı, ödeme yöntemi (Kredi Kartı / EFT-Havale) ve vadeleri belirleyin.",
    preview: LawyerPaymentPlanPreview,
  },
  {
    icon: Video,
    title: "Online Görüntülü Danışmanlık",
    desc: "End-to-end şifreli video görüşmelerle müvekkillerinize her yerden hizmet verin.",
    preview: LawyerVideoPreview,
  },
  {
    icon: FileText,
    title: "Dijital Dosya Yönetimi",
    desc: "Dilekçe, bilirkişi raporu ve tüm belgeleri dijital ortamda düzenleyin.",
    preview: LawyerFilePreview,
  },
];

const clientFeatures = [
  {
    icon: Search,
    title: "Avukat Arama",
    desc: "Şehir, uzmanlık ve deneyime göre filtreleyin. Ortalama hizmet bedellerini görün.",
    preview: ClientSearchPreview,
  },
  {
    icon: Gavel,
    title: "Dava İlanı Oluşturma",
    desc: "Davanızı yayınlayın, baro sicilli avukatlardan rekabetçi teklifler alın.",
    preview: ClientCaseListingPreview,
  },
  {
    icon: Banknote,
    title: "Esnek Ödeme Planı",
    desc: "Taksitli ödeme, kredi kartı veya EFT/Havale ile rahatça ödeyin.",
    preview: ClientPaymentPlanPreview,
  },
  {
    icon: MessageSquare,
    title: "Güvenli Mesajlaşma",
    desc: "Avukatınızla şifreli mesajlaşma ve dosya paylaşımı yapın.",
    preview: ClientMessagingPreview,
  },
  {
    icon: ShieldCheck,
    title: "Escrow Güvenli Ödeme",
    desc: "Ödemeniz hizmet tamamlanana kadar platformda güvende tutulur.",
    preview: ClientEscrowPreview,
  },
];

const PlatformShowcase = () => {
  const [activeTab, setActiveTab] = useState<"lawyer" | "client">("lawyer");
  const [expandedFeature, setExpandedFeature] = useState<number | null>(null);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const navigate = useNavigate();

  const features = activeTab === "lawyer" ? lawyerFeatures : clientFeatures;

  const toggleFeature = (index: number) => {
    setExpandedFeature(prev => prev === index ? null : index);
  };

  // Reset expanded when tab changes
  const handleTabChange = (tab: "lawyer" | "client") => {
    setActiveTab(tab);
    setExpandedFeature(null);
  };

  return (
    <section ref={ref} className="relative py-10 sm:py-20 md:py-28 px-3 sm:px-4 overflow-hidden">
      {/* Animated background decorations */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.08, 0.15, 0.08] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        className="absolute top-20 -right-40 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[100px] pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.05, 0.12, 0.05] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-20 -left-40 w-[500px] h-[500px] rounded-full bg-accent/10 blur-[100px] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="text-center mb-8 sm:mb-16"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4 sm:mb-6">
            <Sparkles className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-primary" />
            <span className="text-[11px] sm:text-xs font-medium text-primary">Platformu Keşfedin</span>
          </motion.div>

          <motion.h2 variants={itemVariants} className="text-2xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3 sm:mb-4">
            Her Şey{" "}
            <span className="bg-gradient-to-r from-primary via-primary/80 to-accent bg-clip-text text-transparent">
              Tek Platformda
            </span>
          </motion.h2>

          <motion.p variants={itemVariants} className="text-muted-foreground text-sm sm:text-lg max-w-2xl mx-auto px-2">
            Avukatlar ve müvekkiller için tasarlanmış, hukuki süreçlerin her aşamasını dijitalleştiren kapsamlı çözüm.
          </motion.p>
        </motion.div>


        {/* Role Tabs */}
        <motion.div
          variants={scaleIn}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="flex justify-center mb-8 sm:mb-12"
        >
          <div className="inline-flex bg-card/50  border border-border/30 rounded-2xl p-1 sm:p-1.5 gap-1">
            <button
              onClick={() => handleTabChange("lawyer")}
              className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 flex items-center gap-1.5 sm:gap-2 ${
                activeTab === "lawyer"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Briefcase className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              Avukatlar İçin
            </button>
            <button
              onClick={() => handleTabChange("client")}
              className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 flex items-center gap-1.5 sm:gap-2 ${
                activeTab === "client"
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              Müvekkiller İçin
            </button>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8"
        >
          {/* Left: Feature List */}
          <div className="lg:col-span-4 space-y-2.5 sm:space-y-3">
            {features.map((feature, i) => {
              const isExpanded = expandedFeature === i;
              const PreviewComponent = feature.preview;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  layout
                  onClick={() => toggleFeature(i)}
                  className={`group bg-card/60  border rounded-xl sm:rounded-2xl p-3.5 sm:p-5 cursor-pointer transition-all duration-300 ${
                    isExpanded
                      ? "border-primary/40 bg-card/80 shadow-lg shadow-primary/10"
                      : "border-border/20 hover:border-primary/30 hover:bg-card/80"
                  }`}
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <motion.div
                      animate={{ rotate: isExpanded ? 360 : 0, scale: isExpanded ? 1.1 : 1 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }}
                      className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isExpanded ? "bg-primary/20" : "bg-primary/10 group-hover:bg-primary/20"
                      }`}
                    >
                      <feature.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    </motion.div>
                    <div className="flex-1">
                      <h3 className={`text-sm font-semibold mb-1 transition-colors ${
                        isExpanded ? "text-primary" : "text-foreground group-hover:text-primary"
                      }`}>
                        {feature.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {feature.desc}
                      </p>
                    </div>
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="shrink-0 mt-1"
                    >
                      <ChevronDown className={`w-4 h-4 transition-colors ${
                        isExpanded ? "text-primary" : "text-muted-foreground/40 group-hover:text-primary"
                      }`} />
                    </motion.div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as const }}
                        className="overflow-hidden"
                      >
                        <motion.div
                          initial={{ y: -10 }}
                          animate={{ y: 0 }}
                          transition={{ duration: 0.3, delay: 0.1 }}
                        >
                          <PreviewComponent />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Mobile: Trust indicators + CTA */}
          <div className="sm:hidden space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: ShieldCheck, text: "Baro Doğrulaması", color: "text-emerald-400" },
                { icon: Lock, text: "E2E Şifreleme", color: "text-blue-400" },
                { icon: Scale, text: "AAÜT+ Fiyatlandırma", color: "text-amber-400" },
                { icon: Eye, text: "7/24 Erişim", color: "text-violet-400" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="flex items-center gap-2 p-2 rounded-lg bg-card/40 border border-border/20"
                >
                  <item.icon className={`w-3.5 h-3.5 ${item.color} shrink-0`} />
                  <span className="text-[10px] text-muted-foreground">{item.text}</span>
                </motion.div>
              ))}
            </div>
            <Button
              onClick={() => navigate("/auth")}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 group"
              size="lg"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Hemen Başlayın
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* Center: Mock UI Showcase */}
          <div className="hidden lg:block lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-card/40  border border-border/20 rounded-3xl p-5 sm:p-6 h-full"
            >
              {activeTab === "lawyer" ? (
                <div className="space-y-5">
                  {/* Mock Dashboard Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Avukat Paneli</p>
                      <h3 className="text-base font-semibold text-foreground">Kontrol Merkezi</h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] text-emerald-400">Aktif</span>
                    </div>
                  </div>

                  {/* Mock Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <MockDashboardCard title="Aktif Davalar" value="12" trend="+3" icon={Gavel} color="bg-primary" />
                    <MockDashboardCard title="Bu Ay Gelir" value="₺47.500" trend="+18%" icon={CreditCard} color="bg-emerald-600" />
                  </div>

                  {/* Mock Video Call */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                      <Video className="w-3 h-3" /> Yaklaşan Görüşme
                    </p>
                    <MockVideoCall />
                  </div>

                  {/* Mock Payment Timeline */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                      <CreditCard className="w-3 h-3" /> Ödeme Takibi
                    </p>
                    <MockPaymentTimeline />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Client Mock UI */}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Müvekkil Paneli</p>
                      <h3 className="text-base font-semibold text-foreground">Davalarım</h3>
                    </div>
                    <Button size="sm" variant="outline" className="text-xs h-7 gap-1 border-primary/30 text-primary">
                      <Gavel className="w-3 h-3" /> Dava İlanı Aç
                    </Button>
                  </div>

                  {/* Mock Case Listings */}
                  <div className="space-y-2">
                    <MockCaseCard title="Boşanma Davası" status="Aktif" statusColor="bg-emerald-500/20 text-emerald-400" amount="₺15.000" date="3 teklif alındı" />
                    <MockCaseCard title="İş Hukuku Uyuşmazlığı" status="İnceleniyor" statusColor="bg-yellow-500/20 text-yellow-400" amount="₺8.500" date="5 teklif alındı" />
                    <MockCaseCard title="Gayrimenkul Anlaşmazlığı" status="Tamamlandı" statusColor="bg-blue-500/20 text-blue-400" amount="₺22.000" date="Başarıyla sonuçlandı" />
                  </div>

                  {/* Mock Search Results */}
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                      <Search className="w-3 h-3" /> Avukat Arama Sonuçları
                    </p>
                    <div className="bg-card/50 rounded-xl border border-border/20 p-3 space-y-2">
                      {[
                        { name: "Av. Mehmet Yılmaz", spec: "Aile Hukuku", fee: "₺3.500" },
                        { name: "Av. Ayşe Demir", spec: "Aile Hukuku", fee: "₺4.200" },
                      ].map((lawyer, i) => (
                        <motion.div
                          key={i}
                          whileHover={{ x: 4 }}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-card/80 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                            <Users className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground">{lawyer.name}</p>
                            <p className="text-[10px] text-muted-foreground">{lawyer.spec}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-semibold text-primary">{lawyer.fee}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Escrow Badge */}
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <div>
                      <p className="text-xs font-medium text-emerald-400">Escrow Koruma Aktif</p>
                      <p className="text-[10px] text-emerald-400/70">Ödemeniz hizmet tamamlanana kadar güvende</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Right: Live Activity & Notifications — hidden on mobile */}
          <div className="hidden sm:block lg:col-span-3 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-card/40  border border-border/20 rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Bell className="w-4 h-4 text-primary" />
                <p className="text-xs font-medium text-foreground">Canlı Bildirimler</p>
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-auto" />
              </div>
              <div className="space-y-2">
                <MockNotification icon={CheckCircle2} text="Depozito ödemesi onaylandı" time="2 dk önce" color="bg-emerald-600" />
                <MockNotification icon={Video} text="Görüntülü görüşme başladı" time="5 dk önce" color="bg-primary" />
                <MockNotification icon={FileText} text="Yeni dilekçe yüklendi" time="12 dk önce" color="bg-blue-600" />
                <MockNotification icon={Gavel} text="Dava ilanınıza 3 teklif" time="1 saat önce" color="bg-amber-600" />
                <MockNotification icon={CreditCard} text="Taksit ödemesi alındı" time="2 saat önce" color="bg-violet-600" />
              </div>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-card/40  border border-border/20 rounded-2xl p-4 space-y-3"
            >
              <p className="text-xs font-medium text-foreground mb-2">Neden Avukatımdan?</p>
              {[
                { icon: ShieldCheck, text: "Baro Sicil Doğrulaması", color: "text-emerald-400" },
                { icon: Lock, text: "End-to-End Şifreleme", color: "text-blue-400" },
                { icon: Scale, text: "AAÜT+ Uyumlu Fiyatlandırma", color: "text-amber-400" },
                { icon: Eye, text: "7/24 Kesintisiz Erişim", color: "text-violet-400" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-2.5"
                >
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                  <span className="text-xs text-muted-foreground">{item.text}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <Button
                onClick={() => navigate("/auth")}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 group"
                size="lg"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Hemen Başlayın
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* === En Alt: Davaya Özel İş Akışı / Checklist (kompakt) === */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 sm:mt-16"
        >
          <div className="text-center mb-4 sm:mb-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-2">
              <ListChecks className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] font-medium text-emerald-400">
                Türk Usul Hukukuna Uyumlu · 37+ Özel Checklist
              </span>
            </div>
            <h3 className="text-lg sm:text-2xl font-bold text-foreground">
              Davaya Özel{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                İş Akışı / Checklist
              </span>
            </h3>
            <p className="text-muted-foreground text-[11px] sm:text-xs max-w-xl mx-auto mt-1 px-2">
              Hukuk alanı seçin — HMK, İİK, CMK, İYUK ve HUAK kaynaklı checklist anında yüklenir.
            </p>
          </div>

          <div className="max-w-3xl mx-auto bg-card/40 border border-border/30 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
            <LawyerWorkflowPreview />
          </div>
        </motion.div>
        {/* === /Checklist Showcase === */}
      </div>
    </section>
  );
};

export default PlatformShowcase;

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles, FileText, Wand2, ShieldCheck, ArrowRight,
  CheckCircle2, Network, ChevronRight, Zap, Layers, Bot,
  Clock, MousePointerClick, FileOutput
} from "lucide-react";
import { Link } from "react-router-dom";
import DocumentWizard from "@/components/legal-tools/DocumentWizard";
import DocumentNeuralGraph from "@/components/legal-tools/DocumentNeuralGraph";

/* ============================================================
   Typewriter Hook — yazma efekti
   ============================================================ */
function useTypewriter(text: string, speed = 30, start = false) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    if (!start) return;
    setDisplayed("");
    let i = 0;
    const timer = setInterval(() => {
      if (i >= text.length) { clearInterval(timer); return; }
      setDisplayed(text.slice(0, i + 1));
      i++;
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed, start]);
  return displayed;
}

/* ============================================================
   Akış Adımları — sistemi adım adım anlatan veri
   ============================================================ */
const FLOW_STEPS = [
  {
    icon: MousePointerClick,
    title: "Dava Türünü Seç",
    desc: "İşe iade, boşanma, icra, kira… 30+ uzmanlık alanından birini seçin.",
    code: "specialization: 'is_hukuku'\ncase_type: 'ise_iade'",
    color: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-500",
  },
  {
    icon: Layers,
    title: "Şablon Önerileri",
    desc: "Sistem otomatik olarak davaya özel 12+ dilekçe, ihtarname ve sözleşme önerir.",
    code: "templates: [\n  'dilekce_ise_iade',\n  'ihtarname_tazminat',\n  'vekaletname_is_davasi'\n]",
    color: "from-violet-500/20 to-purple-500/20",
    iconColor: "text-violet-500",
  },
  {
    icon: Bot,
    title: "AI Alan Doldurma",
    desc: "Müvekkil bilgileri, UYAP verileri ve önceki belgelerden alanlar otomatik doluyor.",
    code: "fields: {\n  davaci: 'Ahmet Yılmaz',\n  davalı: 'XYZ A.Ş.',\n  ise_baslama: '2021-03-12'\n}",
    color: "from-emerald-500/20 to-teal-500/20",
    iconColor: "text-emerald-500",
  },
  {
    icon: Zap,
    title: "Akıllı Eksik Tespiti",
    desc: "Sistem eksik alanları tespit edip müvekkile tek tıkla sorar, yanıtı belgeye entegre eder.",
    code: "missing: ['arabulucu_dosya_no']\n→ notification_sent ✅",
    color: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-500",
  },
  {
    icon: Sparkles,
    title: "AI Üretim & Nöral Atıf",
    desc: "Nöral bağlam motoru içtihat, duruşma ve önceki belgeleri tek metinde birleştirir.",
    code: "[K#] Yargıtay 9.HD E.2023/123\n[D#] Duruşma #2 kaydı…\n[B#] Önceki dilekçe…",
    color: "from-rose-500/20 to-pink-500/20",
    iconColor: "text-rose-500",
  },
  {
    icon: FileOutput,
    title: "PDF / Word Çıktı",
    desc: "AAÜT ve UYAP uyumlu, imzaya hazır belgeyi saniyeler içinde indirin.",
    code: "output: 'dilekce_ise_iade.pdf'\nstatus: 'ready_for_signature'",
    color: "from-sky-500/20 to-blue-500/20",
    iconColor: "text-sky-500",
  },
];

const HIGHLIGHTS = [
  { icon: FileText, title: "150+ Şablon", desc: "Dilekçe, sözleşme, ihtarname, takip talebi" },
  { icon: Wand2, title: "Otomatik Doldurma", desc: "Taraf bilgileri & olgular hazır" },
  { icon: Network, title: "Nöral Bağlam", desc: "İçtihat + duruşma + önceki belge bağlı" },
  { icon: ShieldCheck, title: "AAÜT & UYAP", desc: "HMK, CMK, İİK, TMK referanslı" },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } }
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } }
};

/* ============================================================
   Ana Bileşen
   ============================================================ */
export const DocumentAutomationShowcase = () => {
  const [demoOpen, setDemoOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  /* Otomatik adım ilerleme */
  useEffect(() => {
    if (!isInView) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % FLOW_STEPS.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [isInView]);

  const currentStep = FLOW_STEPS[activeStep];
  const typewritten = useTypewriter(currentStep.code, 25, isInView);

  return (
    <section ref={sectionRef} className="relative py-16 md:py-24 px-4 overflow-hidden">
      {/* Arka plan ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl"
        />
      </div>

      <motion.div
        className="max-w-6xl mx-auto relative"
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        {/* ===== HERO ===== */}
        <motion.div className="text-center mb-14" variants={itemVariants}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="outline" className="mb-4 gap-1.5 px-3 py-1 text-xs border-primary/30">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Yeni — AI Destekli Otomasyon
            </Badge>
          </motion.div>

          <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-block"
            >
              Avukatın iş yükünü
            </motion.span>{" "}
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-block text-primary"
            >
              sıfıra indiren
            </motion.span>{" "}
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="inline-block"
            >
              sistem
            </motion.span>
          </h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-muted-foreground max-w-2xl mx-auto md:text-lg"
          >
            Dava türünü seçin — sistem o davaya özel tüm dilekçe, sözleşme, ihtarname ve takip taleplerini saniyeler içinde hazırlar.
            UYAP/e-Devlet/müvekkilden alınacak belgeleri ayrıca listeler, sadece sizin yazmanız gerekenleri AI üretir.
          </motion.p>
        </motion.div>

        {/* ===== İNTERAKTİF AKIŞ + CANLI PREVIEW ===== */}
        <motion.div variants={itemVariants} className="grid lg:grid-cols-2 gap-6 mb-16">
          {/* Sol: Adımlar */}
          <Card className="p-5 bg-gradient-to-br from-primary/[0.03] to-transparent border-primary/10">
            <div className="flex items-center gap-2 mb-5">
              <Clock className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Sistem Akışı — Canlı</h3>
              <Badge variant="outline" className="text-[10px] ml-auto animate-pulse border-primary/20">
                Otomatik İlerliyor
              </Badge>
            </div>

            <div className="space-y-2">
              {FLOW_STEPS.map((step, i) => {
                const isActive = i === activeStep;
                const isPast = i < activeStep;
                const Icon = step.icon;
                return (
                  <motion.button
                    key={step.title}
                    onClick={() => setActiveStep(i)}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all duration-300 border ${
                      isActive
                        ? `bg-gradient-to-r ${step.color} border-primary/30 shadow-lg shadow-primary/5`
                        : isPast
                          ? "bg-muted/30 border-transparent opacity-70"
                          : "bg-transparent border-transparent hover:bg-muted/20"
                    }`}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
                      isActive ? "bg-primary/10" : isPast ? "bg-muted" : "bg-muted/50"
                    }`}>
                      {isPast ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Icon className={`w-4 h-4 ${isActive ? step.iconColor : "text-muted-foreground"}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                          Adım {i + 1}
                        </span>
                        {isActive && (
                          <motion.span
                            layoutId="activeStepIndicator"
                            className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
                          />
                        )}
                      </div>
                      <p className={`text-sm font-medium ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                        {step.title}
                      </p>
                      <AnimatePresence>
                        {isActive && (
                          <motion.p
                            key={`desc-${i}`}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-xs text-muted-foreground mt-1 leading-relaxed overflow-hidden"
                          >
                            {step.desc}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    <ChevronRight className={`w-4 h-4 flex-shrink-0 mt-1 ${
                      isActive ? "text-primary" : "text-muted-foreground/30"
                    }`} />
                  </motion.button>
                );
              })}
            </div>
          </Card>

          {/* Sağ: Canlı Terminal Preview */}
          <Card className="p-0 overflow-hidden border-primary/20 bg-card flex flex-col">
            <div className="px-4 py-3 bg-muted/50 border-b border-border flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="text-[10px] text-muted-foreground font-mono ml-2">
                AvukatOS — Belge Üretim Motoru
              </span>
              <Badge variant="outline" className="text-[9px] ml-auto">
                v2.4.0
              </Badge>
            </div>

            <div className="p-4 flex-1 flex flex-col min-h-[300px]">
              <div className="flex items-center gap-2 mb-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.title}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-2"
                  >
                    {(() => {
                      const Icon = currentStep.icon;
                      return <Icon className={`w-4 h-4 ${currentStep.iconColor}`} />;
                    })()}
                    <span className="text-sm font-semibold">{currentStep.title}</span>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="font-mono text-xs bg-muted/40 rounded-lg p-3 flex-1 relative overflow-hidden">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="text-primary/80 mb-2">// {currentStep.desc}</div>
                  <div className="text-emerald-400/90 whitespace-pre-wrap leading-relaxed">
                    {typewritten}
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="inline-block w-2 h-4 bg-primary/70 ml-0.5 align-middle"
                    />
                  </div>
                </motion.div>

                {/* Subtle scanline */}
                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.02)_50%)] bg-[length:100%_4px]" />
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex gap-1">
                  {FLOW_STEPS.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveStep(i)}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        i === activeStep ? "w-8 bg-primary" : "w-2 bg-muted-foreground/20 hover:bg-muted-foreground/40"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {activeStep + 1} / {FLOW_STEPS.length}
                </span>
              </div>
            </div>

            <div className="px-4 py-2.5 border-t border-border bg-muted/30">
              <Button onClick={() => setDemoOpen(true)} size="sm" className="w-full gap-2">
                <Sparkles className="w-4 h-4" />
                Canlı Demo Aç
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* ===== NÖRAL BAĞLAM MOTORU ===== */}
        <motion.div variants={itemVariants} className="mb-16">
          <Card className="p-6 md:p-8 bg-gradient-to-br from-primary/[0.08] via-background to-background border-primary/20 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Network className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Nöral Bağlam Motoru</h3>
                <p className="text-xs text-muted-foreground">
                  Her yeni belge; içtihatları, duruşma kayıtlarını, önceki ürettiğiniz belgeleri ve müvekkil notlarını tek bir nöral grafta birleştirir.
                </p>
              </div>
              <Badge variant="outline" className="md:ml-auto text-[10px] shrink-0 border-primary/30">
                AI Atıf Sistemi
              </Badge>
            </div>

            <DocumentNeuralGraph selected={[]} demo height={280} documentTitle="Yeni Dilekçe" />

            <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { label: "[K#] İçtihat", desc: "Yargıtay / Danıştay emsali", color: "bg-blue-500/10 text-blue-500" },
                { label: "[D#] Duruşma", desc: "Duruşma kaydı ve tutanak", color: "bg-purple-500/10 text-purple-500" },
                { label: "[B#] Belge", desc: "Önceki dilekçe / ihtarname", color: "bg-emerald-500/10 text-emerald-500" },
                { label: "[N#] Not", desc: "Müvekkil notu ve talimat", color: "bg-amber-500/10 text-amber-500" },
              ].map((tag) => (
                <div key={tag.label} className={`p-2.5 rounded-lg ${tag.color} text-xs`}>
                  <div className="font-bold mb-0.5">{tag.label}</div>
                  <div className="opacity-80 text-[10px]">{tag.desc}</div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* ===== ÖZELLİK KARTLARI ===== */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-16">
          {HIGHLIGHTS.map((h) => (
            <motion.div
              key={h.title}
              whileHover={{ y: -4, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Card className="p-5 text-center h-full bg-gradient-to-b from-card to-card hover:from-primary/[0.03] hover:to-primary/[0.01] border-border hover:border-primary/20 transition-colors duration-300">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <h.icon className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-semibold text-sm mb-1.5">{h.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{h.desc}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* ===== CTA ===== */}
        <motion.div variants={itemVariants} className="text-center relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-96 h-32 bg-primary/5 rounded-full blur-3xl" />
          </div>

          <Link to="/auth" className="relative z-10 inline-block">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Button size="lg" className="gap-2 px-8 py-6 text-base shadow-lg shadow-primary/10">
                Avukat olarak deneyin
                <ArrowRight className="w-5 h-5" />
              </Button>
            </motion.div>
          </Link>

          <motion.p
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.8 }}
            className="text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            AI taslakları her zaman avukat denetimindedir — TBB Reklam Yasağı uyumlu
          </motion.p>
        </motion.div>
      </motion.div>

      <DocumentWizard open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
};

export default DocumentAutomationShowcase;

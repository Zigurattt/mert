"use client";

import { cn } from "@/lib/utils";
import { 
  Search, 
  FileText, 
  Shield, 
  Calendar, 
  MessageSquare, 
  Scale,
  CreditCard,
  CheckCircle2,
  Upload,
  Clock,
  AlertTriangle,
  Video,
  FileCheck,
  Wallet,
  ArrowRight,
  Users,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";

interface HowItWorksProps extends React.HTMLAttributes<HTMLElement> {}

interface StepCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  benefits: string[];
}

const StepCard: React.FC<StepCardProps> = ({
  icon,
  title,
  description,
  benefits,
}) => (
  <div
    className={cn(
      "relative rounded-xl sm:rounded-2xl border border-border bg-card p-3 sm:p-4 md:p-6 text-card-foreground transition-all duration-300 ease-in-out",
      "hover:scale-[1.02] hover:shadow-lg hover:border-primary/50 hover:bg-muted"
    )}
  >
    <div className="mb-3 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-muted text-primary">
      {icon}
    </div>
    <h3 className="mb-2 text-base sm:text-lg md:text-xl font-semibold">{title}</h3>
    <p className="mb-4 text-xs sm:text-sm text-muted-foreground">{description}</p>
    <ul className="space-y-2">
      {benefits.map((benefit, index) => (
        <li key={index} className="flex items-center gap-2">
          <div className="flex h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 items-center justify-center rounded-full bg-primary/20">
            <div className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-primary"></div>
          </div>
          <span className="text-muted-foreground text-xs sm:text-sm">{benefit}</span>
        </li>
      ))}
    </ul>
  </div>
);

interface FlowSectionProps {
  title: string;
  subtitle: string;
  steps: StepCardProps[];
  isReversed?: boolean;
}

const FlowSection: React.FC<FlowSectionProps> = ({ title, subtitle, steps }) => (
  <div className="mb-8 sm:mb-12">
    <div className="text-center mb-6 sm:mb-8">
      <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-2">{title}</h3>
      <p className="text-sm sm:text-base text-muted-foreground px-2">{subtitle}</p>
    </div>
    
    {/* Step Indicators with Connecting Line - Hidden on small mobile */}
    <div className="relative mx-auto mb-6 sm:mb-8 w-full max-w-5xl hidden sm:block">
      <div
        aria-hidden="true"
        className="absolute left-[16.6667%] top-1/2 h-0.5 w-[66.6667%] -translate-y-1/2 bg-border"
      ></div>
      <div className="relative grid grid-cols-3">
        {steps.map((_, index) => (
          <div
            key={index}
            className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center justify-self-center rounded-full bg-muted font-semibold text-foreground text-xs sm:text-sm ring-2 sm:ring-4 ring-background"
          >
            {index + 1}
          </div>
        ))}
      </div>
    </div>

    {/* Steps Grid - Mobile optimized */}
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
      {steps.map((step, index) => (
        <StepCard
          key={index}
          icon={step.icon}
          title={step.title}
          description={step.description}
          benefits={step.benefits}
        />
      ))}
    </div>
  </div>
);

// Workflow Timeline Component
interface WorkflowStepProps {
  stepNumber: number;
  title: string;
  description: string;
  actor: "client" | "lawyer" | "admin" | "system";
  deadline?: string;
  warning?: string;
  isLast?: boolean;
  index?: number;
}

const WorkflowStep: React.FC<WorkflowStepProps> = ({
  stepNumber,
  title,
  description,
  actor,
  deadline,
  warning,
  isLast = false,
  index = 0,
}) => {
  const actorColors = {
    client: "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
    lawyer: "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
    admin: "bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30",
    system: "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
  };

  const actorLabels = {
    client: "Müvekkil",
    lawyer: "Avukat",
    admin: "Admin",
    system: "Sistem",
  };

  const actorIcons = {
    client: <Users className="h-4 w-4" />,
    lawyer: <Scale className="h-4 w-4" />,
    admin: <Shield className="h-4 w-4" />,
    system: <Clock className="h-4 w-4" />,
  };

  return (
    <motion.div 
      className="relative flex gap-4"
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        duration: 0.5, 
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {/* Timeline Line */}
      {!isLast && (
        <motion.div 
          className="absolute left-5 top-12 w-0.5 bg-border origin-top"
          initial={{ height: 0 }}
          whileInView={{ height: "calc(100% - 2rem)" }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: index * 0.1 + 0.3 }}
        />
      )}
      
      {/* Step Number */}
      <motion.div 
        className="relative flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm z-10"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ 
          type: "spring",
          stiffness: 300,
          damping: 20,
          delay: index * 0.1
        }}
        whileHover={{ scale: 1.15 }}
      >
        {stepNumber}
      </motion.div>
      
      {/* Content */}
      <div className="flex-1 pb-8">
        <motion.div 
          className="rounded-xl border border-border bg-card p-4 transition-all duration-300 cursor-pointer"
          whileHover={{ 
            scale: 1.02, 
            boxShadow: "0 10px 40px -10px rgba(0,0,0,0.15)",
            borderColor: "hsl(var(--primary) / 0.5)"
          }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h4 className="font-semibold text-foreground">{title}</h4>
            <motion.span 
              className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border", actorColors[actor])}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.2 }}
            >
              {actorIcons[actor]}
              {actorLabels[actor]}
            </motion.span>
          </div>
          <p className="text-sm text-muted-foreground mb-3">{description}</p>
          
          {deadline && (
            <motion.div 
              className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-lg mb-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.3 }}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Süre: {deadline}</span>
            </motion.div>
          )}
          
          {warning && (
            <motion.div 
              className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 + 0.35 }}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{warning}</span>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

// Workflow Step Data Type
interface WorkflowStepData {
  stepNumber: number;
  title: string;
  description: string;
  actor: "client" | "lawyer" | "admin" | "system";
  deadline?: string;
  warning?: string;
}

// Service Workflow Section with Scroll/Swipe Navigation
const ServiceWorkflowSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"listing" | "accepted">("listing");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCooldown, setIsCooldown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const listingWorkflowSteps: WorkflowStepData[] = [
    { stepNumber: 1, title: "Dava İlanı Oluşturma", description: "Müvekkil, dava detaylarını ve bütçe aralığını belirleyerek ilan oluşturur.", actor: "client", deadline: "İlan süresi: 30 gün" },
    { stepNumber: 2, title: "Avukat Başvurularını Bekleme", description: "Uzman avukatlar ilana başvuru yapar. Her başvuruda yaklaşım ve teklif görüntülenir.", actor: "system" },
    { stepNumber: 3, title: "Başvuruları Değerlendirme", description: "Müvekkil, gelen başvuruları inceler ve avukat profillerini karşılaştırır.", actor: "client" },
    { stepNumber: 4, title: "Avukat Seçimi", description: "En uygun avukat seçilir. Kapora ödeme süreci başlar.", actor: "client", warning: "Seçim yapılmazsa ilan otomatik kapanır" },
  ];

  const acceptedWorkflowSteps: WorkflowStepData[] = [
    { stepNumber: 1, title: "Kapora Ödemesi (%20)", description: "Toplam bedelin %20'si kapora olarak ödenir. Escrow hesabında muhafaza edilir.", actor: "client", deadline: "24 saat", warning: "Süresinde ödenmezse iptal edilir" },
    { stepNumber: 2, title: "Hizmet Sözleşmesi İmzası", description: "Platform standart hizmet sözleşmesi her iki tarafa sunulur.", actor: "system", deadline: "Kapora sonrası anında" },
    { stepNumber: 3, title: "Zorunlu Belge Yükleme", description: "Avukat, zorunlu belgeleri sisteme yükler. Admin doğrulaması beklenir.", actor: "lawyer", deadline: "72 saat içinde", warning: "Yüklenmezse süreç askıya alınır" },
    { stepNumber: 4, title: "Belge Doğrulama", description: "Admin ekibi belgeleri inceler. Eksikler düzeltme için geri gönderilir.", actor: "admin", deadline: "24 saat", warning: "3 kez red → dava iptali" },
    { stepNumber: 5, title: "Kalan Ödeme (%80)", description: "Belgeler onaylanınca müvekkil kalan %80 tutarı öder.", actor: "client", deadline: "48 saat içinde", warning: "Ödenmezse kapora ceza olarak kesilir" },
    { stepNumber: 6, title: "Hizmet Süreci Başlangıcı", description: "Avukat dava üzerinde çalışmaya başlar. İletişim platform üzerinden yapılır.", actor: "lawyer" },
    { stepNumber: 7, title: "İlerleme Takibi", description: "Dava zaman çizelgesi güncellenir, bildirimler gönderilir.", actor: "system" },
    { stepNumber: 8, title: "Hizmet Tamamlama", description: "Dava sonuçlandığında avukat hizmeti tamamlandı olarak işaretler.", actor: "lawyer" },
    { stepNumber: 9, title: "Onay ve Değerlendirme", description: "Müvekkil hizmeti onaylar ve avukatı puanlar.", actor: "client", deadline: "72 saat içinde" },
    { stepNumber: 10, title: "Ödeme Aktarımı", description: "Platform komisyonu düşüldükten sonra avukata ödeme yapılır.", actor: "system" },
  ];

  const activeSteps = activeTab === "listing" ? listingWorkflowSteps : acceptedWorkflowSteps;
  const current = activeSteps[activeIndex];
  const COOLDOWN_MS = 600;

  const navigateWithCooldown = React.useCallback((direction: "next" | "prev") => {
    if (isCooldown) return;
    setIsCooldown(true);
    if (direction === "next") {
      setActiveIndex((prev) => (prev + 1) % activeSteps.length);
    } else {
      setActiveIndex((prev) => (prev - 1 + activeSteps.length) % activeSteps.length);
    }
    setTimeout(() => setIsCooldown(false), COOLDOWN_MS);
  }, [isCooldown, activeSteps.length]);

  useEffect(() => { setActiveIndex(0); }, [activeTab]);

  useEffect(() => {
    const timer = setInterval(() => navigateWithCooldown("next"), 12000);
    return () => clearInterval(timer);
  }, [navigateWithCooldown]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') navigateWithCooldown("prev");
      if (e.key === 'ArrowRight') navigateWithCooldown("next");
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateWithCooldown]);

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      navigateWithCooldown(diff > 0 ? "next" : "prev");
    }
  };

  const actorColors: Record<string, string> = {
    client: "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
    lawyer: "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
    admin: "bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30",
    system: "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
  };
  const actorLabels: Record<string, string> = { client: "Müvekkil", lawyer: "Avukat", admin: "Admin", system: "Sistem" };
  const actorIcons: Record<string, React.ReactNode> = {
    client: <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5" />,
    lawyer: <Scale className="h-3 w-3 sm:h-3.5 sm:w-3.5" />,
    admin: <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5" />,
    system: <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />,
  };

  return (
    <motion.div 
      className="mb-6 sm:mb-10"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {/* Section Header */}
      <div className="text-center mb-3 sm:mb-5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] sm:text-xs font-medium mb-2">
          <FileCheck className="h-3 w-3" />
          Detaylı İş Akışı
        </div>
        <h3 className="text-base sm:text-lg md:text-xl font-bold text-foreground mb-1">
          Dava Hizmeti İş Akışı
        </h3>
        <p className="text-[11px] sm:text-xs text-muted-foreground max-w-sm mx-auto px-4">
          Her adım şeffaf, güvenli ve zaman sınırlı
        </p>
      </div>

      {/* Tab Navigation - compact */}
      <div className="flex gap-1.5 sm:gap-2 justify-center mb-3 sm:mb-5 px-2">
        <button
          onClick={() => setActiveTab("listing")}
          className={cn(
            "flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-lg border transition-all duration-200 text-left",
            activeTab === "listing" ? "border-primary bg-primary/10" : "border-border bg-card"
          )}
        >
          <div className={cn(
            "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md flex-shrink-0",
            activeTab === "listing" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
          )}>
            <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div className="min-w-0">
            <div className={cn("font-semibold text-[11px] sm:text-xs", activeTab === "listing" ? "text-primary" : "text-foreground")}>
              İlan Oluşturma
            </div>
            <div className="text-[9px] sm:text-[10px] text-muted-foreground">4 adım</div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab("accepted")}
          className={cn(
            "flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-lg border transition-all duration-200 text-left",
            activeTab === "accepted" ? "border-primary bg-primary/10" : "border-border bg-card"
          )}
        >
          <div className={cn(
            "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-md flex-shrink-0",
            activeTab === "accepted" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
          )}>
            <Scale className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div className="min-w-0">
            <div className={cn("font-semibold text-[11px] sm:text-xs", activeTab === "accepted" ? "text-primary" : "text-foreground")}>
              Dava Süreci
            </div>
            <div className="text-[9px] sm:text-[10px] text-muted-foreground">10 adım</div>
          </div>
        </button>
      </div>

      {/* Workflow Display - touch swipe, no scroll hijack */}
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full min-h-[260px] sm:min-h-[300px] md:min-h-[360px] flex items-center overflow-hidden rounded-lg sm:rounded-xl border border-border bg-gradient-to-br from-card via-card to-muted/30 cursor-default"
      >
        {/* Background number */}
        <div className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 pointer-events-none select-none">
          <AnimatePresence mode="wait">
            <motion.span
              key={activeIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 0.05, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="text-[80px] sm:text-[120px] md:text-[180px] font-bold text-foreground leading-none tracking-tighter"
            >
              {String(activeIndex + 1).padStart(2, "0")}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Content */}
        <div className="relative w-full p-3 sm:p-5 md:p-8 pl-10 sm:pl-14 md:pl-20">
          
          {/* Actor badge */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`badge-${activeIndex}-${activeTab}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mb-1.5 sm:mb-2"
            >
              <span className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium border",
                actorColors[current.actor]
              )}>
                {actorIcons[current.actor]}
                {actorLabels[current.actor]}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Title */}
          <AnimatePresence mode="wait">
            <motion.h4
              key={`title-${activeIndex}-${activeTab}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="text-sm sm:text-base md:text-xl font-bold text-foreground leading-snug mb-1.5 sm:mb-2"
            >
              {current.title}
            </motion.h4>
          </AnimatePresence>

          {/* Description */}
          <AnimatePresence mode="wait">
            <motion.p
              key={`desc-${activeIndex}-${activeTab}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="text-[11px] sm:text-xs md:text-sm text-muted-foreground leading-relaxed max-w-md mb-2 sm:mb-3"
            >
              {current.description}
            </motion.p>
          </AnimatePresence>

          {/* Deadline & Warning */}
          {(current.deadline || current.warning) && (
            <div className="flex flex-wrap gap-1 sm:gap-1.5 mb-3 sm:mb-4">
              {current.deadline && (
                <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded">
                  <Clock className="h-2.5 w-2.5" />
                  <span>{current.deadline}</span>
                </div>
              )}
              {current.warning && (
                <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  <span>{current.warning}</span>
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="h-px w-3 sm:w-5 bg-primary" />
              <p className="text-[10px] sm:text-xs text-foreground font-semibold">
                {current.stepNumber}/{activeSteps.length}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => navigateWithCooldown("prev")}
                disabled={isCooldown}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border bg-card flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
                aria-label="Önceki"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-foreground" />
              </button>
              <button
                onClick={() => navigateWithCooldown("next")}
                disabled={isCooldown}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border bg-card flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30"
                aria-label="Sonraki"
              >
                <ChevronRight className="w-3.5 h-3.5 text-foreground" />
              </button>
            </div>
          </div>
        </div>

        {/* Step dots */}
        <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-0.5 sm:gap-1">
          {activeSteps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (!isCooldown) {
                  setIsCooldown(true);
                  setActiveIndex(idx);
                  setTimeout(() => setIsCooldown(false), COOLDOWN_MS);
                }
              }}
              className={cn(
                "h-1 sm:h-1.5 rounded-full transition-all duration-300",
                idx === activeIndex ? "w-4 sm:w-5 bg-primary" : "w-1 sm:w-1.5 bg-border"
              )}
              aria-label={`Adım ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Cancellation & Penalties Info */}
      <motion.div 
        className="mx-auto max-w-4xl mt-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="text-center mb-6">
          <h4 className="text-lg font-semibold text-foreground flex items-center justify-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            İptal Koşulları ve Cezalar
          </h4>
          <p className="text-sm text-muted-foreground">Her iki tarafın hakları ve sorumlulukları</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Client Cancellation */}
          <motion.div 
            className="rounded-xl border border-border bg-card p-6"
            whileHover={{ scale: 1.02, borderColor: "hsl(var(--primary) / 0.5)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Users className="h-5 w-5" />
              </div>
              <h4 className="font-semibold text-foreground">Müvekkil İptal Koşulları</h4>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Avukat atanmadan önce: <strong className="text-foreground">Tam iade</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>Kapora ödendikten sonra: <strong className="text-foreground">%20 kapora kesintisi</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>Tam ödeme sonrası, 48+ saat önce: <strong className="text-foreground">%10 kesinti</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <span>24 saatten az kala: <strong className="text-foreground">%25 kesinti</strong></span>
              </li>
            </ul>
          </motion.div>

          {/* Lawyer Cancellation */}
          <motion.div 
            className="rounded-xl border border-border bg-card p-6"
            whileHover={{ scale: 1.02, borderColor: "hsl(var(--primary) / 0.5)" }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Scale className="h-5 w-5" />
              </div>
              <h4 className="font-semibold text-foreground">Avukat İptal Koşulları</h4>
            </div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Başvuru kabul edilmeden: <strong className="text-foreground">Cezasız geri çekilme</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>Kapora sonrası iptal: <strong className="text-foreground">Profil puanı düşer (-1)</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>Belge yüklememe: <strong className="text-foreground">Uyarı + puan düşüşü</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <span>Aylık 3+ iptal: <strong className="text-foreground">Hesap geçici askıya alma</strong></span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Important Notes */}
        <motion.div 
          className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex-shrink-0">
              <FileCheck className="h-4 w-4" />
            </div>
            <div>
              <h5 className="font-medium text-foreground mb-1">Önemli Bilgiler</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-muted-foreground" /> Tüm ödemeler escrow sistemi ile korunur</li>
                <li className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-muted-foreground" /> Anlaşmazlık durumunda platform arabuluculuk yapar</li>
                <li className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-muted-foreground" /> İptal cezaları mağdur tarafa tazminat olarak aktarılır</li>
                <li className="flex items-center gap-2"><span className="w-1 h-1 rounded-full bg-muted-foreground" /> Süre aşımlarında sistem otomatik işlem yapar</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const HowItWorks: React.FC<HowItWorksProps> = ({
  className,
  ...props
}) => {
  const clientToLawyerSteps: StepCardProps[] = [
    {
      icon: <Search className="h-6 w-6" />,
      title: "Avukat Arayın",
      description:
        "Uzmanlık alanı, konum ve bütçenize göre baro sicil kayıtlı avukatları filtreleyin.",
      benefits: [
        "Baro sicil numarası ile doğrulanmış avukatlar",
        "Detaylı profil ve uzmanlık alanları",
        "Şeffaf ücret bilgisi ve değerlendirmeler",
      ],
    },
    {
      icon: <Calendar className="h-6 w-6" />,
      title: "Randevu Alın",
      description:
        "Avukatın takviminden uygun saatleri görüp online veya yüz yüze görüşme planlayın.",
      benefits: [
        "Gerçek zamanlı müsaitlik takvimi",
        "Online video görüşme seçeneği",
        "Otomatik randevu hatırlatmaları",
      ],
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Güvenli Ödeme",
      description:
        "Escrow sistemi ile ödemeniz iş tamamlanana kadar güvende tutulur.",
      benefits: [
        "Escrow ile korunan ödemeler",
        "İş tamamlanmadan ödeme yapılmaz",
        "Anlaşmazlık durumunda arabuluculuk",
      ],
    },
  ];

  const caseListingSteps: StepCardProps[] = [
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Davanızı İlan Edin",
      description:
        "Dava detaylarınızı ve bütçenizi belirleyerek ilan oluşturun.",
      benefits: [
        "Detaylı dava açıklaması",
        "Bütçe aralığı belirleme",
        "Gizlilik garantisi",
      ],
    },
    {
      icon: <Scale className="h-6 w-6" />,
      title: "Teklifleri Değerlendirin",
      description:
        "Uzman avukatlardan gelen başvuruları inceleyin ve karşılaştırın.",
      benefits: [
        "Avukat profillerini karşılaştırma",
        "Teklif ve yaklaşım açıklamaları",
        "Doğrudan iletişim imkanı",
      ],
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      title: "Güvenli İşbirliği",
      description:
        "Seçtiğiniz avukatla güvenli mesajlaşma ve dosya paylaşımı yapın.",
      benefits: [
        "Şifreli mesajlaşma sistemi",
        "Güvenli dosya aktarımı",
        "Dava takip ve zaman çizelgesi",
      ],
    },
  ];

  return (
    <section
      id="how-it-works"
      className={cn("w-full bg-background/50 backdrop-blur-sm py-10 sm:py-14 md:py-20", className)}
      {...props}
    >
      <div className="container mx-auto px-3 sm:px-4">
        {/* Section Header */}
        <div className="mx-auto mb-8 sm:mb-12 max-w-4xl text-center">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-foreground mb-2 sm:mb-3">
            Sistem Nasıl Çalışır?
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            İster avukat arayın ister davanızı ilan edin - her iki yol da güvenli, şeffaf ve etkili
          </p>
        </div>

        {/* Client to Lawyer Flow */}
        <FlowSection
          title="Avukat Bulun"
          subtitle="Doğru avukatı bulun, randevu alın, güvenle çalışın"
          steps={clientToLawyerSteps}
        />

        {/* Case Listing Flow */}
        <FlowSection
          title="Dava İlanı Verin"
          subtitle="Davanızı ilan edin, teklifler alın, en uygun avukatı seçin"
          steps={caseListingSteps}
        />

        {/* Detailed Service Workflow */}
        <ServiceWorkflowSection />

        {/* Trust Badges */}
        <div className="mt-10 sm:mt-16 mx-auto max-w-4xl">
          <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-4 sm:p-6 md:p-8">
            <h3 className="text-base sm:text-lg md:text-xl font-semibold text-center text-foreground mb-4 sm:mb-6">
              Her İki Taraf da Korunur
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 md:gap-6 text-center">
              <div className="p-2 sm:p-3">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-2 sm:mb-3">
                  <Shield className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h4 className="font-medium text-foreground text-sm sm:text-base mb-1">Escrow Koruması</h4>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Ödemeler iş tamamlanana kadar güvende
                </p>
              </div>
              <div className="p-2 sm:p-3">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-2 sm:mb-3">
                  <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h4 className="font-medium text-foreground text-sm sm:text-base mb-1">Güvenli Dosya Paylaşımı</h4>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Şifreli ve güvenli belge aktarımı
                </p>
              </div>
              <div className="p-2 sm:p-3">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-2 sm:mb-3">
                  <Scale className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h4 className="font-medium text-foreground text-sm sm:text-base mb-1">Baro Sicil Doğrulaması</h4>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Tüm avukatlar resmi kayıtlarla doğrulanmış
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
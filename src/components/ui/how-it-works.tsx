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
  ChevronRight,
  Zap,
  Lock,
  Eye,
  Star,
  ArrowDown,
  CircleDot,
  Banknote,
  Gavel,
  UserCheck,
  BadgeCheck,
  MonitorPlay,
  ShieldCheck,
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

interface HowItWorksProps extends React.HTMLAttributes<HTMLElement> {}

// ─── Animated Counter ───
const AnimatedNumber: React.FC<{ value: number; suffix?: string }> = ({ value, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1500;
    const step = (timestamp: number) => {
      start = start || timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, value]);

  return <span ref={ref}>{count}{suffix}</span>;
};

// ─── Animated Flow Line ───
const FlowLine: React.FC<{ delay?: number }> = ({ delay = 0 }) => (
  <motion.div
    className="hidden md:flex items-center justify-center py-2"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{ delay }}
  >
    <motion.div
      className="w-px h-10 bg-gradient-to-b from-primary/60 to-primary/10 relative overflow-hidden"
      initial={{ scaleY: 0 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true }}
      transition={{ delay: delay + 0.2, duration: 0.5 }}
    >
      <motion.div
        className="absolute top-0 left-0 w-full h-3 bg-gradient-to-b from-primary to-transparent rounded-full"
        animate={{ y: [0, 40, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: delay + 0.5 }}
      />
    </motion.div>
  </motion.div>
);

// ─── Animated Horizontal Arrow ───
const HorizontalArrow: React.FC<{ delay?: number }> = ({ delay = 0 }) => (
  <motion.div
    className="hidden md:flex items-center justify-center px-2"
    initial={{ opacity: 0, scaleX: 0 }}
    whileInView={{ opacity: 1, scaleX: 1 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.4, type: "spring" }}
  >
    <div className="relative w-12 h-px bg-gradient-to-r from-primary/60 to-primary/20">
      <motion.div
        className="absolute top-1/2 -translate-y-1/2 left-0 w-2 h-2 rounded-full bg-primary"
        animate={{ x: [0, 40, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: delay + 0.3 }}
      />
      <ArrowRight className="absolute -right-2.5 -top-2 w-4 h-4 text-primary/60" />
    </div>
  </motion.div>
);

// ─── Mini UI Previews (system-internal visuals) ───

const SearchPreview: React.FC = () => (
  <motion.div
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 space-y-1.5 backdrop-blur-sm"
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 }}
  >
    <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted/60 border border-border/30">
      <Search className="w-3 h-3 text-primary" />
      <span className="text-[9px] text-muted-foreground">Ceza Hukuku, İstanbul...</span>
    </div>
    {[
      { name: "Av. Mehmet Y.", spec: "Ceza Hukuku", rating: "4.9" },
      { name: "Av. Elif K.", spec: "Ceza Hukuku", rating: "4.8" },
    ].map((lawyer, i) => (
      <motion.div
        key={i}
        className="flex items-center gap-2 p-1.5 rounded-md bg-muted/30 border border-border/20"
        initial={{ opacity: 0, x: -10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 + i * 0.15 }}
      >
        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
          <UserCheck className="w-2.5 h-2.5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[8px] font-medium text-foreground">{lawyer.name}</div>
          <div className="text-[7px] text-muted-foreground">{lawyer.spec}</div>
        </div>
        <div className="flex items-center gap-0.5">
          <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
          <span className="text-[7px] font-medium text-foreground">{lawyer.rating}</span>
        </div>
      </motion.div>
    ))}
  </motion.div>
);

const CalendarPreview: React.FC = () => {
  const hours = ["09:00", "10:30", "14:00", "15:30"];
  return (
    <motion.div
      className="rounded-lg border border-border/50 bg-card/80 p-2.5 backdrop-blur-sm"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center gap-1 mb-1.5">
        <Calendar className="w-3 h-3 text-primary" />
        <span className="text-[8px] font-medium text-foreground">Nisan 2026</span>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {hours.map((h, i) => (
          <motion.button
            key={h}
            className={cn(
              "px-1 py-1 rounded text-[7px] text-center border transition-all",
              i === 1 ? "bg-primary/20 border-primary/40 text-primary font-medium" : "bg-muted/30 border-border/30 text-muted-foreground"
            )}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 + i * 0.1, type: "spring", stiffness: 300 }}
            whileHover={{ scale: 1.1 }}
          >
            {h}
          </motion.button>
        ))}
      </div>
      <motion.div
        className="mt-1.5 flex items-center gap-1 text-[7px] text-primary"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.9 }}
      >
        <Video className="w-2.5 h-2.5" />
        <span>Online Görüşme</span>
      </motion.div>
    </motion.div>
  );
};

const EscrowPreview: React.FC = () => (
  <motion.div
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 backdrop-blur-sm"
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 }}
  >
    <div className="flex items-center gap-1 mb-2">
      <Lock className="w-3 h-3 text-primary" />
      <span className="text-[8px] font-medium text-foreground">Escrow Güvenlik</span>
    </div>
    <div className="space-y-1">
      {[
        { label: "Müvekkil Ödeme", status: "done", icon: CreditCard },
        { label: "Escrow Saklama", status: "active", icon: ShieldCheck },
        { label: "Avukata Aktarım", status: "pending", icon: Banknote },
      ].map((item, i) => (
        <motion.div
          key={i}
          className="flex items-center gap-1.5"
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 + i * 0.15 }}
        >
          <motion.div
            className={cn(
              "w-4 h-4 rounded-full flex items-center justify-center",
              item.status === "done" ? "bg-green-500/20" : item.status === "active" ? "bg-primary/20" : "bg-muted"
            )}
            animate={item.status === "active" ? { scale: [1, 1.2, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <item.icon className={cn(
              "w-2 h-2",
              item.status === "done" ? "text-green-500" : item.status === "active" ? "text-primary" : "text-muted-foreground"
            )} />
          </motion.div>
          <span className={cn(
            "text-[7px]",
            item.status === "done" ? "text-green-600 dark:text-green-400 line-through" : item.status === "active" ? "text-primary font-medium" : "text-muted-foreground"
          )}>
            {item.label}
          </span>
          {item.status === "done" && <CheckCircle2 className="w-2.5 h-2.5 text-green-500 ml-auto" />}
        </motion.div>
      ))}
    </div>
  </motion.div>
);

const CaseListingPreview: React.FC = () => (
  <motion.div
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 backdrop-blur-sm"
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 }}
  >
    <div className="flex items-center gap-1 mb-1.5">
      <Gavel className="w-3 h-3 text-primary" />
      <span className="text-[8px] font-medium text-foreground">Dava İlanı</span>
    </div>
    <div className="p-1.5 rounded-md bg-muted/30 border border-border/20 mb-1.5">
      <div className="text-[8px] font-medium text-foreground mb-0.5">Boşanma Davası</div>
      <div className="text-[7px] text-muted-foreground mb-1">Anlaşmalı boşanma ve velayet...</div>
      <div className="flex items-center gap-2">
        <span className="text-[7px] text-primary font-medium">₺5,000 - ₺15,000</span>
        <span className="text-[6px] text-muted-foreground bg-muted px-1 rounded">Aile Hukuku</span>
      </div>
    </div>
    <motion.div
      className="flex items-center gap-1 text-[7px] text-green-600 dark:text-green-400"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <CircleDot className="w-2.5 h-2.5" />
      <span>3 avukat başvurdu</span>
    </motion.div>
  </motion.div>
);

const OffersPreview: React.FC = () => (
  <motion.div
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 backdrop-blur-sm"
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 }}
  >
    <div className="flex items-center gap-1 mb-1.5">
      <Users className="w-3 h-3 text-primary" />
      <span className="text-[8px] font-medium text-foreground">Gelen Teklifler</span>
    </div>
    {[
      { name: "Av. Ali B.", price: "₺8,000", approach: "Arabuluculuk öncelikli" },
      { name: "Av. Zeynep D.", price: "₺12,000", approach: "Tam dava süreci" },
    ].map((offer, i) => (
      <motion.div
        key={i}
        className={cn(
          "p-1.5 rounded-md border mb-1 last:mb-0",
          i === 0 ? "bg-primary/5 border-primary/30" : "bg-muted/30 border-border/20"
        )}
        initial={{ opacity: 0, x: 10 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 + i * 0.2 }}
        whileHover={{ scale: 1.02 }}
      >
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[7px] font-medium text-foreground">{offer.name}</span>
          <span className="text-[7px] text-primary font-bold">{offer.price}</span>
        </div>
        <div className="text-[6px] text-muted-foreground">{offer.approach}</div>
      </motion.div>
    ))}
  </motion.div>
);

const CollaborationPreview: React.FC = () => (
  <motion.div
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 backdrop-blur-sm"
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 }}
  >
    <div className="flex items-center gap-1 mb-1.5">
      <MessageSquare className="w-3 h-3 text-primary" />
      <span className="text-[8px] font-medium text-foreground">Güvenli İşbirliği</span>
    </div>
    <div className="space-y-1">
      <motion.div
        className="flex gap-1.5"
        initial={{ opacity: 0, x: -5 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
      >
        <div className="w-4 h-4 rounded-full bg-blue-500/20 flex-shrink-0 flex items-center justify-center">
          <Users className="w-2 h-2 text-blue-500" />
        </div>
        <div className="bg-blue-500/10 rounded-md rounded-tl-none px-1.5 py-1 max-w-[80%]">
          <span className="text-[7px] text-foreground">Belgeleri yükledim</span>
        </div>
      </motion.div>
      <motion.div
        className="flex gap-1.5 justify-end"
        initial={{ opacity: 0, x: 5 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.7 }}
      >
        <div className="bg-primary/10 rounded-md rounded-tr-none px-1.5 py-1 max-w-[80%]">
          <span className="text-[7px] text-foreground">İnceleyip dönüş yapacağım</span>
        </div>
        <div className="w-4 h-4 rounded-full bg-purple-500/20 flex-shrink-0 flex items-center justify-center">
          <Scale className="w-2 h-2 text-purple-500" />
        </div>
      </motion.div>
    </div>
    <motion.div
      className="mt-1.5 flex items-center gap-1 text-[7px]"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.9 }}
    >
      <Lock className="w-2 h-2 text-green-500" />
      <span className="text-green-600 dark:text-green-400">E2E Şifreli</span>
    </motion.div>
  </motion.div>
);

// ─── Interactive Step Card ───
interface InteractiveStepProps {
  stepNum: number;
  icon: React.ElementType;
  title: string;
  description: string;
  highlights: string[];
  preview: React.ReactNode;
  index: number;
  color: string;
}

const InteractiveStep: React.FC<InteractiveStepProps> = ({
  stepNum, icon: Icon, title, description, highlights, preview, index, color
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      className="group relative"
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.15, type: "spring", stiffness: 100 }}
    >
      <div className="relative rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm overflow-hidden transition-all duration-500 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
        {/* Gradient accent top */}
        <motion.div
          className={cn("h-1 w-full", color)}
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ delay: index * 0.15 + 0.3, duration: 0.5 }}
          style={{ transformOrigin: "left" }}
        />

        <div className="p-4 sm:p-5">
          {/* Header */}
          <div className="flex items-start gap-3 mb-3">
            <motion.div
              className="relative flex-shrink-0"
              initial={{ scale: 0, rotate: -90 }}
              animate={isInView ? { scale: 1, rotate: 0 } : {}}
              transition={{ delay: index * 0.15 + 0.2, type: "spring", stiffness: 200 }}
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <motion.div
                className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px] sm:text-xs font-bold shadow-md"
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : {}}
                transition={{ delay: index * 0.15 + 0.4, type: "spring", stiffness: 300 }}
              >
                {stepNum}
              </motion.div>
            </motion.div>

            <div className="flex-1 min-w-0">
              <motion.h4
                className="font-bold text-foreground text-sm sm:text-base mb-1"
                initial={{ opacity: 0, x: -10 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: index * 0.15 + 0.3 }}
              >
                {title}
              </motion.h4>
              <motion.p
                className="text-xs text-muted-foreground leading-relaxed"
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ delay: index * 0.15 + 0.4 }}
              >
                {description}
              </motion.p>
            </div>
          </div>

          {/* Mini preview */}
          <div className="mb-3">
            {preview}
          </div>

          {/* Highlights */}
          <div className="space-y-1">
            {highlights.map((h, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-2"
                initial={{ opacity: 0, x: -10 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: index * 0.15 + 0.5 + i * 0.1 }}
              >
                <motion.div
                  className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                />
                <span className="text-[11px] text-muted-foreground">{h}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Animated Flow Diagram (system schema) ───
const SystemFlowDiagram: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  const nodes = [
    { icon: Users, label: "Müvekkil", color: "bg-blue-500/20 text-blue-500 border-blue-500/30" },
    { icon: Search, label: "Arama / İlan", color: "bg-primary/20 text-primary border-primary/30" },
    { icon: Scale, label: "Avukat", color: "bg-purple-500/20 text-purple-500 border-purple-500/30" },
    { icon: ShieldCheck, label: "Escrow", color: "bg-green-500/20 text-green-500 border-green-500/30" },
    { icon: BadgeCheck, label: "Onay", color: "bg-amber-500/20 text-amber-500 border-amber-500/30" },
  ];

  return (
    <motion.div
      ref={ref}
      className="hidden lg:flex items-center justify-center gap-2 py-8"
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : {}}
      transition={{ duration: 0.5 }}
    >
      {nodes.map((node, i) => (
        <React.Fragment key={i}>
          <motion.div
            className={cn("flex flex-col items-center gap-1.5 p-3 rounded-xl border backdrop-blur-sm", node.color)}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.15, type: "spring", stiffness: 150 }}
            whileHover={{ scale: 1.08, y: -4 }}
          >
            <motion.div
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }}
            >
              <node.icon className="w-5 h-5" />
            </motion.div>
            <span className="text-[10px] font-medium">{node.label}</span>
          </motion.div>
          {i < nodes.length - 1 && (
            <motion.div
              className="flex items-center"
              initial={{ opacity: 0, scaleX: 0 }}
              animate={isInView ? { opacity: 1, scaleX: 1 } : {}}
              transition={{ delay: i * 0.15 + 0.1, duration: 0.3 }}
            >
              <div className="relative w-8 sm:w-12 h-px bg-gradient-to-r from-border to-border/50">
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary shadow-sm shadow-primary/50"
                  animate={{ x: [0, 32, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
                />
              </div>
              <ArrowRight className="w-3 h-3 text-border -ml-1" />
            </motion.div>
          )}
        </React.Fragment>
      ))}
    </motion.div>
  );
};

// ─── Stats Bar ───
const StatsBar: React.FC = () => {
  const stats = [
    { value: 256, suffix: "-bit", label: "SSL Şifreleme" },
    { value: 100, suffix: "%", label: "Baro Doğrulaması" },
    { value: 48, suffix: " saat", label: "Escrow Süresi" },
    { value: 7, suffix: "/24", label: "Destek" },
  ];

  return (
    <motion.div
      className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-8 sm:mb-12"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {stats.map((stat, i) => (
        <motion.div
          key={i}
          className="text-center p-3 rounded-xl bg-card/50 border border-border/40 backdrop-blur-sm"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          whileHover={{ scale: 1.05, borderColor: "hsl(var(--primary) / 0.4)" }}
        >
          <div className="text-lg sm:text-xl font-bold text-primary">
            <AnimatedNumber value={stat.value} suffix={stat.suffix} />
          </div>
          <div className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</div>
        </motion.div>
      ))}
    </motion.div>
  );
};

// ─── Workflow Timeline (Detailed Process) ───
interface WorkflowStepData {
  stepNumber: number;
  title: string;
  description: string;
  actor: "client" | "lawyer" | "admin" | "system";
  deadline?: string;
  warning?: string;
}

const ServiceWorkflowSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"listing" | "accepted">("listing");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCooldown, setIsCooldown] = useState(false);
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
    if (direction === "next") setActiveIndex((prev) => (prev + 1) % activeSteps.length);
    else setActiveIndex((prev) => (prev - 1 + activeSteps.length) % activeSteps.length);
    setTimeout(() => setIsCooldown(false), COOLDOWN_MS);
  }, [isCooldown, activeSteps.length]);

  useEffect(() => { setActiveIndex(0); }, [activeTab]);
  useEffect(() => {
    const timer = setInterval(() => navigateWithCooldown("next"), 12000);
    return () => clearInterval(timer);
  }, [navigateWithCooldown]);

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchMove = (e: React.TouchEvent) => { touchEndX.current = e.touches[0].clientX; };
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) navigateWithCooldown(diff > 0 ? "next" : "prev");
  };

  const actorColors: Record<string, string> = {
    client: "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
    lawyer: "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
    admin: "bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30",
    system: "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
  };
  const actorLabels: Record<string, string> = { client: "Müvekkil", lawyer: "Avukat", admin: "Admin", system: "Sistem" };
  const actorIcons: Record<string, React.ReactNode> = {
    client: <Users className="h-3 w-3" />,
    lawyer: <Scale className="h-3 w-3" />,
    admin: <Shield className="h-3 w-3" />,
    system: <Clock className="h-3 w-3" />,
  };

  return (
    <motion.div
      className="mt-10 sm:mt-16"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {/* Section Header */}
      <div className="text-center mb-4 sm:mb-6">
        <motion.div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-2"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <FileCheck className="h-3.5 w-3.5" />
          Detaylı İş Akışı
        </motion.div>
        <motion.h3
          className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-1"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Dava Hizmeti İş Akışı
        </motion.h3>
        <p className="text-xs sm:text-sm text-muted-foreground">Her adım şeffaf, güvenli ve zaman sınırlı</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 justify-center mb-4 sm:mb-6 px-2">
        {[
          { key: "listing" as const, icon: FileText, label: "İlan Oluşturma", count: "4 adım" },
          { key: "accepted" as const, icon: Scale, label: "Dava Süreci", count: "10 adım" },
        ].map((tab) => (
          <motion.button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border transition-all duration-300",
              activeTab === tab.key ? "border-primary bg-primary/10 shadow-sm shadow-primary/10" : "border-border bg-card hover:border-primary/30"
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className={cn(
              "flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg",
              activeTab === tab.key ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
            )}>
              <tab.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
            <div className="text-left">
              <div className={cn("font-semibold text-xs", activeTab === tab.key ? "text-primary" : "text-foreground")}>{tab.label}</div>
              <div className="text-[10px] text-muted-foreground">{tab.count}</div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Desktop Timeline */}
      <div className="hidden md:block mx-auto max-w-3xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeSteps.map((step, idx) => (
              <motion.div
                key={`${activeTab}-${idx}`}
                className="relative flex gap-4"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                {idx < activeSteps.length - 1 && (
                  <motion.div
                    className="absolute left-5 top-12 w-0.5 bg-gradient-to-b from-primary/30 to-border origin-top"
                    initial={{ height: 0 }}
                    whileInView={{ height: "calc(100% - 2rem)" }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.08 + 0.3 }}
                  />
                )}
                <motion.div
                  className="relative flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm z-10"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 300, damping: 20, delay: idx * 0.08 }}
                  whileHover={{ scale: 1.15 }}
                >
                  {step.stepNumber}
                </motion.div>
                <div className="flex-1 pb-6">
                  <motion.div
                    className="rounded-xl border border-border bg-card p-4 transition-all duration-300 cursor-pointer"
                    whileHover={{ scale: 1.02, boxShadow: "0 10px 40px -10px rgba(0,0,0,0.15)", borderColor: "hsl(var(--primary) / 0.5)" }}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h4 className="font-semibold text-foreground text-sm">{step.title}</h4>
                      <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border", actorColors[step.actor])}>
                        {actorIcons[step.actor]}
                        {actorLabels[step.actor]}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{step.description}</p>
                    {step.deadline && (
                      <div className="flex items-center gap-2 text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg mb-1.5">
                        <Clock className="h-3 w-3" />
                        <span>Süre: {step.deadline}</span>
                      </div>
                    )}
                    {step.warning && (
                      <div className="flex items-center gap-2 text-[11px] text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-1 rounded-lg">
                        <AlertTriangle className="h-3 w-3" />
                        <span>{step.warning}</span>
                      </div>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mobile Carousel */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="md:hidden relative w-full min-h-[260px] flex items-center overflow-hidden rounded-xl border border-border bg-gradient-to-br from-card via-card to-muted/30"
      >
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 pointer-events-none select-none">
          <AnimatePresence mode="wait">
            <motion.span
              key={activeIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 0.05, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="text-[80px] font-bold text-foreground leading-none"
            >
              {String(activeIndex + 1).padStart(2, "0")}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="relative w-full p-3 pl-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeIndex}-${activeTab}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border mb-1.5", actorColors[current.actor])}>
                {actorIcons[current.actor]}
                {actorLabels[current.actor]}
              </span>
              <h4 className="text-sm font-bold text-foreground mb-1.5">{current.title}</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed max-w-md mb-2">{current.description}</p>
              {(current.deadline || current.warning) && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {current.deadline && (
                    <div className="flex items-center gap-1 text-[9px] text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                      <Clock className="h-2.5 w-2.5" />
                      <span>{current.deadline}</span>
                    </div>
                  )}
                  {current.warning && (
                    <div className="flex items-center gap-1 text-[9px] text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      <span>{current.warning}</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="h-px w-3 bg-primary" />
              <p className="text-[10px] text-foreground font-semibold">{current.stepNumber}/{activeSteps.length}</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => navigateWithCooldown("prev")} disabled={isCooldown} className="w-7 h-7 rounded-full border border-border bg-card flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30">
                <ChevronLeft className="w-3.5 h-3.5 text-foreground" />
              </button>
              <button onClick={() => navigateWithCooldown("next")} disabled={isCooldown} className="w-7 h-7 rounded-full border border-border bg-card flex items-center justify-center active:scale-90 transition-transform disabled:opacity-30">
                <ChevronRight className="w-3.5 h-3.5 text-foreground" />
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-0.5">
          {activeSteps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => { if (!isCooldown) { setIsCooldown(true); setActiveIndex(idx); setTimeout(() => setIsCooldown(false), COOLDOWN_MS); } }}
              className={cn("h-1 rounded-full transition-all duration-300", idx === activeIndex ? "w-4 bg-primary" : "w-1 bg-border")}
            />
          ))}
        </div>
      </div>

      {/* Cancellation & Penalties */}
      <motion.div
        className="mx-auto max-w-4xl mt-6 sm:mt-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="text-center mb-3 sm:mb-4">
          <h4 className="text-sm sm:text-base font-semibold text-foreground flex items-center justify-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            İptal Koşulları ve Cezalar
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              title: "Müvekkil İptal", icon: Users, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
              items: [
                { icon: CheckCircle2, color: "text-green-500", text: "Atanmadan önce:", bold: "Tam iade" },
                { icon: AlertTriangle, color: "text-amber-500", text: "Kapora sonrası:", bold: "%20 kesinti" },
                { icon: AlertTriangle, color: "text-amber-500", text: "Tam ödeme, 48+ saat:", bold: "%10 kesinti" },
                { icon: Shield, color: "text-red-500", text: "24 saatten az:", bold: "%25 kesinti" },
              ]
            },
            {
              title: "Avukat İptal", icon: Scale, color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
              items: [
                { icon: CheckCircle2, color: "text-green-500", text: "Kabul öncesi:", bold: "Cezasız" },
                { icon: AlertTriangle, color: "text-amber-500", text: "Kapora sonrası:", bold: "Puan -1" },
                { icon: AlertTriangle, color: "text-amber-500", text: "Belge yüklememe:", bold: "Uyarı" },
                { icon: Shield, color: "text-red-500", text: "3+ iptal/ay:", bold: "Askıya alma" },
              ]
            }
          ].map((section, si) => (
            <motion.div
              key={si}
              className="rounded-xl border border-border bg-card p-4"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + si * 0.15 }}
              whileHover={{ borderColor: "hsl(var(--primary) / 0.3)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", section.color)}>
                  <section.icon className="h-4 w-4" />
                </div>
                <h4 className="font-semibold text-foreground text-sm">{section.title}</h4>
              </div>
              <ul className="space-y-1.5">
                {section.items.map((item, ii) => (
                  <motion.li
                    key={ii}
                    className="flex items-start gap-1.5 text-xs text-muted-foreground"
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + si * 0.15 + ii * 0.08 }}
                  >
                    <item.icon className={cn("h-3 w-3 mt-0.5 flex-shrink-0", item.color)} />
                    <span>{item.text} <strong className="text-foreground">{item.bold}</strong></span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-start gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 flex-shrink-0">
              <FileCheck className="h-3 w-3" />
            </div>
            <div>
              <h5 className="font-medium text-foreground text-xs mb-0.5">Önemli Bilgiler</h5>
              <ul className="text-[11px] text-muted-foreground space-y-0.5">
                <li className="flex items-center gap-1.5"><span className="w-0.5 h-0.5 rounded-full bg-muted-foreground" /> Escrow ile korunan ödemeler</li>
                <li className="flex items-center gap-1.5"><span className="w-0.5 h-0.5 rounded-full bg-muted-foreground" /> Anlaşmazlıkta platform arabuluculuk yapar</li>
                <li className="flex items-center gap-1.5"><span className="w-0.5 h-0.5 rounded-full bg-muted-foreground" /> İptal cezaları mağdura aktarılır</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// ─── Trust Section ───
const TrustSection: React.FC = () => {
  const items = [
    { icon: Shield, title: "Escrow Koruması", desc: "Ödemeler iş tamamlanana kadar güvende" },
    { icon: FileText, title: "Güvenli Dosya Paylaşımı", desc: "Şifreli ve güvenli belge aktarımı" },
    { icon: Scale, title: "Baro Sicil Doğrulaması", desc: "Tüm avukatlar resmi kayıtlarla doğrulanmış" },
  ];

  return (
    <motion.div
      className="mt-10 sm:mt-16 mx-auto max-w-4xl"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div className="rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-5 sm:p-8 relative overflow-hidden">
        {/* Animated background gradient */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5"
          animate={{ backgroundPosition: ["0% 0%", "100% 0%", "0% 0%"] }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          style={{ backgroundSize: "200% 100%" }}
        />

        <motion.h3
          className="relative text-base sm:text-lg md:text-xl font-semibold text-center text-foreground mb-6"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Her İki Taraf da Korunur
        </motion.h3>

        <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-center">
          {items.map((item, i) => (
            <motion.div
              key={i}
              className="p-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, type: "spring" }}
              whileHover={{ y: -4 }}
            >
              <motion.div
                className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-3 border border-primary/20"
                whileHover={{ scale: 1.1, rotate: 5 }}
                animate={{ boxShadow: ["0 0 0 0 hsl(var(--primary) / 0)", "0 0 0 8px hsl(var(--primary) / 0.1)", "0 0 0 0 hsl(var(--primary) / 0)"] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
              >
                <item.icon className="h-6 w-6" />
              </motion.div>
              <h4 className="font-medium text-foreground text-sm mb-1">{item.title}</h4>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

// ─── Main Export ───
export const HowItWorks: React.FC<HowItWorksProps> = ({ className, ...props }) => {
  const flowSteps = [
    {
      stepNum: 1, icon: Search, title: "Avukat Arayın", color: "bg-gradient-to-r from-blue-500 to-blue-600",
      description: "Uzmanlık alanı, konum ve bütçenize göre baro sicil kayıtlı avukatları filtreleyin.",
      highlights: ["Baro sicil numarası ile doğrulanmış", "Detaylı profil ve uzmanlık alanları", "Şeffaf ücret ve değerlendirmeler"],
      preview: <SearchPreview />,
    },
    {
      stepNum: 2, icon: Calendar, title: "Randevu Alın", color: "bg-gradient-to-r from-primary to-primary/80",
      description: "Avukatın takviminden uygun saatleri görüp online veya yüz yüze görüşme planlayın.",
      highlights: ["Gerçek zamanlı müsaitlik takvimi", "Online video görüşme seçeneği", "Otomatik randevu hatırlatmaları"],
      preview: <CalendarPreview />,
    },
    {
      stepNum: 3, icon: Shield, title: "Güvenli Ödeme", color: "bg-gradient-to-r from-green-500 to-emerald-600",
      description: "Escrow sistemi ile ödemeniz iş tamamlanana kadar güvende tutulur.",
      highlights: ["Escrow ile korunan ödemeler", "İş tamamlanmadan ödeme aktarılmaz", "Anlaşmazlık durumunda arabuluculuk"],
      preview: <EscrowPreview />,
    },
  ];

  const caseSteps = [
    {
      stepNum: 1, icon: FileText, title: "Davanızı İlan Edin", color: "bg-gradient-to-r from-purple-500 to-purple-600",
      description: "Dava detaylarınızı ve bütçenizi belirleyerek ilan oluşturun.",
      highlights: ["Detaylı dava açıklaması", "Bütçe aralığı belirleme", "Gizlilik garantisi"],
      preview: <CaseListingPreview />,
    },
    {
      stepNum: 2, icon: Scale, title: "Teklifleri Değerlendirin", color: "bg-gradient-to-r from-amber-500 to-orange-600",
      description: "Uzman avukatlardan gelen başvuruları inceleyin ve karşılaştırın.",
      highlights: ["Avukat profillerini karşılaştırma", "Teklif ve yaklaşım açıklamaları", "Doğrudan iletişim imkanı"],
      preview: <OffersPreview />,
    },
    {
      stepNum: 3, icon: MessageSquare, title: "Güvenli İşbirliği", color: "bg-gradient-to-r from-teal-500 to-cyan-600",
      description: "Seçtiğiniz avukatla güvenli mesajlaşma ve dosya paylaşımı yapın.",
      highlights: ["Şifreli mesajlaşma sistemi", "Güvenli dosya aktarımı", "Dava takip ve zaman çizelgesi"],
      preview: <CollaborationPreview />,
    },
  ];

  return (
    <section
      id="how-it-works"
      className={cn("w-full bg-background/50 backdrop-blur-sm py-12 sm:py-16 md:py-24", className)}
      {...props}
    >
      <div className="container mx-auto px-3 sm:px-4">
        {/* Animated Section Header */}
        <div className="mx-auto mb-8 sm:mb-12 max-w-4xl text-center">
          <motion.div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4"
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            >
              <Zap className="h-3.5 w-3.5" />
            </motion.div>
            Kolay & Güvenli Süreç
          </motion.div>

          <motion.h2
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-3"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, type: "spring", stiffness: 100 }}
          >
            Sistem Nasıl{" "}
            <motion.span
              className="text-primary relative inline-block"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              Çalışır?
              <motion.div
                className="absolute -bottom-1 left-0 h-0.5 bg-primary/60 rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: "100%" }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.5 }}
              />
            </motion.span>
          </motion.h2>

          <motion.p
            className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            İster avukat arayın ister davanızı ilan edin — her iki yol da güvenli, şeffaf ve etkili
          </motion.p>
        </div>

        {/* System Flow Diagram */}
        <SystemFlowDiagram />

        {/* Stats */}
        <StatsBar />

        {/* ── Yol 1: Avukat Bulun ── */}
        <div className="mb-12 sm:mb-16">
          <motion.div
            className="text-center mb-6 sm:mb-8"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-medium mb-2"
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
            >
              <Search className="h-3 w-3" />
              Yol 1
            </motion.div>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-1">Avukat Bulun</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Doğru avukatı bulun, randevu alın, güvenle çalışın</p>
          </motion.div>

          <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {flowSteps.map((step, i) => (
              <React.Fragment key={i}>
                <InteractiveStep
                  stepNum={step.stepNum}
                  icon={step.icon}
                  title={step.title}
                  description={step.description}
                  highlights={step.highlights}
                  preview={step.preview}
                  index={i}
                  color={step.color}
                />
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* ── Yol 2: Dava İlanı Verin ── */}
        <div className="mb-8 sm:mb-12">
          <motion.div
            className="text-center mb-6 sm:mb-8"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <motion.div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-medium mb-2"
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
            >
              <FileText className="h-3 w-3" />
              Yol 2
            </motion.div>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-1">Dava İlanı Verin</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Davanızı ilan edin, teklifler alın, en uygun avukatı seçin</p>
          </motion.div>

          <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {caseSteps.map((step, i) => (
              <InteractiveStep
                key={i}
                stepNum={step.stepNum}
                icon={step.icon}
                title={step.title}
                description={step.description}
                highlights={step.highlights}
                preview={step.preview}
                index={i}
                color={step.color}
              />
            ))}
          </div>
        </div>

        {/* Detailed Workflow */}
        <ServiceWorkflowSection />

        {/* Trust Section */}
        <TrustSection />
      </div>
    </section>
  );
};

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
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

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
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 space-y-1.5 "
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
      { name: "Av. Mehmet Y.", spec: "Ceza Hukuku" },
      { name: "Av. Elif K.", spec: "Ceza Hukuku" },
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
        <BadgeCheck className="w-3 h-3 text-primary" />
      </motion.div>
    ))}
  </motion.div>
);

const CalendarPreview: React.FC = () => {
  const hours = ["09:00", "10:30", "14:00", "15:30"];
  return (
    <motion.div
      className="rounded-lg border border-border/50 bg-card/80 p-2.5 "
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
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 "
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
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 "
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: 0.3 }}
  >
    <div className="flex items-center gap-1 mb-1.5">
      <Gavel className="w-3 h-3 text-primary" />
      <span className="text-[8px] font-medium text-foreground">Danışmanlık Talebi</span>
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
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 "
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
    className="rounded-lg border border-border/50 bg-card/80 p-2.5 "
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
      <div className="relative rounded-2xl border border-border/60 bg-card/70  overflow-hidden transition-all duration-500 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5">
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
    { icon: Search, label: "Arama / Talep", color: "bg-primary/20 text-primary border-primary/30" },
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
            className={cn("flex flex-col items-center gap-1.5 p-3 rounded-xl border ", node.color)}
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
          className="text-center p-3 rounded-xl bg-card/50 border border-border/40 "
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

// ─── Workflow Phase Data ───
interface PhaseStepData {
  title: string;
  description: string;
  actor: "client" | "lawyer" | "admin" | "system";
  icon: React.ElementType;
  deadline?: string;
  warning?: string;
}

const actorConfig: Record<string, { color: string; bg: string; label: string; icon: React.ElementType }> = {
  client: { color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/15 border-blue-500/30", label: "Müvekkil", icon: Users },
  lawyer: { color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-500/15 border-purple-500/30", label: "Avukat", icon: Scale },
  admin: { color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500/15 border-orange-500/30", label: "Admin", icon: Shield },
  system: { color: "text-green-600 dark:text-green-400", bg: "bg-green-500/15 border-green-500/30", label: "Sistem", icon: Clock },
};

// ─── Horizontal Step Card ───
const HorizontalStepCard: React.FC<{
  step: PhaseStepData;
  index: number;
  total: number;
  isActive: boolean;
  onClick: () => void;
}> = ({ step, index, total, isActive, onClick }) => {
  const actor = actorConfig[step.actor];
  const ActorIcon = actor.icon;

  return (
    <motion.div
      className="relative flex flex-col items-center flex-shrink-0"
      style={{ width: total > 6 ? "140px" : "180px" }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 150 }}
    >
      {/* Step number + icon */}
      <motion.div
        className={cn(
          "relative w-11 h-11 rounded-full flex items-center justify-center border-2 cursor-pointer z-10 transition-all duration-300",
          isActive
            ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/30"
            : "bg-card border-border/60 text-muted-foreground hover:border-primary/40"
        )}
        onClick={onClick}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }}
      >
        <step.icon className="w-4.5 h-4.5" />
        <motion.div
          className={cn(
            "absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shadow-md",
            isActive ? "bg-primary-foreground text-primary" : "bg-muted text-muted-foreground"
          )}
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.08 + 0.15, type: "spring", stiffness: 300 }}
        >
          {index + 1}
        </motion.div>
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-primary"
            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </motion.div>

      {/* Connecting line */}
      {index < total - 1 && (
        <motion.div
          className="absolute top-5 left-[calc(50%+22px)] h-px bg-gradient-to-r from-primary/40 to-border/30"
          style={{ width: total > 6 ? "calc(140px - 44px)" : "calc(180px - 48px)" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.08 + 0.2, duration: 0.4 }}
        >
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary"
            animate={{ x: [0, 100, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: index * 0.4 }}
          />
        </motion.div>
      )}

      {/* Title below */}
      <motion.p
        className={cn(
          "text-[10px] font-medium text-center mt-2 leading-tight px-1 transition-colors",
          isActive ? "text-primary" : "text-muted-foreground"
        )}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.08 + 0.1 }}
      >
        {step.title}
      </motion.p>

      {/* Actor badge */}
      <motion.span
        className={cn("inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-medium border mt-1", actor.bg, actor.color)}
        initial={{ opacity: 0, scale: 0.7 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.08 + 0.2 }}
      >
        <ActorIcon className="h-2 w-2" />
        {actor.label}
      </motion.span>
    </motion.div>
  );
};

// ─── Step Detail Panel ───
const StepDetailPanel: React.FC<{ step: PhaseStepData; stepIndex: number }> = ({ step, stepIndex }) => {
  const actor = actorConfig[step.actor];
  const ActorIcon = actor.icon;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepIndex}
        className="rounded-xl border border-border/60 bg-card/80  p-4 sm:p-5 mt-4"
        initial={{ opacity: 0, y: 15, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.97 }}
        transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
      >
        <div className="flex items-start gap-3">
          <motion.div
            className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 flex-shrink-0"
            initial={{ rotate: -90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <step.icon className="w-5 h-5 text-primary" />
          </motion.div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <motion.span
                className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                Adım {stepIndex + 1}
              </motion.span>
              <h4 className="font-semibold text-foreground text-sm sm:text-base">{step.title}</h4>
              <motion.span
                className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border", actor.bg, actor.color)}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15, type: "spring" }}
              >
                <ActorIcon className="h-2.5 w-2.5" />
                {actor.label}
              </motion.span>
            </div>
            <motion.p
              className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              {step.description}
            </motion.p>
            {(step.deadline || step.warning) && (
              <motion.div
                className="flex flex-wrap gap-1.5 mt-2"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                {step.deadline && (
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
                    <Clock className="h-3 w-3" />
                    <span>{step.deadline}</span>
                  </div>
                )}
                {step.warning && (
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20">
                    <AlertTriangle className="h-3 w-3" />
                    <span>{step.warning}</span>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// ─── Horizontal Funnel ───
const HorizontalFunnel: React.FC<{ steps: PhaseStepData[]; activeStep: number; onStepClick: (i: number) => void }> = ({ steps, activeStep, onStepClick }) => {
  return (
    <div className="relative py-4">
      <div className="flex items-stretch gap-0 overflow-x-auto pb-2 scrollbar-hide">
        {steps.map((step, i) => {
          const actor = actorConfig[step.actor];
          const widthPercent = 100 - (i * (40 / steps.length));
          const isActive = i === activeStep;

          return (
            <motion.div
              key={i}
              className="relative flex-shrink-0 cursor-pointer group"
              style={{ width: `${Math.max(widthPercent, 65)}%`, minWidth: "140px", maxWidth: "320px" }}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, type: "spring" }}
              onClick={() => onStepClick(i)}
            >
              <motion.div
                className={cn(
                  "relative h-14 sm:h-16 flex items-center gap-2 px-3 sm:px-4 rounded-lg border transition-all duration-300",
                  isActive
                    ? "bg-primary/10 border-primary/40 shadow-md shadow-primary/10"
                    : "bg-card/60 border-border/40 hover:border-primary/30"
                )}
                whileHover={{ scale: 1.02 }}
                style={{
                  clipPath: i < steps.length - 1
                    ? "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)"
                    : "polygon(0 0, 100% 0, 100% 100%, 0 100%, 12px 50%)",
                  marginLeft: i > 0 ? "-8px" : "0",
                }}
              >
                <motion.div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0",
                    isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                  animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {i + 1}
                </motion.div>
                <div className="min-w-0 ml-1">
                  <p className={cn("text-[10px] sm:text-xs font-medium truncate", isActive ? "text-primary" : "text-foreground")}>
                    {step.title}
                  </p>
                  <span className={cn("text-[8px]", actor.color)}>{actor.label}</span>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Horizontal Timeline ───
const HorizontalTimeline: React.FC<{ steps: PhaseStepData[]; activeStep: number; onStepClick: (i: number) => void }> = ({ steps, activeStep, onStepClick }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to active step
  useEffect(() => {
    if (!scrollRef.current) return;
    const stepWidth = steps.length > 6 ? 140 : 180;
    const scrollTarget = activeStep * stepWidth - scrollRef.current.clientWidth / 2 + stepWidth / 2;
    scrollRef.current.scrollTo({ left: Math.max(0, scrollTarget), behavior: "smooth" });
  }, [activeStep, steps.length]);

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -220 : 220, behavior: "smooth" });
  };

  return (
    <div className="relative">
      {/* Scroll buttons */}
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-card/90 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-all shadow-md "
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-card/90 border border-border/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-all shadow-md "
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <div
        ref={scrollRef}
        className="flex items-start gap-0 overflow-x-auto px-10 py-4 scroll-smooth scrollbar-hide"
      >
        {steps.map((step, i) => (
          <HorizontalStepCard
            key={i}
            step={step}
            index={i}
            total={steps.length}
            isActive={i === activeStep}
            onClick={() => onStepClick(i)}
          />
        ))}
      </div>
    </div>
  );
};

// ─── Phase Tab Component ───
// ─── Mobile Step Card (swipe-style full card) ───
const MobileStepCard: React.FC<{ step: PhaseStepData; stepIndex: number; total: number }> = ({ step, stepIndex, total }) => {
  const actor = actorConfig[step.actor];
  const ActorIcon = actor.icon;

  return (
    <motion.div
      className="w-full rounded-2xl border border-border/60 bg-card/80  overflow-hidden"
      initial={{ opacity: 0, scale: 0.92, rotateY: -8 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      exit={{ opacity: 0, scale: 0.92, rotateY: 8 }}
      transition={{ duration: 0.4, type: "spring", stiffness: 180, damping: 20 }}
    >
      {/* Progress bar */}
      <div className="h-1 bg-muted/30 w-full">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-r-full"
          initial={{ width: 0 }}
          animate={{ width: `${((stepIndex + 1) / total) * 100}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>

      <div className="p-4">
        {/* Step number + icon header */}
        <div className="flex items-center gap-3 mb-3">
          <motion.div
            className="relative w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20"
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          >
            <step.icon className="w-6 h-6 text-primary" />
            <motion.div
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shadow-lg"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              {stepIndex + 1}
            </motion.div>
          </motion.div>

          <div className="flex-1 min-w-0">
            <motion.h4
              className="font-bold text-foreground text-sm leading-tight"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              {step.title}
            </motion.h4>
            <motion.span
              className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border mt-1", actor.bg, actor.color)}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25, type: "spring" }}
            >
              <ActorIcon className="h-2.5 w-2.5" />
              {actor.label}
            </motion.span>
          </div>
        </div>

        {/* Description */}
        <motion.p
          className="text-xs text-muted-foreground leading-relaxed mb-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {step.description}
        </motion.p>

        {/* Deadline / Warning chips */}
        {(step.deadline || step.warning) && (
          <motion.div
            className="flex flex-wrap gap-1.5"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {step.deadline && (
              <div className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20">
                <Clock className="h-2.5 w-2.5" />
                <span>{step.deadline}</span>
              </div>
            )}
            {step.warning && (
              <div className="flex items-center gap-1 text-[10px] text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20">
                <AlertTriangle className="h-2.5 w-2.5" />
                <span>{step.warning}</span>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// ─── Mobile Workflow View ───
const MobileWorkflowView: React.FC<{
  steps: PhaseStepData[];
  activeStep: number;
  onStepClick: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
}> = ({ steps, activeStep, onStepClick, onPrev, onNext }) => {
  // Swipe handling
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) onNext();
      else onPrev();
    }
  }, [onNext, onPrev]);

  return (
    <div className="relative">
      {/* Card area with swipe */}
      <div
        className="overflow-hidden px-1"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          <MobileStepCard
            key={activeStep}
            step={steps[activeStep]}
            stepIndex={activeStep}
            total={steps.length}
          />
        </AnimatePresence>
      </div>

      {/* Navigation arrows */}
      <div className="flex items-center justify-between mt-3 px-1">
        <motion.button
          onClick={onPrev}
          disabled={activeStep === 0}
          className="w-9 h-9 rounded-full bg-card border border-border/60 flex items-center justify-center text-muted-foreground disabled:opacity-30 hover:text-primary hover:border-primary/40 transition-all shadow-sm"
          whileTap={{ scale: 0.9 }}
        >
          <ChevronLeft className="w-4 h-4" />
        </motion.button>

        {/* Dot indicators with scroll effect */}
        <div className="flex items-center gap-1.5 overflow-hidden max-w-[200px] justify-center">
          {steps.map((_, i) => {
            const distance = Math.abs(i - activeStep);
            return (
              <motion.button
                key={i}
                onClick={() => onStepClick(i)}
                className="rounded-full flex-shrink-0"
                animate={{
                  width: i === activeStep ? 20 : 8,
                  height: 8,
                  backgroundColor: i === activeStep ? "hsl(var(--primary))" : "hsl(var(--border))",
                  opacity: distance > 4 ? 0.3 : 1,
                  scale: distance > 4 ? 0.6 : 1,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                whileTap={{ scale: 0.8 }}
              />
            );
          })}
        </div>

        <motion.button
          onClick={onNext}
          disabled={activeStep === steps.length - 1}
          className="w-9 h-9 rounded-full bg-card border border-border/60 flex items-center justify-center text-muted-foreground disabled:opacity-30 hover:text-primary hover:border-primary/40 transition-all shadow-sm"
          whileTap={{ scale: 0.9 }}
        >
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Step counter */}
      <motion.div
        className="text-center mt-2 text-[11px] text-muted-foreground"
        key={activeStep}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <span className="text-primary font-semibold">{activeStep + 1}</span>
        <span> / {steps.length}</span>
      </motion.div>
    </div>
  );
};

const WorkflowPhaseTab: React.FC<{
  badge: string;
  badgeIcon: React.ElementType;
  badgeColor: string;
  title: string;
  subtitle: string;
  steps: PhaseStepData[];
  viewMode: "timeline" | "funnel";
}> = ({ badge, badgeIcon: BadgeIcon, badgeColor, title, subtitle, steps, viewMode }) => {
  const [activeStep, setActiveStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const lastInteractionRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const isMobile = useIsMobile();

  const handleStepClick = useCallback((i: number) => {
    setActiveStep(i);
    setPaused(true);
    lastInteractionRef.current = Date.now();
  }, []);

  const handlePrev = useCallback(() => {
    setActiveStep(prev => Math.max(0, prev - 1));
    setPaused(true);
    lastInteractionRef.current = Date.now();
  }, []);

  const handleNext = useCallback(() => {
    setActiveStep(prev => Math.min(steps.length - 1, prev + 1));
    setPaused(true);
    lastInteractionRef.current = Date.now();
  }, [steps.length]);

  // Resume auto-advance after 7s of inactivity
  useEffect(() => {
    if (!paused) return;
    const check = setInterval(() => {
      if (Date.now() - lastInteractionRef.current >= 7000) {
        setPaused(false);
      }
    }, 1000);
    return () => clearInterval(check);
  }, [paused]);

  // Auto-advance only when not paused
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveStep(prev => (prev + 1) % steps.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [steps.length, paused]);

  return (
    <motion.div
      ref={ref}
      className="mb-6"
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : {}}
      transition={{ duration: 0.5 }}
    >
      {/* Phase Header */}
      <div className="text-center mb-3">
        <motion.div
          className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium mb-2 border", badgeColor)}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ type: "spring" }}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <BadgeIcon className="h-3.5 w-3.5" />
          </motion.div>
          {badge}
          <span className="text-[9px] opacity-70 ml-1">({steps.length} adım)</span>
        </motion.div>
        <motion.h3
          className="text-base sm:text-lg md:text-xl font-bold text-foreground mb-0.5"
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1 }}
        >
          {title}
        </motion.h3>
        <motion.p
          className="text-xs text-muted-foreground max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.15 }}
        >
          {subtitle}
        </motion.p>
      </div>

      {/* Mobile vs Desktop visualization */}
      {isMobile ? (
        <MobileWorkflowView
          steps={steps}
          activeStep={activeStep}
          onStepClick={handleStepClick}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      ) : (
        <>
          {viewMode === "funnel" ? (
            <HorizontalFunnel steps={steps} activeStep={activeStep} onStepClick={handleStepClick} />
          ) : (
            <HorizontalTimeline steps={steps} activeStep={activeStep} onStepClick={handleStepClick} />
          )}

          {/* Step detail - desktop only */}
          <div className="mx-auto max-w-2xl">
            <StepDetailPanel step={steps[activeStep]} stepIndex={activeStep} />
          </div>

          {/* Step dots - desktop only */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {steps.map((_, i) => (
              <motion.button
                key={i}
                onClick={() => handleStepClick(i)}
                className={cn(
                  "rounded-full transition-all duration-300",
                  i === activeStep ? "w-6 h-2 bg-primary" : "w-2 h-2 bg-border hover:bg-primary/40"
                )}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
              />
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
};

// ─── Detailed Workflow Sections ───
const DetailedWorkflowSections: React.FC = () => {
  const [activePhase, setActivePhase] = useState(0);

  const lawyerSearchSteps: PhaseStepData[] = [
    { title: "Avukat Arama & Filtreleme", description: "Uzmanlık alanı, şehir, deneyim ve bütçe kriterlerine göre baro sicilli avukatları arayın.", actor: "client", icon: Search },
    { title: "Profil İnceleme", description: "Avukatın detaylı profilini, hizmetlerini, ücretlerini ve müvekkil yorumlarını inceleyin.", actor: "client", icon: Eye },
    { title: "Randevu Talebi & Ön Görüşme Bedeli", description: "Uygun avukata randevu talebi gönderin. Avukatın belirlediği ön görüşme katılım bedelini ödeyin.", actor: "client", icon: Calendar, deadline: "Ödeme anında", warning: "Ön görüşme bedeli escrow'da saklanır" },
    { title: "Avukat Onay/Ret", description: "Avukat randevu talebini kabul veya reddeder. Ret durumunda ön görüşme bedeli iade edilir.", actor: "lawyer", icon: CheckCircle2, deadline: "24 saat içinde", warning: "Yanıt verilmezse otomatik iptal" },
    { title: "Görüşme Gerçekleştirme", description: "Online video veya yüz yüze görüşme gerçekleştirilir. Tüm iletişim platform üzerinden yapılır.", actor: "system", icon: Video },
    { title: "Görüşme Sonrası Karar", description: "Avukat: İade Et, Hizmet Bedeline Mahsup Et veya Ön Görüşme Bedeli Olarak Bırak seçenekleri.", actor: "lawyer", icon: Wallet },
  ];

  const caseListingSteps: PhaseStepData[] = [
    { title: "Danışmanlık Talebi Oluşturma", description: "Hukuki sorununuzu ve beklentilerinizi yazın. Talep, gizli paylaşım kuralları çerçevesinde baro sicilli avukatlarla paylaşılır.", actor: "client", icon: FileText, deadline: "Talep süresi: 30 gün" },
    { title: "Ön Değerlendirmeler", description: "Baro sicilli avukatlar talebinize mesleki ön değerlendirme sunar. Vekâlet ilişkisi taraflar arasında kurulur.", actor: "system", icon: Users },
    { title: "Değerlendirmeleri İnceleme", description: "Gelen ön değerlendirmeleri karşılaştırın. Avukat profillerini yan yana inceleyin.", actor: "client", icon: Eye },
    { title: "Avukat Seçimi", description: "Tercih ettiğiniz avukatı seçin. Seçim sonrası AAÜT çerçevesinde ön görüşme süreci başlar.", actor: "client", icon: UserCheck, warning: "Süresinde seçim yapılmazsa talep kapanır" },
  ];

  const caseAcceptanceSteps: PhaseStepData[] = [
    { title: "Kapora Ödemesi (%20)", description: "Toplam hizmet bedelinin %20'si kapora olarak ödenir ve escrow hesabında güvenle muhafaza edilir.", actor: "client", icon: CreditCard, deadline: "24 saat içinde", warning: "Süresinde ödenmezse süreç iptal" },
    { title: "Hizmet Sözleşmesi İmzası", description: "Platform standart hizmet sözleşmesi her iki tarafa dijital olarak sunulur ve onaylanır.", actor: "system", icon: FileCheck, deadline: "Kapora sonrası anında" },
    { title: "Zorunlu Belge Yükleme", description: "Avukat, kimlik ve mesleki belgelerini sisteme yükler. Belgeler admin doğrulamasına gönderilir.", actor: "lawyer", icon: Upload, deadline: "72 saat içinde", warning: "Yüklenmezse askıya alınır" },
    { title: "Admin Belge Doğrulama", description: "Admin ekibi belgeleri titizlikle inceler. Eksik belgeler düzeltme için geri gönderilir.", actor: "admin", icon: Shield, deadline: "24 saat içinde", warning: "3 kez ret → otomatik iptal" },
    { title: "Kalan Ödeme (%80)", description: "Belgeler onaylandıktan sonra müvekkil kalan %80 tutarı öder. Taksitli plan seçilebilir.", actor: "client", icon: Banknote, deadline: "48 saat içinde", warning: "Ödenmezse kapora kesilir" },
    { title: "Hizmet Süreci Başlangıcı", description: "Avukat dava üzerinde çalışmaya başlar. İletişim şifreli mesajlaşma ile yapılır.", actor: "lawyer", icon: Scale },
    { title: "İlerleme Takibi", description: "Dava aşamaları gerçek zamanlı güncellenir. Otomatik bildirimler ve zaman çizelgesi.", actor: "system", icon: Clock },
    { title: "Hizmet Tamamlama", description: "Dava sonuçlandığında avukat hizmeti tamamlandı olarak işaretler. Belgeler arşivlenir.", actor: "lawyer", icon: CheckCircle2 },
    { title: "Müvekkil Onayı", description: "Müvekkil onaylar, 48 saatlik itiraz süresi başlar. Sorun yoksa ödeme otomatik serbest bırakılır.", actor: "client", icon: BadgeCheck, deadline: "72 saat içinde" },
    { title: "Ödeme Aktarımı", description: "Platform komisyonu (%12) düşüldükten sonra avukatın net tutarı banka hesabına aktarılır.", actor: "system", icon: Wallet },
  ];

  const phases = [
    {
      badge: "Avukat Arama", badgeIcon: Search,
      badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
      title: "Avukat Bulun & Görüşün", subtitle: "Arama, randevu ve ön görüşme süreci",
      steps: lawyerSearchSteps, viewMode: "timeline" as const,
      tabColor: "bg-blue-500",
    },
    {
      badge: "Danışmanlık Talebi", badgeIcon: FileText,
      badgeColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
      title: "Danışmanlık Talebi Oluşturun", subtitle: "Talebinizi iletin, ön değerlendirme alın, avukatınızı seçin",
      steps: caseListingSteps, viewMode: "funnel" as const,
      tabColor: "bg-purple-500",
    },
    {
      badge: "Dava Alım Süreci", badgeIcon: Gavel,
      badgeColor: "bg-primary/10 text-primary border-primary/30",
      title: "Dava Hizmeti Baştan Sona", subtitle: "Kapora'dan hizmet tamamlamaya tüm süreç",
      steps: caseAcceptanceSteps, viewMode: "timeline" as const,
      tabColor: "bg-primary",
    },
  ];

  return (
    <motion.div
      className="mt-10 sm:mt-16"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      {/* Section Header */}
      <div className="text-center mb-6 sm:mb-8">
        <motion.div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3"
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            <FileCheck className="h-3.5 w-3.5" />
          </motion.div>
          Detaylı İş Akışları
        </motion.div>
        <motion.h3
          className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Her Adım{" "}
          <span className="text-primary">Şeffaf</span>, Güvenli ve Zaman Sınırlı
        </motion.h3>
      </div>

      {/* ─── Hibrit Mahsup Modeli — 3 Adımlık Akış ─── */}
      <motion.div
        className="mx-auto max-w-5xl mb-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold mb-2">
            <Scale className="h-3.5 w-3.5" />
            AAÜT 2026 Uyumlu — Hibrit Mahsup Modeli
          </div>
          <h4 className="text-base sm:text-lg font-bold text-foreground">
            3 Adımda <span className="text-primary">Şeffaf Hukuki Süreç</span>
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              step: "1",
              title: "Ücretsiz Yol Haritası",
              desc: "Yapay zekâ değil, deterministik kurallarla davanızın görevli mahkemesi, AAÜT alt sınırı ve sonraki adımlar.",
              tag: "Hukuk Okuryazarlığı",
              icon: FileCheck,
            },
            {
              step: "2",
              title: "Strateji Görüşmesi",
              desc: "AAÜT 2026 alt sınırı 4.000 ₺ — 1 saatlik ön değerlendirme. Kazanma ihtimaliniz, riskler ve yol haritası.",
              tag: "Sabit AAÜT Bedeli",
              icon: Users,
            },
            {
              step: "3",
              title: "Kabul → Otomatik Mahsup",
              desc: "Avukat davayı kabul ederse ödenen 4.000 ₺ ilk taksitten otomatik düşülür. Kabul etmezse danışmanlık emeği olarak kalır.",
              tag: "Mahsup İlkesi",
              icon: CheckCircle2,
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              className="relative rounded-xl border border-border bg-card/80 p-4 hover:border-primary/40 transition-colors"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.1 }}
            >
              <div className="absolute -top-2 -left-2 h-7 w-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-md">
                {item.step}
              </div>
              <div className="flex items-center gap-2 mb-2 mt-1">
                <item.icon className="h-4 w-4 text-primary" />
                <h5 className="font-semibold text-sm text-foreground">{item.title}</h5>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                {item.desc}
              </p>
              <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                {item.tag}
              </span>
            </motion.div>
          ))}
        </div>

        <p className="text-[11px] text-center text-muted-foreground mt-3 italic">
          Yasal Dayanak: Avukatlık Kanunu Md. 2 · 37 · TBB AAÜT 2026 (Sözlü Danışma)
        </p>
      </motion.div>

      {/* Phase Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-3 mb-6 px-1">
        {phases.map((phase, i) => {
          const Icon = phase.badgeIcon;
          return (
            <motion.button
              key={i}
              onClick={() => setActivePhase(i)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all duration-300 w-full sm:w-auto justify-center sm:justify-start",
                i === activePhase
                  ? "bg-primary/10 text-primary border-primary/40 shadow-md shadow-primary/10"
                  : "bg-card/60 text-muted-foreground border-border/40 hover:border-primary/30 hover:text-foreground"
              )}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Icon className="w-3.5 h-3.5" />
              {phase.badge}
              <span className="text-[9px] opacity-60">({phase.steps.length})</span>
            </motion.button>
          );
        })}
      </div>

      {/* Active Phase Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePhase}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3, type: "spring", stiffness: 200 }}
        >
          <WorkflowPhaseTab {...phases[activePhase]} />
        </motion.div>
      </AnimatePresence>

      {/* Cancellation & Penalties (compact) */}
      <motion.div
        className="mx-auto max-w-4xl mt-6 sm:mt-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="text-center mb-4">
          <motion.h4
            className="text-sm sm:text-base font-semibold text-foreground flex items-center justify-center gap-1.5"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            İptal Koşulları ve Cezalar
          </motion.h4>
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
              className="rounded-xl border border-border bg-card/80  p-4"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + si * 0.15 }}
              whileHover={{ borderColor: "hsl(var(--primary) / 0.3)", scale: 1.01 }}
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
      <div className="rounded-2xl border border-border bg-card/50  p-5 sm:p-8 relative overflow-hidden">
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
      stepNum: 1, icon: FileText, title: "Talebinizi İletin", color: "bg-gradient-to-r from-purple-500 to-purple-600",
      description: "Hukuki sorununuzu ve beklentilerinizi yazarak danışmanlık talebi oluşturun.",
      highlights: ["Detaylı talep açıklaması", "Beklenti aralığı belirleme", "Gizli paylaşım"],
      preview: <CaseListingPreview />,
    },
    {
      stepNum: 2, icon: Scale, title: "Teklifleri Değerlendirin", color: "bg-gradient-to-r from-amber-500 to-orange-600",
      description: "Baro sicilli avukatlardan gelen başvuruları inceleyin ve karşılaştırın.",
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
      className={cn("w-full bg-background/50  py-12 sm:py-16 md:py-24", className)}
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
            İster avukat arayın ister danışmanlık talebi oluşturun — her iki yol da güvenli, şeffaf ve etkili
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

        {/* ── Yol 2: Danışmanlık Talebi Oluşturun ── */}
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
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-1">Danışmanlık Talebi Oluşturun</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">Talebinizi iletin, ön değerlendirme alın, tercihinizi siz yapın</p>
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
        <DetailedWorkflowSections />

        {/* Trust Section */}
        <TrustSection />
      </div>
    </section>
  );
};

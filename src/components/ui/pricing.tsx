"use client";

import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Star, Sparkles, TrendingUp, Building2 } from "lucide-react";
import { useState, useRef } from "react";
import confetti from "canvas-confetti";
import NumberFlow from "@number-flow/react";

interface PricingPlan {
  name: string;
  price: string;
  yearlyPrice: string;
  period: string;
  features: string[];
  description: string;
  buttonText: string;
  href: string;
  isPopular: boolean;
}

interface PricingProps {
  plans: PricingPlan[];
  title?: React.ReactNode;
  description?: string;
}

const planIcons = [
  <Sparkles className="h-5 w-5" />,
  <TrendingUp className="h-5 w-5" />,
  <Building2 className="h-5 w-5" />,
];

export function Pricing({
  plans,
  title = "Simple, Transparent Pricing",
  description = "Choose the plan that works for you\nAll plans include access to our platform.",
}: PricingProps) {
  const [isMonthly, setIsMonthly] = useState(true);
  const switchRef = useRef<HTMLButtonElement>(null);

  const handleToggle = (checked: boolean) => {
    setIsMonthly(!checked);
    if (checked && switchRef.current) {
      const rect = switchRef.current.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { x: x / window.innerWidth, y: y / window.innerHeight },
        colors: ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--secondary))"],
        ticks: 200,
        gravity: 1.2,
        decay: 0.94,
        startVelocity: 30,
        shapes: ["circle"],
      });
    }
  };

  return (
    <div className="container py-10 sm:py-14 md:py-20 px-3 sm:px-4">
      {/* Header */}
      <motion.div
        className="text-center space-y-2 sm:space-y-4 mb-8 sm:mb-12"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, type: "spring", stiffness: 80 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium mb-2"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Freemium Model
        </motion.div>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-foreground">
          {title}
        </h2>
        <p className="text-sm sm:text-base md:text-lg text-muted-foreground whitespace-pre-line px-2 max-w-2xl mx-auto">
          {description}
        </p>
      </motion.div>

      {/* Toggle */}
      <motion.div
        className="flex justify-center items-center mb-8 sm:mb-10 gap-3 sm:gap-4"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <span className={cn("font-semibold text-sm sm:text-base transition-colors duration-300", isMonthly ? "text-foreground" : "text-muted-foreground")}>
          Aylık
        </span>
        <label className="relative inline-flex items-center cursor-pointer">
          <Label>
            <Switch
              ref={switchRef as any}
              checked={!isMonthly}
              onCheckedChange={handleToggle}
              className="relative"
            />
          </Label>
        </label>
        <span className={cn("font-semibold text-sm sm:text-base transition-colors duration-300", !isMonthly ? "text-foreground" : "text-muted-foreground")}>
          Yıllık{" "}
          <motion.span
            className="text-primary text-xs sm:text-sm inline-block"
            animate={!isMonthly ? { scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.4 }}
          >
            (20% İndirim)
          </motion.span>
        </span>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-6xl mx-auto">
        {plans.map((plan, index) => (
          <motion.div
            key={index}
            initial={{ y: 60, opacity: 0, scale: 0.95 }}
            whileInView={{
              y: plan.isPopular ? -16 : 0,
              opacity: 1,
              scale: 1,
            }}
            viewport={{ once: true }}
            transition={{
              duration: 0.7,
              type: "spring",
              stiffness: 90,
              damping: 20,
              delay: index * 0.12,
            }}
            whileHover={{
              y: plan.isPopular ? -24 : -8,
              scale: 1.02,
              transition: { duration: 0.3, type: "spring", stiffness: 300 },
            }}
            className={cn(
              "rounded-2xl sm:rounded-3xl border p-5 sm:p-7 text-center relative overflow-hidden group",
              "flex flex-col transition-shadow duration-500",
              plan.isPopular
                ? "border-primary/60 border-2 shadow-xl shadow-primary/15 bg-gradient-to-b from-primary/[0.04] to-background"
                : "border-border bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5",
              !plan.isPopular && "md:mt-5",
            )}
          >
            {/* Glow effect for popular */}
            {plan.isPopular && (
              <motion.div
                className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-primary/10 blur-3xl pointer-events-none"
                animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}

            {/* Popular badge */}
            {plan.isPopular && (
              <motion.div
                className="absolute top-0 right-0 bg-primary py-1 px-3 rounded-bl-2xl rounded-tr-2xl flex items-center gap-1.5 z-10"
                initial={{ x: 30, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
              >
                <Star className="text-primary-foreground h-3.5 w-3.5 fill-current" />
                <span className="text-primary-foreground font-semibold text-xs sm:text-sm">
                  Popüler
                </span>
              </motion.div>
            )}

            <div className="flex-1 flex flex-col relative z-[1]">
              {/* Icon */}
              <motion.div
                className={cn(
                  "mx-auto mb-3 p-2.5 rounded-xl",
                  plan.isPopular
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}
                initial={{ scale: 0, rotate: -45 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + index * 0.1, type: "spring", stiffness: 200 }}
              >
                {planIcons[index]}
              </motion.div>

              <p className="text-sm sm:text-base font-semibold text-muted-foreground">
                {plan.name}
              </p>

              {/* Price */}
              <div className="mt-4 sm:mt-5 flex items-baseline justify-center gap-x-1">
                <span className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  <NumberFlow
                    value={isMonthly ? Number(plan.price) : Number(plan.yearlyPrice)}
                    format={{
                      style: "currency",
                      currency: "TRY",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    }}
                    transformTiming={{ duration: 500, easing: "ease-out" }}
                    willChange
                    className="font-variant-numeric: tabular-nums"
                  />
                </span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                  / {plan.period}
                </span>
              </div>

              <p className="text-xs text-muted-foreground mt-1.5">
                {isMonthly ? "aylık faturalandırma" : "yıllık faturalandırma"}
              </p>

              <AnimatePresence mode="wait">
                {!isMonthly && (
                  <motion.p
                    key="savings"
                    initial={{ opacity: 0, height: 0, y: -5 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -5 }}
                    transition={{ duration: 0.3 }}
                    className="text-xs font-semibold text-primary mt-1.5"
                  >
                    🎉 Yıllık {((Number(plan.price) - Number(plan.yearlyPrice)) * 12).toLocaleString('tr-TR')} ₺ tasarruf
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Features */}
              <ul className="mt-6 sm:mt-8 gap-2.5 sm:gap-3 flex flex-col text-left">
                {plan.features.map((feature, idx) => (
                  <motion.li
                    key={idx}
                    className="flex items-start gap-2.5"
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      delay: 0.4 + idx * 0.06,
                      type: "spring",
                      stiffness: 150,
                      damping: 20,
                    }}
                  >
                    <motion.div
                      className={cn(
                        "mt-0.5 flex-shrink-0 rounded-full p-0.5",
                        plan.isPopular ? "bg-primary/15" : "bg-muted"
                      )}
                      whileHover={{ scale: 1.2, rotate: 10 }}
                    >
                      <Check className="h-3.5 w-3.5 text-primary" />
                    </motion.div>
                    <span className="text-xs sm:text-sm text-foreground/80">{feature}</span>
                  </motion.li>
                ))}
              </ul>

              {/* Divider */}
              <motion.hr
                className="w-full my-5 sm:my-6 border-border/50"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 0.5 }}
              />

              {/* CTA */}
              <motion.a
                href={plan.href}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  buttonVariants({
                    variant: plan.isPopular ? "default" : "outline",
                  }),
                  "group/btn relative w-full gap-2 overflow-hidden text-sm sm:text-base font-semibold tracking-tight rounded-xl h-11",
                  "transform-gpu ring-offset-current transition-all duration-300 ease-out",
                  "hover:ring-2 hover:ring-primary hover:ring-offset-1",
                  plan.isPopular && "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25"
                )}
              >
                <span className="relative z-10">{plan.buttonText}</span>
                {plan.isPopular && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
                  />
                )}
              </motion.a>

              <p className="mt-3 sm:mt-4 text-[11px] sm:text-xs leading-5 text-muted-foreground">
                {plan.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

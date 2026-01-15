"use client";

import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Check, Star } from "lucide-react";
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
  title?: string;
  description?: string;
}

export function Pricing({
  plans,
  title = "Simple, Transparent Pricing",
  description = "Choose the plan that works for you\nAll plans include access to our platform, lead generation tools, and dedicated support.",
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
        origin: {
          x: x / window.innerWidth,
          y: y / window.innerHeight,
        },
        colors: [
          "hsl(var(--primary))",
          "hsl(var(--accent))",
          "hsl(var(--secondary))",
          "hsl(var(--muted))",
        ],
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
      <div className="text-center space-y-2 sm:space-y-4 mb-8 sm:mb-12">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="text-sm sm:text-base md:text-lg text-muted-foreground whitespace-pre-line px-2">
          {description}
        </p>
      </div>

      <div className="flex justify-center items-center mb-8 sm:mb-10 gap-2 sm:gap-4">
        <span className="font-semibold text-foreground text-sm sm:text-base">Aylık</span>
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
        <span className="font-semibold text-foreground text-sm sm:text-base">
          Yıllık <span className="text-primary text-xs sm:text-sm">(20% İndirim)</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        {plans.map((plan, index) => (
          <motion.div
            key={index}
            initial={{ y: 50, opacity: 0 }}
            whileInView={{
              y: plan.isPopular ? -20 : 0,
              opacity: 1,
            }}
            viewport={{ once: true }}
            transition={{
              duration: 0.8,
              type: "spring",
              stiffness: 100,
              damping: 30,
              delay: index * 0.1,
            }}
            className={cn(
              `rounded-xl sm:rounded-2xl border-[1px] p-4 sm:p-6 bg-background text-center relative`,
              plan.isPopular ? "border-primary border-2 shadow-lg shadow-primary/20" : "border-border",
              "flex flex-col",
              !plan.isPopular && "md:mt-5",
            )}
          >
            {plan.isPopular && (
              <div className="absolute top-0 right-0 bg-primary py-0.5 px-1.5 sm:px-2 rounded-bl-xl rounded-tr-xl flex items-center">
                <Star className="text-primary-foreground h-3 w-3 sm:h-4 sm:w-4 fill-current" />
                <span className="text-primary-foreground ml-1 font-sans font-semibold text-xs sm:text-sm">
                  Popüler
                </span>
              </div>
            )}
            <div className="flex-1 flex flex-col">
              <p className="text-sm sm:text-base font-semibold text-muted-foreground">
                {plan.name}
              </p>
              <div className="mt-4 sm:mt-6 flex items-center justify-center gap-x-2">
                <span className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  <NumberFlow
                    value={
                      isMonthly ? Number(plan.price) : Number(plan.yearlyPrice)
                    }
                    format={{
                      style: "currency",
                      currency: "TRY",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    }}
                    transformTiming={{
                      duration: 500,
                      easing: "ease-out",
                    }}
                    willChange
                    className="font-variant-numeric: tabular-nums"
                  />
                </span>
                <span className="text-xs sm:text-sm font-semibold leading-6 tracking-wide text-muted-foreground">
                  / {plan.period}
                </span>
              </div>

              <p className="text-xs leading-5 text-muted-foreground mt-2">
                {isMonthly ? "aylık faturalandırma" : "yıllık faturalandırma"}
              </p>
              
              {!isMonthly && (
                <p className="text-xs font-medium text-primary mt-1">
                  Yıllık {((Number(plan.price) - Number(plan.yearlyPrice)) * 12).toLocaleString('tr-TR')} ₺ tasarruf
                </p>
              )}

              <ul className="mt-6 sm:mt-8 gap-2 sm:gap-3 flex flex-col">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 sm:gap-3">
                    <Check className="h-4 w-4 sm:h-5 sm:w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-left text-xs sm:text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <hr className="w-full my-4 sm:my-6" />

              <a
                href={plan.href}
                className={cn(
                  buttonVariants({
                    variant: plan.isPopular ? "default" : "outline",
                  }),
                  "group relative w-full gap-2 overflow-hidden text-sm sm:text-lg font-semibold tracking-tighter",
                  "transform-gpu ring-offset-current transition-all duration-300 ease-out hover:ring-2 hover:ring-primary hover:ring-offset-1",
                  plan.isPopular && "bg-primary text-primary-foreground hover:bg-primary/90"
                )}
              >
                {plan.buttonText}
              </a>
              <p className="mt-3 sm:mt-4 text-xs leading-5 text-muted-foreground">
                {plan.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
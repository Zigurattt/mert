'use client';

import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import type React from 'react';

// Inject keyframes animation
const injectStyles = () => {
  if (typeof document !== 'undefined' && !document.getElementById('flip-card-styles')) {
    const style = document.createElement('style');
    style.id = 'flip-card-styles';
    style.textContent = `
      @keyframes slideIn {
        0% {
          transform: translateX(-100px);
          opacity: 0;
        }
        50% {
          transform: translateX(0);
          opacity: 0.6;
        }
        100% {
          transform: translateX(100px);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
};

export interface FlipCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  benefits: string[];
  color?: string;
}

export default function FlipCard({
  icon,
  title,
  subtitle,
  description,
  benefits,
  color = 'hsl(var(--primary))'
}: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    injectStyles();
  }, []);

  return (
    <div
      className="group relative h-[380px] w-full [perspective:2000px]"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      <div
        className={cn(
          'relative h-full w-full',
          '[transform-style:preserve-3d]',
          'transition-all duration-700',
          isFlipped
            ? '[transform:rotateY(180deg)]'
            : '[transform:rotateY(0deg)]',
        )}
      >
        {/* Front of card */}
        <div
          className={cn(
            'absolute inset-0 h-full w-full',
            '[transform:rotateY(0deg)] [backface-visibility:hidden]',
            'overflow-hidden rounded-2xl',
            'bg-card',
            'border border-border',
            'shadow-lg',
            'transition-all duration-700',
            'group-hover:shadow-xl',
            'group-hover:border-primary/30',
            isFlipped ? 'opacity-0' : 'opacity-100',
          )}
        >
          {/* Background gradient effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />

          {/* Animated background elements */}
          <div className="absolute inset-0 flex items-center justify-center pt-16">
            <div className="relative flex h-[120px] w-[200px] flex-col items-center justify-center gap-2">
              {/* Animated lines */}
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-2 rounded-sm',
                    'bg-gradient-to-r from-primary/10 via-primary/20 to-primary/10',
                    'animate-[slideIn_3s_ease-in-out_infinite]',
                    'opacity-0',
                  )}
                  style={{
                    width: `${50 + Math.random() * 50}%`,
                    animationDelay: `${i * 0.3}s`,
                    marginLeft: `${Math.random() * 20}%`,
                  }}
                />
              ))}

              {/* Central icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className={cn(
                    'h-16 w-16 rounded-xl',
                    'bg-gradient-to-br from-primary via-primary/90 to-primary/80',
                    'flex items-center justify-center',
                    'shadow-lg shadow-primary/25',
                    'animate-pulse',
                    'transition-all duration-500 group-hover:scale-110 group-hover:rotate-6',
                  )}
                >
                  <div className="text-primary-foreground">
                    {icon}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom content */}
          <div className="absolute right-0 bottom-0 left-0 p-6">
            <div className="space-y-2">
              <h3 className="text-xl font-semibold tracking-tight text-foreground transition-all duration-500 ease-out group-hover:translate-y-[-4px]">
                {title}
              </h3>
              <p className="line-clamp-2 text-sm text-muted-foreground transition-all delay-[50ms] duration-500 ease-out group-hover:translate-y-[-4px]">
                {subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Back of card */}
        <div
          className={cn(
            'absolute inset-0 h-full w-full',
            '[transform:rotateY(180deg)] [backface-visibility:hidden]',
            'rounded-2xl p-6',
            'bg-card',
            'border border-border',
            'shadow-lg',
            'flex flex-col',
            'transition-all duration-700',
            'group-hover:shadow-xl',
            'group-hover:border-primary/30',
            !isFlipped ? 'opacity-0' : 'opacity-100',
          )}
        >
          {/* Background gradient */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 via-transparent to-transparent" />

          <div className="relative z-10 flex-1 space-y-5">
            <div className="space-y-3">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary via-primary/90 to-primary/80">
                  <div className="text-primary-foreground scale-75">
                    {icon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {title}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>

            <div className="space-y-3">
              {benefits.map((benefit, index) => (
                <div
                  key={benefit}
                  className="flex items-center gap-3 text-sm text-foreground/80 transition-all duration-500"
                  style={{
                    transform: isFlipped
                      ? 'translateX(0)'
                      : 'translateX(-10px)',
                    opacity: isFlipped ? 1 : 0,
                    transitionDelay: `${index * 100 + 200}ms`,
                  }}
                >
                  <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                  <span className="font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-auto border-t border-border pt-4">
            <div
              className={cn(
                'group/start relative',
                'flex items-center justify-between',
                'rounded-lg p-3',
                'transition-all duration-300',
                'bg-muted/50',
                'hover:bg-primary/10',
                'hover:scale-[1.02] hover:cursor-pointer',
                'hover:border-primary/20 border border-transparent',
              )}
            >
              <span className="group-hover/start:text-primary text-sm font-semibold text-foreground transition-colors duration-300">
                Daha Fazla Bilgi
              </span>
              <div className="group/icon relative">
                <ArrowRight className="text-primary relative z-10 h-4 w-4 transition-all duration-300 group-hover/start:translate-x-1" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

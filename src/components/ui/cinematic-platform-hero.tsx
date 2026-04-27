"use client";

/**
 * CinematicPlatformHero
 * ----------------------------------------------------------------------------
 * Ana sayfanın "her şey tek platformda" anlatısı için sinematik scroll-pinned
 * hero. Masaüstünde laptop frame + desktop screenshot, mobilde iPhone frame +
 * mobile screenshot gösterir. Editöryel tema (siyah / charcoal / koyu bordo)
 * ile uyumludur — renkler tasarım sisteminden alınır.
 *
 * Bağımlılıklar: gsap, gsap/ScrollTrigger (zaten projede yüklü).
 */

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

import desktopPreview from "@/assets/cinematic-desktop-preview.jpg";
import mobilePreview from "@/assets/cinematic-mobile-preview.jpg";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface CinematicPlatformHeroProps {
  className?: string;
}

export function CinematicPlatformHero({ className }: CinematicPlatformHeroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      // Initial state
      gsap.set(".cph-headline", { autoAlpha: 0, y: 60, filter: "blur(12px)" });
      gsap.set(".cph-sub", { autoAlpha: 0, y: 30 });
      gsap.set(".cph-device", { autoAlpha: 0, y: 200, scale: 0.7, rotationX: 30 });
      gsap.set(".cph-pill", { autoAlpha: 0, y: 30, scale: 0.85 });
      gsap.set(".cph-cta", { autoAlpha: 0, y: 20 });

      // Reveal timeline tied to scroll-into-view (one-shot, never reverses)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 85%",
          once: true,
        },
      });

      tl.to(".cph-headline", {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1.1,
        ease: "expo.out",
      })
        .to(".cph-sub", { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.7")
        .to(
          ".cph-device",
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotationX: 0,
            duration: 1.4,
            ease: "expo.out",
          },
          "-=0.5"
        )
        .to(
          ".cph-pill",
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "back.out(1.4)",
          },
          "-=0.9"
        )
        .to(".cph-cta", { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.4");

      // Safety net: ensure everything is visible after 4s even if ScrollTrigger
      // somehow misses (e.g. very tall image still loading).
      gsap.delayedCall(4, () => {
        gsap.to([".cph-headline", ".cph-sub", ".cph-device", ".cph-pill", ".cph-cta"], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          filter: "blur(0px)",
          duration: 0.4,
          overwrite: false,
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Mouse-driven 3D tilt (desktop only)
  useEffect(() => {
    if (isMobile) return;
    const el = containerRef.current?.querySelector<HTMLElement>(".cph-device");
    if (!el) return;
    let raf = 0;
    const handler = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const x = (e.clientX - cx) / rect.width;
        const y = (e.clientY - cy) / rect.height;
        gsap.to(el, {
          rotationY: x * 8,
          rotationX: -y * 6,
          duration: 0.9,
          ease: "power3.out",
          transformPerspective: 1200,
        });
      });
    };
    window.addEventListener("mousemove", handler);
    return () => {
      window.removeEventListener("mousemove", handler);
      cancelAnimationFrame(raf);
    };
  }, [isMobile]);

  return (
    <section
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden bg-background",
        "py-20 sm:py-28 md:py-36",
        className
      )}
    >
      {/* Decorative grid + bordo glow */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(var(--foreground) / 0.08) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--foreground) / 0.08) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
          }}
        />
      </div>
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[700px] rounded-full bg-bordo/15 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="cph-pill inline-flex items-center gap-2 rounded-full border border-bordo/30 bg-bordo/5 px-4 py-1.5 text-xs sm:text-sm font-medium text-bordo">
            <Sparkles className="h-3.5 w-3.5" />
            Tek platform, eksiksiz dijital ofis
          </span>

          <h2 className="cph-headline mt-6 font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.05] tracking-tight text-foreground">
            Hukukun her şeyi <span className="italic text-bordo">tek bir yerde</span>.
          </h2>

          <p className="cph-sub mt-5 mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            Avukat arama, dosya yönetimi, güvenli mesajlaşma, randevu, ödeme planı,
            video görüşme ve UYAP belge takibi — hepsi avukatımdan'da, telefonunuzdan
            ya da masaüstünüzden, kesintisiz.
          </p>
        </div>

        {/* Device mockup with floating feature pills */}
        <div className="cph-device relative mt-14 sm:mt-20 mx-auto" style={{ perspective: 1200 }}>
          {isMobile ? <PhoneFrame src={mobilePreview} /> : <LaptopFrame src={desktopPreview} />}

          {/* Floating feature pills around device — positioned absolutely on desktop, stacked under on mobile */}
          {!isMobile && (
            <>
              <FloatingPill className="cph-pill absolute -left-4 top-[18%] hidden md:flex">
                Baro sicilli avukatlar
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -right-4 top-[32%] hidden md:flex">
                Güvenli ödeme (Escrow)
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -left-4 top-[58%] hidden md:flex">
                Şifreli mesajlaşma
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -right-4 top-[72%] hidden md:flex">
                UYAP belge takibi
              </FloatingPill>
            </>
          )}
        </div>

        {/* Mobile-only feature pills under the device */}
        {isMobile && (
          <div className="relative mt-10">
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              {[
                "Baro sicilli avukatlar",
                "Güvenli ödeme (Escrow)",
                "Şifreli mesajlaşma",
                "UYAP belge takibi",
              ].map((label) => (
                <div
                  key={label}
                  className="cph-pill rounded-2xl border border-bordo/20 bg-card/80 backdrop-blur px-3 py-2.5 text-center text-xs font-medium text-foreground shadow-sm"
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="cph-cta mt-12 flex flex-col items-center gap-3">
          <Link to="/auth">
            <Button
              size="lg"
              className="group bg-bordo text-bordo-foreground hover:bg-bordo/90 px-8 py-6 text-base shadow-lg shadow-bordo/20"
            >
              Hemen başla
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground">
            Kayıt 2 dakika · Kredi kartı gerektirmez
          </p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Device Frames                                                              */
/* -------------------------------------------------------------------------- */

function LaptopFrame({ src }: { src: string }) {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Screen */}
      <div className="relative rounded-[18px] border border-foreground/20 bg-foreground p-2 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.45),0_20px_40px_-20px_rgba(0,0,0,0.35)]">
        <div className="relative overflow-hidden rounded-[12px] bg-background">
          <img
            src={src}
            alt="Avukatımdan masaüstü panel önizlemesi"
            className="block w-full h-auto"
            loading="lazy"
            width={1920}
            height={1080}
          />
          {/* Glare overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 45%)",
            }}
          />
        </div>
        {/* Notch / camera */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 h-1 w-12 rounded-full bg-foreground/40" />
      </div>

      {/* Hinge / base */}
      <div className="relative mx-auto h-3 w-[105%] -translate-x-[2.5%] -mt-px">
        <div className="absolute inset-x-0 top-0 h-3 rounded-b-[14px] bg-gradient-to-b from-foreground/80 to-foreground/60" />
        <div className="absolute left-1/2 top-0 -translate-x-1/2 h-1.5 w-24 rounded-b-md bg-foreground/40" />
      </div>
      <div className="mx-auto h-2 w-[60%] rounded-b-[40px] bg-foreground/15 blur-sm" />
    </div>
  );
}

function PhoneFrame({ src }: { src: string }) {
  return (
    <div className="relative mx-auto w-[260px] sm:w-[300px]">
      <div
        className="relative rounded-[44px] p-2 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.6),0_15px_25px_-5px_rgba(0,0,0,0.4)]"
        style={{
          background: "linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%)",
        }}
      >
        {/* Side buttons */}
        <div className="absolute -left-[3px] top-24 h-10 w-1 rounded-l-md bg-foreground/40" />
        <div className="absolute -left-[3px] top-40 h-16 w-1 rounded-l-md bg-foreground/40" />
        <div className="absolute -right-[3px] top-32 h-20 w-1 rounded-r-md bg-foreground/40" />

        <div className="relative overflow-hidden rounded-[36px] bg-background">
          <img
            src={src}
            alt="Avukatımdan mobil uygulama önizlemesi"
            className="block w-full h-auto"
            loading="lazy"
            width={576}
            height={1248}
          />
          {/* Dynamic island */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 h-5 w-20 rounded-full bg-black" />
          {/* Glare */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 45%)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default CinematicPlatformHero;

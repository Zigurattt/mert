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
import { ArrowRight, CalendarCheck, CreditCard, FileText, MessageSquare, Scale, ShieldCheck, Sparkles, Video } from "lucide-react";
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
    // isMobile başlangıçta undefined → false; gerçek değer geldikten sonra
    // device frame değiştiği için GSAP context'i yeniden kuruyoruz, aksi halde
    // yeni mount edilen mockup başlangıç stilini almadan görünmez kalıyor.
    const ctx = gsap.context(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Initial state — hem desktop hem mobile için aynı
      gsap.set(".cph-headline", { autoAlpha: 0, y: 60, filter: "blur(12px)" });
      gsap.set(".cph-sub", { autoAlpha: 0, y: 30 });
      gsap.set(".cph-device", {
        autoAlpha: 0,
        y: isMobile ? 120 : 200,
        scale: isMobile ? 0.85 : 0.7,
        rotationX: isMobile ? 15 : 30,
      });
      gsap.set(".cph-phone-top", { autoAlpha: 0, y: 18 });
      gsap.set(".cph-phone-panel", { autoAlpha: 0, y: 36, scale: 0.94 });
      gsap.set(".cph-phone-feature", { autoAlpha: 0, y: 22, scale: 0.9 });
      gsap.set(".cph-phone-message", { autoAlpha: 0, y: 18 });
      gsap.set(".cph-phone-progress", { width: "18%" });
      gsap.set(".cph-pill", { autoAlpha: 0, y: 30, scale: 0.85 });
      gsap.set(".cph-cta", { autoAlpha: 0, y: 20 });

      if (reduce) {
        // Reduced motion: anında göster
        gsap.set([".cph-headline", ".cph-sub", ".cph-device", ".cph-pill", ".cph-cta"], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          filter: "blur(0px)",
        });
        gsap.set([".cph-phone-top", ".cph-phone-panel", ".cph-phone-feature", ".cph-phone-message"], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
        });
        gsap.set(".cph-phone-progress", { width: "86%" });
        return;
      }

      // Reveal timeline tied to scroll-into-view (one-shot, never reverses)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 90%",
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
        .to(".cph-phone-top", { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, "-=0.9")
        .to(
          ".cph-phone-panel",
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.12, ease: "back.out(1.35)" },
          "-=0.75"
        )
        .to(".cph-phone-progress", { width: "86%", duration: 1.15, ease: "power3.inOut" }, "-=0.55")
        .to(
          ".cph-phone-feature",
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.07, ease: "back.out(1.5)" },
          "-=0.8"
        )
        .to(".cph-phone-message", { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, "-=0.45")
        .to(".cph-cta", { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.4")
        // Sürekli yumuşak "float" — hem desktop hem mobile
        .to(
          ".cph-device",
          {
            y: isMobile ? -8 : -14,
            duration: 3.2,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
          "+=0.2"
        );

      gsap.to(".cph-phone-orbit", {
        rotation: 360,
        duration: 18,
        ease: "none",
        repeat: -1,
      });
      gsap.to(".cph-phone-glow", {
        scale: 1.12,
        autoAlpha: 0.75,
        duration: 2.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      // Safety net
      gsap.delayedCall(3, () => {
        gsap.to([".cph-headline", ".cph-sub", ".cph-device", ".cph-pill", ".cph-cta"], {
          autoAlpha: 1,
          scale: 1,
          rotationX: 0,
          filter: "blur(0px)",
          duration: 0.4,
          overwrite: false,
        });
      });

      // Görünür alana zaten girmiş olabilir (sayfa scrollu) — ScrollTrigger refresh
      ScrollTrigger.refresh();
    }, containerRef);

    return () => ctx.revert();
  }, [isMobile]);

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
            Avukat arama, <span className="text-foreground font-medium">mevcut müvekkillerinizi tek tıkla sisteme ekleme</span>,
            dosya yönetimi, güvenli mesajlaşma, randevu, ödeme planı,
            video görüşme ve UYAP belge takibi — hepsi avukatımdan'da.
          </p>
        </div>

        {/* Device mockup with floating feature pills */}
        <div className="cph-device relative mt-14 sm:mt-20 mx-auto" style={{ perspective: 1200 }}>
          {isMobile ? <PhoneFrame src={mobilePreview} /> : <LaptopFrame src={desktopPreview} />}

          {/* Floating feature pills around device — positioned absolutely on desktop, stacked under on mobile */}
          {!isMobile && (
            <>
              <FloatingPill className="cph-pill absolute -left-4 top-[14%] hidden md:flex">
                Eşleşme kodu ile müvekkil ekle
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -right-4 top-[28%] hidden md:flex">
                Baro sicilli avukatlar
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -left-4 top-[48%] hidden md:flex">
                Güvenli ödeme (Escrow)
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -right-4 top-[62%] hidden md:flex">
                Şifreli mesajlaşma
              </FloatingPill>
              <FloatingPill className="cph-pill absolute -left-4 top-[78%] hidden md:flex">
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
                "Eşleşme kodu ile müvekkil ekle",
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

function PhoneFrame({ src: _src }: { src: string }) {
  const phoneFeatures = [
    { icon: Scale, label: "Uzmanlık eşleşmesi", value: "Aile hukuku" },
    { icon: MessageSquare, label: "Şifreli mesaj", value: "12 yeni" },
    { icon: CalendarCheck, label: "Randevu", value: "Bugün 16:30" },
    { icon: CreditCard, label: "Escrow ödeme", value: "Koruma aktif" },
  ];

  return (
    <div className="relative mx-auto w-[286px] sm:w-[318px]" aria-label="Avukatımdan mobil dijital ofis önizlemesi">
      <div className="cph-phone-orbit pointer-events-none absolute -inset-8 rounded-full border border-bordo/10" />
      <div className="cph-phone-glow pointer-events-none absolute -inset-10 rounded-full bg-bordo/10 blur-3xl" />

      <div className="relative rounded-[3rem] border border-foreground/15 bg-card p-2 shadow-[0_42px_90px_-28px_hsl(var(--background)),0_18px_42px_-24px_hsl(var(--bordo))]">
        <div className="absolute left-1/2 top-3 z-20 h-6 w-24 -translate-x-1/2 rounded-full border border-foreground/10 bg-background/90 shadow-inner" />
        <div className="relative overflow-hidden rounded-[2.45rem] border border-foreground/10 bg-background min-h-[640px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,hsl(var(--bordo)/0.28),transparent_34%),linear-gradient(180deg,hsl(var(--card)),hsl(var(--background))_42%,hsl(var(--card)))]" />

          <div className="relative z-10 flex min-h-[640px] flex-col gap-3 px-4 pb-4 pt-12">
            {/* Header */}
            <div className="cph-phone-top flex items-center justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-bordo">Dijital Ofis</p>
                <h3 className="mt-1 font-serif text-2xl leading-none text-foreground">Tek platform</h3>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-bordo/25 bg-bordo/10 text-bordo">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>

            {/* Lawyer + live status card */}
            <div className="cph-phone-panel rounded-[1.55rem] border border-foreground/10 bg-background/90 p-3 shadow-[0_20px_45px_-32px_hsl(var(--foreground))] backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-bordo/30 to-bordo/10 font-serif text-base text-bordo">
                  AY
                  <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-background bg-bordo">
                    <span className="absolute inset-0 animate-ping rounded-full bg-bordo/60" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">Av. Ayşe Yılmaz</p>
                  <p className="text-[10px] text-muted-foreground">Aile Hukuku · İstanbul Barosu</p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-bordo text-background">
                  <Video className="h-4 w-4" />
                </div>
              </div>
              {/* Eşleşme kodu mini-rozet */}
              <div className="mt-2.5 flex items-center justify-between rounded-xl border border-bordo/20 bg-bordo/5 px-2.5 py-1.5">
                <div className="flex items-center gap-1.5 text-[10px] text-bordo">
                  <ShieldCheck className="h-3 w-3" />
                  <span className="font-medium">Eşleşme kodu</span>
                </div>
                <code className="font-mono text-[10px] tracking-wider text-foreground/80">AVK-7K2Q-••••</code>
              </div>
            </div>

            {/* Canlı dosya progress */}
            <div className="cph-phone-panel rounded-[1.7rem] border border-bordo/20 bg-card/95 p-4 shadow-[0_18px_45px_-30px_hsl(var(--bordo))] backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-bordo/10 px-3 py-1 text-[10px] font-medium text-bordo">Canlı dosya</span>
                <span className="text-[10px] font-medium text-muted-foreground">3/4 tamamlandı</span>
              </div>
              <div className="mt-3 space-y-2.5">
                <div className="h-1.5 rounded-full bg-muted">
                  <div className="cph-phone-progress h-full rounded-full bg-gradient-to-r from-bordo to-bordo/70" />
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Ön gör.', done: true },
                    { label: 'Sözleşme', done: true },
                    { label: 'UYAP', done: true },
                    { label: 'Karar', done: false },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={cn(
                        "rounded-lg px-1.5 py-1.5 text-center text-[9px] font-medium",
                        item.done
                          ? "border border-bordo/30 bg-bordo/15 text-bordo"
                          : "border border-foreground/10 bg-background/60 text-muted-foreground"
                      )}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature grid */}
            <div className="grid grid-cols-2 gap-2">
              {phoneFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.label} className="cph-phone-feature rounded-2xl border border-foreground/10 bg-card/85 p-2.5 backdrop-blur">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-bordo/10">
                        <Icon className="h-3.5 w-3.5 text-bordo" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-medium leading-tight text-foreground">{feature.label}</p>
                        <p className="truncate text-[9px] leading-tight text-muted-foreground">{feature.value}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Belge takibi notification */}
            <div className="cph-phone-message mt-auto rounded-[1.35rem] border border-bordo/20 bg-gradient-to-br from-bordo/15 to-bordo/5 p-3 backdrop-blur">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-bordo/20">
                  <FileText className="h-4 w-4 text-bordo" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-foreground">Vekâletname imzalandı</p>
                    <span className="shrink-0 text-[9px] text-muted-foreground">şimdi</span>
                  </div>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">Güvenli kasaya eklendi · KVKK şifreli</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 rounded-[2.45rem] bg-[linear-gradient(115deg,transparent_0%,hsl(var(--foreground)/0.10)_18%,transparent_38%)]" />
        </div>
      </div>
    </div>
  );
}

function FloatingPill({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "items-center gap-2 rounded-full border border-bordo/25 bg-card/90 backdrop-blur-md px-4 py-2 text-xs sm:text-sm font-medium text-foreground shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-bordo" />
      {children}
    </div>
  );
}

export default CinematicPlatformHero;

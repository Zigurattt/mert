import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import ShaderBackground from './ShaderBackground';
import SearchForm from './SearchForm';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(SplitText, useGSAP);

interface HeroProps {
  title: string;
  description: string;
  badgeText?: string;
  badgeLabel?: string;
  ctaButtons?: Array<{ text: string; href: string; primary?: boolean }>;
  microDetails?: Array<string>;
  popularSearches?: Array<string>;
  services?: Array<string>;
}

function ModernHero({
  title,
  description,
  badgeText = "Türkiye'nin Avukat Bulma Platformu",
  badgeLabel = "Yeni",
  ctaButtons = [],
  microDetails = ["Şeffaf", "Objektif", "Güvenli"],
  popularSearches = ["Boşanma Avukatı", "Ceza Avukatı", "İcra Avukatı", "Bilişim Hukuku"],
  services = ["Dava Analizi", "Sözleşme Karşılaştırıcı", "Uyumluluk Denetimi"]
}: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLHeadingElement | null>(null);
  const paraRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const microRef = useRef<HTMLUListElement | null>(null);
  const microItem1Ref = useRef<HTMLLIElement | null>(null);
  const microItem2Ref = useRef<HTMLLIElement | null>(null);
  const microItem3Ref = useRef<HTMLLIElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const popularRef = useRef<HTMLDivElement | null>(null);
  const servicesRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (!headerRef.current) return;

      document.fonts.ready.then(() => {
        const split = new SplitText(headerRef.current!, {
          type: 'lines',
          wordsClass: 'lines',
        });

        gsap.set(split.lines, {
          filter: 'blur(16px)',
          yPercent: 30,
          autoAlpha: 0,
          scale: 1.06,
          transformOrigin: '50% 100%',
        });

        if (badgeRef.current) {
          gsap.set(badgeRef.current, { autoAlpha: 0, y: -8 });
        }
        if (paraRef.current) {
          gsap.set(paraRef.current, { autoAlpha: 0, y: 8 });
        }
        if (searchRef.current) {
          gsap.set(searchRef.current, { autoAlpha: 0, y: 12 });
        }
        if (popularRef.current) {
          gsap.set(popularRef.current, { autoAlpha: 0, y: 8 });
        }
        if (servicesRef.current) {
          gsap.set(servicesRef.current, { autoAlpha: 0, y: 8 });
        }
        if (ctaRef.current) {
          gsap.set(ctaRef.current, { autoAlpha: 0, y: 8 });
        }
        const microItems = [microItem1Ref.current, microItem2Ref.current, microItem3Ref.current].filter(Boolean);
        if (microItems.length > 0) {
          gsap.set(microItems, { autoAlpha: 0, y: 6 });
        }

        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        if (badgeRef.current) {
          tl.to(badgeRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.0);
        }

        tl.to(
          split.lines,
          {
            filter: 'blur(0px)',
            yPercent: 0,
            autoAlpha: 1,
            scale: 1,
            duration: 0.9,
            stagger: 0.15,
          },
          0.1,
        );

        if (paraRef.current) {
          tl.to(paraRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.55');
        }
        if (searchRef.current) {
          tl.to(searchRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.35');
        }
        if (popularRef.current) {
          tl.to(popularRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.25');
        }
        if (servicesRef.current) {
          tl.to(servicesRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.15');
        }
        if (ctaRef.current && ctaButtons.length > 0) {
          tl.to(ctaRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.25');
        }
        if (microItems.length > 0) {
          tl.to(microItems, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1 }, '-=0.15');
        }
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="relative h-screen w-screen overflow-hidden">
      <ShaderBackground />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 pb-24 pt-36 sm:gap-8 sm:pt-44 md:px-10 lg:px-16 text-center">
        <div ref={badgeRef} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 backdrop-blur-sm">
          <span className="text-[10px] font-light uppercase tracking-[0.08em] text-white/70">{badgeLabel}</span>
          <span className="h-1 w-1 rounded-full bg-white/40" />
          <span className="text-xs font-light tracking-tight text-white/80">{badgeText}</span>
        </div>

        <h1 ref={headerRef} className="max-w-4xl text-center text-5xl font-extralight leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
          {title}
        </h1>

        <p ref={paraRef} className="max-w-2xl text-center text-base font-light leading-relaxed tracking-tight text-white/75 sm:text-lg">
          {description}
        </p>

        {/* Search Form */}
        <div ref={searchRef} className="w-full max-w-2xl">
          <SearchForm />
        </div>

        {/* Popular Searches */}
        {popularSearches.length > 0 && (
          <div ref={popularRef} className="w-full max-w-4xl">
            <p className="text-sm text-white/60 mb-4">
              <strong>Popüler Aramalar:</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {popularSearches.map((search) => (
                <Button
                  key={search}
                  variant="ghost"
                  size="sm"
                  className="text-white/80 hover:bg-white/10 border border-white/20 bg-white/5 backdrop-blur-sm"
                >
                  {search}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* AI Services Banner */}
        {services.length > 0 && (
          <div ref={servicesRef} className="w-full max-w-4xl">
            <p className="text-sm text-white/60 mb-4">
              <span className="inline-flex items-center">
                🤖 <strong className="ml-2">Avukatlarımız İçin Yapay Zeka Araçlarımız:</strong>
              </span>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {services.map((service) => (
                <span
                  key={service}
                  className="inline-flex items-center px-3 py-1 bg-white/10 text-white/80 rounded-full text-sm backdrop-blur-sm border border-white/10"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* CTA Buttons */}
        {ctaButtons.length > 0 && (
          <div ref={ctaRef} className="flex flex-wrap items-center gap-3 pt-2">
            {ctaButtons.map((button, index) => (
              <a
                key={index}
                href={button.href}
                className={`rounded-2xl border border-white/10 px-5 py-3 text-sm font-light tracking-tight transition-colors focus:outline-none focus:ring-2 focus:ring-white/30 duration-300 ${
                  button.primary
                    ? "bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                    : "text-white/80 hover:bg-white/5"
                }`}
              >
                {button.text}
              </a>
            ))}
          </div>
        )}

        <ul ref={microRef} className="mt-8 flex flex-wrap justify-center gap-6 text-xs font-extralight tracking-tight text-white/60">
          {microDetails.map((detail, index) => {
            const refMap = [microItem1Ref, microItem2Ref, microItem3Ref];
            return (
              <li key={index} ref={refMap[index]} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-white/40" /> {detail}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
    </section>
  );
}

export default ModernHero;
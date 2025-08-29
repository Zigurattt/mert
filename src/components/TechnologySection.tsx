import { Sparkles } from "@/components/ui/sparkles";
import { useEffect, useState } from "react";

const TechnologySection = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    
    checkTheme();
    
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative py-20 bg-gradient-to-b from-transparent via-background/10 to-transparent overflow-hidden">
      <div className="container mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-foreground">
            Kullanılan Teknolojiler
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Modern ve güvenilir teknolojilerle geliştirilen platformumuz, 
            en son web standartlarını kullanarak size en iyi deneyimi sunuyor.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center justify-items-center opacity-60 hover:opacity-100 transition-opacity duration-300">
          <ReactLogo />
          <TypeScriptLogo />
          <TailwindLogo />
          <SupabaseLogo />
          <ViteLogo />
        </div>
      </div>

      {/* Sparkles Effect */}
      <div className="relative -mt-32 h-96 w-full overflow-hidden [mask-image:radial-gradient(50%_50%,white,transparent)]">
        <div className="absolute inset-0 before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_bottom_center,hsl(var(--primary)),transparent_70%)] before:opacity-40" />
        <div className="absolute -left-1/2 top-1/2 aspect-[1/0.7] z-10 w-[200%] rounded-[100%] border-t border-border bg-background" />
        <Sparkles
          density={1200}
          className="absolute inset-x-0 bottom-0 h-full w-full [mask-image:radial-gradient(50%_50%,white,transparent_85%)]"
          color={isDark ? "#ffffff" : "#000000"}
        />
      </div>
    </section>
  );
};

// Technology Logos
const ReactLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-[#61DAFB]">
    <circle cx="12" cy="12" r="2"/>
    <path d="M12 1C18.5 1 24 5.5 24 12S18.5 23 12 23 0 18.5 0 12 5.5 1 12 1M12 7C14.76 7 17 9.24 17 12S14.76 17 12 17 7 14.76 7 12 9.24 7 12 7Z" opacity="0.3"/>
    <ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" strokeWidth="1"/>
    <ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(60 12 12)"/>
    <ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(120 12 12)"/>
  </svg>
);

const TypeScriptLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-[#3178C6]">
    <rect width="24" height="24" rx="2" fill="currentColor"/>
    <path d="M11.5 6H8v1.5h1.25V18h1.5V7.5H11.5V6zm4.5 0v1.5h2.25v3h-2.25v1.5h4V6h-4zm0 6v1.5h1.5v3h-1.5V18h3v-6h-3z" fill="white"/>
  </svg>
);

const TailwindLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-[#06B6D4]">
    <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z"/>
  </svg>
);

const SupabaseLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-[#3ECF8E]">
    <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L2.203 12.424l-.401.562a1.04 1.04 0 0 0 .836 1.659H12V23.604a.396.396 0 0 0 .716.233L21.797 11.576l.401-.562a1.04 1.04 0 0 0-.836-1.66z"/>
  </svg>
);

const ViteLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16">
    <defs>
      <linearGradient id="viteGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#41D1FF"/>
        <stop offset="100%" stopColor="#BD34FE"/>
      </linearGradient>
    </defs>
    <path fill="url(#viteGradient)" d="m8.286 10.578-.007.008.007-.008ZM23.504 11.607l-.026-.044.026.044Zm-.968 1.651a1.328 1.328 0 0 1-.465-.082L21.33 3.128c-.145-.973-1.34-1.255-1.756-.415L9.98 10.32l-9.092-3.503c-.898-.346-1.888.313-1.888 1.257v13.851c0 .944.99 1.603 1.888 1.257l14.607-5.632c.536-.207.536-.95 0-1.157L2.888 10.829l7.598 2.93 10.595-8.607a1.33 1.33 0 0 1 2.423.83v13.775a1.33 1.33 0 0 1-.88 1.253l-13.91 5.359a2.661 2.661 0 0 1-1.995 0L.76 23.27A2.664 2.664 0 0 1-.996 20.606V6.755c0-1.017.578-1.946 1.493-2.401L14.407.425a2.661 2.661 0 0 1 1.995 0l6.912 2.664a2.664 2.664 0 0 1 1.756 2.504v13.851c0 1.017-.578 1.946-1.493 2.401l-6.912 2.664Z"/>
  </svg>
);

export default TechnologySection;
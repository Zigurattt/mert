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
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-white">
            Kullanılan Teknolojiler
          </h2>
          <p className="text-[#93C5FD] text-lg max-w-2xl mx-auto">
            Modern ve güvenilir teknolojilerle geliştirilen platformumuz, 
            dünya çapında güvenilen teknoloji devleriyle size en iyi deneyimi sunuyor.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-7 gap-8 items-center justify-items-center opacity-60 hover:opacity-100 transition-all duration-500">
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px]">
            <ReactLogo />
          </div>
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px] animation-delay-100">
            <TypeScriptLogo />
          </div>
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px] animation-delay-200">
            <TailwindLogo />
          </div>
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px] animation-delay-300">
            <SupabaseLogo />
          </div>
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px] animation-delay-400">
            <NextJsLogo />
          </div>
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px] animation-delay-500">
            <GoogleLogo />
          </div>
          <div className="transform hover:scale-110 transition-all duration-300 hover:translate-y-[-4px] animation-delay-600">
            <MicrosoftLogo />
          </div>
        </div>
      </div>

      {/* Sparkles Effect */}
      <div className="relative -mt-32 h-96 w-full overflow-hidden [mask-image:radial-gradient(50%_50%,white,transparent)]">
        <div className="absolute inset-0 before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_bottom_center,#1e293b,transparent_50%)] before:opacity-80" />
        <div className="absolute inset-0 before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_bottom_center,#0f172a,transparent_70%)] before:opacity-60" />
        <div className="absolute -left-1/2 top-1/2 aspect-[1/0.7] z-10 w-[200%] rounded-[100%] border-t border-slate-700/50 bg-slate-900/90 shadow-2xl" />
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
    <path d="M9.5 15.584V13.2H8.1v2.384c0 .864-.432 1.296-1.296 1.296-.864 0-1.296-.432-1.296-1.296V13.2H4.1v2.384C4.1 17.472 5.248 18.6 6.804 18.6s2.696-1.128 2.696-2.016zM19.9 13.2h-4.32v1.296h1.44v4.896h1.44v-4.896h1.44V13.2z" fill="white"/>
    <path d="M14.8 18.6c1.296 0 2.304-.864 2.304-2.016 0-.864-.432-1.296-1.44-1.584l-.864-.288c-.432-.144-.576-.288-.576-.576 0-.288.288-.432.576-.432.432 0 .72.144.864.432l1.152-.576c-.432-.864-1.152-1.296-2.016-1.296-1.296 0-2.016.864-2.016 1.728 0 .864.432 1.44 1.44 1.728l.864.288c.432.144.576.288.576.576 0 .288-.288.576-.72.576-.576 0-.864-.288-1.008-.576l-1.152.576c.432.864 1.296 1.44 2.016 1.44z" fill="white"/>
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

const NextJsLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-black dark:text-white">
    <path d="M11.5725 0c-.1763 0-.3098.0013-.3584.0067-.0516.0053-.2159.021-.3636.0328-3.4088.3073-6.6017 2.1463-8.624 4.9728C1.1004 6.584.3802 8.3666.1082 10.255c-.0962.659-.108.8537-.108 1.7474s.012 1.0884.108 1.7476c.652 4.506 3.8591 8.2919 8.2087 9.6945.7789.2511 1.6.4223 2.5337.5255.3636.04 1.9354.04 2.299 0 1.6117-.1783 2.9772-.577 4.3237-1.2643.2065-.1056.2464-.1337.2183-.1573-.0188-.0139-.8987-1.1938-1.9543-2.62l-1.919-2.592-2.4047-3.5583c-1.3231-1.9564-2.4117-3.556-2.4211-3.556-.0094-.0026-.0187 1.5787-.0235 3.509-.0067 3.3802-.0093 3.5162-.0516 3.596-.061.115-.108.1618-.2064.2134-.075.0374-.1408.0445-.5429.0445h-.4570l-.1103-.0693-.0982-.0693-.0188-.0973-.0094-.1068-.0097-3.5583-.0098-3.5581.0479-.1069c.0268-.0625.0802-.1167.1398-.1354.0805-.0255.2698-.0255.3727-.0003.0924.0229.2065.0973.2604.1674.0188.0255 1.2054 1.8038 2.635 3.9512 1.4297 2.1474 2.6449 3.9448 2.7003 3.9958l.1049.0888h.4816c.2635 0 .4816-.0064.4816-.0141 0-.0077-.1798-.2729-3.996-6.0136-1.4122-2.1271-2.6072-3.9056-2.6562-3.9512-.0546-.0515-.1251-.0893-.2064-.1109-.0677-.0164-.2404-.0231-.3727-.0134-.1969.0134-.3727.0693-.5014.1669-.1251.0889-.2404.2406-.3047.3883-.046.1068-.0515.1603-.0515.5298v.4029l-.6984-1.058c-2.6919-4.0636-7.0149-6.566-11.6919-6.7829-.3727-.0188-.9983-.0188-1.3583 0zm-2.3866 4.8115c.0469.0328.0938.1069.1173.1737.0235.0705.0235.1354.0235 1.9512v1.8734l-1.9918-2.9772c-1.2321-1.8361-1.9918-2.9896-1.9918-3.0255 0-.0328.0188-.0593.1173-.1068.0985-.0506.1736-.0601.5857-.0601.3986 0 .4919.0094.6598.0713zm8.3237 6.384c.1047.0485.1987.1283.2564.2134.0937.1395.0937.3149.0002.4508-.0516.0762-.6998 1.0698-3.0132 4.6179l-2.955 4.5397-.0844-.0515c-.5623-.3447-1.1649-.8496-1.6352-1.3716-.2264-.251-.5998-.7559-.7559-1.0244l-.1048-.1737 2.8614-4.3944c1.574-2.4164 2.8849-4.4178 2.9131-4.4437.0985-.0905.5857-.0905.6842-.0005z"/>
  </svg>
);

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const MicrosoftLogo = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16">
    <path fill="#F25022" d="M1 1h10v10H1z"/>
    <path fill="#00A4EF" d="M13 1h10v10H13z"/>
    <path fill="#7FBA00" d="M1 13h10v10H1z"/>
    <path fill="#FFB900" d="M13 13h10v10H13z"/>
  </svg>
);

export default TechnologySection;
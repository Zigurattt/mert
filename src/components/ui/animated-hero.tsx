import { useEffect, useMemo, useState } from "react";

function AnimatedHero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const titles = useMemo(
    () => ["Baro Sicilli", "Dijital", "Modern", "Yenilikçi", "Erişilebilir"],
    []
  );

  useEffect(() => {
    setIsLoaded(true);
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0);
      } else {
        setTitleNumber(titleNumber + 1);
      }
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  return (
    <div className="w-full px-4">
      <div className="container mx-auto">
        <div className="flex gap-4 sm:gap-6 md:gap-8 py-12 sm:py-16 md:py-20 lg:py-40 items-center justify-center flex-col">
          <div className="flex gap-3 sm:gap-4 flex-col w-full">
            <h1
              className={`editorial-heading text-5xl sm:text-6xl md:text-6xl lg:text-7xl xl:text-8xl max-w-5xl tracking-tight text-center mx-auto leading-[1.05] transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: '200ms' }}
            >
              <span className="text-foreground not-italic font-serif">Türkiye'nin</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center pb-2 pt-1 md:pb-4">
                &nbsp;
                {titles.map((title, index) => (
                  <span
                    key={index}
                    className={`absolute italic text-bordo transition-all duration-500 ${
                      titleNumber === index
                        ? 'opacity-100 translate-y-0'
                        : titleNumber > index
                          ? 'opacity-0 -translate-y-8 md:-translate-y-12'
                          : 'opacity-0 translate-y-8 md:translate-y-12'
                    }`}
                  >
                    {title}
                  </span>
                ))}
              </span>
              <span className="text-foreground not-italic font-serif">Avukat Ağı</span>
            </h1>

            <p
              className={`font-sans text-[11px] sm:text-sm md:text-base leading-snug tracking-normal text-muted-foreground max-w-3xl md:max-w-4xl text-center transition-all duration-700 mx-auto px-2 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
              style={{ transitionDelay: '400ms' }}
            >
              {/* TBB uyumlu, çift hedef kitle (avukat + müvekkil) konumlama */}
              <span className="block">
                Müvekkiller için <strong className="font-bold text-bordo">danışmanlık taleplerine başvurun</strong>; <strong className="font-bold text-bordo">her dava çeşidine özel iş akışı</strong> ile <strong className="font-bold text-bordo">ihtiyacı olan müvekkiller</strong> sizlere ulaşsınlar.
              </span>
              <span className="mt-1 block text-foreground/80">
                Avukatlar için mevcut ve yeni müvekkillerinizi sisteme ekleyin; <strong className="font-bold text-bordo">randevular</strong>, <strong className="font-bold text-bordo">dava</strong>, <strong className="font-bold text-bordo">dosya</strong>, <strong className="font-bold text-bordo">mesajlaşma</strong> ve <strong className="font-bold text-bordo">ödemeyi tek panelden</strong> yönetin.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { AnimatedHero };

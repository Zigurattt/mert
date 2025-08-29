import { useEffect, useMemo, useState } from "react";
import { MoveRight, PhoneCall, Scale, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

function AnimatedHero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  
  const titles = useMemo(
    () => ["güvenilir", "uzman", "deneyimli", "başarılı", "profesyonel"],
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
    <div className="w-full">
      <div className="container mx-auto">
        <div className="flex gap-8 py-20 lg:py-40 items-center justify-center flex-col">
          <div 
            className={`transition-all duration-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
            style={{ transitionDelay: '0ms' }}
          >
            <Button variant="legal" size="sm" className="gap-4">
              <Scale className="w-4 h-4" />
              Hukuki Danışmanlık Platformu <MoveRight className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex gap-4 flex-col">
            <h1 
              className={`text-5xl md:text-7xl max-w-4xl tracking-tighter text-center font-regular transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: '200ms' }}
            >
              <span className="text-white">Türkiye'nin en</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                &nbsp;
                {titles.map((title, index) => (
                  <span
                    key={index}
                    className={`absolute font-semibold text-yellow-500 transition-all duration-500 ${
                      titleNumber === index
                        ? 'opacity-100 translate-y-0'
                        : titleNumber > index 
                          ? 'opacity-0 -translate-y-12' 
                          : 'opacity-0 translate-y-12'
                    }`}
                  >
                    {title}
                  </span>
                ))}
              </span>
              <span className="text-white">avukat ağı</span>
            </h1>

            <p 
              className={`text-lg md:text-xl leading-relaxed tracking-tight text-white max-w-3xl text-center transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
              style={{ transitionDelay: '400ms' }}
            >
              Hukuki sorunlarınız için en uygun avukatı bulun. Binlerce uzman avukat arasından 
              size en yakın ve deneyimli hukuk danışmanını seçin. Güvenli, hızlı ve profesyonel hizmet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export { AnimatedHero };
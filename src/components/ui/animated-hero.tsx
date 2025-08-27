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
              <span className="text-legal-dark">Türkiye'nin en</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                &nbsp;
                {titles.map((title, index) => (
                  <span
                    key={index}
                    className={`absolute font-semibold text-legal-gold transition-all duration-500 ${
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
              <span className="text-legal-dark">avukat ağı</span>
            </h1>

            <p 
              className={`text-lg md:text-xl leading-relaxed tracking-tight text-professional-gray max-w-3xl text-center transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
              style={{ transitionDelay: '400ms' }}
            >
              Hukuki sorunlarınız için en uygun avukatı bulun. Binlerce uzman avukat arasından 
              size en yakın ve deneyimli hukuk danışmanını seçin. Güvenli, hızlı ve profesyonel hizmet.
            </p>
          </div>
          
          <div 
            className={`flex flex-col sm:flex-row gap-3 transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
            style={{ transitionDelay: '600ms' }}
          >
            <Button size="lg" className="gap-4" variant="consultation">
              <PhoneCall className="w-4 h-4" />
              Ücretsiz Danışmanlık
            </Button>
            <Button size="lg" className="gap-4" variant="legal">
              <Shield className="w-4 h-4" />
              Avukat Ara <MoveRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Legal Stats Animation */}
          <div 
            className={`grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 w-full max-w-4xl transition-all duration-800 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            style={{ transitionDelay: '800ms' }}
          >
            <div className="text-center">
              <div 
                className={`text-3xl font-bold text-legal-gold mb-2 transition-all duration-500 ${isLoaded ? 'scale-100' : 'scale-0'}`}
                style={{ transitionDelay: '1000ms' }}
              >
                10,000+
              </div>
              <p className="text-professional-gray">Uzman Avukat</p>
            </div>
            <div className="text-center">
              <div 
                className={`text-3xl font-bold text-trust-blue mb-2 transition-all duration-500 ${isLoaded ? 'scale-100' : 'scale-0'}`}
                style={{ transitionDelay: '1200ms' }}
              >
                50,000+
              </div>
              <p className="text-professional-gray">Başarılı Dava</p>
            </div>
            <div className="text-center">
              <div 
                className={`text-3xl font-bold text-legal-gold mb-2 transition-all duration-500 ${isLoaded ? 'scale-100' : 'scale-0'}`}
                style={{ transitionDelay: '1400ms' }}
              >
                7/24
              </div>
              <p className="text-professional-gray">Hukuki Destek</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { AnimatedHero };
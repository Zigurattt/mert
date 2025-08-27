import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MoveRight, PhoneCall, Scale, Gavel, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

function AnimatedHero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const titles = useMemo(
    () => ["güvenilir", "uzman", "deneyimli", "başarılı", "profesyonel"],
    []
  );

  useEffect(() => {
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Button variant="legal" size="sm" className="gap-4">
              <Scale className="w-4 h-4" />
              Hukuki Danışmanlık Platformu <MoveRight className="w-4 h-4" />
            </Button>
          </motion.div>
          
          <div className="flex gap-4 flex-col">
            <motion.h1 
              className="text-5xl md:text-7xl max-w-4xl tracking-tighter text-center font-regular"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <span className="text-legal-dark">Türkiye'nin en</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                &nbsp;
                {titles.map((title, index) => (
                  <motion.span
                    key={index}
                    className="absolute font-semibold text-legal-gold"
                    initial={{ opacity: 0, y: "-100" }}
                    transition={{ type: "spring", stiffness: 50 }}
                    animate={
                      titleNumber === index
                        ? {
                            y: 0,
                            opacity: 1,
                          }
                        : {
                            y: titleNumber > index ? -150 : 150,
                            opacity: 0,
                          }
                    }
                  >
                    {title}
                  </motion.span>
                ))}
              </span>
              <span className="text-legal-dark">avukat ağı</span>
            </motion.h1>

            <motion.p 
              className="text-lg md:text-xl leading-relaxed tracking-tight text-professional-gray max-w-3xl text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
            >
              Hukuki sorunlarınız için en uygun avukatı bulun. Binlerce uzman avukat arasından 
              size en yakın ve deneyimli hukuk danışmanını seçin. Güvenli, hızlı ve profesyonel hizmet.
            </motion.p>
          </div>
          
          <motion.div 
            className="flex flex-col sm:flex-row gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
          >
            <Button size="lg" className="gap-4" variant="consultation">
              <PhoneCall className="w-4 h-4" />
              Ücretsiz Danışmanlık
            </Button>
            <Button size="lg" className="gap-4" variant="legal">
              <Shield className="w-4 h-4" />
              Avukat Ara <MoveRight className="w-4 h-4" />
            </Button>
          </motion.div>

          {/* Legal Stats Animation */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 w-full max-w-4xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <div className="text-center">
              <motion.div 
                className="text-3xl font-bold text-legal-gold mb-2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 1 }}
              >
                10,000+
              </motion.div>
              <p className="text-professional-gray">Uzman Avukat</p>
            </div>
            <div className="text-center">
              <motion.div 
                className="text-3xl font-bold text-trust-blue mb-2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 1.2 }}
              >
                50,000+
              </motion.div>
              <p className="text-professional-gray">Başarılı Dava</p>
            </div>
            <div className="text-center">
              <motion.div 
                className="text-3xl font-bold text-legal-gold mb-2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 1.4 }}
              >
                7/24
              </motion.div>
              <p className="text-professional-gray">Hukuki Destek</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export { AnimatedHero };
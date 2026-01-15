import { Target, Eye, Shield } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const AboutSection = () => {
  const { t } = useLanguage();

  const values = [
    { icon: Target, titleKey: 'about.mission', descKey: 'about.mission.desc' },
    { icon: Eye, titleKey: 'about.vision', descKey: 'about.vision.desc' },
    { icon: Shield, titleKey: 'about.principles', descKey: 'about.principles.desc' }
  ];

  return (
    <section className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4">
      <div className="container mx-auto">
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground mb-2 sm:mb-4">{t('about.title')}</h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground px-2">{t('about.subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          {values.map((value) => (
            <div key={value.titleKey} className="text-center group">
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-secondary rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:bg-accent transition-colors">
                <value.icon className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-foreground" />
              </div>
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-foreground mb-2 sm:mb-4">{t(value.titleKey)}</h3>
              <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed px-2">{t(value.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

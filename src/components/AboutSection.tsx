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
    <section className="relative py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">{t('about.title')}</h2>
          <p className="text-lg text-muted-foreground">{t('about.subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((value) => (
            <div key={value.titleKey} className="text-center group">
              <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-accent transition-colors">
                <value.icon className="w-8 h-8 text-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4">{t(value.titleKey)}</h3>
              <p className="text-muted-foreground leading-relaxed">{t(value.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

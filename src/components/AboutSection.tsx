import { Target, Eye, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

const AboutSection = () => {
  const { t } = useLanguage();

  const values = [
    { icon: Target, titleKey: 'about.mission', descKey: 'about.mission.desc' },
    { icon: Eye, titleKey: 'about.vision', descKey: 'about.vision.desc' },
    { icon: Shield, titleKey: 'about.principles', descKey: 'about.principles.desc' }
  ];

  return (
    <section className="relative py-12 sm:py-16 md:py-24 px-3 sm:px-4 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-r from-foreground/5 via-foreground/10 to-foreground/5 blur-3xl rounded-full pointer-events-none" />

      <div className="container mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-10 sm:mb-14 md:mb-20"
        >
          <span className="inline-block mb-3 sm:mb-4 text-xs sm:text-sm font-medium tracking-wider uppercase bg-gradient-to-r from-foreground via-muted-foreground to-foreground bg-clip-text text-transparent">
            {t('about.subtitle')}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-b from-foreground to-foreground/60 bg-clip-text text-transparent">
            {t('about.title')}
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mx-auto mt-4 sm:mt-6 h-px w-24 bg-gradient-to-r from-transparent via-foreground/40 to-transparent origin-center"
          />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 md:gap-8 max-w-5xl mx-auto">
          {values.map((value, idx) => (
            <motion.div
              key={value.titleKey}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: idx * 0.15, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="group relative text-center p-6 sm:p-8 rounded-2xl border border-foreground/10 bg-foreground/[0.02] backdrop-blur-sm hover:border-foreground/30 hover:bg-foreground/[0.05] transition-all duration-500 overflow-hidden"
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-foreground/[0.04] via-transparent to-transparent" />

              {/* Icon */}
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 mx-auto mb-5 sm:mb-6"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-foreground/20 to-foreground/5 blur-xl group-hover:blur-2xl transition-all duration-500" />
                <div className="relative w-full h-full bg-gradient-to-br from-foreground/15 to-foreground/5 border border-foreground/20 rounded-2xl flex items-center justify-center group-hover:border-foreground/40 transition-colors duration-500">
                  <value.icon className="w-7 h-7 sm:w-8 sm:h-8 text-foreground" strokeWidth={1.5} />
                </div>
              </motion.div>

              <h3 className="relative text-lg sm:text-xl md:text-2xl font-semibold text-foreground mb-3">
                {t(value.titleKey)}
              </h3>
              <p className="relative text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t(value.descKey)}
              </p>

              {/* Bottom accent line */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-0 group-hover:w-3/4 bg-gradient-to-r from-transparent via-foreground/40 to-transparent transition-all duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

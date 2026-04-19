import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gavel, Users, DollarSign, Scale, Shield, FileCheck, ArrowRight, CheckCircle2, Sparkles, Lock, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const CaseListingHero = () => {
  const steps = [
    {
      icon: <Gavel className="w-6 h-6" />,
      title: "Talebinizi Açıklayın",
      desc: "Hukuki sorununuzu ve beklentilerinizi detaylı şekilde paylaşın",
      highlight: "Ücretsiz & Kolay",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Avukatlar Dosyanızı İncelesin",
      desc: "Baro sicilli, doğrulanmış avukatlar dosyanızı değerlendirip ön bilgi sunsun",
      highlight: "Mesleki Değerlendirme",
    },
    {
      icon: <DollarSign className="w-6 h-6" />,
      title: "Avukatınızı Belirleyin",
      desc: "Ön görüşme sonrasında AAÜT çerçevesinde vekâlet ücretini taraflar belirler",
      highlight: "Şeffaf & Bağımsız",
    },
  ];

  const trustPoints = [
    { icon: <Shield className="w-5 h-5" />, text: "Baro Sicil Doğrulaması" },
    { icon: <Lock className="w-5 h-5" />, text: "End-to-End Şifreleme" },
    { icon: <Scale className="w-5 h-5" />, text: "AAÜT Uyumlu Fiyatlar" },
    { icon: <Clock className="w-5 h-5" />, text: "7/24 Kesintisiz Erişim" },
  ];

  const features = [
    {
      icon: <Scale className="w-6 h-6" />,
      title: "Avukat–Müvekkil Arasında Aracı Değiliz",
      desc: "avukatımdan.com bir hukuki yazılım ve dijital ofis platformudur. İş getirme veya komisyon sistemi uygulamaz; vekâlet ilişkisi ve ücret yalnızca taraflar arasında, AAÜT çerçevesinde kararlaştırılır.",
      gradient: "from-primary/10 to-primary/5",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Baro Sicilli & Doğrulanmış Avukatlar",
      desc: "Platformdaki tüm avukatlar baro sicil kontrolünden geçer, kimlik ve mesleki belgeleri doğrulanır. Güvenli Ödeme altyapısı ile hizmet bedeliniz iş tamamlanana kadar koruma altındadır.",
      gradient: "from-accent/20 to-accent/5",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section className="relative py-20 sm:py-24 md:py-32 px-4 sm:px-6 overflow-hidden">
      {/* Decorative blobs */}
      <motion.div
        className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none"
        animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-accent/5 blur-3xl pointer-events-none"
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="relative z-10 w-full max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-16 md:mb-20">
          <motion.div variants={itemVariants}>
            <Badge variant="secondary" className="mb-5 text-xs sm:text-sm border-primary/20 bg-primary/5 px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 inline-block" />
              Hukuki Danışmanlık Talebi
            </Badge>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-5 sm:mb-6 leading-tight text-foreground"
          >
            Danışmanlık Talebinizi İletin,{" "}
            <br className="hidden sm:block" />
            <span className="text-primary">Avukatlar Dosyanızı İncelesin</span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed"
          >
            Hukuki dosyanızı dijital olarak açın; baro sicilli avukatlar talebinizi inceleyip
            mesleki ön değerlendirme sunsun. Vekâlet ilişkisi ve ücret yalnızca taraflar arasında, AAÜT çerçevesinde kararlaştırılır.
          </motion.p>

          {/* Trust points row */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-8"
          >
            {trustPoints.map((tp, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.4 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/60 border border-border/40 text-muted-foreground text-xs sm:text-sm"
              >
                <span className="text-primary">{tp.icon}</span>
                {tp.text}
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Steps - Full width cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 mb-16 md:mb-20">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + i * 0.15, duration: 0.6, ease: "easeOut" }}
              whileHover={{ y: -6, transition: { duration: 0.3 } }}
              className="group relative rounded-2xl border border-border/50 bg-card/70 backdrop-blur-sm p-7 sm:p-8 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
            >
              {/* Step number */}
              <div className="absolute -top-3 -left-1 sm:left-4">
                <motion.span
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.15, type: "spring", stiffness: 200 }}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold shadow-md"
                >
                  {i + 1}
                </motion.span>
              </div>

              <div className="flex items-start gap-4 mt-2">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 text-primary group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                  {step.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h4 className="font-semibold text-base sm:text-lg text-foreground">{step.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{step.desc}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/5 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {step.highlight}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Feature Cards - Wide two-column */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6 mb-16 md:mb-20">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.15, duration: 0.7, ease: "easeOut" }}
              whileHover={{ scale: 1.02, transition: { duration: 0.3 } }}
              className={`rounded-2xl border border-border/50 bg-gradient-to-br ${feat.gradient} backdrop-blur-sm p-8 sm:p-10 hover:border-primary/30 transition-all duration-300`}
            >
              <div className="flex items-center gap-4 mb-5">
                <motion.div
                  whileHover={{ rotate: 10 }}
                  className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary"
                >
                  {feat.icon}
                </motion.div>
                <h3 className="font-semibold text-lg sm:text-xl text-foreground">
                  {feat.title}
                </h3>
              </div>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          variants={itemVariants}
          className="text-center"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            <Link to="/auth">
              <Button size="lg" className="group font-semibold text-sm sm:text-base px-10 py-6 text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-shadow duration-300">
                <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                Hemen Danışmanlık Talebi Oluştur
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1.5 transition-transform duration-300" />
              </Button>
            </Link>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="text-xs sm:text-sm text-muted-foreground mt-4"
          >
            Kayıt ücretsiz • Talep oluşturmak 2 dakika sürer • Güvenli Ödeme altyapısıyla koruma
          </motion.p>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default CaseListingHero;

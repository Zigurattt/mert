import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gavel, Users, DollarSign, Scale, Shield, FileCheck, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const CaseListingHero = () => {
  const steps = [
    {
      icon: <Gavel className="w-5 h-5" />,
      title: "Davanızı Açıklayın",
      desc: "Dava detaylarınızı ve bütçenizi belirtin",
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Avukatların Başvurusunu Bekleyin",
      desc: "Uzman avukatlar davanıza başvuru yapacak",
    },
    {
      icon: <DollarSign className="w-5 h-5" />,
      title: "En İyi Teklifi Seçin",
      desc: "Deneyim ve fiyat karşılaştırması yaparak karar verin",
    },
  ];

  const stats = [
    { value: "7/24", label: "Kesintisiz Erişim" },
    { value: "AAÜT+", label: "Uyumlu Fiyatlandırma" },
    { value: "End-to-End", label: "Şifreli İletişim" },
    { value: "Escrow", label: "Güvenli Ödeme" },
  ];

  return (
    <section className="relative py-16 sm:py-20 md:py-28 px-3 sm:px-4 overflow-hidden">
      <div className="container mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
          {/* Left column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="order-1"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <Badge variant="secondary" className="mb-4 text-xs sm:text-sm border-primary/20 bg-primary/5">
                Dava İlan Sistemi
              </Badge>
            </motion.div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 leading-tight text-foreground">
              Davanızı İlan Açın,{" "}
              <span className="text-primary">En İyi Teklifi Alın</span>
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-8 leading-relaxed max-w-xl">
              Davanızı ilan olarak yayınlayın, serbest piyasadaki tüm avukatlarımız size 
              başvuru yapsın. Rekabet ortamında en uygun teklifi değerlendirin.
            </p>

            {/* Steps */}
            <div className="space-y-4 mb-8">
              {steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                  className="flex items-start gap-4 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 text-primary group-hover:bg-primary/20 transition-colors duration-300">
                    {step.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm sm:text-base text-foreground">{step.title}</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground">{step.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <Link to="/auth">
                <Button size="lg" className="group font-semibold text-sm sm:text-base px-8">
                  Hemen Dava İlanı Ver
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Right column */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            className="order-2 space-y-5"
          >
            {/* AAÜT Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Scale className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base sm:text-lg text-foreground">
                  Serbest Piyasa & AAÜT Uyumlu
                </h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Avukatlarımız, Avukatlık Asgari Ücret Tarifesi'ne (AAÜT) uygun veya 
                üzerinde teklif sunar. Serbest piyasa koşullarında en rekabetçi fiyatı 
                alırken, yasal asgari ücret güvencesinden de yararlanırsınız.
              </p>
            </motion.div>

            {/* Security Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="rounded-2xl border border-border/60 bg-card/80 backdrop-blur-sm p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Shield className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-base sm:text-lg text-foreground">
                  Baro Sicilli & Doğrulanmış Avukatlar
                </h3>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Platformdaki tüm avukatlar baro sicil kontrolünden geçer, kimlik ve 
                mesleki belgeleri doğrulanır. Güvenli ödeme sistemi ile hizmet 
                bedeliniz iş tamamlanana kadar koruma altındadır.
              </p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3"
            >
              {stats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.55 + i * 0.08, duration: 0.4 }}
                  className="text-center p-4 rounded-xl bg-card/60 border border-border/40 hover:border-primary/30 transition-colors duration-300"
                >
                  <div className="text-lg sm:text-xl font-bold text-primary mb-1">{stat.value}</div>
                  <div className="text-[11px] sm:text-xs text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CaseListingHero;

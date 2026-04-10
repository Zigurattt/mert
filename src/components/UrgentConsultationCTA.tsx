import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Zap, Clock, ShieldCheck, Phone, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const UrgentConsultationCTA = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const handleClick = () => {
    if (!user) {
      navigate("/auth");
    } else {
      navigate("/avukat-ara?urgent=true");
    }
  };

  const features = [
    { icon: Clock, title: "30 Dakika İçinde", desc: "Müsait avukatla anında eşleşin" },
    { icon: ShieldCheck, title: "Güvenli Ödeme", desc: "Kredi kartı ile anlık provizyon" },
    { icon: Phone, title: "SMS Bildirim", desc: "Avukata anında bildirim gider" },
  ];

  return (
    <section className="relative py-12 sm:py-16 px-3 sm:px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[0.04] via-card to-primary/[0.02] p-8 sm:p-10 md:p-12"
        >
          {/* Subtle glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/8 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/15 text-primary mb-5">
              <Zap className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold tracking-wide uppercase">Acil Danışmanlık</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 tracking-tight">
              Hemen Şimdi Görüşün
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-8 max-w-2xl">
              Hukuki acil durumunuz mu var? <span className="text-foreground font-medium">30 dakika içinde</span> müsait bir avukatla eşleştirin.
              Acil danışmanlık ücreti standart ücretin <span className="text-primary font-semibold">2 katı</span> olarak uygulanır.
            </p>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
                  className="flex items-start gap-3 p-4 rounded-xl bg-secondary/40 border border-border/40"
                >
                  <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                    <f.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{f.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <Button
              onClick={handleClick}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium rounded-xl shadow-lg shadow-primary/15 hover:shadow-primary/25 transition-all"
            >
              <Zap className="w-4 h-4 mr-2" />
              Acil Avukat Bul
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default UrgentConsultationCTA;
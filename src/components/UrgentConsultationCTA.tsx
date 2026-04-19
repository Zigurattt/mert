import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Zap, Clock, ShieldCheck, Phone, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import UrgentConsultationModal from "@/components/UrgentConsultationModal";

const UrgentConsultationCTA = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const handleClick = () => {
    if (!user) {
      navigate("/auth");
    } else {
      setModalOpen(true);
    }
  };

  const features = [
    {
      icon: <Clock className="w-5 h-5" />,
      title: "30 Dakika İçinde Görüşme",
      desc: "Müsait avukatla anında eşleşin",
    },
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      title: "Güvenli Ödeme",
      desc: "Kredi kartı ile anlık provizyon",
    },
    {
      icon: <Phone className="w-5 h-5" />,
      title: "SMS Bildirim",
      desc: "Avukata anında bildirim gider",
    },
  ];

  return (
    <section className="relative py-16 sm:py-20 md:py-24 px-3 sm:px-4 overflow-hidden">
      {/* Animated background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,hsl(0_72%_51%/0.08)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-[radial-gradient(circle,hsl(30_90%_50%/0.06)_0%,transparent_70%)] blur-2xl animate-pulse" />
      </div>

      <div className="container mx-auto max-w-5xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="rounded-2xl border border-destructive/20 bg-gradient-to-br from-card via-card to-destructive/[0.03] p-8 sm:p-10 md:p-14 relative overflow-hidden"
        >
          {/* Corner accent */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-destructive/10 to-transparent rounded-bl-[100px]" />
          
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-destructive/10 border border-destructive/20 text-destructive mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold tracking-wide uppercase">Yeni Özellik</span>
          </motion.div>

          {/* Heading */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
            <div className="flex-1 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 leading-tight">
                <span className="inline-flex items-center gap-3">
                  <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-destructive drop-shadow-[0_0_12px_hsl(0_72%_51%/0.4)]" />
                  Acil Danışmanlık
                </span>
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-8">
                Hukuki acil durumunuz mu var? <span className="text-foreground font-medium">Sonraki 30 dakika içinde</span> müsait bir avukatla görüşün. 
                Acil danışmanlık ücreti standart ücretin <span className="text-destructive font-semibold">2 katı</span> olarak uygulanır ve ödeme anında provizyona alınır.
              </p>

              {/* Feature grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {features.map((feature, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                    className="flex flex-col gap-2 p-4 rounded-xl bg-secondary/50 border border-border/50"
                  >
                    <div className="w-9 h-9 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive">
                      {feature.icon}
                    </div>
                    <p className="text-sm font-semibold text-foreground">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* CTA side */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-col items-center lg:items-end gap-4 lg:pt-8"
            >
              <Button
                onClick={handleClick}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                size="lg"
                className="relative group bg-destructive hover:bg-destructive/90 text-white font-semibold text-base px-8 py-6 rounded-xl shadow-[0_0_30px_hsl(0_72%_51%/0.25)] hover:shadow-[0_0_40px_hsl(0_72%_51%/0.35)] transition-all duration-300"
              >
                <Zap className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                Hemen Şimdi Görüş
                <ArrowRight className={`w-4 h-4 ml-2 transition-transform duration-300 ${isHovered ? "translate-x-1" : ""}`} />
              </Button>
              <p className="text-xs text-muted-foreground text-center lg:text-right max-w-[200px]">
                Ödeme sonrası avukata anında SMS bildirimi gönderilir
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <UrgentConsultationModal open={modalOpen} onOpenChange={setModalOpen} />
    </section>
  );
};

export default UrgentConsultationCTA;

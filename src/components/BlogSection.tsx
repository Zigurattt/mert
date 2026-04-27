import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, User, Sparkles, TrendingUp, Radio, Newspaper } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { motion, type Easing } from "framer-motion";
import familyLawImage from "@/assets/family-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";

const BlogSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const featuredArticle = {
    id: 109,
    headline: "İşçi Kıdem Tazminatı Hesaplama: 2026 Güncel Tavan ve Kriterler",
    excerpt: "Kıdem tazminatı hak kazanma şartları, brüt-net hesaplama, tavan tutarı ve işverenin ödeme yükümlülüğü. Türkiye'de en çok aranan iş hukuku konusu.",
    cover: familyLawImage,
    tag: "İş Hukuku",
    readingTime: 8,
    writer: "Av. Selin Yıldız",
  };

  const sideArticles = [
    {
      id: 101,
      headline: "Anlaşmalı Boşanma Süreci: Şartlar, Protokol ve Mahkeme Aşaması",
      excerpt: "Anlaşmalı boşanmada protokol hazırlama, nafaka belirleme, velayet düzenlemesi ve mahkeme süreci hakkında bilmeniz gereken her şey.",
      cover: dataProtectionLawImage,
      tag: "Aile Hukuku",
      readingTime: 10,
      writer: "Av. Selin Yıldız",
    },
    {
      id: 133,
      headline: "KVKK Uyum Rehberi: Şirketler İçin Zorunlu Adımlar",
      excerpt: "Veri sorumlusu yükümlülükleri, VERBİS kaydı, aydınlatma metni hazırlama ve idari para cezaları. Her şirketin bilmesi gereken KVKK kuralları.",
      cover: inheritanceLawImage,
      tag: "Bilişim Hukuku",
      readingTime: 11,
      writer: "Av. Emre Koç",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  };

  const easeOut: Easing = "easeOut";

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
  };

  return (
    <section className="relative py-16 sm:py-20 md:py-28 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 md:mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-secondary/50 mb-5">
            <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
              Blog & Kaynaklar
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-foreground mb-3">
            Blog & <span className="italic text-bordo">kaynaklar</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-xl mx-auto">
            {t("blog.subtitle")}
          </p>
        </motion.div>

        {/* Güncel Haber Akışı Ticker */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-3">
            <Radio className="w-4 h-4 text-destructive animate-pulse" />
            <span className="text-base font-bold text-foreground">Güncel Haber Akışı</span>
            <span className="ml-1 px-2 py-0.5 rounded-full border border-destructive/40 text-[10px] font-semibold text-destructive">CANLI</span>
          </div>
          <div className="relative overflow-hidden rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm">
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-card/90 to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-card/90 to-transparent z-10" />
            <div className="flex animate-marquee whitespace-nowrap py-3">
              {[
                { text: "Anayasa Mahkemesi, bireysel başvuru hakkına ilişkin yeni içtihat kararını yayımladı", tag: "Anayasa" },
                { text: "2026 yılı kıdem tazminatı tavan tutarı güncellendi", tag: "İş Hukuku" },
                { text: "Yargıtay, dijital delillerin hukuka uygun elde edilme koşullarını netleştirdi", tag: "Ceza Hukuku" },
                { text: "KVKK'dan şirketlere yeni yaptırım: Veri ihlali cezaları artırıldı", tag: "Bilişim" },
                { text: "Aile mahkemelerinde arabuluculuk zorunluluğu genişletildi", tag: "Aile Hukuku" },
                { text: "Tüketici hakem heyetleri parasal sınırları 2026 için güncellendi", tag: "Tüketici" },
                { text: "Anayasa Mahkemesi, bireysel başvuru hakkına ilişkin yeni içtihat kararını yayımladı", tag: "Anayasa" },
                { text: "2026 yılı kıdem tazminatı tavan tutarı güncellendi", tag: "İş Hukuku" },
                { text: "Yargıtay, dijital delillerin hukuka uygun elde edilme koşullarını netleştirdi", tag: "Ceza Hukuku" },
                { text: "KVKK'dan şirketlere yeni yaptırım: Veri ihlali cezaları artırıldı", tag: "Bilişim" },
                { text: "Aile mahkemelerinde arabuluculuk zorunluluğu genişletildi", tag: "Aile Hukuku" },
                { text: "Tüketici hakem heyetleri parasal sınırları 2026 için güncellendi", tag: "Tüketici" },
              ].map((news, i) => (
                <div key={i} className="inline-flex items-center gap-3 mx-6 group cursor-pointer">
                  <Newspaper className="w-4 h-4 text-primary shrink-0" />
                  <span className="px-1.5 py-0.5 rounded bg-secondary text-[10px] font-semibold text-secondary-foreground shrink-0">{news.tag}</span>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{news.text}</span>
                  <span className="text-muted-foreground">•</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Bento Grid Layout */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5"
        >
          {/* Featured (large) card */}
          <motion.div
            variants={itemVariants}
            className="group relative rounded-2xl overflow-hidden cursor-pointer lg:row-span-2 min-h-[340px] md:min-h-[480px]"
            onClick={() => navigate(`/blog/${featuredArticle.id}`)}
          >
            <img
              src={featuredArticle.cover}
              alt={featuredArticle.headline}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

            {/* Trending badge */}
            <div className="absolute top-4 left-4 z-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-foreground/15 backdrop-blur-sm border border-foreground/10"
              >
                <TrendingUp className="w-3 h-3 text-foreground" />
                <span className="text-[11px] font-semibold text-foreground tracking-wide">
                  ÖNE ÇIKAN
                </span>
              </motion.div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8">
              <span className="inline-block px-3 py-1 rounded-full bg-foreground/10 backdrop-blur-sm text-xs font-medium text-foreground/80 mb-3 border border-foreground/10">
                {featuredArticle.tag}
              </span>
              <h3 className="text-xl md:text-2xl lg:text-3xl font-bold text-white leading-tight mb-2 group-hover:translate-x-1 transition-transform duration-300">
                {featuredArticle.headline}
              </h3>
              <p className="text-sm text-white/70 line-clamp-2 max-w-lg mb-4">
                {featuredArticle.excerpt}
              </p>
              <div className="flex items-center gap-4 text-xs text-white/50">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {featuredArticle.writer}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {featuredArticle.readingTime} dk okuma
                </span>
              </div>
            </div>
          </motion.div>

          {/* Side cards */}
          {sideArticles.map((article, i) => (
            <motion.div
              key={article.id}
              variants={itemVariants}
              className="group relative rounded-2xl overflow-hidden cursor-pointer min-h-[220px] md:min-h-[230px] border border-border bg-card"
              onClick={() => navigate(`/blog/${article.id}`)}
            >
              <div className="flex flex-col sm:flex-row h-full">
                <div className="relative w-full sm:w-2/5 min-h-[160px] sm:min-h-full overflow-hidden">
                  <img
                    src={article.cover}
                    alt={article.headline}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/50 hidden sm:block" />
                </div>
                <div className="flex-1 p-5 md:p-6 flex flex-col justify-center">
                  <span className="inline-block self-start px-2.5 py-0.5 rounded-full bg-secondary text-[11px] font-medium text-muted-foreground mb-3 border border-border">
                    {article.tag}
                  </span>
                  <h3 className="text-base md:text-lg font-bold text-card-foreground leading-snug mb-2 group-hover:text-foreground transition-colors duration-300 line-clamp-2">
                    {article.headline}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {article.excerpt}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-auto">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {article.writer}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.readingTime} dk
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>


        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-10 md:mt-14"
        >
          <Button
            variant="outline"
            size="lg"
            className="border-border text-foreground hover:bg-secondary group"
            onClick={() => navigate("/blog")}
          >
            <span>{t("common.readAll")}</span>
            <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default BlogSection;

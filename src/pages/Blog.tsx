import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowRight, Clock, BookOpen, TrendingUp, Sparkles, Scale, Briefcase, Home, Shield, Gavel, Heart, Car, CreditCard, Building2, Users, Globe, Landmark, ChevronDown, Filter, Newspaper, ExternalLink, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { BeamsBackground } from "@/components/ui/beams-background";

import familyLawImage from "@/assets/family-law-blog.jpg";
import laborLawImage from "@/assets/labor-law-blog.jpg";
import realEstateLawImage from "@/assets/real-estate-law-blog.jpg";
import corporateLawImage from "@/assets/corporate-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";
import aiLegalTechImage from "@/assets/ai-legal-tech-blog.jpg";
import cyberLawImage from "@/assets/cyber-law-blog.jpg";
import mediationImage from "@/assets/mediation-blog.jpg";
import digitalContractImage from "@/assets/digital-contract-blog.jpg";
import { extraBlogListItems } from "@/data/blogPostsExtra";
import { fieldBlogListItems } from "@/data/blogPostsFields";

const blogPosts = [
  {
    id: 1,
    title: "Boşanma Davalarında Dikkat Edilmesi Gereken 10 Nokta",
    excerpt: "Boşanma süreci hem duygusal hem de hukuki açıdan zorlu bir süreçtir. Çocuk velayeti, mal paylaşımı ve nafaka gibi kritik konularda dikkat edilmesi gereken önemli noktalar.",
    category: "Aile Hukuku",
    author: "Av. Ayşe Demir",
    date: "15 Mart 2026",
    readTime: "8 dk",
    image: familyLawImage,
    featured: true,
  },
  {
    id: 2,
    title: "İş Kazalarında Tazminat Hakları ve Başvuru Süreci",
    excerpt: "İş kazası geçiren çalışanların hangi haklara sahip olduğu ve tazminat başvuru sürecinin nasıl işlediği hakkında bilmeniz gereken her şey.",
    category: "İş Hukuku",
    author: "Av. Mehmet Kaya",
    date: "12 Mart 2026",
    readTime: "6 dk",
    image: laborLawImage,
    featured: true,
  },
  {
    id: 3,
    title: "Gayrimenkul Alım Satımında Hukuki Riskler",
    excerpt: "Ev alırken karşılaşabileceğiniz hukuki sorunlar ve bunlardan nasıl korunabileceğiniz konusunda uzman tavsiyeleri.",
    category: "Gayrimenkul Hukuku",
    author: "Av. Fatma Öz",
    date: "10 Mart 2026",
    readTime: "7 dk",
    image: realEstateLawImage,
    featured: true,
  },
  {
    id: 7,
    title: "2026'da Yapay Zeka Hukuk Sektörünü Nasıl Dönüştürüyor?",
    excerpt: "Yapay zeka destekli sözleşme analizi, dava tahmini ve hukuki araştırma araçlarının avukatlık mesleğine etkisini ve gelecekte bizi nelerin beklediğini inceliyoruz.",
    category: "Hukuk Teknolojisi",
    author: "Av. Mehmet Yılmaz",
    date: "10 Nisan 2026",
    readTime: "12 dk",
    image: aiLegalTechImage,
  },
  {
    id: 8,
    title: "Siber Suçlarda Hukuki Süreç ve Mağdur Hakları",
    excerpt: "Siber dolandırıcılık, kimlik hırsızlığı ve veri ihlali durumlarında başvurulacak hukuki yollar ve dijital delil toplama süreçleri hakkında kapsamlı rehber.",
    category: "Bilişim Hukuku",
    author: "Av. Zeynep Acar",
    date: "5 Nisan 2026",
    readTime: "9 dk",
    image: cyberLawImage,
  },
  {
    id: 9,
    title: "Arabuluculuk ile Uyuşmazlık Çözümü: Avantajları ve Süreci",
    excerpt: "Mahkemeye gitmeden uyuşmazlıkları çözmenin en etkili yolu olan arabuluculuk sürecinin aşamaları, maliyetleri ve başarı oranları.",
    category: "Arabuluculuk",
    author: "Av. Hasan Kır",
    date: "1 Nisan 2026",
    readTime: "7 dk",
    image: mediationImage,
  },
  {
    id: 10,
    title: "Dijital Sözleşmelerin Hukuki Geçerliliği",
    excerpt: "E-imza ile imzalanan sözleşmelerin yasal durumu, elektronik ticaret sözleşmelerinde dikkat edilmesi gerekenler ve ispat yükü konuları.",
    category: "Sözleşme Hukuku",
    author: "Av. Ali Yılmaz",
    date: "28 Mart 2026",
    readTime: "8 dk",
    image: digitalContractImage,
  },
  {
    id: 4,
    title: "Şirket Kurarken Bilinmesi Gereken Hukuki Düzenlemeler",
    excerpt: "Yeni bir şirket kurmak isteyenler için güncel mevzuat ve dikkat edilmesi gereken hukuki noktalar.",
    category: "Şirketler Hukuku",
    author: "Av. Ali Yılmaz",
    date: "8 Mart 2026",
    readTime: "9 dk",
    image: corporateLawImage,
  },
  {
    id: 5,
    title: "Dijital Platformlarda Kişisel Verilerin Korunması",
    excerpt: "KVKK kapsamında dijital platformlarda kişisel verilerinizi nasıl koruyabileceğiniz ve haklarınız nelerdir?",
    category: "Bilişim Hukuku",
    author: "Av. Zeynep Acar",
    date: "5 Mart 2026",
    readTime: "5 dk",
    image: dataProtectionLawImage,
  },
  {
    id: 6,
    title: "Miras Hukuku: Vasiyet ve Mirasbırakma Rehberi",
    excerpt: "Miras işlemlerinde dikkat edilmesi gereken noktalar ve vasiyet düzenleme süreci hakkında kapsamlı rehber.",
    category: "Miras Hukuku",
    author: "Av. Hasan Kır",
    date: "3 Mart 2026",
    readTime: "10 dk",
    image: inheritanceLawImage,
  },
];

const allBlogPosts = [...blogPosts, ...extraBlogListItems, ...fieldBlogListItems];

const mainCategories = [
  { label: "Tümü", icon: Sparkles },
  { label: "Aile Hukuku", icon: Heart },
  { label: "Ceza Hukuku", icon: Gavel },
  { label: "İş Hukuku", icon: Briefcase },
  { label: "Gayrimenkul Hukuku", icon: Home },
  { label: "Bilişim Hukuku", icon: Shield },
];

const otherCategories = [
  { label: "İcra İflas Hukuku", icon: CreditCard },
  { label: "Trafik Hukuku", icon: Car },
  { label: "Miras Hukuku", icon: Scale },
  { label: "Ticaret Hukuku", icon: Building2 },
  { label: "Sigorta Hukuku", icon: Shield },
  { label: "Tüketici Hukuku", icon: Users },
  { label: "Vergi Hukuku", icon: Landmark },
  { label: "Hukuk Teknolojisi", icon: Sparkles },
  { label: "Şirketler Hukuku", icon: Building2 },
  { label: "Arabuluculuk", icon: Users },
  { label: "Sözleşme Hukuku", icon: Scale },
  { label: "İdare Hukuku", icon: Landmark },
  { label: "Fikri Mülkiyet", icon: Shield },
  { label: "Çevre Hukuku", icon: Globe },
  { label: "Sağlık Hukuku", icon: Heart },
  { label: "Spor Hukuku", icon: Users },
  { label: "Deniz Hukuku", icon: Globe },
  { label: "Uluslararası Hukuk", icon: Globe },
  { label: "Anayasa Hukuku", icon: Landmark },
  { label: "Kira Hukuku", icon: Home },
  { label: "E-Ticaret Hukuku", icon: CreditCard },
  { label: "Göç Hukuku", icon: Globe },
  { label: "Bankacılık Hukuku", icon: CreditCard },
  { label: "İnşaat Hukuku", icon: Building2 },
  { label: "Enerji Hukuku", icon: Sparkles },
  { label: "Havacılık Hukuku", icon: Globe },
  { label: "Denizcilik Hukuku", icon: Globe },
  { label: "Marka Hukuku", icon: Shield },
  { label: "Patent Hukuku", icon: Shield },
  { label: "Telif Hukuku", icon: Scale },
  { label: "Rekabet Hukuku", icon: Gavel },
  { label: "Finans Hukuku", icon: CreditCard },
  { label: "İnsan Hakları", icon: Users },
  { label: "Gümrük Hukuku", icon: Landmark },
];

const Blog = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("Tümü");
  const [showAllCategories, setShowAllCategories] = useState(false);

  const isOtherActive = useMemo(() => otherCategories.some(c => c.label === activeCategory), [activeCategory]);

  const filteredPosts = activeCategory === "Tümü"
    ? allBlogPosts
    : allBlogPosts.filter(p => p.category === activeCategory);

  const featuredPosts = filteredPosts.filter(p => p.featured);
  const regularPosts = filteredPosts.filter(p => !p.featured);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero with BeamsBackground */}
      <BeamsBackground intensity="subtle" className="min-h-[340px]">
        <div className="flex flex-col items-center justify-center min-h-[340px] px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, type: "spring" }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
              <BookOpen className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Hukuk Blogu</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Hukuki <span className="text-primary">Makaleler</span> & Rehberler
            </h1>
            <p className="text-lg text-white/70 max-w-2xl mx-auto">
              Uzman avukatlarımızdan güncel hukuki gelişmeler, pratik rehberler ve derinlemesine analizler.
            </p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex items-center gap-6 sm:gap-10 mt-8"
          >
            {[
              { icon: BookOpen, label: "Makale", value: "120+" },
              { icon: User, label: "Uzman Yazar", value: "12" },
              { icon: TrendingUp, label: "Aylık Okuyucu", value: "10K+" },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2 text-white/60">
                <s.icon className="w-4 h-4 text-primary" />
                <span className="text-lg font-bold text-white">{s.value}</span>
                <span className="text-sm hidden sm:inline">{s.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </BeamsBackground>

      {/* Categories */}
      <section className="py-8 px-4 border-b border-border/50 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto max-w-5xl">
          {/* Main categories */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-2.5"
          >
            {mainCategories.map((cat, i) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.label;
              return (
                <motion.button
                  key={cat.label}
                  initial={{ opacity: 0, y: 15, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: i * 0.04, type: "spring", stiffness: 300, damping: 20 }}
                  whileHover={{ scale: 1.07, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setActiveCategory(cat.label); setShowAllCategories(false); }}
                  className={`group relative inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                      : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground border border-border/60 hover:border-primary/30 hover:shadow-md"
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-transform duration-300 ${isActive ? "" : "group-hover:scale-110"}`} />
                  <span>{cat.label}</span>
                </motion.button>
              );
            })}

            {/* "Diğer Alanlar" toggle */}
            <motion.button
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.25, type: "spring", stiffness: 300, damping: 20 }}
              whileHover={{ scale: 1.07, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAllCategories(prev => !prev)}
              className={`group relative inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 ${
                isOtherActive
                  ? "bg-primary/10 text-primary border border-primary/30"
                  : "bg-card text-muted-foreground border border-dashed border-border hover:border-primary/40 hover:shadow-md"
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>{isOtherActive ? activeCategory : "Diğer Alanlar"}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${showAllCategories ? "rotate-180" : ""}`} />
            </motion.button>
          </motion.div>

          {/* Expandable other categories */}
          <AnimatePresence>
            {showAllCategories && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap justify-center gap-2 mt-4 pt-4 border-t border-border/30">
                  {otherCategories.map((cat, i) => {
                    const Icon = cat.icon;
                    const isActive = activeCategory === cat.label;
                    return (
                      <motion.button
                        key={cat.label}
                        initial={{ opacity: 0, scale: 0.85, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ delay: i * 0.02, type: "spring", stiffness: 350, damping: 25 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setActiveCategory(cat.label)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-300 ${
                          isActive
                            ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                            : "bg-muted/60 text-muted-foreground hover:bg-accent hover:text-accent-foreground border border-border/40 hover:border-primary/20"
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{cat.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Legal News Ticker */}
      <section className="py-8 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-2 mb-4"
          >
            <Radio className="w-5 h-5 text-destructive animate-pulse" />
            <h2 className="text-xl font-bold text-foreground">Güncel Haber Akışı</h2>
            <Badge variant="outline" className="ml-2 text-xs border-destructive/40 text-destructive">CANLI</Badge>
          </motion.div>
          <div className="relative overflow-hidden rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm">
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-card/90 to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-card/90 to-transparent z-10" />
            <div className="flex animate-marquee whitespace-nowrap py-3.5">
              {[
                { text: "Anayasa Mahkemesi, bireysel başvuru hakkına ilişkin yeni içtihat kararını yayımladı", tag: "Anayasa" },
                { text: "2026 yılı kıdem tazminatı tavan tutarı güncellendi: Yeni rakamlar açıklandı", tag: "İş Hukuku" },
                { text: "Yargıtay, dijital delillerin hukuka uygun elde edilme koşullarını netleştirdi", tag: "Ceza Hukuku" },
                { text: "KVKK'dan şirketlere yeni yaptırım: Veri ihlali cezaları artırıldı", tag: "Bilişim" },
                { text: "Aile mahkemelerinde arabuluculuk zorunluluğu genişletildi", tag: "Aile Hukuku" },
                { text: "Kat mülkiyeti kanununda değişiklik: Yeni düzenleme Resmi Gazete'de", tag: "Gayrimenkul" },
                { text: "Tüketici hakem heyetleri parasal sınırları 2026 için güncellendi", tag: "Tüketici" },
                { text: "İstanbul Barosu, avukatlık asgari ücret tarifesine itiraz etti", tag: "Baro" },
                { text: "Yargıtay'dan emsal karar: Sosyal medya paylaşımları delil olarak kabul edildi", tag: "Ceza Hukuku" },
                { text: "Ticaret Bakanlığı, e-ticaret mevzuatında kapsamlı değişiklik taslağını açıkladı", tag: "Ticaret" },
              ].concat([
                { text: "Anayasa Mahkemesi, bireysel başvuru hakkına ilişkin yeni içtihat kararını yayımladı", tag: "Anayasa" },
                { text: "2026 yılı kıdem tazminatı tavan tutarı güncellendi: Yeni rakamlar açıklandı", tag: "İş Hukuku" },
                { text: "Yargıtay, dijital delillerin hukuka uygun elde edilme koşullarını netleştirdi", tag: "Ceza Hukuku" },
                { text: "KVKK'dan şirketlere yeni yaptırım: Veri ihlali cezaları artırıldı", tag: "Bilişim" },
                { text: "Aile mahkemelerinde arabuluculuk zorunluluğu genişletildi", tag: "Aile Hukuku" },
                { text: "Kat mülkiyeti kanununda değişiklik: Yeni düzenleme Resmi Gazete'de", tag: "Gayrimenkul" },
                { text: "Tüketici hakem heyetleri parasal sınırları 2026 için güncellendi", tag: "Tüketici" },
                { text: "İstanbul Barosu, avukatlık asgari ücret tarifesine itiraz etti", tag: "Baro" },
                { text: "Yargıtay'dan emsal karar: Sosyal medya paylaşımları delil olarak kabul edildi", tag: "Ceza Hukuku" },
                { text: "Ticaret Bakanlığı, e-ticaret mevzuatında kapsamlı değişiklik taslağını açıkladı", tag: "Ticaret" },
              ]).map((news, i) => (
                <div key={i} className="inline-flex items-center gap-3 mx-6 group cursor-pointer">
                  <Newspaper className="w-4 h-4 text-primary shrink-0" />
                  <Badge variant="secondary" className="text-[10px] shrink-0 font-semibold">{news.tag}</Badge>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{news.text}</span>
                  <span className="text-muted-foreground/40">•</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="py-12 px-4">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-2 mb-8"
            >
              <Sparkles className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold text-foreground">Öne Çıkan Yazılar</h2>
            </motion.div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredPosts.map((post, idx) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: idx * 0.1, duration: 0.4 }}
                  onClick={() => navigate(`/blog/${post.id}`)}
                  className="group cursor-pointer relative overflow-hidden rounded-2xl border border-border bg-card shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                    <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground border-0">
                      {post.category}
                    </Badge>
                    <div className="absolute top-4 right-4 flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{post.readTime}</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-card-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="w-4 h-4" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{post.date}</span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Posts Grid */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-2xl font-bold text-foreground mb-8"
          >
            {activeCategory === "Tümü" ? "Tüm Yazılar" : activeCategory}
          </motion.h2>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {(regularPosts.length > 0 ? regularPosts : filteredPosts).map((post, idx) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: idx * 0.05, duration: 0.35 }}
                  onClick={() => navigate(`/blog/${post.id}`)}
                  className="group cursor-pointer rounded-2xl border border-border bg-card overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-xs rounded-full">{post.category}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {post.readTime}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-card-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors duration-300">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
                      <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {post.author}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {post.date}</span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative max-w-3xl mx-auto text-center rounded-3xl border border-border bg-card/80 backdrop-blur-sm p-10 shadow-xl overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-primary/15 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl font-bold text-foreground mb-3">Hukuki Güncellemeler</h2>
              <p className="text-muted-foreground mb-8">
                Her hafta en güncel hukuki gelişmeler ve uzman analizleri e-posta kutunuzda.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="E-posta adresiniz"
                  className="flex-1 px-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
                <Button className="rounded-xl px-6">
                  Abone Ol
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;

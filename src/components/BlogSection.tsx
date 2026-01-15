import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ArticleCard } from "@/components/ui/blog-post-card";
import { useLanguage } from "@/contexts/LanguageContext";
import familyLawImage from "@/assets/family-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";

const BlogSection = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const articles = [
    { id: 1, headline: "Yapay Zeka Destekli Sözleşme Analizi Nasıl Çalışır?", excerpt: "Yapay zeka modellerinin, bir sözleşmedeki riskli maddeleri saniyeler içinde nasıl tespit ettiğini ve bunun avukatlara sağladığı avantajları inceliyoruz.", cover: dataProtectionLawImage, tag: "Teknoloji", readingTime: 300, writer: "Av. Mehmet Yılmaz", publishedAt: new Date("2024-12-01") },
    { id: 2, headline: "Avukatlar için Veri Güvenliğinin Önemi", excerpt: "Müvekkil bilgilerinin gizliliği her şeyden önemlidir. Bulut tabanlı hukuk yazılımlarında veri güvenliğini sağlamanın yollarını keşfedin.", cover: familyLawImage, tag: "Güvenlik", readingTime: 420, writer: "Av. Ayşe Kara", publishedAt: new Date("2024-11-28") },
    { id: 3, headline: "Geleceğin Hukuk Bürosu: Dijital Dönüşüm Rehberi", excerpt: "Küçük veya büyük fark etmeksizin tüm hukuk büroları için dijitalleşme adımları. Nereden başlamalı, hangi araçları kullanmalı?", cover: inheritanceLawImage, tag: "Dijitalleşme", readingTime: 600, writer: "Av. Ali Demir", publishedAt: new Date("2024-11-25") }
  ];

  return (
    <section className="relative py-10 sm:py-14 md:py-20 px-3 sm:px-4">
      <div className="container mx-auto">
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground mb-2 sm:mb-4">{t('blog.title')}</h2>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-2">{t('blog.subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-6xl mx-auto">
          {articles.map((article) => (
            <ArticleCard key={article.id} headline={article.headline} excerpt={article.excerpt} cover={article.cover} tag={article.tag} readingTime={article.readingTime} writer={article.writer} publishedAt={article.publishedAt} clampLines={3} onClick={() => navigate(`/blog/${article.id}`)} />
          ))}
        </div>
        <div className="text-center mt-8 sm:mt-10 md:mt-12">
          <Button variant="outline" size="default" className="border-border text-foreground hover:bg-secondary text-sm sm:text-base" onClick={() => navigate('/blog')}>
            <span>{t('common.readAll')}</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;

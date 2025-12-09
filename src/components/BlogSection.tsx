import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ArticleCard } from "@/components/ui/blog-post-card";
import familyLawImage from "@/assets/family-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";

const BlogSection = () => {
  const navigate = useNavigate();
  
  const articles = [
    {
      id: 1,
      headline: "Yapay Zeka Destekli Sözleşme Analizi Nasıl Çalışır?",
      excerpt: "Yapay zeka modellerinin, bir sözleşmedeki riskli maddeleri saniyeler içinde nasıl tespit ettiğini ve bunun avukatlara sağladığı avantajları inceliyoruz.",
      cover: dataProtectionLawImage,
      tag: "Teknoloji",
      readingTime: 300, // 5 minutes in seconds
      writer: "Av. Mehmet Yılmaz",
      publishedAt: new Date("2024-12-01")
    },
    {
      id: 2,
      headline: "Avukatlar için Veri Güvenliğinin Önemi",
      excerpt: "Müvekkil bilgilerinin gizliliği her şeyden önemlidir. Bulut tabanlı hukuk yazılımlarında veri güvenliğini sağlamanın yollarını keşfedin.",
      cover: familyLawImage,
      tag: "Güvenlik",
      readingTime: 420, // 7 minutes in seconds
      writer: "Av. Ayşe Kara",
      publishedAt: new Date("2024-11-28")
    },
    {
      id: 3,
      headline: "Geleceğin Hukuk Bürosu: Dijital Dönüşüm Rehberi",
      excerpt: "Küçük veya büyük fark etmeksizin tüm hukuk büroları için dijitalleşme adımları. Nereden başlamalı, hangi araçları kullanmalı?",
      cover: inheritanceLawImage,
      tag: "Dijitalleşme",
      readingTime: 600, // 10 minutes in seconds
      writer: "Av. Ali Demir",
      publishedAt: new Date("2024-11-25")
    }
  ];

  return (
    <section className="relative py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
            Blog & Kaynaklar
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Hukuk ve Teknoloji Dünyasından En Son Gelişmeler
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              headline={article.headline}
              excerpt={article.excerpt}
              cover={article.cover}
              tag={article.tag}
              readingTime={article.readingTime}
              writer={article.writer}
              publishedAt={article.publishedAt}
              clampLines={3}
              onClick={() => navigate(`/blog/${article.id}`)}
            />
          ))}
        </div>

        <div className="text-center mt-12">
          <Button 
            variant="outline" 
            size="lg"
            className="border-border text-foreground hover:bg-secondary"
            onClick={() => navigate('/blog')}
          >
            <span>Tüm Yazıları Oku</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;

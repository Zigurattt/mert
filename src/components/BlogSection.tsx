import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import familyLawImage from "@/assets/family-law-blog.jpg";
import dataProtectionLawImage from "@/assets/data-protection-law-blog.jpg";
import inheritanceLawImage from "@/assets/inheritance-law-blog.jpg";

const BlogSection = () => {
  const navigate = useNavigate();
  
  const articles = [
    {
      id: 1,
      title: "Yapay Zeka Destekli Sözleşme Analizi Nasıl Çalışır?",
      description: "Yapay zeka modellerinin, bir sözleşmedeki riskli maddeleri saniyeler içinde nasıl tespit ettiğini ve bunun avukatlara sağladığı avantajları inceliyoruz.",
      image: dataProtectionLawImage,
      readTime: "5 dk okuma"
    },
    {
      id: 2,
      title: "Avukatlar için Veri Güvenliğinin Önemi",
      description: "Müvekkil bilgilerinin gizliliği her şeyden önemlidir. Bulut tabanlı hukuk yazılımlarında veri güvenliğini sağlamanın yollarını keşfedin.",
      image: familyLawImage,
      readTime: "7 dk okuma"
    },
    {
      id: 3,
      title: "Geleceğin Hukuk Bürosu: Dijital Dönüşüm Rehberi",
      description: "Küçük veya büyük fark etmeksizin tüm hukuk büroları için dijitalleşme adımları. Nereden başlamalı, hangi araçları kullanmalı?",
      image: inheritanceLawImage,
      readTime: "10 dk okuma"
    }
  ];

  return (
    <section className="relative py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
            Blog & Kaynaklar
          </h2>
          <p className="text-lg text-muted-foreground">
            Hukuk ve Teknoloji Dünyasından En Son Gelişmeler
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((article) => (
            <Card key={article.title} className="overflow-hidden bg-card border-border hover:border-muted-foreground/30 transition-all group">
              <div className="aspect-video bg-secondary relative overflow-hidden">
                <img 
                  src={article.image} 
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-foreground mb-3 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                  {article.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-medium">
                    {article.readTime}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-foreground hover:text-muted-foreground"
                    onClick={() => navigate(`/blog/${article.id}`)}
                  >
                    Devamını Oku
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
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

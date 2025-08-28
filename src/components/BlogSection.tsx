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
    <section className="relative py-12 px-4 bg-gradient-to-t from-background/10 via-transparent to-transparent">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Blog & Kaynaklar
          </h2>
          <p className="text-lg text-white/80">
            Hukuk ve Teknoloji Dünyasından En Son Gelişmeler
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((article) => (
            <Card key={article.title} className="overflow-hidden hover:shadow-xl transition-shadow bg-white/10 backdrop-blur-md border-legal-gold/30 text-white">
              <div className="aspect-video bg-muted relative overflow-hidden">
                <img 
                  src={article.image} 
                  alt={article.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-3 line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-white/80 text-sm mb-4 line-clamp-3">
                  {article.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-legal-gold font-medium">
                    {article.readTime}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-legal-gold hover:text-white hover:bg-legal-gold/20"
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
            className="bg-white/10 backdrop-blur-sm border-legal-gold/30 text-white hover:bg-legal-gold/20"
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
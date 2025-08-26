import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

const BlogSection = () => {
  const articles = [
    {
      title: "Yapay Zeka Destekli Sözleşme Analizi Nasıl Çalışır?",
      description: "Yapay zeka modellerinin, bir sözleşmedeki riskli maddeleri saniyeler içinde nasıl tespit ettiğini ve bunun avukatlara sağladığı avantajları inceliyoruz.",
      image: "/lovable-uploads/4fa14f14-280e-4ce1-990a-58d0e26e49db.png",
      readTime: "5 dk okuma"
    },
    {
      title: "Avukatlar için Veri Güvenliğinin Önemi",
      description: "Müvekkil bilgilerinin gizliliği her şeyden önemlidir. Bulut tabanlı hukuk yazılımlarında veri güvenliğini sağlamanın yollarını keşfedin.",
      image: "/lovable-uploads/117bb82a-1897-4b15-ac02-4655efbc8007.png",
      readTime: "7 dk okuma"
    },
    {
      title: "Geleceğin Hukuk Bürosu: Dijital Dönüşüm Rehberi",
      description: "Küçük veya büyük fark etmeksizin tüm hukuk büroları için dijitalleşme adımları. Nereden başlamalı, hangi araçları kullanmalı?",
      image: "/lovable-uploads/3d595b29-6f7d-4c01-b924-da7b798bd2a1.png",
      readTime: "10 dk okuma"
    }
  ];

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Blog & Kaynaklar
          </h2>
          <p className="text-lg text-muted-foreground">
            Hukuk ve Teknoloji Dünyasından En Son Gelişmeler
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((article) => (
            <Card key={article.title} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-muted relative overflow-hidden">
                <img 
                  src={article.image} 
                  alt={article.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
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
                  <span className="text-xs text-primary font-medium">
                    {article.readTime}
                  </span>
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
                    Devamını Oku
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            <span>Tüm Yazıları Oku</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
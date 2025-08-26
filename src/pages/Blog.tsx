import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Blog = () => {
  const blogPosts = [
    {
      id: 1,
      title: "Boşanma Davalarında Dikkat Edilmesi Gereken 10 Nokta",
      excerpt: "Boşanma süreci hem duygusal hem de hukuki açıdan zorlu bir süreçtir. Bu süreçte dikkat edilmesi gereken önemli noktaları uzman avukatlarımızdan derledik.",
      category: "Aile Hukuku",
      author: "Av. Ayşe Demir",
      date: "15 Ocak 2024",
      readTime: "8 dk okuma",
      image: "/api/placeholder/400/250"
    },
    {
      id: 2,
      title: "İş Kazalarında Tazminat Hakları ve Başvuru Süreci",
      excerpt: "İş kazası geçiren çalışanların hangi haklara sahip olduğu ve tazminat başvuru sürecinin nasıl işlediği hakkında bilmeniz gereken her şey.",
      category: "İş Hukuku",
      author: "Av. Mehmet Kaya",
      date: "12 Ocak 2024",
      readTime: "6 dk okuma",
      image: "/api/placeholder/400/250"
    },
    {
      id: 3,
      title: "Gayrimenkul Alım Satımında Hukuki Riskler",
      excerpt: "Ev alırken karşılaşabileceğiniz hukuki sorunlar ve bunlardan nasıl korunabileceğiniz konusunda uzman tavsiyeleri.",
      category: "Gayrimenkul Hukuku",
      author: "Av. Fatma Öz",
      date: "10 Ocak 2024",
      readTime: "7 dk okuma",
      image: "/api/placeholder/400/250"
    },
    {
      id: 4,
      title: "Şirket Kurarken Bilinmesi Gereken Hukuki Düzenlemeler",
      excerpt: "Yeni bir şirket kurmak isteyenler için güncel mevzuat ve dikkat edilmesi gereken hukuki noktalar.",
      category: "Şirketler Hukuku",
      author: "Av. Ali Yılmaz",
      date: "8 Ocak 2024",
      readTime: "9 dk okuma",
      image: "/api/placeholder/400/250"
    },
    {
      id: 5,
      title: "Dijital Platformlarda Kişisel Verilerin Korunması",
      excerpt: "KVKK kapsamında dijital platformlarda kişisel verilerinizi nasıl koruyabileceğiniz ve haklarınız nelerdir?",
      category: "Bilişim Hukuku",
      author: "Av. Zeynep Acar",
      date: "5 Ocak 2024",
      readTime: "5 dk okuma",
      image: "/api/placeholder/400/250"
    },
    {
      id: 6,
      title: "Miras Hukuku: Vasiyet ve Mirasbırakma Rehberi",
      excerpt: "Miras işlemlerinde dikkat edilmesi gereken noktalar ve vasiyet düzenleme süreci hakkında kapsamlı rehber.",
      category: "Miras Hukuku",
      author: "Av. Hasan Kır",
      date: "3 Ocak 2024",
      readTime: "10 dk okuma",
      image: "/api/placeholder/400/250"
    }
  ];

  const categories = [
    "Tümü", "Aile Hukuku", "İş Hukuku", "Gayrimenkul Hukuku", 
    "Şirketler Hukuku", "Bilişim Hukuku", "Miras Hukuku", "Ceza Hukuku"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Hukuk Blog
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Hukuki konularda güncel bilgiler, uzman görüşleri ve pratik rehberler. 
            Avukatlarımızdan güncel hukuki gelişmeleri takip edin.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 px-4">
        <div className="container mx-auto">
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((category) => (
              <Button
                key={category}
                variant={category === "Tümü" ? "default" : "outline"}
                size="sm"
                className="rounded-full"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-8 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post, index) => (
              <Card 
                key={post.id} 
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="aspect-video bg-muted rounded-t-lg overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <div className="text-6xl mb-2">📚</div>
                      <p className="text-sm">Blog Görseli</p>
                    </div>
                  </div>
                </div>
                
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {post.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{post.readTime}</span>
                  </div>
                  <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                    {post.title}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <CardDescription className="line-clamp-3">
                    {post.excerpt}
                  </CardDescription>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>{post.author}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{post.date}</span>
                    </div>
                  </div>
                  
                  <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/5">
                    Devamını Oku
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Hukuki Güncellemeler
            </h2>
            <p className="text-muted-foreground mb-8">
              Hukuki gelişmeler ve blog yazılarımızdan haberdar olmak için e-posta listemize katılın.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="E-posta adresiniz"
                className="flex-1 px-4 py-2 rounded-md border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button>Abone Ol</Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;
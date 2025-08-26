import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Heart, Zap } from "lucide-react";

const Mission = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Misyonumuz & Vizyonumuz
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Hukuki adalete erişimi demokratikleştirmek ve teknoloji ile hukuk dünyasını 
            daha şeffaf, erişilebilir hale getirmek için çalışıyoruz.
          </p>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Mission */}
            <Card className="text-center h-full">
              <CardHeader>
                <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <Heart className="w-10 h-10 text-primary" />
                </div>
                <CardTitle className="text-2xl">Misyonumuz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-base leading-relaxed">
                  Türkiye'deki her bireyin kaliteli hukuki hizmete erişimini sağlamak, 
                  avukat-müvekkil ilişkisini teknoloji ile güçlendirmek ve hukuki 
                  süreçleri daha şeffaf hale getirmektir.
                </CardDescription>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Hukuki hizmetlere kolay erişim</p>
                  <p>• Şeffaf ve güvenilir platform</p>
                  <p>• Kaliteli hizmet garantisi</p>
                </div>
              </CardContent>
            </Card>

            {/* Vision */}
            <Card className="text-center h-full">
              <CardHeader>
                <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <Eye className="w-10 h-10 text-primary" />
                </div>
                <CardTitle className="text-2xl">Vizyonumuz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-base leading-relaxed">
                  Türkiye'nin en güvenilir ve kapsamlı hukuki hizmet platformu olmak, 
                  hukuk ve teknoloji alanında öncü konumda bulunarak uluslararası 
                  arenada örnek teşkil etmektir.
                </CardDescription>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Sektörde liderlik</p>
                  <p>• Teknoloji ile öncülük</p>
                  <p>• Uluslararası expansion</p>
                </div>
              </CardContent>
            </Card>

            {/* Impact */}
            <Card className="text-center h-full">
              <CardHeader>
                <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <Zap className="w-10 h-10 text-primary" />
                </div>
                <CardTitle className="text-2xl">Etkimiz</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-base leading-relaxed">
                  Teknoloji ile hukuk arasında köprü kurarak, hem vatandaşların 
                  haklarına erişimini kolaylaştırıyor, hem de avukatların 
                  iş süreçlerini modernize ediyoruz.
                </CardDescription>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Dijital dönüşüm liderliği</p>
                  <p>• Sosyal fayda yaratma</p>
                  <p>• Sürdürülebilir büyüme</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Goals Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-foreground mb-8">
              2025 Hedeflerimiz
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">10K+</div>
                <p className="text-muted-foreground">Kayıtlı Avukat</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">100K+</div>
                <p className="text-muted-foreground">Mutlu Müvekkil</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">81</div>
                <p className="text-muted-foreground">İl Kapsamı</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">50+</div>
                <p className="text-muted-foreground">Uzmanlık Alanı</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Mission;
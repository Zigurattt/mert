import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, Lightbulb } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Hakkımızda
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            2024 yılında kurulan Avukatımdan, Türkiye'de hukuki hizmetlere erişimi 
            demokratikleştirmeyi hedefleyen bir teknoloji platformudur.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="prose prose-lg mx-auto text-muted-foreground">
              <p className="text-lg leading-relaxed mb-6">
                Avukatımdan'ın hikayesi, hukuki yardıma ihtiyaç duyan vatandaşların karşılaştığı 
                zorlukları gözlemlemekle başladı. Doğru avukatı bulmanın ne kadar zor olduğunu, 
                şeffaf fiyatlandırmanın ne kadar önemli olduğunu ve güvenilir referansların 
                değerini anladık.
              </p>
              
              <p className="text-lg leading-relaxed mb-6">
                Bu ihtiyaçtan yola çıkarak, teknolojinin gücünü hukuk dünyasıyla birleştirdik. 
                Amacımız, hem vatandaşların doğru hukuki yardıma ulaşmasını kolaylaştırmak, 
                hem de avukatların müvekkillerine daha etkili hizmet vermesini sağlamaktır.
              </p>
              
              <p className="text-lg leading-relaxed mb-6">
                Bugün binlerce avukat ve on binlerce müvekkil tarafından güvenilen bir platform 
                haline geldik. Her geçen gün büyüyen ekibimizle, Türkiye'nin hukuki altyapısına 
                katkıda bulunmaya devam ediyoruz.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            Değerlerimiz
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>İnsana Değer</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Her bireyin hukuki haklarına erişimi olması gerektiğine inanıyoruz. 
                  Platformumuz insanı merkeze alır.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Target className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Şeffaflık</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Tüm süreçlerimizde açıklık ve dürüstlük ilkesiyle hareket ederiz. 
                  Gizli maliyet ve sürpriz yoktur.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Lightbulb className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>İnovasyon</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="leading-relaxed">
                  Teknoloji ve hukuku bir araya getirerek sürekli yenilik yapıyor, 
                  daha iyi çözümler geliştiriyoruz.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Scale, Users, Shield, Clock, Award, Heart } from "lucide-react";

const About = () => {
  return (
    <MeshGradientBackground>
      <Header />
      
      <div className="min-h-screen py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <Scale className="w-16 h-16 text-muted-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Hakkımızda
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Avukatımdan, Türkiye'nin önde gelen dijital hukuk platformudur. 
              Hukuki danışmanlığı herkes için erişilebilir kılmak amacıyla kurulmuş olan platformumuz, 
              vatandaşlar ile deneyimli avukatları bir araya getiriyor.
            </p>
          </div>

          {/* Mission & Vision */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
              <div className="flex items-center gap-4 mb-6">
                <Heart className="w-8 h-8 text-muted-foreground" />
                <h2 className="text-2xl font-bold text-foreground">Misyonumuz</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Hukuki hizmetleri dijitalleştirerek, her vatandaşın kaliteli hukuki danışmanlığa 
                erişimini kolaylaştırmak ve hukuk sistemini daha şeffaf, hızlı ve etkili hale getirmektir.
              </p>
            </div>
            
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
              <div className="flex items-center gap-4 mb-6">
                <Shield className="w-8 h-8 text-muted-foreground" />
                <h2 className="text-2xl font-bold text-foreground">Vizyonumuz</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Türkiye'de hukuki danışmanlığın dijital dönüşümüne öncülük ederek, 
                adaletin herkese eşit mesafede olduğu bir gelecek inşa etmektir.
              </p>
            </div>
          </div>

          {/* Values */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-foreground text-center mb-12">Değerlerimiz</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Users className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Güvenilirlik</h3>
                <p className="text-muted-foreground">
                  Tüm avukatlarımız lisanslı ve deneyimli profesyonellerdir. 
                  Müvekkillerimizin güvenini korumak önceliğimizdir.
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Clock className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Hız</h3>
                <p className="text-muted-foreground">
                  Dijital platformumuz sayesinde hukuki danışmanlığa 7/24 erişim sağlıyoruz. 
                  Zaman kaybetmeden çözüm bulun.
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Award className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Kalite</h3>
                <p className="text-muted-foreground">
                  Müvekkillerimize en yüksek kalitede hizmet sunmak için 
                  sürekli kendimizi geliştiriyor ve yenilikleri takip ediyoruz.
                </p>
              </div>
            </div>
          </div>

          {/* Story */}
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
            <h2 className="text-3xl font-bold text-foreground mb-6">Hikayemiz</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Avukatımdan, 2024 yılında hukuki hizmetlerdeki dijital açığı kapatmak amacıyla kuruldu. 
                Kurucu ekibimiz, hukuk ve teknoloji alanlarında uzman kişilerden oluşmaktadır.
              </p>
              <p>
                Platformumuz, geleneksel hukuk pratiğini modern teknoloji ile birleştirerek, 
                hem avukatlar hem de müvekkiller için daha verimli bir çalışma ortamı yaratmaktadır.
              </p>
              <p>
                Bugün itibariyle 500+ lisanslı avukat ve 10.000+ memnun müvekkil ile 
                Türkiye'nin en güvenilir dijital hukuk platformu olma yolunda emin adımlarla ilerliyoruz.
              </p>
            </div>
          </div>

          {/* Contact CTA */}
          <div className="text-center mt-16">
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Bizimle İletişime Geçin
            </h2>
            <p className="text-muted-foreground mb-8">
              Sorularınız için 7/24 müşteri hizmetlerimiz hizmetinizde
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="mailto:info@avukatimdann.com" 
                className="bg-foreground text-background px-8 py-3 rounded-lg font-semibold hover:bg-foreground/90 transition-colors"
              >
                E-posta Gönder
              </a>
              <a 
                href="tel:+905001234567" 
                className="bg-card text-foreground border border-border px-8 py-3 rounded-lg font-semibold hover:bg-secondary transition-colors"
              >
                Bizi Arayın
              </a>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </MeshGradientBackground>
  );
};

export default About;

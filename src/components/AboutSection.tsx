import { Target, Eye, Shield } from "lucide-react";

const AboutSection = () => {
  const values = [
    {
      icon: Target,
      title: "Misyonumuz",
      description: "İnsanların hukuki ihtiyaçları için doğru ve güvenilir avukat kolayca bulmalarını sağlamak, bu süreci şeffaf ve stressiz bir hale getirmek."
    },
    {
      icon: Eye,
      title: "Vizyonumuz", 
      description: "Teknolojiyi kullanarak adalet arayan herkes için hukuki hizmetlere erişimi basitleştirmek ve Türkiye'nin en güvenilir hukuk platformu olmak."
    },
    {
      icon: Shield,
      title: "Platform İlkelerimiz",
      description: "Platformumuz; objektif sıralama, şeffaf ücretlendirme ve güvenli iletişim altyapısı üzerine kurulmuştur."
    }
  ];

  return (
    <section className="relative py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground mb-4">
            Hakkımızda
          </h2>
          <p className="text-lg text-muted-foreground">
            Hukuki Hizmetlere Erişimi Kolaylaştırıyoruz
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((value) => (
            <div key={value.title} className="text-center group">
              <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-accent transition-colors">
                <value.icon className="w-8 h-8 text-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4">
                {value.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

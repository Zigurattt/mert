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
      description: "Platformumuz; objektif sıralama, şeffaf ücretlendirme ve güvenli iletişim altyapısı üzerine kurulmuştur. Amacımız, TBB Reklam Yasağı Yönetmeliği'ne tam uyum sağlayarak hem avukatlar hem de müvekkiller için adil ve güvenilir bir dijital ortam sunmaktır."
    }
  ];

  return (
    <section className="relative py-12 px-4 bg-gradient-to-br from-background/5 via-transparent to-background/5">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Hakkımızda
          </h2>
          <p className="text-lg text-muted-foreground">
            Hukuki Hizmetlere Erişimi Kolaylaştırıyoruz
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <div key={value.title} className="text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <value.icon className="w-10 h-10 text-primary" />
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
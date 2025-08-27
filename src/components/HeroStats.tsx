import { TrendingUp, Users, Award, Globe } from "lucide-react";

const HeroStats = () => {
  const stats = [
    {
      icon: Users,
      value: "2.500+",
      label: "Kayıtlı Avukat",
      description: "Türkiye'nin dört bir yanından"
    },
    {
      icon: Award,
      value: "15.000+",
      label: "Başarılı Dava",
      description: "Platformumuz üzerinden"
    },
    {
      icon: Globe,
      value: "81",
      label: "İl Kapsamı",
      description: "Tüm Türkiye'de hizmet"
    },
    {
      icon: TrendingUp,
      value: "%98",
      label: "Müvekkil Memnuniyeti",
      description: "Güvenilir hizmet kalitesi"
    }
  ];

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div 
              key={stat.label}
              className="text-center group hover:scale-105 transition-all duration-300"
              style={{ animationDelay: `${index * 200}ms` }}
            >
              <div className="relative mb-4">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center group-hover:shadow-lg transition-all duration-300 group-hover:from-primary/30 group-hover:to-accent/30">
                  <stat.icon className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-accent to-primary rounded-full animate-pulse opacity-80"></div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </div>
                <div className="text-xs text-muted-foreground/80">
                  {stat.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroStats;
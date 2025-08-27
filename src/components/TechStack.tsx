import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Zap, Globe, Brain, Lock, Cloud } from "lucide-react";

const TechStack = () => {
  const technologies = [
    {
      icon: Brain,
      title: "Yapay Zeka",
      description: "GPT-4 ile desteklenen akıllı avukat eşleştirme",
      color: "from-purple-500/20 to-blue-500/20"
    },
    {
      icon: Shield,
      title: "Güvenlik",
      description: "End-to-end şifreleme ile veri koruması",
      color: "from-green-500/20 to-emerald-500/20"
    },
    {
      icon: Zap,
      title: "Hızlı",
      description: "Milisaniye yanıt süreleri ile yüksek performans",
      color: "from-yellow-500/20 to-orange-500/20"
    },
    {
      icon: Cloud,
      title: "Bulut Tabanlı",
      description: "Her yerden erişim, otomatik yedekleme",
      color: "from-blue-500/20 to-cyan-500/20"
    },
    {
      icon: Lock,
      title: "KVKK Uyumlu",
      description: "Türk hukuk sistemine uygun veri işleme",
      color: "from-red-500/20 to-pink-500/20"
    },
    {
      icon: Globe,
      title: "7/24 Erişim",
      description: "Kesintisiz hizmet, anlık bildirimler",
      color: "from-indigo-500/20 to-purple-500/20"
    }
  ];

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 text-sm font-medium">
            Teknoloji & Güvenlik
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Güvenilir Teknoloji Altyapısı
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Modern teknolojiler ve güvenlik protokolleri ile desteklenen platformumuz, 
            hukuki süreçlerinizin güvenliğini ve verimliliğini garanti eder.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {technologies.map((tech, index) => (
            <Card 
              key={tech.title}
              className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 border-border/50 hover:border-primary/30"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-8 text-center space-y-4">
                <div className={`w-16 h-16 mx-auto bg-gradient-to-br ${tech.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <tech.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                  {tech.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {tech.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-16 text-center">
          <p className="text-sm text-muted-foreground mb-8">
            Güvenilir Ortaklarımız
          </p>
          <div className="flex justify-center items-center space-x-8 opacity-60">
            <Badge variant="outline" className="px-4 py-2">
              ISO 27001 Sertifikalı
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              KVKK Uyumlu
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              TürkTrust SSL
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
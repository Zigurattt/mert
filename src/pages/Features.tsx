import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { Search, Shield, Star, MessageSquare, Percent, BarChart3, Clock, Headphones, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

const Features = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: Search,
      title: t('features.objectiveSearch'),
      description: t('features.objectiveSearch.desc'),
      area: "md:[grid-area:1/1/2/7] xl:[grid-area:1/1/2/5]"
    },
    {
      icon: Shield,
      title: t('features.escrow'),
      description: t('features.escrow.desc'),
      area: "md:[grid-area:1/7/2/13] xl:[grid-area:2/1/3/5]"
    },
    {
      icon: MessageSquare,
      title: t('features.communication'),
      description: t('features.communication.desc'),
      area: "md:[grid-area:2/1/3/7] xl:[grid-area:1/5/3/8]"
    },
    {
      icon: Percent,
      title: t('features.commission'),
      description: t('features.commission.desc'),
      area: "md:[grid-area:2/7/3/13] xl:[grid-area:1/8/2/13]"
    },
    {
      icon: Star,
      title: t('features.objective'),
      description: t('features.objective.desc'),
      area: "md:[grid-area:3/1/4/7] xl:[grid-area:2/8/3/13]"
    },
    {
      icon: BarChart3,
      title: t('features.freeMarket'),
      description: t('features.freeMarket.desc'),
      area: "md:[grid-area:3/7/4/13] xl:[grid-area:2/5/3/8]"
    },
    {
      icon: Clock,
      title: t('features.support'),
      description: t('features.support.desc'),
      area: "md:[grid-area:4/1/5/7] xl:[grid-area:3/1/4/5]"
    },
    {
      icon: Headphones,
      title: t('features.satisfaction'),
      description: t('features.satisfaction.desc'),
      area: "md:[grid-area:4/7/5/13] xl:[grid-area:3/5/4/13]"
    },
  ];

  interface FeatureItemProps {
    area: string;
    icon: LucideIcon;
    title: string;
    description: string;
  }

  const FeatureItem = ({ area, icon: Icon, title, description }: FeatureItemProps) => {
    return (
      <li className={cn("min-h-[14rem] list-none", area)}>
        <div className="relative h-full rounded-[1.25rem] border-[0.75px] border-border p-2 md:rounded-[1.5rem] md:p-3">
          <GlowingEffect
            spread={40}
            glow={true}
            disabled={false}
            proximity={64}
            inactiveZone={0.01}
            borderWidth={3}
          />
          <div className="relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl border-[0.75px] bg-background p-6 shadow-sm dark:shadow-[0px_0px_27px_0px_rgba(45,45,45,0.3)] md:p-6">
            <div className="relative flex flex-1 flex-col justify-between gap-3">
              <div className="w-fit rounded-lg border-[0.75px] border-border bg-muted p-2">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="space-y-3">
                <h3 className="pt-0.5 text-xl leading-[1.375rem] font-semibold font-sans tracking-[-0.04em] md:text-2xl md:leading-[1.875rem] text-balance text-foreground">
                  {title}
                </h3>
                <p className="font-sans text-sm leading-[1.125rem] md:text-base md:leading-[1.375rem] text-muted-foreground">
                  {description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="py-20 px-4 pt-28">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            {t('features.title')}
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {t('features.subtitle')}
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <ul className="grid grid-cols-1 grid-rows-none gap-4 md:grid-cols-12 md:grid-rows-4 lg:gap-4 xl:max-h-[50rem] xl:grid-rows-3">
            {features.map((feature) => (
              <FeatureItem
                key={feature.title}
                area={feature.area}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </ul>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Features;

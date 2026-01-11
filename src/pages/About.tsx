import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Scale, Users, Shield, Clock, Award, Heart } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const About = () => {
  const { t } = useLanguage();

  return (
    <MeshGradientBackground>
      <Header />
      
      <div className="min-h-screen py-20 pt-28">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <Scale className="w-16 h-16 text-muted-foreground" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {t('about.page.title')}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              {t('about.page.description')}
            </p>
          </div>

          {/* Mission & Vision */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
              <div className="flex items-center gap-4 mb-6">
                <Heart className="w-8 h-8 text-muted-foreground" />
                <h2 className="text-2xl font-bold text-foreground">{t('about.mission')}</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {t('about.page.mission.desc')}
              </p>
            </div>
            
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
              <div className="flex items-center gap-4 mb-6">
                <Shield className="w-8 h-8 text-muted-foreground" />
                <h2 className="text-2xl font-bold text-foreground">{t('about.vision')}</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {t('about.page.vision.desc')}
              </p>
            </div>
          </div>

          {/* Values */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-foreground text-center mb-12">{t('about.values')}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Users className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{t('about.reliability')}</h3>
                <p className="text-muted-foreground">
                  {t('about.reliability.desc')}
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Clock className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{t('about.speed')}</h3>
                <p className="text-muted-foreground">
                  {t('about.speed.desc')}
                </p>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <Award className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{t('about.quality')}</h3>
                <p className="text-muted-foreground">
                  {t('about.quality.desc')}
                </p>
              </div>
            </div>
          </div>

          {/* Story */}
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
            <h2 className="text-3xl font-bold text-foreground mb-6">{t('about.story')}</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>{t('about.story.p1')}</p>
              <p>{t('about.story.p2')}</p>
              <p>{t('about.story.p3')}</p>
            </div>
          </div>

          {/* Contact CTA */}
          <div className="text-center mt-16">
            <h2 className="text-2xl font-bold text-foreground mb-4">
              {t('about.contactUs')}
            </h2>
            <p className="text-muted-foreground mb-8">
              {t('about.contactUs.desc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="mailto:info@avukatimdann.com" 
                className="bg-foreground text-background px-8 py-3 rounded-lg font-semibold hover:bg-foreground/90 transition-colors"
              >
                {t('about.sendEmail')}
              </a>
              <a 
                href="tel:+905001234567" 
                className="bg-card text-foreground border border-border px-8 py-3 rounded-lg font-semibold hover:bg-secondary transition-colors"
              >
                {t('about.callUs')}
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

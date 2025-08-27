import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-accent p-12 md:p-20 text-center">
          {/* Background effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-accent/90"></div>
          <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-xl animate-bounce" style={{ animationDelay: '1s' }}></div>
          
          {/* Content */}
          <div className="relative z-10">
            <div className="inline-flex items-center px-4 py-2 bg-white/20 rounded-full text-white/90 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4 mr-2" />
              Şimdi Başlayın
            </div>
            
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Hukuki Süreçlerinizi
              <br />
              <span className="bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                Dijitalleştirin
              </span>
            </h2>
            
            <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto leading-relaxed">
              Binlerce avukat ve müvekkil arasında güvenli köprü kuran platformumuza katılın. 
              İlk görüşmenizi ücretsiz olarak planlayın.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90 px-8 py-4 text-lg font-semibold group"
                onClick={() => navigate('/auth')}
              >
                Ücretsiz Hesap Oluştur
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <Button
                size="lg"
                variant="ghost"
                className="text-white border-white/30 hover:bg-white/10 px-8 py-4 text-lg font-semibold"
                onClick={() => navigate('/about')}
              >
                Daha Fazla Bilgi
              </Button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16 max-w-md mx-auto">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">2.500+</div>
                <div className="text-white/70 text-sm">Avukat</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">15.000+</div>
                <div className="text-white/70 text-sm">Başarılı Dava</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">%98</div>
                <div className="text-white/70 text-sm">Memnuniyet</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
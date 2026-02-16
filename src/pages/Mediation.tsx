import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import MediationModule from "@/components/legal-tools/MediationModule";
import { PageTour } from "@/components/PageTour";

const Mediation = () => {
  return (
    <MeshGradientBackground>
      <Header />
      
      <main className="container mx-auto px-4 py-8 pt-24 relative z-10">
        <PageTour pageKey="mediation" />
        {/* Header */}
        <div className="text-center mb-8" data-tour="mediation-welcome">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Arabuluculuk Hizmeti
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Taraf yönetimi, toplantı tutanağı ve canlı düzenleme araçları
          </p>
        </div>

        {/* Legal Disclaimer */}
        <Alert className="mb-6 border-amber-500/50 bg-amber-500/10 backdrop-blur-sm max-w-4xl mx-auto">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertDescription className="text-muted-foreground text-sm">
            <strong className="text-amber-600 dark:text-amber-400">Önemli Uyarı:</strong> Bu modül bilgilendirme ve yardımcı araç niteliğindedir. 
            Arabuluculuk süreçlerinde arabulucu ve avukat rollerinin net ayrımına dikkat edilmelidir.
          </AlertDescription>
        </Alert>

        {/* Mediation Content */}
        <div className="bg-card/60 backdrop-blur-sm border border-border rounded-xl p-6 max-w-5xl mx-auto" data-tour="mediation-content">
          <MediationModule />
        </div>
      </main>
      
      <Footer />
    </MeshGradientBackground>
  );
};

export default Mediation;

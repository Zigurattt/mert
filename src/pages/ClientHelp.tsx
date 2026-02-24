import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { HelpCircle } from "lucide-react";
import { HelpCenter } from "@/components/HelpCenter";

const ClientHelp = () => {
  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <HelpCircle className="w-6 h-6 text-teal-500" />
              Yardım Merkezi
            </h1>
            <p className="text-muted-foreground text-sm">Sık sorulan sorular ve destek.</p>
          </section>
          <HelpCenter />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientHelp;

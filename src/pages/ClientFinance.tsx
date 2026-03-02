import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { CreditCard } from "lucide-react";
import ClientBalancePanel from "@/components/ClientBalancePanel";
import { useTestMode } from "@/contexts/TestModeContext";

const ClientFinance = () => {
  const { isTestMode, toggleTestMode } = useTestMode();

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <CreditCard className="w-6 h-6 text-green-500" />
              Finans
            </h1>
            <p className="text-muted-foreground text-sm">Bakiyenizi ve ödeme geçmişinizi görüntüleyin.</p>
            <button onClick={toggleTestMode} className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${isTestMode ? "bg-primary/10 text-primary border-primary/30" : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
              {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
            </button>
          </section>
          <ClientBalancePanel />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientFinance;

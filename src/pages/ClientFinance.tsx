import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { CreditCard } from "lucide-react";
import ClientBalancePanel from "@/components/ClientBalancePanel";
import PendingPaymentRequests from "@/components/PendingPaymentRequests";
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
          </section>
          <div className="space-y-6">
            <PendingPaymentRequests />
            <ClientBalancePanel />
          </div>
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientFinance;

import Header from "@/components/Header";
import { TestModeBanner } from "@/components/TestModeBanner";
import Footer from "@/components/Footer";
import CaseApplications from "@/components/CaseApplications";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useTestMode } from "@/contexts/TestModeContext";

const MyApplications = () => {
  const { isTestMode, toggleTestMode } = useTestMode();
  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-1">Başvurularım</h1>
              <p className="text-muted-foreground text-sm">
                Dava ilanlarınıza gelen avukat başvurularını inceleyin ve yönetin.
              </p>
            </div>
            <div className="mt-2">
              <TestModeBanner />
            </div>
          </div>
          <CaseApplications />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default MyApplications;

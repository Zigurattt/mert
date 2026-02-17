import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CaseApplications from "@/components/CaseApplications";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { useTestMode } from "@/contexts/TestModeContext";
import { DemoNotice } from "@/components/DemoNotice";

const MyApplications = () => {
  const { isTestMode } = useTestMode();

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Başvurularım {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}
            </h1>
            <p className="text-muted-foreground">
              Dava ilanlarınıza gelen avukat başvurularını inceleyin ve yönetin.
            </p>
          </div>
          <DemoNotice />
          <CaseApplications />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default MyApplications;

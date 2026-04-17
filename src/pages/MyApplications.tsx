import Header from "@/components/Header";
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
          <CaseApplications />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default MyApplications;

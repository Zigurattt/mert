import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeLegalBackground from "@/components/ui/safe-legal-background";
import TechnologySection from "@/components/TechnologySection";
import Home from "./Home";

const Index = () => {
  return (
    <SafeLegalBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <Home />
        <TechnologySection />
        <Footer />
      </div>
    </SafeLegalBackground>
  );
};

export default Index;

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LegalShaderBackground from "@/components/ui/legal-shader-background";
import Home from "./Home";

const Index = () => {
  return (
    <LegalShaderBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <Home />
        <Footer />
      </div>
    </LegalShaderBackground>
  );
};

export default Index;

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BeamsBackground } from "@/components/ui/beams-background";
import Home from "./Home";

const Index = () => {
  return (
    <BeamsBackground intensity="strong" className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <Home />
        <Footer />
      </div>
    </BeamsBackground>
  );
};

export default Index;

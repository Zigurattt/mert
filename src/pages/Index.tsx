import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeLegalBackground from "@/components/ui/safe-legal-background";
import Home from "./Home";

const Index = () => {
  return (
    <SafeLegalBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <Home />
        <Footer />
      </div>
    </SafeLegalBackground>
  );
};

export default Index;

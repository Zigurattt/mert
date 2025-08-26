import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Home from "./Home";

const Index = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <Home />
      <Footer />
    </div>
  );
};

export default Index;

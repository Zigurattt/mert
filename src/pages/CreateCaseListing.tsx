import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CaseListingForm from "@/components/CaseListingForm";
import { MeshGradientBackground } from "@/components/ui/mesh-gradient-background";

const CreateCaseListing = () => {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <MeshGradientBackground className="fixed inset-0 opacity-30" />
      <Header />

      {/* style kaldırıldı, yerine pt-4 (veya pt-2) eklendi. 
          Eğer Header "fixed" ise pt-20 gibi bir değer gerekebilir, 
          ama değilse pt-4 idealdir.
      */}
      <main className="container mx-auto px-4 pt-20 pb-8 relative z-10">
        <div className="max-w-3xl mx-auto">
          {/* mb-3'ü mb-6 yaparak formla başlık arasını biraz açabilirsin */}
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Dava İlanı Oluştur</h1>
            <p className="text-muted-foreground">
              Hukuki sorununuz için avukat bulmak üzere ilan oluşturun. 2025-2026 AAÜT tarifesine uygun fiyatlandırma.
            </p>
          </div>

          <CaseListingForm />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateCaseListing;

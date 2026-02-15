import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CaseListingForm from "@/components/CaseListingForm";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { PageTour } from "@/components/PageTour";

const CreateCaseListing = () => {
  return (
    <MeshGradientBackground>
      <PageTour pageKey="createCaseListing" />
      <Header />

      <main data-tour="create-case-welcome" className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Dava İlanı Oluştur</h1>
            <p className="text-muted-foreground">
              Hukuki sorununuz için avukat bulmak üzere ilan oluşturun. 2025-2026 AAÜT tarifesine uygun fiyatlandırma.
            </p>
          </div>

          <div data-tour="create-case-form">
            <CaseListingForm />
          </div>
        </div>
      </main>

      <Footer />
    </MeshGradientBackground>
  );
};

export default CreateCaseListing;

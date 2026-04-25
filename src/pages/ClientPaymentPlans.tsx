import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import ClientPaymentPlansPanel from "@/components/payment/ClientPaymentPlansPanel";

const ClientPaymentPlans = () => {
  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Ödeme Planlarım</h1>
            <p className="text-muted-foreground text-sm">
              Asıl dava ücreti için oluşturduğunuz plan tasarıları ve avukata gönderdiğiniz öneriler. Tüm
              durumlar (taslak, incelemede, onaylandı, reddedildi) burada görünür.
            </p>
          </div>
          <ClientPaymentPlansPanel />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientPaymentPlans;

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { CalendarDays } from "lucide-react";
import ClientCalendar from "@/components/ClientCalendar";

const ClientCalendarPage = () => {
  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          <section className="mb-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
              <CalendarDays className="w-6 h-6 text-sky-500" />
              Takvim
            </h1>
            <p className="text-muted-foreground text-sm">Etkinliklerinizi ve randevularınızı takvimde görüntüleyin.</p>
          </section>
          <ClientCalendar />
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default ClientCalendarPage;

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { CalendarDays } from "lucide-react";
import ClientCalendar from "@/components/ClientCalendar";
import { ClientSidebar } from "@/components/ClientSidebar";

const ClientCalendarPage = () => {
  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col pt-16">
        <Header />
        <div className="flex min-h-screen w-full">
          <div><ClientSidebar /></div>
          <div className="flex-1 flex flex-col w-full min-w-0">
            <div className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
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
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

export default ClientCalendarPage;

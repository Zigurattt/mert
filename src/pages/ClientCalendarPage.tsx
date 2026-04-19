import { CalendarDays } from "lucide-react";
import ClientCalendar from "@/components/ClientCalendar";

const ClientCalendarPage = () => {
  return (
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
  );
};

export default ClientCalendarPage;

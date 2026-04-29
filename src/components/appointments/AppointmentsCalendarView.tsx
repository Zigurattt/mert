import { useMemo, useState } from "react";
import { format, isSameDay, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, Video, MapPin } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface CalendarAppointment {
  id: string;
  appointment_date: string;
  start_time?: string;
  end_time?: string;
  status: string;
  consultation_type?: string;
  meet_link?: string | null;
  lawyers?: { name?: string } | null;
  clients?: { name?: string } | null;
}

interface Props {
  appointments: CalendarAppointment[];
  /** "lawyer" → counterparty is client, "client" → counterparty is lawyer */
  perspective: "lawyer" | "client";
  onSelectAppointment?: (a: CalendarAppointment) => void;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Bekliyor",
  confirmed: "Onaylı",
  completed: "Tamamlandı",
  cancelled: "İptal",
};

const STATUS_DOT: Record<string, string> = {
  pending: "bg-amber-500",
  confirmed: "bg-[hsl(var(--bordo))]",
  completed: "bg-emerald-500",
  cancelled: "bg-red-500",
};

const AppointmentsCalendarView = ({
  appointments,
  perspective,
  onSelectAppointment,
}: Props) => {
  const [selected, setSelected] = useState<Date>(new Date());

  // Map of YYYY-MM-DD → appointments
  const byDate = useMemo(() => {
    const map = new Map<string, CalendarAppointment[]>();
    for (const a of appointments) {
      if (!a.appointment_date) continue;
      const key = a.appointment_date.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(a);
      map.set(key, list);
    }
    return map;
  }, [appointments]);

  const selectedKey = format(selected, "yyyy-MM-dd");
  const dayAppointments = (byDate.get(selectedKey) ?? []).sort((a, b) =>
    (a.start_time ?? "").localeCompare(b.start_time ?? ""),
  );

  const dayHasAppointments = (date: Date) =>
    byDate.has(format(date, "yyyy-MM-dd"));

  return (
    <Card className="border-[hsl(var(--bordo)/0.15)]">
      <CardContent className="p-4 grid gap-4 lg:grid-cols-[auto_1fr]">
        <div className="flex justify-center lg:justify-start">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={(d) => d && setSelected(d)}
            locale={tr}
            modifiers={{ hasAppt: (date) => dayHasAppointments(date) }}
            modifiersClassNames={{
              hasAppt:
                "relative font-semibold text-[hsl(var(--bordo))] after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-[hsl(var(--bordo))]",
            }}
            className={cn("p-3 pointer-events-auto rounded-md border")}
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <CalendarIcon className="w-4 h-4 text-[hsl(var(--bordo))]" />
            <h3 className="font-semibold">
              {format(selected, "d MMMM yyyy, EEEE", { locale: tr })}
            </h3>
            <Badge variant="outline" className="ml-auto">
              {dayAppointments.length} randevu
            </Badge>
          </div>

          {dayAppointments.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-12 border border-dashed rounded-md">
              Bu tarihte randevu yok.
            </div>
          ) : (
            <ul className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {dayAppointments.map((a) => {
                const counterparty =
                  perspective === "lawyer"
                    ? a.clients?.name ?? "Müvekkil"
                    : a.lawyers?.name ?? "Avukat";
                const isOnline = a.consultation_type === "online";
                return (
                  <li
                    key={a.id}
                    onClick={() => onSelectAppointment?.(a)}
                    className={cn(
                      "group rounded-lg border p-3 transition-colors",
                      "hover:border-[hsl(var(--bordo))] hover:bg-[hsl(var(--bordo)/0.04)]",
                      onSelectAppointment && "cursor-pointer",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "w-2 h-2 mt-2 rounded-full shrink-0",
                          STATUS_DOT[a.status] ?? "bg-muted",
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium truncate">
                            {counterparty}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-[10px] uppercase tracking-wide"
                          >
                            {STATUS_LABEL[a.status] ?? a.status}
                          </Badge>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {a.start_time?.slice(0, 5) ?? "--:--"}
                            {a.end_time ? ` – ${a.end_time.slice(0, 5)}` : ""}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            {isOnline ? (
                              <>
                                <Video className="w-3 h-3" /> Online
                              </>
                            ) : (
                              <>
                                <MapPin className="w-3 h-3" /> Ofis
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentsCalendarView;

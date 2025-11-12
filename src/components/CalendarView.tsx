import { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format, isSameDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar as CalendarIcon, Clock, User } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  type: 'appointment' | 'case_event' | 'deadline';
  status: string;
  clientName?: string;
}

export const CalendarView = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchCalendarEvents();
    }
  }, [user]);

  const fetchCalendarEvents = async () => {
    setLoading(true);
    try {
      // Fetch appointments
      const { data: appointments, error: apptError } = await supabase
        .from('appointments')
        .select(`
          *,
          clients (name),
          lawyers (name)
        `)
        .or(`client_id.in.(select id from clients where user_id=eq.${user?.id}),lawyer_id.in.(select id from lawyers where user_id=eq.${user?.id})`);

      if (apptError) throw apptError;

      const calendarEvents: CalendarEvent[] = [];

      // Add appointments
      appointments?.forEach(apt => {
        calendarEvents.push({
          id: apt.id,
          title: `Randevu - ${apt.clients?.name || apt.lawyers?.name || 'Bilinmeyen'}`,
          date: new Date(apt.appointment_date),
          startTime: apt.start_time,
          endTime: apt.end_time,
          type: 'appointment',
          status: apt.status,
          clientName: apt.clients?.name || apt.lawyers?.name,
        });
      });

      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error fetching calendar events:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => isSameDay(event.date, date));
  };

  const selectedDateEvents = getEventsForDate(selectedDate);

  const getEventBadgeVariant = (type: string) => {
    switch (type) {
      case 'appointment':
        return 'default';
      case 'case_event':
        return 'secondary';
      case 'deadline':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5" />
            Takvim
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            locale={tr}
            className="rounded-md border"
            modifiers={{
              hasEvent: events.map(e => e.date),
            }}
            modifiersStyles={{
              hasEvent: {
                fontWeight: 'bold',
                textDecoration: 'underline',
              },
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {format(selectedDate, 'dd MMMM yyyy', { locale: tr })} - Etkinlikler
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Yükleniyor...</p>
            </div>
          ) : selectedDateEvents.length === 0 ? (
            <div className="text-center py-8">
              <CalendarIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                Bu tarihte etkinlik bulunmuyor
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDateEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-4 border rounded-lg space-y-2 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{event.title}</h4>
                        <Badge variant={getEventBadgeVariant(event.type)}>
                          {event.type === 'appointment'
                            ? 'Randevu'
                            : event.type === 'case_event'
                            ? 'Dava'
                            : 'Son Tarih'}
                        </Badge>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground gap-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>
                            {event.startTime} - {event.endTime}
                          </span>
                        </div>
                        {event.clientName && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{event.clientName}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

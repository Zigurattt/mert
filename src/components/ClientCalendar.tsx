import React, { useState, useEffect, useCallback } from 'react';
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { EventManager, Event } from '@/components/ui/event-manager';
import { useTestMode } from "@/contexts/TestModeContext";

interface Appointment {
  id: string;
  lawyer_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  consultation_type: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  notes?: string;
  lawyers?: {
    name: string;
    specialization: string;
  };
}

const eventColors = [
  { name: "Onaylandı", value: "blue", bg: "bg-blue-500", text: "text-blue-700" },
  { name: "Bekliyor", value: "orange", bg: "bg-orange-500", text: "text-orange-700" },
  { name: "Tamamlandı", value: "green", bg: "bg-green-500", text: "text-green-700" },
  { name: "İptal", value: "red", bg: "bg-red-500", text: "text-red-700" },
  { name: "Diğer", value: "purple", bg: "bg-purple-500", text: "text-purple-700" },
];

const eventCategories = ["Randevu", "Hatırlatma", "Toplantı", "Diğer"];
const eventTags = ["Online", "Ofis", "Bekliyor", "Onaylandı", "Tamamlandı", "İptal"];

const ClientCalendar: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { isTestMode } = useTestMode();

  const getCurrentClient = async () => {
    if (!user) return null;
    
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data?.id;
    } catch (error) {
      console.error('Error fetching client ID:', error);
      return null;
    }
  };

  const fetchCalendarData = useCallback(async () => {
    const clientId = await getCurrentClient();
    if (!clientId) return;

    setLoading(true);
    try {
      const { data: appointmentData, error: appointmentError } = await supabase
        .from('appointments')
        .select(`
          *,
          lawyers (
            name,
            specialization
          )
        `)
        .eq('client_id', clientId);

      if (appointmentError) throw appointmentError;

      const allEvents: Event[] = [];

      // Add appointments as events
      (appointmentData || []).forEach((appointment: Appointment) => {
        const appointmentDate = new Date(appointment.appointment_date);
        const [startHour, startMin] = appointment.start_time.split(':').map(Number);
        const [endHour, endMin] = appointment.end_time.split(':').map(Number);
        
        const startTime = new Date(appointmentDate);
        startTime.setHours(startHour, startMin, 0, 0);
        
        const endTime = new Date(appointmentDate);
        endTime.setHours(endHour, endMin, 0, 0);

        const statusColor = appointment.status === 'confirmed' ? 'blue' : 
                           appointment.status === 'pending' ? 'orange' :
                           appointment.status === 'completed' ? 'green' : 'red';

        const statusText = appointment.status === 'confirmed' ? 'Onaylandı' : 
                          appointment.status === 'pending' ? 'Bekliyor' :
                          appointment.status === 'completed' ? 'Tamamlandı' : 'İptal';

        allEvents.push({
          id: appointment.id,
          title: `${appointment.lawyers?.name || 'Avukat'} - ${appointment.lawyers?.specialization || ''}`,
          description: `${appointment.consultation_type === 'online' ? 'Online Görüşme' : 'Ofis Görüşmesi'} | Ücret: ${appointment.grand_total ?? appointment.lawyer_net_amount} TL`,
          startTime: startTime,
          endTime: endTime,
          color: statusColor,
          category: 'Randevu',
          tags: [
            statusText,
            appointment.consultation_type === 'online' ? 'Online' : 'Ofis'
          ],
        });
      });

      setEvents(allEvents);
    } catch (error) {
      console.error('Error fetching calendar data:', error);
      toast({
        title: "Hata",
        description: "Takvim verileri yüklenirken bir hata oluştu.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  const handleEventCreate = async (event: Omit<Event, "id">) => {
    const newEvent: Event = {
      ...event,
      id: `custom-${Date.now()}`,
    };
    setEvents(prev => [...prev, newEvent]);
    
    toast({
      title: "Başarılı",
      description: "Hatırlatma takvime eklendi."
    });
  };

  const handleEventUpdate = async (id: string, event: Partial<Event>) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...event } : e));
    
    toast({
      title: "Güncellendi",
      description: "Etkinlik güncellendi."
    });
  };

  const handleEventDelete = async (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    
    toast({
      title: "Silindi",
      description: "Etkinlik silindi."
    });
  };

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  // Realtime: appointments changes
  useCaseRealtime({
    table: "appointments",
    onChange: fetchCalendarData,
    enabled: !!user,
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Randevu Takvimim {isTestMode && <span className="text-sm font-normal text-amber-500">(Demo)</span>}</h1>
        <p className="text-muted-foreground">
          Tüm randevularınızı ve hatırlatmalarınızı görüntüleyin
        </p>
      </div>

      <EventManager
        events={events}
        onEventCreate={handleEventCreate}
        onEventUpdate={handleEventUpdate}
        onEventDelete={handleEventDelete}
        categories={eventCategories}
        colors={eventColors}
        availableTags={eventTags}
        defaultView="month"
        className="w-full"
      />
    </div>
  );
};

export default ClientCalendar;

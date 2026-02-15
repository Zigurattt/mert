import React, { useState, useEffect, useCallback } from 'react';
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { EventManager, Event } from '@/components/ui/event-manager';

interface Appointment {
  id: string;
  client_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  consultation_type: string;
  price: number;
  notes?: string;
  clients?: {
    name: string;
    email: string;
    phone?: string;
  };
}

interface AvailabilitySlot {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

const eventColors = [
  { name: "Randevu", value: "blue", bg: "bg-blue-500", text: "text-blue-700" },
  { name: "Müsait", value: "green", bg: "bg-green-500", text: "text-green-700" },
  { name: "Duruşma", value: "red", bg: "bg-red-500", text: "text-red-700" },
  { name: "Toplantı", value: "purple", bg: "bg-purple-500", text: "text-purple-700" },
  { name: "Son Tarih", value: "orange", bg: "bg-orange-500", text: "text-orange-700" },
  { name: "Diğer", value: "gray", bg: "bg-gray-500", text: "text-gray-700" },
];

const eventCategories = ["Randevu", "Müsaitlik", "Duruşma", "Toplantı", "Danışmanlık", "Mahkeme", "Belge", "Diğer"];
const eventTags = ["Önemli", "Acil", "İş", "Kişisel", "Müvekkil", "Mahkeme"];

const LawyerCalendar: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const getCurrentLawyer = async () => {
    if (!user) return null;
    
    try {
      const { data, error } = await supabase
        .from('lawyers')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      return data?.id;
    } catch (error) {
      console.error('Error fetching lawyer ID:', error);
      return null;
    }
  };

  const fetchCalendarData = useCallback(async () => {
    const lawyerId = await getCurrentLawyer();
    if (!lawyerId) return;

    setLoading(true);
    try {
      const { data: appointmentData, error: appointmentError } = await supabase
        .from('appointments')
        .select(`
          *,
          clients (
            name,
            email,
            phone
          )
        `)
        .eq('lawyer_id', lawyerId);

      if (appointmentError) throw appointmentError;

      const { data: availabilityData, error: availabilityError } = await supabase
        .from('lawyer_availability')
        .select('*')
        .eq('lawyer_id', lawyerId);

      if (availabilityError) throw availabilityError;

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

        allEvents.push({
          id: appointment.id,
          title: `${appointment.consultation_type === 'online' ? 'Online' : 'Ofis'} - ${appointment.clients?.name || 'Müvekkil'}`,
          description: appointment.notes || `Ücret: ${appointment.price} TL`,
          startTime: startTime,
          endTime: endTime,
          color: statusColor,
          category: 'Randevu',
          tags: [
            appointment.status === 'pending' ? 'Bekliyor' : 
            appointment.status === 'confirmed' ? 'Onaylandı' : 
            appointment.status === 'completed' ? 'Tamamlandı' : 'İptal',
            appointment.consultation_type === 'online' ? 'Online' : 'Ofis'
          ],
        });
      });

      // Add availability slots as events
      (availabilityData || []).forEach((slot: AvailabilitySlot) => {
        if (slot.is_available) {
          const slotDate = new Date(slot.date);
          const [startHour, startMin] = slot.start_time.split(':').map(Number);
          const [endHour, endMin] = slot.end_time.split(':').map(Number);
          
          const startTime = new Date(slotDate);
          startTime.setHours(startHour, startMin, 0, 0);
          
          const endTime = new Date(slotDate);
          endTime.setHours(endHour, endMin, 0, 0);

          allEvents.push({
            id: `avail-${slot.id}`,
            title: 'Müsait Slot',
            description: `${slot.start_time.slice(0, 5)} - ${slot.end_time.slice(0, 5)}`,
            startTime: startTime,
            endTime: endTime,
            color: 'green',
            category: 'Müsaitlik',
            tags: ['Müsait'],
          });
        }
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
    // For custom events, just add to local state
    const newEvent: Event = {
      ...event,
      id: `custom-${Date.now()}`,
    };
    setEvents(prev => [...prev, newEvent]);
    
    toast({
      title: "Başarılı",
      description: "Etkinlik takvime eklendi."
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

  // Realtime: appointments and availability changes
  useCaseRealtime({
    table: "appointments",
    onChange: fetchCalendarData,
    enabled: !!user,
  });

  useCaseRealtime({
    table: "lawyer_availability",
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
        <h1 className="text-2xl font-bold">Dava Takvimim</h1>
        <p className="text-muted-foreground">
          Randevularınızı ve etkinliklerinizi yönetin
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

export default LawyerCalendar;

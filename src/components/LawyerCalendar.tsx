import React, { useState, useEffect, useCallback } from 'react';
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { EventManager, Event } from '@/components/ui/event-manager';
import { useTestMode } from '@/contexts/TestModeContext';
import { generateDemoMeetingsForPanel } from '@/utils/demoDataGenerator';

interface LawyerCalendarProps {
  isDemo?: boolean;
}

interface Appointment {
  id: string;
  client_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  consultation_type: string;
  grand_total: number | null;
  lawyer_net_amount: number;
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

const LawyerCalendar: React.FC<LawyerCalendarProps> = ({ isDemo }) => {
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
    // Demo mode: generate fake calendar events from meetings/appointments
    if (isDemo) {
      const demoData = generateDemoMeetingsForPanel("lawyer");
      const demoEvents: Event[] = [];
      demoData.meetings.forEach((m: any, i: number) => {
        const start = new Date(m.start_at);
        const end = new Date(start.getTime() + 60 * 60000);
        demoEvents.push({
          id: m.id,
          title: `Görüşme - ${m.other_name || 'Müvekkil'} (Demo)`,
          description: m.meeting_type === 'danismanlik' ? 'Danışmanlık Görüşmesi' : 'Dava Görüşmesi',
          startTime: start,
          endTime: end,
          color: m.status === 'active' ? 'blue' : 'purple',
          category: 'Randevu',
          tags: ['Görüntülü', m.status === 'active' ? 'Aktif' : 'Planlı'],
        });
      });
      demoData.appointments.forEach((a: any, i: number) => {
        const [h, min] = a.start_time.split(':').map(Number);
        const start = new Date(a.appointment_date);
        start.setHours(h, min, 0, 0);
        const end = new Date(start.getTime() + 60 * 60000);
        demoEvents.push({
          id: `wf-${a.id}`,
          title: `Randevu - ${a.other_name || 'Müvekkil'} (Demo)`,
          description: a.consultation_type === 'online' ? 'Online Danışmanlık' : 'Ofis Danışmanlığı',
          startTime: start,
          endTime: end,
          color: 'orange',
          category: 'Randevu',
          tags: ['Bekliyor'],
        });
      });
      // Add some availability slots
      for (let d = 1; d <= 5; d++) {
        const slotDate = new Date(Date.now() + d * 86400000);
        if (slotDate.getDay() === 0 || slotDate.getDay() === 6) continue;
        [{ h: 9, label: '09:00-12:00' }, { h: 14, label: '14:00-18:00' }].forEach((slot, si) => {
          const s = new Date(slotDate);
          s.setHours(slot.h, 0, 0, 0);
          const e = new Date(slotDate);
          e.setHours(slot.h + 3, 0, 0, 0);
          demoEvents.push({
            id: `avail-demo-${d}-${si}`,
            title: `Müsait (Demo)`,
            description: slot.label,
            startTime: s,
            endTime: e,
            color: 'green',
            category: 'Müsaitlik',
            tags: ['Müsait'],
          });
        });
      }
      setEvents(demoEvents);
      return;
    }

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
          description: appointment.notes || `Ücret: ${appointment.grand_total ?? appointment.lawyer_net_amount} TL`,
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
  }, [user, toast, isDemo]);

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

  // Realtime: appointments and availability changes (disabled in demo)
  useCaseRealtime({
    table: "appointments",
    onChange: fetchCalendarData,
    enabled: !!user && !isDemo,
  });

  useCaseRealtime({
    table: "lawyer_availability",
    onChange: fetchCalendarData,
    enabled: !!user && !isDemo,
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

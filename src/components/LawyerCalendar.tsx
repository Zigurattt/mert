import React, { useState, useEffect } from 'react';
import { format, startOfDay, endOfDay, isSameDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarIcon, Plus, Clock, MapPin, User, Phone, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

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

interface LegalEvent {
  id: string;
  title: string;
  description?: string;
  date: Date;
  startTime: string;
  endTime: string;
  type: 'appointment' | 'availability' | 'hearing' | 'deadline' | 'meeting' | 'consultation' | 'court' | 'document' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'available';
  clientName?: string;
  clientPhone?: string;
  price?: number;
  location?: string;
  notes?: string;
}

const LawyerCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<LegalEvent[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    type: 'other' as const,
    priority: 'medium' as const,
    location: '',
    notes: ''
  });
  
  const { user } = useAuth();
  const { toast } = useToast();

  // Get current lawyer ID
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

  // Fetch appointments and availability for the selected date
  const fetchCalendarData = async () => {
    const lawyerId = await getCurrentLawyer();
    if (!lawyerId) return;

    setLoading(true);
    try {
      // Fetch appointments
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

      // Fetch availability slots
      const { data: availabilityData, error: availabilityError } = await supabase
        .from('lawyer_availability')
        .select('*')
        .eq('lawyer_id', lawyerId);

      if (availabilityError) throw availabilityError;

      setAppointments(appointmentData || []);
      setAvailabilitySlots(availabilityData || []);

      // Convert to unified events format
      const allEvents: LegalEvent[] = [];

      // Add appointments
      (appointmentData || []).forEach(appointment => {
        allEvents.push({
          id: appointment.id,
          title: `${appointment.consultation_type} - ${appointment.clients?.name || 'Müşteri'}`,
          date: new Date(appointment.appointment_date),
          startTime: appointment.start_time,
          endTime: appointment.end_time,
          type: 'appointment',
          priority: appointment.status === 'confirmed' ? 'high' : 'medium',
          status: appointment.status as 'pending' | 'confirmed' | 'completed' | 'cancelled',
          clientName: appointment.clients?.name,
          clientPhone: appointment.clients?.phone,
          price: appointment.price,
          notes: appointment.notes
        });
      });

      // Add availability slots
      (availabilityData || []).forEach(slot => {
        if (slot.is_available) {
          allEvents.push({
            id: `avail-${slot.id}`,
            title: 'Müsait Slot',
            date: new Date(slot.date),
            startTime: slot.start_time,
            endTime: slot.end_time,
            type: 'availability',
            priority: 'low',
            status: 'available'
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
  };

  // Add new event
  const handleAddEvent = async () => {
    if (!newEvent.title || !newEvent.startTime || !newEvent.endTime) {
      toast({
        title: "Hata",
        description: "Lütfen tüm gerekli alanları doldurun.",
        variant: "destructive"
      });
      return;
    }

    const event: LegalEvent = {
      id: `custom-${Date.now()}`,
      title: newEvent.title,
      description: newEvent.description,
      date: selectedDate,
      startTime: newEvent.startTime,
      endTime: newEvent.endTime,
      type: newEvent.type,
      priority: newEvent.priority,
      status: 'pending',
      location: newEvent.location,
      notes: newEvent.notes
    };

    setEvents(prev => [...prev, event]);
    setIsEventDialogOpen(false);
    setNewEvent({
      title: '',
      description: '',
      startTime: '',
      endTime: '',
      type: 'other',
      priority: 'medium',
      location: '',
      notes: ''
    });

    toast({
      title: "Başarılı",
      description: "Etkinlik takvime eklendi."
    });
  };

  // Get events for selected date
  const getEventsForDate = (date: Date) => {
    return events.filter(event => isSameDay(event.date, date));
  };

  // Get event type badge variant
  const getEventBadgeVariant = (type: string) => {
    switch (type) {
      case 'appointment': return 'default';
      case 'availability': return 'secondary';
      case 'hearing': return 'destructive';
      case 'deadline': return 'destructive';
      default: return 'outline';
    }
  };

  // Get status badge variant
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'pending': return 'secondary';
      case 'completed': return 'outline';
      case 'cancelled': return 'destructive';
      case 'available': return 'secondary';
      default: return 'outline';
    }
  };

  useEffect(() => {
    fetchCalendarData();
  }, [user]);

  const selectedDateEvents = getEventsForDate(selectedDate);

  return (
    <div className="space-y-6">
      {/* Simplified Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dava Takvimim</h1>
          <p className="text-muted-foreground">
            {format(currentDate, 'dd MMMM yyyy', { locale: tr })} haftası
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
            Bugün
          </Button>
          <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-1" />
                Yeni Etkinlik
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Yeni Etkinlik Ekle</DialogTitle>
                <DialogDescription>
                  Takvime yeni bir etkinlik ekleyin.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Başlık
                  </Label>
                  <Input
                    id="title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">
                    Tür
                  </Label>
                  <Select
                    value={newEvent.type}
                    onValueChange={(value) => setNewEvent({ ...newEvent, type: value as any })}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hearing">Duruşma</SelectItem>
                      <SelectItem value="deadline">Son Tarih</SelectItem>
                      <SelectItem value="meeting">Toplantı</SelectItem>
                      <SelectItem value="consultation">Danışmanlık</SelectItem>
                      <SelectItem value="court">Mahkeme</SelectItem>
                      <SelectItem value="document">Belge</SelectItem>
                      <SelectItem value="other">Diğer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="start-time" className="text-right">
                    Başlangıç
                  </Label>
                  <Input
                    id="start-time"
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent({ ...newEvent, startTime: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="end-time" className="text-right">
                    Bitiş
                  </Label>
                  <Input
                    id="end-time"
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent({ ...newEvent, endTime: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="location" className="text-right">
                    Konum
                  </Label>
                  <Input
                    id="location"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="notes" className="text-right">
                    Notlar
                  </Label>
                  <Textarea
                    id="notes"
                    value={newEvent.notes}
                    onChange={(e) => setNewEvent({ ...newEvent, notes: e.target.value })}
                    className="col-span-3"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsEventDialogOpen(false)}>
                  İptal
                </Button>
                <Button onClick={handleAddEvent}>
                  Ekle
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Simplified Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Takvim</CardTitle>
          <CardDescription>
            Dava takviminizi görüntüleyin ve yönetin.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                locale={tr}
                className="rounded-md border"
              />
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">
                Seçili Tarih: {format(selectedDate, 'dd MMMM yyyy', { locale: tr })}
              </h3>
              
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Yükleniyor...</p>
                </div>
              ) : selectedDateEvents.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Bu tarihte etkinlik bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDateEvents.map((event) => (
                    <div key={event.id} className="p-4 border rounded-lg space-y-2 hover:shadow-sm transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium">{event.title}</h4>
                            <Badge variant={getEventBadgeVariant(event.type)}>
                              {event.type === 'appointment' ? 'Randevu' : 
                               event.type === 'availability' ? 'Müsait' :
                               event.type === 'hearing' ? 'Duruşma' :
                               event.type === 'deadline' ? 'Son Tarih' :
                               event.type === 'meeting' ? 'Toplantı' :
                               event.type === 'consultation' ? 'Danışmanlık' :
                               event.type === 'court' ? 'Mahkeme' :
                               event.type === 'document' ? 'Belge' : 'Diğer'}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center text-sm text-muted-foreground space-x-4">
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{event.startTime} - {event.endTime}</span>
                            </div>
                            
                            {event.clientName && (
                              <div className="flex items-center space-x-1">
                                <User className="w-4 h-4" />
                                <span>{event.clientName}</span>
                              </div>
                            )}
                            
                            {event.clientPhone && (
                              <div className="flex items-center space-x-1">
                                <Phone className="w-4 h-4" />
                                <span>{event.clientPhone}</span>
                              </div>
                            )}
                            
                            {event.location && (
                              <div className="flex items-center space-x-1">
                                <MapPin className="w-4 h-4" />
                                <span>{event.location}</span>
                              </div>
                            )}
                          </div>
                          
                          {event.price && (
                            <div className="mt-2">
                              <span className="text-sm font-medium text-green-600">
                                ₺{event.price.toLocaleString('tr-TR')}
                              </span>
                            </div>
                          )}
                          
                          {event.notes && (
                            <div className="mt-2">
                              <p className="text-sm text-muted-foreground">{event.notes}</p>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col items-end space-y-2">
                          <Badge variant={getStatusBadgeVariant(event.status)}>
                            {event.status === 'pending' ? 'Beklemede' :
                             event.status === 'confirmed' ? 'Onaylandı' :
                             event.status === 'completed' ? 'Tamamlandı' :
                             event.status === 'cancelled' ? 'İptal Edildi' :
                             event.status === 'available' ? 'Müsait' : event.status}
                          </Badge>
                          
                          {event.priority === 'urgent' && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Acil
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LawyerCalendar;
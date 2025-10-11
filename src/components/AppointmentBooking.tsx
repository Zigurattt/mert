import React, { useState, useEffect } from 'react';
import { format, addDays, startOfWeek, endOfWeek, isSameDay, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Clock, User, MapPin, Star, Calendar as CalendarIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { generateRoomName, generateMeetingUrl } from '@/utils/generateMeetingLink';
import PaymentModal from './PaymentModal';

interface Lawyer {
  id: string;
  user_id: string;
  name: string;
  specialization: string;
  experience: number;
  location: string;
  price: number;
  consultation_type: string;
  profile_image?: string;
  status: string;
}

interface TimeSlot {
  id: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

interface AppointmentBookingProps {
  lawyer: Lawyer;
}

export const AppointmentBooking: React.FC<AppointmentBookingProps> = ({ lawyer }) => {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [notes, setNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [createdAppointmentId, setCreatedAppointmentId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDate) {
      fetchTimeSlots();
    }
  }, [selectedDate, lawyer.id]);

  const fetchTimeSlots = async () => {
    if (!selectedDate) return;

    const formattedDate = format(selectedDate, 'yyyy-MM-dd');
    
    try {
      const { data, error } = await supabase
        .from('lawyer_availability')
        .select('*')
        .eq('lawyer_id', lawyer.id)
        .eq('date', formattedDate)
        .eq('is_available', true)
        .order('start_time');

      if (error) throw error;
      setTimeSlots(data || []);
    } catch (error) {
      console.error('Error fetching time slots:', error);
      toast({
        title: "Hata",
        description: "Müsait saatler yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTimeSlot) return;

    setIsBooking(true);

    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        toast({
          title: "Hata",
          description: "Randevu almak için giriş yapmalısınız.",
          variant: "destructive",
        });
        return;
      }

      // Get client profile
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (clientError) {
        toast({
          title: "Hata",
          description: "Müşteri profili bulunamadı.",
          variant: "destructive",
        });
        return;
      }

      // Generate meeting link for online consultations
      const meetLink = lawyer.consultation_type === 'online' 
        ? generateMeetingUrl(generateRoomName(lawyer.id, clientData.id))
        : null;

      // Create appointment
      const { data: appointmentData, error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          client_id: clientData.id,
          lawyer_id: lawyer.id,
          appointment_date: format(selectedDate, 'yyyy-MM-dd'),
          start_time: selectedTimeSlot.start_time,
          end_time: selectedTimeSlot.end_time,
          consultation_type: lawyer.consultation_type,
          price: lawyer.price,
          notes: notes,
          status: 'pending',
          meet_link: meetLink
        })
        .select()
        .single();

      if (appointmentError) throw appointmentError;

      // Update availability
      await supabase
        .from('lawyer_availability')
        .update({ is_available: false })
        .eq('id', selectedTimeSlot.id);

      // Get client name for email
      const { data: clientInfo } = await supabase
        .from('clients')
        .select('name')
        .eq('id', clientData.id)
        .single();

      // Send email notification to lawyer
      try {
        const { data: userData } = await supabase.auth.admin.getUserById(lawyer.user_id);
        
        if (userData.user?.email) {
          await supabase.functions.invoke('send-email-notification', {
            body: {
              to: userData.user.email,
              subject: 'Yeni Randevu Talebi',
              template: 'appointment_request',
              data: {
                lawyerName: lawyer.name,
                clientName: clientInfo?.name || 'Müvekkil',
                appointmentDate: format(selectedDate, 'dd MMMM yyyy', { locale: tr }),
                appointmentTime: `${selectedTimeSlot.start_time.slice(0, 5)} - ${selectedTimeSlot.end_time.slice(0, 5)}`,
                consultationType: lawyer.consultation_type,
                price: lawyer.price,
                notes: notes
              }
            }
          });
        }
      } catch (emailError) {
        console.error('Email notification error:', emailError);
      }

      toast({
        title: "Başarılı",
        description: "Randevunuz başarıyla oluşturuldu. Avukat onayı bekleniyor.",
      });

      setCreatedAppointmentId(appointmentData.id);
      setIsDialogOpen(false);
      fetchTimeSlots(); // Refresh time slots

    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setIsBooking(false);
    }
  };

  const handlePaymentSuccess = async () => {
    try {
      // Update appointment status to confirmed after payment
      if (createdAppointmentId) {
        await supabase
          .from('appointments')
          .update({ status: 'confirmed' })
          .eq('id', createdAppointmentId);

        toast({
          title: "Ödeme Başarılı",
          description: "Randevunuz onaylandı ve takvime eklendi.",
        });
      }

      setShowPayment(false);
      setCreatedAppointmentId(null);
      setSelectedTimeSlot(null);
      setNotes('');
    } catch (error) {
      console.error('Error confirming appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu onaylanırken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const generateWeekDays = () => {
    const today = new Date();
    const start = startOfWeek(today, { weekStartsOn: 1 });
    const end = endOfWeek(today, { weekStartsOn: 1 });
    const days = [];
    
    for (let i = 0; i < 7; i++) {
      days.push(addDays(start, i));
    }
    
    return days;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Randevu Al
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Lawyer Info */}
        <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
          <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{lawyer.name}</h3>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4" />
                {lawyer.specialization}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {lawyer.location}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={lawyer.status === 'available' ? 'default' : 'secondary'}>
                {lawyer.status === 'available' ? 'Müsait' : 'Meşgul'}
              </Badge>
              <span className="text-sm font-medium text-primary">
                {lawyer.price} TL / {lawyer.consultation_type}
              </span>
            </div>
          </div>
        </div>

        {/* Calendar */}
        <div className="space-y-4">
          <Label className="text-base font-medium">Tarih Seçin</Label>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={(date) => date < new Date()}
            className="rounded-md border w-fit mx-auto"
            locale={tr}
          />
        </div>

        {/* Time Slots */}
        {selectedDate && (
          <div className="space-y-4">
            <Label className="text-base font-medium">
              {format(selectedDate, 'dd MMMM yyyy', { locale: tr })} - Müsait Saatler
            </Label>
            
            {timeSlots.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Bu tarih için müsait saat bulunmuyor.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {timeSlots.map((slot) => (
                  <Button
                    key={slot.id}
                    variant={selectedTimeSlot?.id === slot.id ? "default" : "outline"}
                    className="h-12"
                    onClick={() => setSelectedTimeSlot(slot)}
                  >
                    {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Book Button */}
        {selectedTimeSlot && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full" size="lg">
                Randevu Al - {lawyer.price} TL
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Randevu Onayı</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <p><strong>Avukat:</strong> {lawyer.name}</p>
                  <p><strong>Tarih:</strong> {selectedDate && format(selectedDate, 'dd MMMM yyyy', { locale: tr })}</p>
                  <p><strong>Saat:</strong> {selectedTimeSlot.start_time.slice(0, 5)} - {selectedTimeSlot.end_time.slice(0, 5)}</p>
                  <p><strong>Ücret:</strong> {lawyer.price} TL</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Notlar (isteğe bağlı)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Randevu hakkında özel notlarınız..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1" 
                    onClick={() => setIsDialogOpen(false)}
                  >
                    İptal
                  </Button>
                  <Button 
                    className="flex-1" 
                    onClick={handleBookAppointment}
                    disabled={isBooking}
                  >
                    {isBooking ? 'Kaydediliyor...' : 'Onayla'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
      
      {showPayment && selectedDate && selectedTimeSlot && (
        <PaymentModal
          appointmentDetails={{
            lawyerName: lawyer.name,
            service: lawyer.specialization,
            date: format(selectedDate, 'dd MMMM yyyy', { locale: tr }),
            time: `${selectedTimeSlot.start_time.slice(0, 5)} - ${selectedTimeSlot.end_time.slice(0, 5)}`,
            amount: `${lawyer.price.toLocaleString('tr-TR')} TL`
          }}
          onPaymentSuccess={handlePaymentSuccess}
          onClose={() => setShowPayment(false)}
        />
      )}
    </Card>
  );
};
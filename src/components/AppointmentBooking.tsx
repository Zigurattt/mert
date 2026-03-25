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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, User, MapPin, Star, Calendar as CalendarIcon, FileText, Shield, Scale, ChevronRight, Video, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { generateRoomName, generateMeetingUrl } from '@/utils/generateMeetingLink';
import PaymentModal from './PaymentModal';
import ServiceContractModal from './ServiceContractModal';
import ClientQuestionsForm from './ClientQuestionsForm';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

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

interface LawyerService {
  id: string;
  service_name: string;
  price: number;
  duration: number | null;
  is_active: boolean | null;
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
  const [showContractModal, setShowContractModal] = useState(false);
  const [clientName, setClientName] = useState<string>("");
  const [clientId, setClientId] = useState<string>("");
  
  // Service selection state
  const [lawyerServices, setLawyerServices] = useState<LawyerService[]>([]);
  const [groupedServices, setGroupedServices] = useState<Record<string, LawyerService[]>>({});
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('');
  const [selectedService, setSelectedService] = useState<LawyerService | null>(null);
  const [loadingServices, setLoadingServices] = useState(true);
  
  // Consultation type selection (for lawyers who offer both)
  const [selectedConsultationType, setSelectedConsultationType] = useState<'online' | 'office'>(
    lawyer.consultation_type === 'office' ? 'office' : 'online'
  );
  
  // Client question answers
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, any>>({});
  const [calculatedImpact, setCalculatedImpact] = useState({ totalPercent: 0, nispiAmount: 0 });
  const [showQuestions, setShowQuestions] = useState(true);
  useEffect(() => {
    fetchClientInfo();
    fetchLawyerServices();
  }, [lawyer.id]);

  useEffect(() => {
    if (selectedDate) {
      fetchTimeSlots();
    }
  }, [selectedDate, lawyer.id]);

  // Group services by specialization
  useEffect(() => {
    const groups: Record<string, LawyerService[]> = {};
    
    lawyerServices.forEach(service => {
      const parts = service.service_name.split(' - ');
      const specialization = parts.length > 1 ? parts[0] : 'Diğer';
      
      if (!groups[specialization]) {
        groups[specialization] = [];
      }
      groups[specialization].push(service);
    });
    
    setGroupedServices(groups);
  }, [lawyerServices]);

  const fetchClientInfo = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: client } = await supabase
          .from('clients')
          .select('id, name')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (client) {
          setClientName(client.name);
          setClientId(client.id);
        }
      }
    } catch (error) {
      console.error('Error fetching client info:', error);
    }
  };

  const fetchLawyerServices = async () => {
    try {
      setLoadingServices(true);
      const { data, error } = await supabase
        .from('lawyer_services')
        .select('*')
        .eq('lawyer_id', lawyer.id)
        .eq('is_active', true)
        .order('service_name');

      if (error) throw error;
      setLawyerServices(data || []);
    } catch (error) {
      console.error('Error fetching lawyer services:', error);
    } finally {
      setLoadingServices(false);
    }
  };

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

  const handleBookClick = () => {
    if (!selectedService) {
      toast({
        title: "Hizmet Seçin",
        description: "Lütfen randevu almak istediğiniz hizmeti seçin.",
        variant: "destructive",
      });
      return;
    }
    if (lawyer.consultation_type === 'both' && !selectedConsultationType) {
      toast({
        title: "Görüşme Türü Seçin",
        description: "Lütfen online veya ofis görüşmesi seçin.",
        variant: "destructive",
      });
      return;
    }
    setShowContractModal(true);
  };

  // Determine the consultation type to use
  const getConsultationType = () => {
    if (lawyer.consultation_type === 'both') {
      return selectedConsultationType;
    }
    return lawyer.consultation_type === 'office' ? 'office' : 'online';
  };

  const handleContractAccept = async () => {
    setShowContractModal(false);
    setIsDialogOpen(true);
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTimeSlot || !selectedService) return;

    setIsBooking(true);

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        toast({
          title: "Hata",
          description: "Randevu almak için giriş yapmalısınız.",
          variant: "destructive",
        });
        return;
      }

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

      const consultationType = getConsultationType();
      const meetLink = consultationType === 'online' 
        ? generateMeetingUrl(generateRoomName(lawyer.id, clientData.id))
        : null;

      const { data: appointmentData, error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          client_id: clientData.id,
          lawyer_id: lawyer.id,
          appointment_date: format(selectedDate, 'yyyy-MM-dd'),
          start_time: selectedTimeSlot.start_time,
          end_time: selectedTimeSlot.end_time,
          consultation_type: consultationType,
          lawyer_net_amount: selectedService.price,
          notes: `Hizmet: ${selectedService.service_name}${notes ? '\n\nNotlar: ' + notes : ''}`,
          status: 'pending',
          meet_link: meetLink,
          payment_release_status: 'held',
          documents_verified: false
        })
        .select()
        .single();

      if (appointmentError) throw appointmentError;

      // Create service contract
      const consultationTypeLabel = consultationType === 'online' ? 'Online Görüşme' : 'Ofis Görüşmesi';
      const contractText = `HİZMET SÖZLEŞMESİ - Müvekkil: ${clientName} - Avukat: ${lawyer.name} - Hizmet: ${selectedService.service_name} - Görüşme Türü: ${consultationTypeLabel} - Ücret: ${selectedService.price} TL`;
      
      await supabase
        .from('service_contracts')
        .insert({
          appointment_id: appointmentData.id,
          client_id: clientData.id,
          lawyer_id: lawyer.id,
          client_accepted: true,
          client_accepted_at: new Date().toISOString(),
          contract_text: contractText,
        });

      // Save client question answers
      if (Object.keys(questionAnswers).length > 0) {
        const specialization = selectedService.service_name.split(' - ')[0];
        await supabase
          .from('client_question_answers')
          .insert({
            appointment_id: appointmentData.id,
            client_id: clientData.id,
            specialization: specialization,
            answers: questionAnswers,
            calculated_impact_percent: calculatedImpact.totalPercent,
            nispi_amount: calculatedImpact.nispiAmount,
            total_price: selectedService.price
          });
      }
      await supabase
        .from('lawyer_availability')
        .update({ is_available: false })
        .eq('id', selectedTimeSlot.id);

      const { data: clientInfo } = await supabase
        .from('clients')
        .select('name')
        .eq('id', clientData.id)
        .single();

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
                consultationType: consultationType,
                price: selectedService.price,
                serviceName: selectedService.service_name,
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
      fetchTimeSlots();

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

  const handleSpecializationSelect = (spec: string) => {
    setSelectedSpecialization(spec);
    setSelectedService(null);
  };

  const handleServiceSelect = (service: LawyerService) => {
    setSelectedService(service);
  };

  const getServiceDisplayName = (serviceName: string) => {
    const parts = serviceName.split(' - ');
    return parts.length > 1 ? parts[1] : serviceName;
  };

  const specializations = Object.keys(groupedServices);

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
            </div>
          </div>
        </div>

        {/* Service Selection */}
        {loadingServices ? (
          <div className="text-center py-4 text-muted-foreground">
            Hizmetler yükleniyor...
          </div>
        ) : lawyerServices.length === 0 ? (
          <div className="p-4 bg-muted rounded-lg text-center">
            <Scale className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-muted-foreground">Bu avukat henüz hizmet tanımlamadı.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Step 1: Select Specialization */}
            <div className="space-y-2">
              <Label className="text-base font-medium flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">1</span>
                Uzmanlık Alanı Seçin
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {specializations.map((spec) => (
                  <Button
                    key={spec}
                    variant={selectedSpecialization === spec ? "default" : "outline"}
                    className="justify-start h-auto py-3 px-4"
                    onClick={() => handleSpecializationSelect(spec)}
                  >
                    <Scale className="h-4 w-4 mr-2" />
                    <div className="text-left">
                      <p className="font-medium">{spec}</p>
                      <p className="text-xs opacity-70">{groupedServices[spec].length} hizmet</p>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Step 2: Select Service */}
            {selectedSpecialization && (
              <div className="space-y-2">
                <Label className="text-base font-medium flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">2</span>
                  Hizmet Seçin
                </Label>
                <div className="border rounded-lg divide-y">
                  {groupedServices[selectedSpecialization]?.map((service) => {
                    const isSelected = selectedService?.id === service.id;
                    const displayName = getServiceDisplayName(service.service_name);
                    const isConsultation = selectedSpecialization === 'Hukuki Danışmanlık';
                    
                    return (
                      <div
                        key={service.id}
                        className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${
                          isSelected 
                            ? 'bg-primary/10 border-l-4 border-l-primary' 
                            : 'hover:bg-muted'
                        }`}
                        onClick={() => handleServiceSelect(service)}
                      >
                        <div className="flex-1">
                          <p className={`font-medium ${isSelected ? 'text-primary' : ''}`}>
                            {displayName}
                          </p>
                          {isConsultation && service.duration && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Clock className="h-3 w-3" />
                              {service.duration} dakika
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <p className={`font-bold ${isSelected ? 'text-primary' : ''}`}>
                            {service.price.toLocaleString('tr-TR')} TL
                          </p>
                          {isSelected && (
                            <Badge variant="default" className="text-xs">Seçildi</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Selected Service Summary */}
        {selectedService && (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Seçilen Hizmet</p>
                <p className="font-medium">{selectedService.service_name}</p>
              </div>
              <p className="text-lg font-bold text-primary">
                {selectedService.price.toLocaleString('tr-TR')} TL
              </p>
            </div>
          </div>
        )}

        {/* Client Questions Form */}
        {selectedService && selectedSpecialization && (
          <Collapsible open={showQuestions} onOpenChange={setShowQuestions}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">Dava Detayları (İsteğe Bağlı)</span>
                {showQuestions ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3">
              <ClientQuestionsForm
                selectedSpecialization={selectedSpecialization}
                answers={questionAnswers}
                onAnswerChange={(questionId, value) => {
                  setQuestionAnswers(prev => ({ ...prev, [questionId]: value }));
                }}
                onCalculatedImpact={(totalPercent, nispiAmount) => setCalculatedImpact({ totalPercent, nispiAmount })}
                showCompactMode={true}
              />
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Consultation Type Selection - Only show if lawyer offers both */}
        {lawyer.consultation_type === 'both' && selectedService && (
          <div className="space-y-2">
            <Label className="text-base font-medium flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">3</span>
              Görüşme Türünü Seçin
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant={selectedConsultationType === 'online' ? 'default' : 'outline'}
                className="h-auto py-4 flex flex-col items-center gap-2"
                onClick={() => setSelectedConsultationType('online')}
              >
                <Video className="h-6 w-6" />
                <div className="text-center">
                  <p className="font-medium">Online Görüşme</p>
                  <p className="text-xs opacity-70">Video konferans ile</p>
                </div>
              </Button>
              <Button
                type="button"
                variant={selectedConsultationType === 'office' ? 'default' : 'outline'}
                className="h-auto py-4 flex flex-col items-center gap-2"
                onClick={() => setSelectedConsultationType('office')}
              >
                <Building2 className="h-6 w-6" />
                <div className="text-center">
                  <p className="font-medium">Ofis Görüşmesi</p>
                  <p className="text-xs opacity-70">Yüz yüze görüşme</p>
                </div>
              </Button>
            </div>
          </div>
        )}

        {/* Contract Notice */}
        <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Shield className="h-4 w-4 text-blue-500 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-500">Emanet Koruması</p>
              <p className="text-muted-foreground text-xs mt-1">
                Randevu almadan önce hizmet sözleşmesini onaylamanız gerekmektedir. 
                Ödemeleriniz avukat zorunlu belgeleri yükleyene kadar güvende tutulur.
              </p>
            </div>
          </div>
        </div>

        {/* Calendar - Only show if service is selected */}
        {selectedService && (
          <div className="space-y-4">
            <Label className="text-base font-medium flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                {lawyer.consultation_type === 'both' ? '4' : '3'}
              </span>
              Tarih Seçin
            </Label>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => date < new Date()}
              className="rounded-md border w-fit mx-auto"
              locale={tr}
            />
          </div>
        )}

        {/* Time Slots */}
        {selectedDate && selectedService && (
          <div className="space-y-4">
            <Label className="text-base font-medium flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs">
                {lawyer.consultation_type === 'both' ? '5' : '4'}
              </span>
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
        {selectedTimeSlot && selectedService && (
          <Button className="w-full gap-2" size="lg" onClick={handleBookClick}>
            <FileText className="h-4 w-4" />
            Sözleşmeyi Görüntüle ve Randevu Al - {selectedService.price.toLocaleString('tr-TR')} TL
          </Button>
        )}

        {/* Contract Modal */}
        <ServiceContractModal
          isOpen={showContractModal}
          onClose={() => setShowContractModal(false)}
          onAccept={handleContractAccept}
          userType="client"
          serviceName={selectedService?.service_name || lawyer.specialization}
          lawyerName={lawyer.name}
          clientName={clientName}
          price={selectedService?.price || lawyer.price}
        />

        {/* Confirmation Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Randevu Onayı</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <p><strong>Avukat:</strong> {lawyer.name}</p>
                <p><strong>Hizmet:</strong> {selectedService?.service_name}</p>
                <p><strong>Tarih:</strong> {selectedDate && format(selectedDate, 'dd MMMM yyyy', { locale: tr })}</p>
                <p><strong>Saat:</strong> {selectedTimeSlot?.start_time.slice(0, 5)} - {selectedTimeSlot?.end_time.slice(0, 5)}</p>
                <p><strong>Ücret:</strong> {selectedService?.price.toLocaleString('tr-TR')} TL</p>
              </div>
              
              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Sözleşme kabul edildi. Randevunuz emanet koruması altındadır.
                </p>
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
      </CardContent>
      
      {showPayment && selectedDate && selectedTimeSlot && selectedService && (
        <PaymentModal
          appointmentDetails={{
            lawyerName: lawyer.name,
            service: selectedService.service_name,
            date: format(selectedDate, 'dd MMMM yyyy', { locale: tr }),
            time: `${selectedTimeSlot.start_time.slice(0, 5)} - ${selectedTimeSlot.end_time.slice(0, 5)}`,
            amount: `${selectedService.price.toLocaleString('tr-TR')} TL`
          }}
          onPaymentSuccess={handlePaymentSuccess}
          onClose={() => setShowPayment(false)}
        />
      )}
    </Card>
  );
};

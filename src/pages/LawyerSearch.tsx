import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { 
  Star, 
  MapPin, 
  User, 
  Calendar, 
  Filter,
  GraduationCap,
  Scale,
  Clock,
  Video,
  Building2,
  ChevronDown,
  ChevronUp,
  Briefcase
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import SearchForm from '@/components/SearchForm';
import { AppointmentScheduler, type LawyerProfile, DEPOSIT_AMOUNT } from '@/components/ui/appointment-scheduler';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SPECIALIZATIONS } from '@/constants/specializations';
import { PROVINCE_LIST } from '@/constants/turkishLocations';
import { generateRoomName, generateMeetingUrl } from '@/utils/generateMeetingLink';

interface Lawyer {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  location: string;
  bar_association: string;
  university: string;
  completed_cases: number;
  price: number;
  consultation_type: string;
  profile_image?: string;
  bio?: string;
  status: string;
}

interface AvailableDate {
  date: number;
  hasSlots: boolean;
}

interface TimeSlot {
  time: string;
  available: boolean;
  id?: string;
}

interface LawyerServiceItem {
  id: string;
  specialization: string;
  subService: string;
  price: number;
}

const LawyerSearch: React.FC = () => {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [filteredLawyers, setFilteredLawyers] = useState<Lawyer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedSubService, setSelectedSubService] = useState<string>('all');
  const [availableSubServices, setAvailableSubServices] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showLoginWarning, setShowLoginWarning] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState<Lawyer | null>(null);
  const [showScheduling, setShowScheduling] = useState(false);
  const [availableDates, setAvailableDates] = useState<AvailableDate[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [lawyerServices, setLawyerServices] = useState<{ name: string; price: number }[]>([{ name: "Danışmanlık", price: 2000 }]);
  const [clientBalance, setClientBalance] = useState(0);
  const [clientId, setClientId] = useState<string | null>(null);
  const [lawyerServicesMap, setLawyerServicesMap] = useState<Record<string, { name: string; price: number }[]>>({});
  const [expandedLawyerId, setExpandedLawyerId] = useState<string | null>(null);
  const [allServicesData, setAllServicesData] = useState<LawyerServiceItem[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  const cities = PROVINCE_LIST;
  const specializations = SPECIALIZATIONS;

  useEffect(() => {
    fetchLawyers();
    if (user) {
      fetchClientData();
    }
  }, [user]);

  useEffect(() => {
    filterLawyers();
  }, [searchTerm, selectedSpecialization, selectedLocation, selectedSubService, minPrice, maxPrice, lawyers, allServicesData]);

  // Build lawyer services map for displaying services on cards
  useEffect(() => {
    const servicesMap: Record<string, { name: string; price: number }[]> = {};
    allServicesData.forEach(service => {
      if (!servicesMap[service.id]) {
        servicesMap[service.id] = [];
      }
      servicesMap[service.id].push({
        name: `${service.specialization} - ${service.subService}`,
        price: service.price
      });
    });
    setLawyerServicesMap(servicesMap);
  }, [allServicesData]);

  useEffect(() => {
    filterLawyersInternal();
  }, [searchTerm, selectedSpecialization, selectedLocation, selectedSubService, lawyers, allServicesData]);

  // Fetch all lawyer services for filtering
  useEffect(() => {
    const fetchAllServices = async () => {
      try {
        const { data, error } = await supabase
          .from('lawyer_services')
          .select('id, lawyer_id, service_name, price')
          .eq('is_active', true);

        if (error) throw error;

        const parsedServices: LawyerServiceItem[] = (data || []).map(s => {
          const parts = s.service_name.split(' - ');
          return {
            id: s.lawyer_id,
            specialization: parts[0] || '',
            subService: parts[1] || s.service_name,
            price: s.price
          };
        });

        setAllServicesData(parsedServices);
      } catch (error) {
        console.error('Error fetching all services:', error);
      }
    };

    fetchAllServices();
  }, []);

  // Update available sub-services when specialization changes
  useEffect(() => {
    if (selectedSpecialization === 'all') {
      setAvailableSubServices([]);
      setSelectedSubService('all');
    } else {
      const subServices = [...new Set(
        allServicesData
          .filter(s => s.specialization === selectedSpecialization)
          .map(s => s.subService)
      )];
      setAvailableSubServices(subServices);
      setSelectedSubService('all');
    }
  }, [selectedSpecialization, allServicesData]);

  // Fetch available dates and services when lawyer is selected
  useEffect(() => {
    if (selectedLawyer && showScheduling) {
      fetchAvailableDates(selectedLawyer.id, currentMonth);
      fetchLawyerServices(selectedLawyer.id, selectedLawyer.price);
    }
  }, [selectedLawyer, currentMonth, showScheduling]);

  // Müvekkil bilgilerini ve bakiyesini getir
  const fetchClientData = async () => {
    if (!user) return;

    try {
      // Client ID'yi al
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (clientError || !clientData) return;
      
      setClientId(clientData.id);

      // Bakiyeyi al
      const { data: balanceData, error: balanceError } = await supabase
        .from('client_balances')
        .select('balance')
        .eq('client_id', clientData.id)
        .single();

      if (balanceData) {
        setClientBalance(Number(balanceData.balance) || 0);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
    }
  };

  const fetchLawyerServices = async (lawyerId: string, defaultPrice: number) => {
    try {
      const { data, error } = await supabase
        .from('lawyer_services')
        .select('service_name, price')
        .eq('lawyer_id', lawyerId)
        .eq('is_active', true);

      if (error) throw error;

      if (data && data.length > 0) {
        setLawyerServices(data.map(s => ({ name: s.service_name, price: s.price })));
      } else {
        // Default service if no custom services
        setLawyerServices([{ name: "Danışmanlık", price: defaultPrice }]);
      }
    } catch (error) {
      console.error('Error fetching lawyer services:', error);
      setLawyerServices([{ name: "Danışmanlık", price: defaultPrice }]);
    }
  };

  const fetchLawyers = async () => {
    try {
      const { data, error } = await supabase
        .from('lawyer_public_profiles')
        .select('*')
        .eq('status', 'available');

      if (error) throw error;

      const mockLawyers: Lawyer[] = [
        {
          id: 'mock-1',
          name: 'Av. Ayşe Yılmaz',
          specialization: 'Aile Hukuku',
          experience: 12,
          location: 'İstanbul',
          bar_association: 'İstanbul Barosu',
          university: 'İstanbul Üniversitesi Hukuk Fakültesi',
          completed_cases: 152,
          price: 2000,
          consultation_type: 'Online Görüşme',
          status: 'available',
          profile_image: '',
          bio: 'Aile hukuku alanında 12 yıllık deneyime sahip, başarılı dava geçmişi olan avukat.'
        },
        {
          id: 'mock-2',
          name: 'Av. Mehmet Kaya',
          specialization: 'Ceza Hukuku',
          experience: 8,
          location: 'Ankara',
          bar_association: 'Ankara Barosu',
          university: 'Ankara Üniversitesi Hukuk Fakültesi',
          completed_cases: 89,
          price: 1200,
          consultation_type: 'Yalnızca Ofiste',
          status: 'busy',
          profile_image: '',
          bio: 'Ceza hukuku ve bilişim suçları alanında uzman, 8 yıllık tecrübe.'
        },
        {
          id: 'mock-3',
          name: 'Av. Fatma Demir',
          specialization: 'Ticaret Hukuku',
          experience: 15,
          location: 'İzmir',
          bar_association: 'İzmir Barosu',
          university: 'Dokuz Eylül Üniversitesi Hukuk Fakültesi',
          completed_cases: 210,
          price: 3000,
          consultation_type: 'Her İkisi',
          status: 'available',
          profile_image: '',
          bio: 'Şirketler hukuku ve ticaret hukuku alanında 15 yıllık deneyim.'
        }
      ];

      setLawyers(data && data.length > 0 ? data : mockLawyers);
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast({
        title: "Hata",
        description: "Avukatlar yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableDates = async (lawyerId: string, month: Date) => {
    try {
      const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
      const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const { data, error } = await supabase
        .from('lawyer_availability')
        .select('date, is_available')
        .eq('lawyer_id', lawyerId)
        .eq('is_available', true)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'));

      if (error) throw error;

      const datesWithSlots = new Set<number>();
      data?.forEach(item => {
        const dateObj = new Date(item.date);
        datesWithSlots.add(dateObj.getDate());
      });

      const availableDatesArray: AvailableDate[] = Array.from(datesWithSlots).map(date => ({
        date,
        hasSlots: true
      }));

      setAvailableDates(availableDatesArray);
    } catch (error) {
      console.error('Error fetching available dates:', error);
    }
  };

  const fetchTimeSlots = async (lawyerId: string, date: Date) => {
    setLoadingSlots(true);
    try {
      const formattedDate = format(date, 'yyyy-MM-dd');

      const { data, error } = await supabase
        .from('lawyer_availability')
        .select('id, start_time, end_time, is_available')
        .eq('lawyer_id', lawyerId)
        .eq('date', formattedDate)
        .eq('is_available', true)
        .order('start_time');

      if (error) throw error;

      const slots: TimeSlot[] = (data || []).map(slot => ({
        time: slot.start_time.slice(0, 5),
        available: slot.is_available ?? true,
        id: slot.id
      }));

      setTimeSlots(slots);
    } catch (error) {
      console.error('Error fetching time slots:', error);
      setTimeSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const filterLawyers = () => {
    filterLawyersInternal();
  };

  const filterLawyersInternal = () => {
    let filtered = lawyers;

    if (searchTerm) {
      filtered = filtered.filter(lawyer =>
        lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lawyer.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSpecialization !== 'all') {
      // Filter by lawyers who have this specialization in their services
      const lawyerIdsWithSpec = [...new Set(
        allServicesData
          .filter(s => s.specialization === selectedSpecialization)
          .map(s => s.id)
      )];
      filtered = filtered.filter(lawyer => lawyerIdsWithSpec.includes(lawyer.id));
    }

    if (selectedSubService !== 'all') {
      // Filter by lawyers who have this specific sub-service
      const lawyerIdsWithSubService = [...new Set(
        allServicesData
          .filter(s => s.specialization === selectedSpecialization && s.subService === selectedSubService)
          .map(s => s.id)
      )];
      filtered = filtered.filter(lawyer => lawyerIdsWithSubService.includes(lawyer.id));
    }

    if (selectedLocation !== 'all') {
      filtered = filtered.filter(lawyer => lawyer.location === selectedLocation);
    }

    // Price range filter
    if (minPrice || maxPrice) {
      const min = minPrice ? parseInt(minPrice) : 0;
      const max = maxPrice ? parseInt(maxPrice) : Infinity;
      
      filtered = filtered.filter(lawyer => {
        const lawyerServicePrices = lawyerServicesMap[lawyer.id]?.map(s => s.price) || [lawyer.price];
        const minLawyerPrice = Math.min(...lawyerServicePrices);
        const maxLawyerPrice = Math.max(...lawyerServicePrices);
        
        // Check if any of the lawyer's prices fall within the range
        return minLawyerPrice <= max && maxLawyerPrice >= min;
      });
    }

    setFilteredLawyers(filtered);
  };

  const handleAppointmentClick = (lawyer: Lawyer) => {
    if (!user) {
      setShowLoginWarning(true);
      setTimeout(() => setShowLoginWarning(false), 5000);
      window.location.href = '/auth';
      return;
    }
    
    setSelectedLawyer(lawyer);
    setCurrentMonth(new Date());
    setAvailableDates([]);
    setTimeSlots([]);
    setShowScheduling(true);
  };

  const handleDateSelect = (date: Date) => {
    if (selectedLawyer) {
      fetchTimeSlots(selectedLawyer.id, date);
    }
  };

  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date);
    setTimeSlots([]);
  };

  const handleConfirmBooking = async (
    selectedDate: Date, 
    selectedTime: string, 
    selectedService: { name: string; price: number }, 
    notes: string,
    depositAmount: number
  ) => {
    if (!selectedLawyer || !user || !clientId) {
      toast({
        title: "Hata",
        description: "Müşteri bilgileri bulunamadı.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Find the time slot to get end time
      const selectedSlot = timeSlots.find(s => s.time === selectedTime);
      const endTimeHour = parseInt(selectedTime.split(':')[0]) + 1;
      const endTime = `${endTimeHour.toString().padStart(2, '0')}:${selectedTime.split(':')[1]}`;

      // Generate meeting link for online consultations
      const isOnline = selectedLawyer.consultation_type.includes('Online') || selectedLawyer.consultation_type === 'Her İkisi';
      const meetLink = isOnline ? generateMeetingUrl(generateRoomName(selectedLawyer.id, clientId)) : null;

      // Create appointment
      const { data: appointmentData, error: appointmentError } = await supabase
        .from('appointments')
        .insert({
          client_id: clientId,
          lawyer_id: selectedLawyer.id,
          appointment_date: format(selectedDate, 'yyyy-MM-dd'),
          start_time: selectedTime,
          end_time: endTime,
          consultation_type: selectedLawyer.consultation_type,
          price: selectedService.price,
          notes: `${selectedService.name}: ${notes}`,
          status: 'pending',
          payment_status: 'deposit_pending',
          meet_link: meetLink
        })
        .select('id')
        .single();

      if (appointmentError) throw appointmentError;

      // Depozito ödeme işlemi oluştur
      const { error: paymentError } = await supabase
        .from('payment_transactions')
        .insert({
          client_id: clientId,
          appointment_id: appointmentData.id,
          amount: depositAmount,
          transaction_type: 'deposit',
          status: 'completed',
          description: `${selectedLawyer.name} ile randevu depozitosu - ${selectedService.name}`,
          metadata: {
            lawyer_id: selectedLawyer.id,
            lawyer_name: selectedLawyer.name,
            service_name: selectedService.name,
            service_price: selectedService.price,
            appointment_date: format(selectedDate, 'yyyy-MM-dd'),
            appointment_time: selectedTime
          }
        });

      if (paymentError) throw paymentError;

      // Update availability if slot id exists
      if (selectedSlot?.id) {
        await supabase
          .from('lawyer_availability')
          .update({ is_available: false })
          .eq('id', selectedSlot.id);
      }

      // Bakiyeyi güncelle (UI için)
      setClientBalance(prev => prev + depositAmount);

      toast({
        title: "Başarılı",
        description: `Randevunuz oluşturuldu ve ${depositAmount.toLocaleString('tr-TR')} TL depozito bakiyenize eklendi. Avukat onayı bekleniyor.`,
      });

      setShowScheduling(false);
      setSelectedLawyer(null);
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu oluşturulurken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const getConsultationIcon = (type: string) => {
    if (type.includes('Online') || type === 'Her İkisi') {
      return <Video className="h-4 w-4" />;
    }
    return <Building2 className="h-4 w-4" />;
  };

  if (loading) {
  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 py-8 flex-1">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Avukat Ara
              </h1>
              <p className="text-lg text-muted-foreground">
                İhtiyacınıza uygun avukatı bulun ve randevu alın
              </p>
            </div>
            <SearchForm />
          </div>
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
  }

  return (
    <MeshGradientBackground className="min-h-screen">
      <div className="min-h-screen bg-transparent flex flex-col">
        <Header />
        <div className="container mx-auto px-4 py-8 flex-1">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Avukat Arama Sonuçları
          </h1>
          <p className="text-muted-foreground text-lg">
            Kriterlerinize uygun hukuk profesyonellerini keşfedin.
          </p>
        </div>

        {/* Search Filters */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-end flex-wrap">
            {/* Specialization Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Uzmanlık Alanı</label>
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger>
                  <SelectValue placeholder="Tümü" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="Hukuki Danışmanlık">Hukuki Danışmanlık</SelectItem>
                  <SelectItem value="Arabuluculuk">Arabuluculuk</SelectItem>
                  <SelectItem value="Uzlaştırma">Uzlaştırma</SelectItem>
                  {specializations.map(spec => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sub-Service Filter - only show when specialization selected */}
            {selectedSpecialization !== 'all' && availableSubServices.length > 0 && (
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-2 block">Alt Hizmet</label>
                <Select value={selectedSubService} onValueChange={setSelectedSubService}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tümü" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tümü</SelectItem>
                    {availableSubServices.map(sub => (
                      <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* City Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Şehir</label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue placeholder="Tümü" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  {cities.map(city => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Range Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Fiyat Aralığı (TL)</label>
              <div className="flex gap-2 items-center">
                <Input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  min="0"
                  className="w-full"
                />
                <span className="text-muted-foreground">-</span>
                <Input
                  type="number"
                  placeholder="3500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  min="0"
                  className="w-full placeholder:text-muted-foreground/50"
                />
              </div>
            </div>

            {/* Filter Button */}
            <div className="flex gap-2">
              <Button 
                onClick={filterLawyers}
                className="bg-primary hover:bg-primary/90 px-8"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filtrele
              </Button>
              {(minPrice || maxPrice || selectedSpecialization !== 'all' || selectedLocation !== 'all') && (
                <Button 
                  variant="outline"
                  onClick={() => {
                    setMinPrice('');
                    setMaxPrice('');
                    setSelectedSpecialization('all');
                    setSelectedLocation('all');
                    setSelectedSubService('all');
                  }}
                >
                  Temizle
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Lawyers Grid */}
        <div className="w-full">
          {filteredLawyers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">Arama kriterlerinize uygun avukat bulunamadı.</p>
                <Button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedSpecialization('all');
                    setSelectedLocation('all');
                    setSelectedSubService('all');
                    setMinPrice('');
                    setMaxPrice('');
                  }}
                  variant="outline"
                  className="mt-4"
                >
                  Filtreleri Temizle
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredLawyers.map((lawyer) => (
                <Card key={lawyer.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                  <CardContent className="p-6 space-y-4">
                    {/* Lawyer Header */}
                    <div className="flex items-start gap-4">
                      <Avatar className="w-16 h-16 border-2 border-primary/20 group-hover:border-primary/40 transition-colors">
                        <AvatarImage src={lawyer.profile_image} />
                        <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                          {lawyer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{lawyer.name}</h3>
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{lawyer.experience} Yıl Deneyim</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{lawyer.location}</span>
                        </div>
                        <Badge 
                          className={`mt-2 ${
                            lawyer.status === 'available' 
                              ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' 
                              : 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800'
                          }`}
                          variant="outline"
                        >
                          {lawyer.status === 'available' ? 'Müsait' : 'Yoğun'}
                        </Badge>
                      </div>
                    </div>

                    {/* Credentials */}
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <Scale className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">Kayıtlı Olduğu Baro</p>
                          <p className="text-sm text-muted-foreground truncate">{lawyer.bar_association}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <GraduationCap className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">Mezun Olduğu Üniversite</p>
                          <p className="text-sm text-muted-foreground line-clamp-1">{lawyer.university}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Star className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">Uzmanlık Alanları</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {lawyer.specialization}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sunulan Hizmetler */}
                    {lawyerServicesMap[lawyer.id] && lawyerServicesMap[lawyer.id].length > 0 && (
                      <div className="border-t pt-3">
                        <button
                          onClick={() => setExpandedLawyerId(expandedLawyerId === lawyer.id ? null : lawyer.id)}
                          className="flex items-center justify-between w-full text-sm font-medium hover:text-primary transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                            <span>Sunulan Hizmetler ({lawyerServicesMap[lawyer.id].length})</span>
                          </div>
                          {expandedLawyerId === lawyer.id ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                        
                        {expandedLawyerId === lawyer.id && (
                          <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                            {lawyerServicesMap[lawyer.id].map((service, idx) => (
                              <div 
                                key={idx} 
                                className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm"
                              >
                                <span className="text-muted-foreground flex-1 mr-2 line-clamp-1">
                                  {service.name}
                                </span>
                                <span className="font-semibold text-primary whitespace-nowrap">
                                  {service.price.toLocaleString('tr-TR')} TL
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Pricing & Consultation Type */}
                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-sm font-medium">Başlangıç Fiyatı</p>
                          <span className="text-xl font-bold text-primary">
                            {lawyerServicesMap[lawyer.id]?.length > 0
                              ? Math.min(...lawyerServicesMap[lawyer.id].map(s => s.price)).toLocaleString('tr-TR')
                              : lawyer.price.toLocaleString('tr-TR')
                            } TL
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium mb-1">Çalışma Modeli</p>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            {getConsultationIcon(lawyer.consultation_type)}
                            <span className="text-xs">{lawyer.consultation_type}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <Button 
                        onClick={() => handleAppointmentClick(lawyer)}
                        className="w-full"
                        disabled={lawyer.status !== 'available'}
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Randevu Al
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        
        {/* Login Warning */}
        {showLoginWarning && (
          <div className="fixed bottom-4 right-4 bg-primary text-primary-foreground p-4 rounded-lg shadow-lg z-50 max-w-sm animate-in slide-in-from-right">
            <p className="text-sm font-medium">
              Randevu alabilmek için müvekkil girişi yapmanız gerekiyor.
            </p>
          </div>
        )}

        {/* Scheduling Modal with New Appointment Scheduler */}
        {showScheduling && selectedLawyer && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-auto">
            <div className="w-full max-w-5xl my-8 relative">
              {/* Close button */}
              <button 
                onClick={() => {
                  setShowScheduling(false);
                  setSelectedLawyer(null);
                }}
                className="absolute -top-2 -right-2 z-10 bg-background rounded-full p-2 shadow-lg hover:bg-muted transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              
              <AppointmentScheduler
                lawyer={{
                  id: selectedLawyer.id,
                  name: selectedLawyer.name,
                  profile_image: selectedLawyer.profile_image,
                  specialization: selectedLawyer.specialization,
                  bar_association: selectedLawyer.bar_association,
                  university: selectedLawyer.university,
                  experience: selectedLawyer.experience,
                  location: selectedLawyer.location,
                  consultation_type: selectedLawyer.consultation_type,
                  price: selectedLawyer.price,
                  bio: selectedLawyer.bio,
                  status: selectedLawyer.status
                }}
                services={lawyerServices}
                availableDates={availableDates}
                timeSlots={timeSlots}
                currentMonth={currentMonth}
                isLoading={loadingSlots}
                clientBalance={clientBalance}
                onDateSelect={handleDateSelect}
                onMonthChange={handleMonthChange}
                onConfirmBooking={handleConfirmBooking}
                onClose={() => {
                  setShowScheduling(false);
                  setSelectedLawyer(null);
                }}
              />
            </div>
          </div>
        )}
        </div>
        <Footer />
      </div>
    </MeshGradientBackground>
  );
};

export default LawyerSearch;
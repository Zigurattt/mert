import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Info, Briefcase, Calculator, AlertCircle, Calendar, Check, Loader2, MapPin, GraduationCap, Scale, Building, Video, User, ChevronLeft, ChevronRight, Navigation, LogIn, Map as MapIcon, Download, Contact } from 'lucide-react';
import { downloadLawyerVCard, detectMobilePlatform, getRehberHint } from '@/lib/vcard';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PRICE_MODIFIERS, LEGAL_DISCLAIMER, CONSULTATION_FEES, COURT_BASE_FEES } from '@/constants/feeRules';
import { supabase } from '@/integrations/supabase/client';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isBefore, startOfDay, getDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import SaveLawyerButton from './SaveLawyerButton';
import { useTestMode } from '@/contexts/TestModeContext';
import { generateDemoLawyerServices, generateDemoAvailability, generateDemoLawyerProfile } from '@/utils/demoDataGenerator';

// Lazy load the map modal
const LocationMapModal = lazy(() => import('./LocationMapModal'));

interface LawyerService {
  id: string;
  service_name: string;
  description: string | null;
  price: number;
  duration: number | null;
  is_active: boolean;
}

interface LawyerInfo {
  id: string;
  name: string;
  location: string;
  bar_association: string;
  university: string;
  specialization: string;
  consultation_type: string;
  profile_image: string | null;
  experience: number;
  office_lat: number | null;
  office_lng: number | null;
}

interface AvailabilitySlot {
  date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

interface LawyerServiceDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lawyerName: string;
  lawyerId: string;
  consultationType: string;
  isMonetary: boolean | null;
  monetaryAmount: number;
  selectedModifierPercentages: Record<string, number>;
  extraPartyCount: number;
  clientImpactPercent: number;
  onRequestAppointment: (service: LawyerService, estimatedPrice: number, selectedDate?: string, servicePriceMin?: number, servicePriceMax?: number, consultationFee?: number) => void;
}

// AAÜT bazlı min-max faktör aralıkları
const FACTOR_RANGES: Record<string, { min: number; max: number }> = {
  'taraf_sayisi': { min: 0, max: 20 },
  'cografi_zorluk': { min: 0, max: 25 },
  'dosya_karmasikligi': { min: 0, max: 15 },
  'delil_tespit': { min: 0, max: 15 },
  'aciliyet': { min: 0, max: 15 },
  'yargi_sureci': { min: 0, max: 25 },
  'ekstra_surec': { min: 0, max: 20 },
};

// AAÜT asgari ücretler (hizmet türüne göre)
const AAUT_MIN_FEES: Record<string, number> = {
  'danışmanlık': CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT,
  'online': CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT,
  'yüz yüze': CONSULTATION_FEES.GIDILEN_YERDE_ILK_SAAT,
  'yazılı': CONSULTATION_FEES.YAZILI_GORUS_ILK_SAAT,
  'ceza soruşturma': COURT_BASE_FEES.CEZA_SORUSTURMA,
  'ceza': COURT_BASE_FEES.ASLIYE_CEZA,
  'ağır ceza': COURT_BASE_FEES.AGIR_CEZA,
  'boşanma': COURT_BASE_FEES.ASLIYE,
  'velayet': COURT_BASE_FEES.ASLIYE,
  'nafaka': COURT_BASE_FEES.ASLIYE,
  'iş': COURT_BASE_FEES.ASLIYE,
  'icra': COURT_BASE_FEES.ICRA_TAKIBI,
  'tüketici': COURT_BASE_FEES.TUKETICI,
};

const LawyerServiceDetailsModal: React.FC<LawyerServiceDetailsModalProps> = ({
  isOpen,
  onClose,
  lawyerName,
  lawyerId,
  consultationType,
  isMonetary,
  monetaryAmount,
  selectedModifierPercentages,
  extraPartyCount,
  clientImpactPercent,
  onRequestAppointment,
}) => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [services, setServices] = useState<LawyerService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [lawyerInfo, setLawyerInfo] = useState<LawyerInfo | null>(null);
  const [lawyerSpecializations, setLawyerSpecializations] = useState<string[]>([]);
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [step, setStep] = useState<'services' | 'calendar'>('services');
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [vcardSummary, setVcardSummary] = useState<{
    fileName: string;
    included: string[];
    missing: string[];
    error?: boolean;
  } | null>(null);

  const handleVCardDownload = async () => {
    if (!lawyerInfo) return;
    try {
      const result = await downloadLawyerVCard({
        name: lawyerInfo.name,
        title: 'Avukat',
        organization: lawyerInfo.bar_association,
        addressFull: lawyerInfo.location,
        photoUrl: lawyerInfo.profile_image,
        note: lawyerInfo.specialization,
      });
      const hint = getRehberHint(detectMobilePlatform());
      setVcardSummary({
        fileName: result.fileName,
        included: result.includedFields,
        missing: result.missingFields,
      });
      toast({
        title: 'vCard indirildi',
        description: hint,
      });
    } catch {
      setVcardSummary({ fileName: '', included: [], missing: [], error: true });
      toast({
        title: 'vCard indirilemedi',
        description: 'Lütfen tekrar deneyin.',
        variant: 'destructive',
      });
    }
  };

  // Check if user is logged in - show warning toast and redirect if not
  useEffect(() => {
    if (isOpen && !user) {
      toast({
        title: "Giriş Yapmalısınız",
        description: "Hizmet detaylarını görüntülemek için lütfen giriş yapın.",
        variant: "destructive",
      });
      onClose();
      setTimeout(() => {
        navigate('/auth', { state: { returnUrl: '/avukat-ara' } });
      }, 500);
    }
  }, [isOpen, user, onClose, navigate, toast]);

  // Fetch lawyer data
  useEffect(() => {
    const fetchData = async () => {
      if (!isOpen || !lawyerId || !user) return;
      
      setLoading(true);
      setStep('services');
      setSelectedService(null);
      setSelectedDate(null);

      const isDemo = isTestMode && lawyerId.startsWith('demo-');

      if (isDemo) {
        // Generate demo data
        const demoServices = generateDemoLawyerServices(lawyerId);
        const demoProfile = generateDemoLawyerProfile(lawyerId);
        const demoAvail = generateDemoAvailability(lawyerId);

        setServices(demoServices);
        setLawyerInfo({
          id: demoProfile.id,
          name: demoProfile.name,
          location: demoProfile.location,
          bar_association: demoProfile.barAssociation,
          university: demoProfile.university,
          specialization: demoProfile.specialization,
          consultation_type: demoProfile.consultationType,
          profile_image: null,
          experience: demoProfile.experience,
          office_lat: null,
          office_lng: null,
        });
        setAvailability(demoAvail);

        const specs = new Set<string>();
        demoProfile.specialization.split(',').forEach((s: string) => specs.add(s.trim()));
        demoServices.forEach(service => {
          const name = service.service_name.toLowerCase();
          if (name.includes('ceza')) specs.add('Ceza Hukuku');
          if (name.includes('medeni') || name.includes('aile') || name.includes('boşanma')) specs.add('Medeni Hukuk');
          if (name.includes('iş') || name.includes('işçi')) specs.add('İş Hukuku');
          if (name.includes('danışmanlık')) specs.add('Hukuki Danışmanlık');
        });
        setLawyerSpecializations(Array.from(specs));
        setLoading(false);
        return;
      }
      
      // Fetch services
      const { data: servicesData } = await supabase
        .from('lawyer_services')
        .select('*')
        .eq('lawyer_id', lawyerId)
        .eq('is_active', true)
        .order('price', { ascending: true });

      // Fetch lawyer info
      const { data: lawyerData } = await supabase
        .from('lawyers')
        .select('id, name, location, bar_association, university, specialization, consultation_type, profile_image, experience, office_lat, office_lng')
        .eq('id', lawyerId)
        .single();

      // Fetch availability (3 months)
      const startDate = format(new Date(), 'yyyy-MM-dd');
      const endDate = format(addMonths(new Date(), 3), 'yyyy-MM-dd');
      
      const { data: availabilityData } = await supabase
        .from('lawyer_availability')
        .select('date, start_time, end_time, is_available')
        .eq('lawyer_id', lawyerId)
        .eq('is_available', true)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true });

      if (servicesData) {
        setServices(servicesData);
        
        // Extract specializations
        const specs = new Set<string>();
        if (lawyerData?.specialization) {
          lawyerData.specialization.split(',').forEach((s: string) => specs.add(s.trim()));
        }
        servicesData.forEach(service => {
          const name = service.service_name.toLowerCase();
          if (name.includes('ceza')) specs.add('Ceza Hukuku');
          if (name.includes('medeni') || name.includes('aile') || name.includes('boşanma')) specs.add('Medeni Hukuk');
          if (name.includes('iş') || name.includes('işçi')) specs.add('İş Hukuku');
          if (name.includes('danışmanlık')) specs.add('Hukuki Danışmanlık');
        });
        setLawyerSpecializations(Array.from(specs));
      }

      if (lawyerData) {
        setLawyerInfo(lawyerData);
      }

      if (availabilityData) {
        setAvailability(availabilityData);
      }

      setLoading(false);
    };

    fetchData();
  }, [isOpen, lawyerId, user, isTestMode]);

  // Filter services
  const filteredServices = selectedSpecialization === 'all' 
    ? services 
    : services.filter(service => {
        const name = service.service_name.toLowerCase();
        const spec = selectedSpecialization.toLowerCase();
        if (spec.includes('ceza')) return name.includes('ceza');
        if (spec.includes('medeni')) return name.includes('medeni') || name.includes('aile') || name.includes('boşanma');
        if (spec.includes('iş')) return name.includes('iş');
        if (spec.includes('danışmanlık')) return name.includes('danışmanlık');
        return true;
      });

  // Get AAÜT minimum for a service
  const getAAUTMinimum = (serviceName: string): number => {
    const name = serviceName.toLowerCase();
    for (const [key, value] of Object.entries(AAUT_MIN_FEES)) {
      if (name.includes(key)) return value;
    }
    return CONSULTATION_FEES.BURODA_SOZLU_ILK_SAAT;
  };

  // TBB Reklam Yasağı (Madde 7) uyumu — Faz 1:
  // Müvekkile gösterilen "fiyat" yalnızca TBB AAÜT 2026 asgari değeridir.
  // Avukatın özel referans fiyatı (service.price) müvekkile yansıtılmaz;
  // gerçek ücret avukat-müvekkil arasında özel görüşmede belirlenir.
  const calculateServicePriceRange = (service: LawyerService): { minPrice: number; maxPrice: number } => {
    const aautMin = getAAUTMinimum(service.service_name);
    const basePrice = aautMin;

    let maxModifier = 0;
    Object.values(FACTOR_RANGES).forEach(range => {
      maxModifier += range.max;
    });

    const maxPrice = Math.round(basePrice * (1 + maxModifier / 100));

    return { minPrice: basePrice, maxPrice };
  };

  // Calculate estimated price (AAÜT temelli — sadece referans)
  const calculateEstimatedPrice = (service: LawyerService): number => {
    const aautMin = getAAUTMinimum(service.service_name);
    const basePrice = aautMin;
    
    let totalModifier = 0;
    Object.entries(selectedModifierPercentages).forEach(([_, val]) => {
      if (val > 0) totalModifier += val;
    });
    
    if (clientImpactPercent > 0) {
      totalModifier += clientImpactPercent;
    }

    return Math.round(basePrice * (1 + totalModifier / 100));
  };

  const getTotalModifierPercent = (): number => {
    let total = 0;
    Object.values(selectedModifierPercentages).forEach(val => {
      if (val > 0) total += val;
    });
    if (clientImpactPercent > 0) {
      total += clientImpactPercent;
    }
    return total;
  };

  const totalModifierPercent = getTotalModifierPercent();
  const hasSelectedModifiers = totalModifierPercent > 0;

  // Calendar helpers
  const getDaysInMonth = () => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  };

  const isDateAvailable = (date: Date): boolean => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return availability.some(slot => slot.date === dateStr && slot.is_available);
  };

  const handleDateSelect = (date: Date) => {
    if (isBefore(date, startOfDay(new Date()))) return;
    if (!isDateAvailable(date)) return;
    setSelectedDate(format(date, 'yyyy-MM-dd'));
  };

  const handleContinueToCalendar = () => {
    if (selectedService) {
      setStep('calendar');
    }
  };

  const handleRequestAppointment = () => {
    const service = services.find(s => s.id === selectedService);
    if (service) {
      const estimatedPrice = calculateEstimatedPrice(service);
      const { minPrice, maxPrice } = calculateServicePriceRange(service);
      const consultationFee = 500;
      onRequestAppointment(service, estimatedPrice, selectedDate || undefined, minPrice, maxPrice, consultationFee);
    }
  };

  const selectedServiceData = services.find(s => s.id === selectedService);
  const days = getDaysInMonth();
  const firstDayOfWeek = getDay(startOfMonth(currentMonth));

  // If user is not logged in, don't render the modal
  if (!user) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-5xl max-h-[85vh] md:max-h-[90vh] overflow-hidden p-0 rounded-xl md:rounded-lg max-md:!overflow-y-auto max-md:!p-0">
        <TooltipProvider>
          <div className="flex flex-col lg:flex-row h-full max-h-[85vh] md:max-h-[90vh] max-md:max-h-[unset] max-md:h-auto">
            {/* Left Sidebar - Lawyer Info - NOT scrollable */}
            <div className="w-full lg:w-72 xl:w-80 bg-muted/30 p-3 md:p-6 border-b lg:border-b-0 lg:border-r flex-shrink-0 overflow-hidden">
              {lawyerInfo && (
                <div className="space-y-2.5 md:space-y-5">
                  {/* Lawyer Header with Verified Badge */}
                  <div className="flex items-center gap-2 md:gap-4">
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 md:w-16 md:h-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden ring-2 ring-primary/20">
                        {lawyerInfo.profile_image ? (
                          <img src={lawyerInfo.profile_image} alt={lawyerInfo.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="h-5 w-5 md:h-8 md:w-8 text-primary" />
                        )}
                      </div>
                      {/* Verified Badge */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="absolute -end-0.5 -top-0.5 md:-end-1 md:-top-1 cursor-pointer">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                              className="md:w-[18px] md:h-[18px]"
                            >
                              <path
                                className="fill-foreground"
                                d="M3.046 8.277A4.402 4.402 0 0 1 8.303 3.03a4.4 4.4 0 0 1 7.411 0 4.397 4.397 0 0 1 5.19 3.068c.207.713.23 1.466.067 2.19a4.4 4.4 0 0 1 0 7.415 4.403 4.403 0 0 1-3.06 5.187 4.398 4.398 0 0 1-2.186.072 4.398 4.398 0 0 1-7.422 0 4.398 4.398 0 0 1-5.257-5.248 4.4 4.4 0 0 1 0-7.437Z"
                              />
                              <path
                                className="fill-background"
                                d="M4.674 8.954a3.602 3.602 0 0 1 4.301-4.293 3.6 3.6 0 0 1 6.064 0 3.598 3.598 0 0 1 4.3 4.302 3.6 3.6 0 0 1 0 6.067 3.6 3.6 0 0 1-4.29 4.302 3.6 3.6 0 0 1-6.074 0 3.598 3.598 0 0 1-4.3-4.293 3.6 3.6 0 0 1 0-6.085Z"
                              />
                              <path
                                className="fill-foreground"
                                d="M15.707 9.293a1 1 0 0 1 0 1.414l-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 1 1 1.414-1.414L11 12.586l3.293-3.293a1 1 0 0 1 1.414 0Z"
                              />
                            </svg>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-center">
                          <p>Bu avukatın baro sicili ve hukuk fakültesi mezuniyeti doğrulanmıştır.</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm md:text-lg truncate">{lawyerInfo.name}</h3>
                        <SaveLawyerButton lawyerId={lawyerId} size="sm" />
                      </div>
                      <p className="text-[10px] md:text-sm text-muted-foreground mt-0.5">{lawyerInfo.experience} Yıl Deneyim</p>
                    </div>
                  </div>

                  {/* vCard download — kartvizit görünümünde */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleVCardDownload}
                    title="Avukatın kişi kartını rehbere ekle"
                    className="w-full justify-start gap-2 h-auto py-2 px-3 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent hover:from-primary/10 hover:border-primary/40 transition-all"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 flex-shrink-0">
                      <Contact className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex flex-col items-start text-left min-w-0">
                      <span className="text-[11px] md:text-xs font-semibold text-foreground leading-tight">
                        vCard bilgilerini indirin
                      </span>
                      <span className="text-[9px] md:text-[10px] text-muted-foreground leading-tight">
                        Telefon rehberine ekle (.vcf)
                      </span>
                    </div>
                  </Button>

                  {/* Lawyer Details - Very Compact on mobile */}
                  <div className="grid grid-cols-2 md:grid-cols-1 gap-2 md:gap-4 text-[10px] md:text-sm">
                    {/* Location with Map Button */}
                    <div className="flex items-start gap-1.5 md:gap-2">
                      <MapPin className="h-3 w-3 md:h-4 md:w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[10px] md:text-sm">Konum</p>
                        {lawyerInfo.office_lat && lawyerInfo.office_lng ? (
                          <button
                            onClick={() => setIsMapOpen(true)}
                            className="group flex items-center gap-1 text-foreground underline underline-offset-2 decoration-muted-foreground/50 hover:decoration-foreground cursor-pointer text-left truncate text-[10px] md:text-sm transition-colors"
                          >
                            <span className="truncate">{lawyerInfo.location}</span>
                            <span className="inline-flex flex-shrink-0 animate-[pulse-scale_3s_ease-out_infinite]">
                              <MapIcon className="h-3 w-3 md:h-4 md:w-4 text-foreground transition-all duration-200 group-hover:scale-125 group-hover:text-primary" />
                            </span>
                          </button>
                        ) : (
                          <span className="text-muted-foreground truncate block text-[10px] md:text-sm">{lawyerInfo.location}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 md:gap-2">
                      <Building className="h-3 w-3 md:h-4 md:w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-[10px] md:text-sm">Kayıtlı Baro</p>
                        <p className="text-muted-foreground truncate text-[10px] md:text-sm">{lawyerInfo.bar_association}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-1.5 md:gap-2">
                      <GraduationCap className="h-3 w-3 md:h-4 md:w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-[10px] md:text-sm">Üniversite</p>
                        <p className="text-muted-foreground truncate text-[10px] md:text-sm">{lawyerInfo.university}</p>
                      </div>
                    </div>

                    {/* Consultation Type */}
                    <div className="flex items-start gap-1.5 md:gap-2">
                      <Video className="h-3 w-3 md:h-4 md:w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-[10px] md:text-sm">Çalışma</p>
                        <Badge 
                          variant={lawyerInfo.consultation_type?.toLowerCase().includes('online') ? 'default' : 'outline'} 
                          className={`text-[9px] md:text-xs py-0 px-1 md:py-0.5 md:px-2 ${
                            lawyerInfo.consultation_type?.toLowerCase().includes('online') 
                              ? 'bg-primary text-primary-foreground font-semibold' 
                              : ''
                          }`}
                        >
                          {lawyerInfo.consultation_type?.toLowerCase().includes('online') 
                            ? 'Online' 
                            : lawyerInfo.consultation_type}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Specializations - Full width on mobile */}
                  <div className="flex items-start gap-1.5 md:gap-2 md:hidden">
                    <Scale className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[10px] mb-1">Uzmanlık</p>
                      <div className="flex flex-wrap gap-0.5">
                        {lawyerSpecializations.slice(0, 3).map((spec) => (
                          <Badge 
                            key={spec} 
                            variant="secondary" 
                            className="text-[8px] py-0 px-1"
                          >
                            {spec}
                          </Badge>
                        ))}
                        {lawyerSpecializations.length > 3 && (
                          <Badge variant="outline" className="text-[8px] py-0 px-1">
                            +{lawyerSpecializations.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Desktop Specializations */}
                  <div className="hidden md:flex items-start gap-2">
                    <Scale className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium mb-1.5">Uzmanlık Alanları</p>
                      <div className="flex flex-wrap gap-1">
                        {lawyerSpecializations.map((spec) => (
                          <Badge 
                            key={spec} 
                            variant="secondary" 
                            className="text-xs py-1 px-2"
                          >
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Content */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="p-3 md:p-6 border-b flex-shrink-0">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-sm md:text-lg">
                    <Briefcase className="h-3.5 w-3.5 md:h-5 md:w-5 text-primary" />
                    {step === 'services'
                      ? 'Çalışma Alanları ve 2026 AAÜT Yasal Asgari Ücret Bilgilendirmesi'
                      : 'Dava Ön Değerlendirme — Tarih Seçimi'}
                  </DialogTitle>
                  <DialogDescription className="text-[10px] md:text-sm">
                    {step === 'services'
                      ? 'Davaya konu olan dosya türünü seçin. Gösterilen tutarlar TBB tarafından belirlenen yasal asgari sınırdır; avukatın belirlediği fiyat değildir.'
                      : 'Uygun bir tarih seçin'}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <ScrollArea className="flex-1 p-3 md:p-6">
                {step === 'services' ? (
                  <div className="space-y-3 md:space-y-6">
                    {/* Services Filter */}
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-xs md:text-base flex items-center gap-1.5 md:gap-2">
                        <Calculator className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary" />
                        <span className="hidden sm:inline">2026 TBB AAÜT Yasal Asgari Tarifesi</span>
                        <span className="sm:hidden">AAÜT 2026 Tarifesi</span>
                      </h3>
                      
                      {lawyerSpecializations.length > 0 && (
                        <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                          <SelectTrigger className="w-[120px] md:w-[180px] h-8 md:h-9 bg-background text-[10px] md:text-sm">
                            <SelectValue placeholder="Filtrele" />
                          </SelectTrigger>
                          <SelectContent className="bg-background z-50">
                            <SelectItem value="all" className="text-xs md:text-sm">Tümü</SelectItem>
                            {lawyerSpecializations.map((spec) => (
                              <SelectItem key={spec} value={spec} className="text-xs md:text-sm">{spec}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    {/* Services List */}
                    {loading ? (
                      <div className="flex items-center justify-center py-6">
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        <span className="ml-2 text-muted-foreground text-xs md:text-sm">Yükleniyor...</span>
                      </div>
                    ) : filteredServices.length === 0 ? (
                      <div className="p-3 text-center text-muted-foreground bg-muted/30 rounded-lg text-xs md:text-sm">
                        {selectedSpecialization === 'all' 
                          ? 'Bu avukat henüz hizmet tanımlamamış.'
                          : 'Bu alanda hizmet bulunamadı.'}
                      </div>
                    ) : (
                      <RadioGroup 
                        value={selectedService || ''} 
                        onValueChange={setSelectedService}
                        className="space-y-2 md:space-y-3"
                      >
                        {filteredServices.map((service) => {
                          const { minPrice, maxPrice } = calculateServicePriceRange(service);
                          const estimatedPrice = calculateEstimatedPrice(service);
                          const isSelected = selectedService === service.id;

                          return (
                            <div 
                              key={service.id} 
                              className={`p-2.5 md:p-4 border rounded-lg bg-card space-y-1.5 md:space-y-3 cursor-pointer transition-all ${
                                isSelected ? 'border-primary ring-2 ring-primary/20' : 'hover:border-primary/50'
                              }`}
                              onClick={() => setSelectedService(service.id)}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 min-w-0">
                                  <div className="mt-0.5 flex-shrink-0">
                                    <RadioGroupItem 
                                      value={service.id} 
                                      id={service.id}
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <Label htmlFor={service.id} className="font-medium text-xs md:text-base cursor-pointer line-clamp-2">
                                      {service.service_name}
                                    </Label>
                                    {service.description && (
                                      <p className="text-[10px] md:text-sm text-muted-foreground mt-0.5 line-clamp-1 md:line-clamp-2">{service.description}</p>
                                    )}
                                  </div>
                                </div>
                                {isSelected && (
                                  <Badge className="bg-primary text-primary-foreground flex-shrink-0 text-[9px] md:text-xs py-0 px-1.5 md:py-0.5 md:px-2">
                                    <Check className="h-2.5 w-2.5 md:h-3 md:w-3 mr-0.5" />
                                    Seçili
                                  </Badge>
                                )}
                              </div>

                              <div className="rounded-md md:rounded-lg border border-primary/30 bg-primary/5 p-2 md:p-3 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] md:text-sm font-bold text-foreground leading-tight">
                                    2026 TBB AAÜT Yasal Asgari Alt Sınırı
                                  </span>
                                  <span className="font-bold text-primary text-sm md:text-lg whitespace-nowrap">
                                    {minPrice.toLocaleString('tr-TR')} TL
                                  </span>
                                </div>
                                <p className="text-[9px] md:text-[11px] text-muted-foreground leading-snug">
                                  Bu fiyat avukatın belirlediği fiyat değil; devletin ve baronun belirlediği, altında iş almanın yasak olduğu yasal sınırdır.
                                </p>
                              </div>

                              {hasSelectedModifiers && (
                                <div className="flex items-center justify-between p-1.5 md:p-3 bg-muted/40 border border-border/50 rounded-md md:rounded-lg">
                                  <div className="flex items-center gap-1">
                                    <span className="text-[10px] md:text-sm font-medium text-foreground">AAÜT Faktör Sonrası Asgari</span>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <Info className="h-2.5 w-2.5 md:h-3 md:w-3 text-muted-foreground" />
                                      </TooltipTrigger>
                                      <TooltipContent className="max-w-xs">
                                        <p>2026 AAÜT'ye göre seçtiğiniz faktörler uygulandığında asgari ücret (+%{totalModifierPercent}). Gerçek ücret avukat ile özel görüşmede kararlaştırılır.</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  </div>
                                  <span className="font-semibold text-foreground text-xs md:text-base">
                                    {estimatedPrice.toLocaleString('tr-TR')} TL+
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </RadioGroup>
                    )}

                    {/* Mahsup Hakkı bilgilendirmesi */}
                    <div className="p-2 md:p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                      <p className="text-[10px] md:text-sm flex items-start gap-1.5 md:gap-2">
                        <Info className="h-3 w-3 md:h-4 md:w-4 mt-0.5 flex-shrink-0 text-emerald-600" />
                        <span className="leading-tight">
                          <strong>Mahsup Hakkı:</strong> Ön değerlendirme görüşmesi için ödenen yasal asgari ücret (4.000 TL),
                          tarafların dava açma konusunda anlaşması durumunda toplam vekâlet ücretinden{" "}
                          <strong>mahsup edilebilir</strong> (1136 sayılı Avukatlık Kanunu m.164). "Param yanmaz."
                        </span>
                      </p>
                    </div>

                    {/* Genişletilmiş Yasal Güvence Metni */}
                    <div className="p-2 md:p-4 bg-charcoal/10 border border-charcoal/30 rounded-lg">
                      <p className="text-[10px] md:text-xs flex items-start gap-1.5 md:gap-2">
                        <Info className="h-3 w-3 md:h-4 md:w-4 mt-0.5 flex-shrink-0 text-charcoal" />
                        <span className="leading-relaxed">
                          <strong>Önemli Bilgilendirme:</strong> Bu platform, 1136 sayılı Avukatlık Kanunu m.48 uyarınca bir aracılık veya iş getirme sitesi değildir.
                          Gösterilen tutarlar Türkiye Barolar Birliği tarafından Resmi Gazete'de yayımlanan 2025-2026 Avukatlık Asgari Ücret Tarifesi (AAÜT)
                          referans rakamlarıdır. Nihai vekâlet ücreti, işin karmaşıklığına göre avukat ve müvekkil arasında asgari tutarın altında kalmamak
                          kaydıyla serbestçe kararlaştırılır. Platform, ödemelerden komisyon almaz; yalnızca teknik altyapı ve süreç yönetim yazılımı sağlar.
                        </span>
                      </p>
                    </div>

                    {/* Continue Button or Select Service Message */}
                    {selectedService ? (
                      <Button onClick={handleContinueToCalendar} className="w-full gap-2 h-10 md:h-11" size="lg">
                        <Calendar className="h-4 w-4 md:h-5 md:w-5" />
                        Dava Ön Değerlendirme Randevusu Al
                      </Button>
                    ) : (
                      <div className="p-3 md:p-4 bg-muted/50 border border-dashed border-muted-foreground/30 rounded-lg text-center">
                        <p className="text-xs md:text-sm text-muted-foreground font-medium">
                          Devam etmek için yukarıdan bir dosya türü seçiniz
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 md:space-y-6">
                    {/* Back Button */}
                    <Button variant="ghost" onClick={() => setStep('services')} className="gap-1.5 text-xs md:text-sm h-8 md:h-9 px-2 md:px-3">
                      <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
                      Geri
                    </Button>

                    {/* Selected Service Summary */}
                    {selectedServiceData && (
                      <div className="p-2 md:p-4 bg-primary/5 border border-primary/20 rounded-lg">
                        <p className="text-[10px] md:text-sm font-medium">Seçilen Hizmet:</p>
                        <p className="text-xs md:text-lg font-semibold text-primary line-clamp-1">{selectedServiceData.service_name}</p>
                        <p className="text-[10px] md:text-sm text-muted-foreground">
                          AAÜT 2026 asgari: {calculateEstimatedPrice(selectedServiceData).toLocaleString('tr-TR')} TL+ · Gerçek ücret ön görüşmede belirlenir
                        </p>
                      </div>
                    )}

                    {/* Calendar */}
                    <div className="border rounded-lg p-2 md:p-4">
                      <div className="flex items-center justify-between mb-2 md:mb-4">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
                          disabled={isSameMonth(currentMonth, new Date())}
                          className="h-7 w-7 md:h-8 md:w-8 p-0"
                        >
                          <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
                        </Button>
                        <h4 className="font-semibold text-xs md:text-base">
                          {format(currentMonth, 'MMMM yyyy', { locale: tr })}
                        </h4>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                          disabled={isSameMonth(currentMonth, addMonths(new Date(), 3))}
                          className="h-7 w-7 md:h-8 md:w-8 p-0"
                        >
                          <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4" />
                        </Button>
                      </div>

                      {/* Day Headers */}
                      <div className="grid grid-cols-7 gap-0.5 md:gap-1 mb-1 md:mb-2">
                        {['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'].map((day) => (
                          <div key={day} className="text-center text-[9px] md:text-xs font-medium text-muted-foreground py-0.5 md:py-2">
                            {day}
                          </div>
                        ))}
                      </div>

                      {/* Calendar Grid */}
                      <div className="grid grid-cols-7 gap-0.5 md:gap-1">
                        {/* Empty cells for days before first day of month */}
                        {Array.from({ length: firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1 }).map((_, i) => (
                          <div key={`empty-${i}`} className="h-7 md:h-10" />
                        ))}
                        
                        {days.map((day) => {
                          const dateStr = format(day, 'yyyy-MM-dd');
                          const isAvailable = isDateAvailable(day);
                          const isPast = isBefore(day, startOfDay(new Date()));
                          const isSelected = selectedDate === dateStr;

                          return (
                            <button
                              key={dateStr}
                              onClick={() => handleDateSelect(day)}
                              disabled={isPast || !isAvailable}
                              className={`h-7 md:h-10 rounded-md text-[10px] md:text-sm font-medium transition-colors ${
                                isSelected
                                  ? 'bg-primary text-primary-foreground'
                                  : isAvailable && !isPast
                                  ? 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300'
                                  : 'text-muted-foreground cursor-not-allowed'
                              } ${isToday(day) ? 'ring-1 md:ring-2 ring-primary/50' : ''}`}
                            >
                              {format(day, 'd')}
                            </button>
                          );
                        })}
                      </div>

                      {/* Legend */}
                      <div className="flex items-center gap-2 md:gap-4 mt-2 md:mt-4 text-[9px] md:text-xs">
                        <div className="flex items-center gap-0.5 md:gap-1">
                          <div className="w-2.5 h-2.5 md:w-4 md:h-4 rounded bg-green-100 dark:bg-green-900/30" />
                          <span>Müsait</span>
                        </div>
                        <div className="flex items-center gap-0.5 md:gap-1">
                          <div className="w-2.5 h-2.5 md:w-4 md:h-4 rounded bg-muted" />
                          <span>Dolu</span>
                        </div>
                      </div>
                    </div>

                    {/* Request Appointment Button */}
                    {selectedDate && (
                      <div className="space-y-2 md:space-y-4">
                        <div className="p-1.5 md:p-3 bg-muted/50 rounded-lg text-center">
                          <p className="text-[10px] md:text-sm text-muted-foreground">Seçilen Tarih:</p>
                          <p className="font-semibold text-xs md:text-base">{format(new Date(selectedDate), 'd MMMM yyyy, EEEE', { locale: tr })}</p>
                        </div>
                        
                        <Button onClick={handleRequestAppointment} className="w-full gap-2 h-10 md:h-11" size="lg">
                          <Calendar className="h-4 w-4 md:h-5 md:w-5" />
                          <span className="text-xs md:text-sm">Randevu Talep Et</span>
                        </Button>
                        
                        <p className="text-[9px] md:text-xs text-center text-muted-foreground leading-tight">
                          Randevunuz taslak olarak kaydedilecek ve ön görüşme bedeli ödemeniz istenecektir.
                        </p>
                      </div>
                    )}

                    {/* Legal Disclaimer */}
                    <div className="text-[10px] md:text-xs text-muted-foreground p-2 md:p-3 bg-muted/30 rounded-lg">
                      <AlertCircle className="h-3 w-3 inline mr-1" />
                      {LEGAL_DISCLAIMER}
                    </div>
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </TooltipProvider>

        {/* Location Map Modal */}
        {lawyerInfo?.office_lat && lawyerInfo?.office_lng && (
          <Suspense fallback={null}>
            <LocationMapModal
              isOpen={isMapOpen}
              onClose={() => setIsMapOpen(false)}
              lawyerName={lawyerInfo.name}
              officeLat={lawyerInfo.office_lat}
              officeLng={lawyerInfo.office_lng}
              addressText={lawyerInfo.location}
            />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default LawyerServiceDetailsModal;

import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconTabs, IconTabsList, IconTabsContent, type TabItem } from '@/components/ui/icon-tabs';
import SavedLawyersPanel from '@/components/SavedLawyersPanel';
import { VerifiedAvatar } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Star, MapPin, User, Calendar, Filter, GraduationCap, Scale, Clock, Video, Building2, ChevronDown, ChevronUp, Briefcase, Info, Calculator, HelpCircle, AlertCircle, FileQuestion, ShieldCheck, Navigation } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import SearchForm from '@/components/SearchForm';
import LanguageFilter from '@/components/LanguageFilter';
import { AppointmentScheduler, type LawyerProfile, DEPOSIT_AMOUNT } from '@/components/ui/appointment-scheduler';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useCaseRealtime } from '@/hooks/useCaseRealtime';
import { PROVINCE_LIST } from '@/constants/turkishLocations';
import { generateRoomName, generateMeetingUrl } from '@/utils/generateMeetingLink';
import { PRICE_MODIFIERS, STAGE_FEES, CASE_STAGES, LEGAL_DISCLAIMER, RANDOM_ORDER_DISCLAIMER, ADVISORY_TEXT, CASE_STAGE_DESCRIPTIONS, MODIFIER_PERCENTAGE_OPTIONS, calculateNispiFee, calculateFinalPrice, generatePriceExplanation } from '@/constants/feeRules';
import { LEGAL_SERVICES, getServicesBySpecialization, SPECIALIZATION_LIST } from '@/constants/legalServices';
import { getQuestionsForSpecialization, AAUT_SPECIALIZATION_NOTES } from '@/constants/clientQuestions';
import ClientQuestionsForm from '@/components/ClientQuestionsForm';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";

// Lazy load LocationMapModal
const LocationMapModal = lazy(() => import('@/components/LocationMapModal'));
import LawyerServiceDetailsModal from '@/components/LawyerServiceDetailsModal';
import SaveLawyerButton from '@/components/SaveLawyerButton';
import ConsultationFeePopup from '@/components/ConsultationFeePopup';
import { format as formatDate } from 'date-fns';
import { tr } from 'date-fns/locale';

interface SelectedServiceInfo {
  service: {
    id: string;
    service_name: string;
    description: string | null;
    price: number;
    duration: number | null;
    is_active: boolean;
  };
  estimatedPrice: number;
  servicePriceMin: number;
  servicePriceMax: number;
  consultationFee: number;
  lawyer: Lawyer;
  selectedDate?: string;
}

interface Lawyer {
  id: string;
  name: string;
  slug?: string | null;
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
  // Location map fields
  work_mode?: 'office' | 'online' | 'hybrid';
  address_city?: string;
  address_district?: string;
  address_street?: string;
  address_road?: string;
  building_no?: string;
  apartment_no?: string;
  address_full?: string;
  office_lat?: number;
  office_lng?: number;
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
  lawyerId: string;
  specialization: string;
  subService: string;
  price: number;
  feeType: string;
  baseFee: number;
  modifiers: string[];
  description?: string;
}

// Price Explanation Component
const PriceExplanationDialog: React.FC<{
  service: LawyerServiceItem;
  isMonetary: boolean;
  monetaryAmount: number;
  selectedModifiers: string[];
}> = ({
  service,
  isMonetary,
  monetaryAmount,
  selectedModifiers
}) => {
  const basePrice = service.baseFee;
  const isNispi = service.feeType === 'NISPI' || service.feeType === 'MAKTU_OR_NISPI' && isMonetary;
  const nispiCalculated = isNispi && monetaryAmount > 0 ? calculateNispiFee(monetaryAmount) : 0;
  const effectiveBase = isNispi ? Math.max(basePrice, nispiCalculated) : basePrice;

  // Calculate modifier totals
  let modifierTotal = 0;
  const modifierBreakdown: {
    label: string;
    rate: number;
    amount: number;
  }[] = [];
  selectedModifiers.forEach(modId => {
    const mod = Object.values(PRICE_MODIFIERS).find(m => m.id === modId);
    if (mod) {
      const rate = mod.rate;
      const amount = Math.round(effectiveBase * rate);
      modifierTotal += amount;
      modifierBreakdown.push({
        label: mod.label,
        rate: rate * 100,
        amount
      });
    }
  });
  const finalPrice = effectiveBase + modifierTotal;
  return <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1 text-xs text-primary hover:text-primary/80">
          <HelpCircle className="h-3 w-3" />
          Neden bu fiyat?
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Fiyat Detayları
          </DialogTitle>
          <DialogDescription>
            2026 AAÜT'ye göre hesaplanmış ücret dağılımı
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Base Fee */}
          <div className="p-3 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">AAÜT Asgari Ücret</span>
              <span className="font-medium">{basePrice.toLocaleString('tr-TR')} TL</span>
            </div>
            
            {isNispi && monetaryAmount > 0 && <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Nispi Hesaplama ({monetaryAmount.toLocaleString('tr-TR')} TL üzerinden)
                </span>
                <span className="font-medium">{nispiCalculated.toLocaleString('tr-TR')} TL</span>
              </div>}
            
            <div className="border-t pt-2 flex justify-between text-sm font-medium">
              <span>Baz Ücret</span>
              <span className="text-primary">{effectiveBase.toLocaleString('tr-TR')} TL</span>
            </div>
          </div>
          
          {/* Modifiers */}
          {modifierBreakdown.length > 0 && <div className="p-3 bg-muted rounded-lg space-y-2">
              <p className="text-sm font-medium mb-2">Ek Faktörler</p>
              {modifierBreakdown.map((mod, idx) => <div key={idx} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {mod.label} (+%{mod.rate})
                  </span>
                  <span className="font-medium">+{mod.amount.toLocaleString('tr-TR')} TL</span>
                </div>)}
            </div>}
          
          {/* Total */}
          <div className="p-4 bg-primary/10 rounded-lg flex justify-between items-center">
            <span className="font-semibold">Toplam Ücret</span>
            <span className="text-2xl font-bold text-primary">{finalPrice.toLocaleString('tr-TR')} TL</span>
          </div>
          
          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground">
            {LEGAL_DISCLAIMER}
          </p>
        </div>
      </DialogContent>
    </Dialog>;
};
const LawyerSearch: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [filteredLawyers, setFilteredLawyers] = useState<Lawyer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedSubService, setSelectedSubService] = useState<string>('all');
  const [availableSubServices, setAvailableSubServices] = useState<string[]>([]);
  const [availableSpecializations, setAvailableSpecializations] = useState<string[]>([]);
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
  const [lawyerServices, setLawyerServices] = useState<{
    name: string;
    price: number;
  }[]>([{
    name: "Danışmanlık",
    price: 2000
  }]);
  const [clientBalance, setClientBalance] = useState(0);
  const [clientId, setClientId] = useState<string | null>(null);
  const [lawyerServicesMap, setLawyerServicesMap] = useState<Record<string, LawyerServiceItem[]>>({});
  const [expandedLawyerId, setExpandedLawyerId] = useState<string | null>(null);
  const [allServicesData, setAllServicesData] = useState<LawyerServiceItem[]>([]);

  // Location map modal state
  const [mapModalLawyer, setMapModalLawyer] = useState<Lawyer | null>(null);

  // Service details modal state
  const [serviceDetailsLawyer, setServiceDetailsLawyer] = useState<Lawyer | null>(null);

  // Consultation fee popup state
  const [selectedServiceInfo, setSelectedServiceInfo] = useState<SelectedServiceInfo | null>(null);
  const [showConsultationFeePopup, setShowConsultationFeePopup] = useState(false);
  const [consultationFeeLoading, setConsultationFeeLoading] = useState(false);

  // New filter states
  const [isMonetary, setIsMonetary] = useState<boolean | null>(null);
  const [monetaryAmount, setMonetaryAmount] = useState<string>('');
  const [selectedCaseStage, setSelectedCaseStage] = useState<string>('all');
  const [selectedModifierPercentages, setSelectedModifierPercentages] = useState<Record<string, number>>({});
  const [extraPartyCount, setExtraPartyCount] = useState<number>(0);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);

  // Client questions state
  const [clientQuestionAnswers, setClientQuestionAnswers] = useState<Record<string, {
    questionId: string;
    value: string | number | boolean | string[];
  }>>({});
  const [clientCalculatedImpact, setClientCalculatedImpact] = useState<{
    totalImpactPercent: number;
    nispiAmount: number;
  }>({
    totalImpactPercent: 0,
    nispiAmount: 0
  });
  const {
    toast
  } = useToast();
  const {
    user
  } = useAuth();
  const cities = PROVINCE_LIST;

  // === ARAMA HAFIZASI: URL <-> state senkronizasyonu ===
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const hydratedFromUrl = useRef(false);
  const SEARCH_RETURN_KEY = 'lawyerSearchReturnUrl';
  const SEARCH_SCROLL_KEY = 'lawyerSearchScroll';

  // 1) Mount: URL -> state (sadece bir kez)
  useEffect(() => {
    if (hydratedFromUrl.current) return;
    const q = searchParams.get('q');
    const sehir = searchParams.get('sehir');
    const alan = searchParams.get('alan');
    const hizmet = searchParams.get('hizmet');
    const min = searchParams.get('min');
    const max = searchParams.get('max');
    const dil = searchParams.get('dil');
    const parasal = searchParams.get('parasal');
    const tutar = searchParams.get('tutar');
    const asama = searchParams.get('asama');
    if (q) setSearchTerm(q);
    if (sehir) setSelectedLocation(sehir);
    if (alan) setSelectedSpecialization(alan);
    if (hizmet) setSelectedSubService(hizmet);
    if (min) setMinPrice(min);
    if (max) setMaxPrice(max);
    if (dil) setSelectedLanguages(dil.split(',').filter(Boolean));
    if (parasal === 'true') setIsMonetary(true);
    else if (parasal === 'false') setIsMonetary(false);
    if (tutar) setMonetaryAmount(tutar);
    if (asama) setSelectedCaseStage(asama);
    hydratedFromUrl.current = true;
  }, []); // intentional: hydrate once

  // 2) state -> URL (replace, history kirletmez)
  useEffect(() => {
    if (!hydratedFromUrl.current) return;
    const next = new URLSearchParams();
    if (searchTerm) next.set('q', searchTerm);
    if (selectedLocation && selectedLocation !== 'all') next.set('sehir', selectedLocation);
    if (selectedSpecialization && selectedSpecialization !== 'all') next.set('alan', selectedSpecialization);
    if (selectedSubService && selectedSubService !== 'all') next.set('hizmet', selectedSubService);
    if (minPrice) next.set('min', minPrice);
    if (maxPrice) next.set('max', maxPrice);
    if (selectedLanguages.length) next.set('dil', selectedLanguages.join(','));
    if (isMonetary === true) next.set('parasal', 'true');
    else if (isMonetary === false) next.set('parasal', 'false');
    if (monetaryAmount) next.set('tutar', monetaryAmount);
    if (selectedCaseStage && selectedCaseStage !== 'all') next.set('asama', selectedCaseStage);
    setSearchParams(next, { replace: true });
  }, [searchTerm, selectedLocation, selectedSpecialization, selectedSubService, minPrice, maxPrice, selectedLanguages, isMonetary, monetaryAmount, selectedCaseStage, setSearchParams]);

  // 3) Scroll position kaydet (debounce ~150ms)
  useEffect(() => {
    let t: number | undefined;
    const onScroll = () => {
      if (t) window.clearTimeout(t);
      t = window.setTimeout(() => {
        sessionStorage.setItem(SEARCH_SCROLL_KEY, String(window.scrollY));
      }, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (t) window.clearTimeout(t);
    };
  }, []);

  // 4) İlk veri geldiğinde scroll'u geri yükle
  const scrollRestoredRef = useRef(false);
  useEffect(() => {
    if (scrollRestoredRef.current) return;
    if (loading) return;
    const saved = sessionStorage.getItem(SEARCH_SCROLL_KEY);
    if (saved) {
      requestAnimationFrame(() => {
        window.scrollTo(0, parseInt(saved, 10) || 0);
      });
    }
    scrollRestoredRef.current = true;
  }, [loading]);

  // 5) Profil linkine tıklamadan önce return URL'i kaydet (Link onClick)
  const handleSaveReturnUrl = useCallback(() => {
    sessionStorage.setItem(SEARCH_RETURN_KEY, location.pathname + location.search);
  }, [location.pathname, location.search]);


  // Calculate dynamic price based on client inputs including client questions
  const calculateServicePrice = (service: LawyerServiceItem): number => {
    const amount = monetaryAmount ? parseInt(monetaryAmount) : clientCalculatedImpact.nispiAmount > 0 ? clientCalculatedImpact.nispiAmount : 0;
    const isServiceNispi = service.feeType === 'NISPI' || service.feeType === 'MAKTU_OR_NISPI' && (isMonetary || clientCalculatedImpact.nispiAmount > 0);

    // Calculate total modifier percentage including client question impacts
    const clientModifierIds = Object.keys(selectedModifierPercentages).filter(k => selectedModifierPercentages[k] > 0);

    // Add impact from client questions
    const clientImpactPercent = clientCalculatedImpact.totalImpactPercent;
    let basePrice = calculateFinalPrice(service.baseFee, service.feeType as any, isMonetary || clientCalculatedImpact.nispiAmount > 0, amount > 0 ? amount : clientCalculatedImpact.nispiAmount, [...service.modifiers, ...clientModifierIds], extraPartyCount, false);

    // Apply additional client question impact
    if (clientImpactPercent > 0) {
      basePrice = Math.round(basePrice * (1 + clientImpactPercent / 100));
    }
    return basePrice;
  };

  // Handle client question answer changes
  const handleClientQuestionChange = useCallback((questionId: string, value: string | number | boolean | string[]) => {
    setClientQuestionAnswers(prev => ({
      ...prev,
      [questionId]: {
        questionId,
        value
      }
    }));
  }, []);

  // Handle calculated impact from client questions form
  const handleCalculatedImpact = useCallback((totalImpactPercent: number, nispiAmount: number) => {
    setClientCalculatedImpact({
      totalImpactPercent,
      nispiAmount
    });
    // Also update monetary amount if nispi is calculated
    if (nispiAmount > 0) {
      setIsMonetary(true);
    }
  }, []);
  useEffect(() => {
    fetchLawyers();
    if (user) {
      fetchClientData();
    }
  }, [user]);

  // Real-time subscription for lawyers and services
  useCaseRealtime({
    table: 'lawyers' as any,
    onChange: () => fetchLawyers(),
    enabled: true,
  });

  useCaseRealtime({
    table: 'lawyer_services' as any,
    onChange: () => {
      // Re-fetch services data
      const fetchAllServices = async () => {
        try {
          const { data, error } = await supabase.from('lawyer_services').select('id, lawyer_id, service_name, price, description').eq('is_active', true);
          if (error) throw error;
          const parsedServices: LawyerServiceItem[] = (data || []).map(s => {
            const parts = s.service_name.split(' - ');
            const specName = parts[0] || '';
            const subName = parts[1] || s.service_name;
            let feeType = 'MAKTU';
            let modifiers: string[] = [];
            let baseFee = s.price;
            try {
              if (s.description) {
                const descData = JSON.parse(s.description);
                feeType = descData.feeType || 'MAKTU';
                modifiers = descData.modifiers || [];
              }
            } catch (e) {}
            const legalServices = getServicesBySpecialization(specName);
            const legalService = legalServices.find(ls => ls.name === subName);
            if (legalService) {
              baseFee = legalService.baseFee;
              feeType = legalService.feeType;
            }
            return { id: s.id, lawyerId: s.lawyer_id, specialization: specName, subService: subName, price: s.price, feeType, baseFee, modifiers, description: s.description || undefined };
          });
          setAllServicesData(parsedServices);
          const uniqueSpecs = [...new Set(parsedServices.map(s => s.specialization))].filter(Boolean).sort();
          setAvailableSpecializations(uniqueSpecs);
        } catch (error) {
          console.error('Error fetching all services:', error);
        }
      };
      fetchAllServices();
    },
    enabled: true,
  });
  useEffect(() => {
    filterLawyers();
  }, [searchTerm, selectedSpecialization, selectedLocation, selectedSubService, minPrice, maxPrice, lawyers, allServicesData, isMonetary, monetaryAmount, selectedCaseStage, selectedModifierPercentages, extraPartyCount]);

  // Build lawyer services map for displaying services on cards
  useEffect(() => {
    const servicesMap: Record<string, LawyerServiceItem[]> = {};
    allServicesData.forEach(service => {
      if (!servicesMap[service.lawyerId]) {
        servicesMap[service.lawyerId] = [];
      }
      servicesMap[service.lawyerId].push(service);
    });
    setLawyerServicesMap(servicesMap);
  }, [allServicesData]);

  // Fetch all lawyer services for filtering
  useEffect(() => {
    const fetchAllServices = async () => {
      try {
        const {
          data,
          error
        } = await supabase.from('lawyer_services').select('id, lawyer_id, service_name, price, description').eq('is_active', true);
        if (error) throw error;
        const parsedServices: LawyerServiceItem[] = (data || []).map(s => {
          const parts = s.service_name.split(' - ');
          const specName = parts[0] || '';
          const subName = parts[1] || s.service_name;

          // Parse description for fee type and modifiers
          let feeType = 'MAKTU';
          let modifiers: string[] = [];
          let baseFee = s.price;
          try {
            if (s.description) {
              const descData = JSON.parse(s.description);
              feeType = descData.feeType || 'MAKTU';
              modifiers = descData.modifiers || [];
            }
          } catch (e) {
            // Not JSON, use defaults
          }

          // Get base fee from legal services definition
          const legalServices = getServicesBySpecialization(specName);
          const legalService = legalServices.find(ls => ls.name === subName);
          if (legalService) {
            baseFee = legalService.baseFee;
            feeType = legalService.feeType;
          }
          return {
            id: s.id,
            lawyerId: s.lawyer_id,
            specialization: specName,
            subService: subName,
            price: s.price,
            feeType,
            baseFee,
            modifiers,
            description: s.description || undefined
          };
        });
        setAllServicesData(parsedServices);

        // Extract unique specializations from actual services
        const uniqueSpecs = [...new Set(parsedServices.map(s => s.specialization))].filter(Boolean).sort();
        setAvailableSpecializations(uniqueSpecs);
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
      const subServices = [...new Set(allServicesData.filter(s => s.specialization === selectedSpecialization).map(s => s.subService))];
      setAvailableSubServices(subServices);
      setSelectedSubService('all');
    }
  }, [selectedSpecialization, allServicesData]);

  // Fetch available dates and services when lawyer is selected
  useEffect(() => {
    if (selectedLawyer && showScheduling) {
      fetchAvailableDates(selectedLawyer.id, currentMonth);
      fetchLawyerServicesForScheduler(selectedLawyer.id, selectedLawyer.price);
    }
  }, [selectedLawyer, currentMonth, showScheduling]);

  // Müvekkil bilgilerini ve bakiyesini getir
  const fetchClientData = async () => {
    if (!user) return;
    try {
      const {
        data: clientData,
        error: clientError
      } = await supabase.from('clients').select('id').eq('user_id', user.id).single();
      if (clientError || !clientData) return;
      setClientId(clientData.id);
      const {
        data: balanceData
      } = await supabase.from('client_balances').select('balance').eq('client_id', clientData.id).single();
      if (balanceData) {
        setClientBalance(Number(balanceData.balance) || 0);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
    }
  };
  const fetchLawyerServicesForScheduler = async (lawyerId: string, defaultPrice: number) => {
    try {
      const {
        data,
        error
      } = await supabase.from('lawyer_services').select('service_name, price').eq('lawyer_id', lawyerId).eq('is_active', true);
      if (error) throw error;
      if (data && data.length > 0) {
        setLawyerServices(data.map(s => ({
          name: s.service_name,
          price: s.price
        })));
      } else {
        setLawyerServices([{
          name: "Danışmanlık",
          price: defaultPrice
        }]);
      }
    } catch (error) {
      console.error('Error fetching lawyer services:', error);
      setLawyerServices([{
        name: "Danışmanlık",
        price: defaultPrice
      }]);
    }
  };
  const fetchLawyers = async () => {
    try {
      // Fetch from lawyers table to get location data
      const {
        data,
        error
      } = await supabase.from('lawyers').select('id, name, slug, specialization, experience, location, bar_association, university, completed_cases, price, consultation_type, profile_image, bio, status, work_mode, address_city, address_district, address_street, address_road, building_no, apartment_no, address_full, office_lat, office_lng').eq('status', 'available').eq('approval_status', 'approved').eq('is_active', true);
      if (error) throw error;
      setLawyers((data || []).map(lawyer => ({
        ...lawyer,
        work_mode: lawyer.work_mode as 'office' | 'online' | 'hybrid' | undefined
      })));
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast({
        title: "Hata",
        description: "Avukatlar yüklenirken bir hata oluştu.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  const fetchAvailableDates = async (lawyerId: string, month: Date) => {
    try {
      const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
      const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      const {
        data,
        error
      } = await supabase.from('lawyer_availability').select('date, is_available').eq('lawyer_id', lawyerId).eq('is_available', true).gte('date', format(startDate, 'yyyy-MM-dd')).lte('date', format(endDate, 'yyyy-MM-dd'));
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
      const {
        data,
        error
      } = await supabase.from('lawyer_availability').select('id, start_time, end_time, is_available').eq('lawyer_id', lawyerId).eq('date', formattedDate).eq('is_available', true).order('start_time');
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
  // TBB Reklam Yasağı (Madde 7/e) — Sıralama tarafsızlığı:
  // Avukatları her gün deterministik olarak rotasyona sokarız. Hiçbir avukat
  // ücretli olarak öne çıkarılmaz; aynı gün içinde sıralama tutarlıdır,
  // gün değiştiğinde herkes adil rotasyonla farklı sıraya gelir.
  const getNeutralRotationKey = (lawyerId: string): number => {
    const today = new Date();
    const dayOfYear = Math.floor(
      (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
    );
    let hash = dayOfYear;
    for (let i = 0; i < lawyerId.length; i++) {
      hash = ((hash << 5) - hash + lawyerId.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
  };

  const filterLawyers = () => {
    let filtered = lawyers;
    if (searchTerm) {
      filtered = filtered.filter(lawyer => lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) || lawyer.specialization.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (selectedSpecialization !== 'all') {
      const lawyerIdsWithSpec = [...new Set(allServicesData.filter(s => s.specialization === selectedSpecialization).map(s => s.lawyerId))];
      filtered = filtered.filter(lawyer => lawyerIdsWithSpec.includes(lawyer.id));
    }
    if (selectedSubService !== 'all') {
      const lawyerIdsWithSubService = [...new Set(allServicesData.filter(s => s.specialization === selectedSpecialization && s.subService === selectedSubService).map(s => s.lawyerId))];
      filtered = filtered.filter(lawyer => lawyerIdsWithSubService.includes(lawyer.id));
    }
    if (selectedLocation !== 'all') {
      filtered = filtered.filter(lawyer => lawyer.location === selectedLocation);
    }

    // Price range filter with dynamic calculation
    if (minPrice || maxPrice) {
      const min = minPrice ? parseInt(minPrice) : 0;
      const max = maxPrice ? parseInt(maxPrice) : Infinity;
      filtered = filtered.filter(lawyer => {
        const lawyerServicesList = lawyerServicesMap[lawyer.id] || [];
        if (lawyerServicesList.length === 0) {
          return lawyer.price >= min && lawyer.price <= max;
        }
        const prices = lawyerServicesList.map(s => calculateServicePrice(s));
        const minLawyerPrice = Math.min(...prices);
        const maxLawyerPrice = Math.max(...prices);
        return minLawyerPrice <= max && maxLawyerPrice >= min;
      });
    }

    // Tarafsız günlük rotasyon: TBB Reklam Yasağı uyumu
    filtered = [...filtered].sort(
      (a, b) => getNeutralRotationKey(a.id) - getNeutralRotationKey(b.id)
    );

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
  const handleConfirmBooking = async (selectedDate: Date, selectedTime: string, selectedService: {
    name: string;
    price: number;
  }, notes: string, depositAmount: number) => {
    if (!selectedLawyer || !user || !clientId) {
      toast({
        title: "Hata",
        description: "Müşteri bilgileri bulunamadı.",
        variant: "destructive"
      });
      return;
    }
    try {
      const selectedSlot = timeSlots.find(s => s.time === selectedTime);
      const endTimeHour = parseInt(selectedTime.split(':')[0]) + 1;
      const endTime = `${endTimeHour.toString().padStart(2, '0')}:${selectedTime.split(':')[1]}`;
      const isOnline = selectedLawyer.consultation_type.includes('Online') || selectedLawyer.consultation_type === 'Her İkisi';
      const meetLink = isOnline ? generateMeetingUrl(generateRoomName(selectedLawyer.id, clientId)) : null;
      const {
        data: appointmentData,
        error: appointmentError
      } = await supabase.from('appointments').insert({
        client_id: clientId,
        lawyer_id: selectedLawyer.id,
        appointment_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: selectedTime,
        end_time: endTime,
        consultation_type: selectedLawyer.consultation_type,
        lawyer_net_amount: selectedService.price,
        notes: `${selectedService.name}: ${notes}`,
        status: 'pending',
        payment_status: 'deposit_pending',
        meet_link: meetLink
      }).select('id').single();
      if (appointmentError) throw appointmentError;
      const {
        error: paymentError
      } = await supabase.from('payment_transactions').insert({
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
      if (selectedSlot?.id) {
        await supabase.from('lawyer_availability').update({
          is_available: false
        }).eq('id', selectedSlot.id);
      }
      setClientBalance(prev => prev + depositAmount);
      toast({
        title: "Başarılı",
        description: `Randevunuz oluşturuldu ve ${depositAmount.toLocaleString('tr-TR')} TL depozito bakiyenize eklendi.`
      });
      setShowScheduling(false);
      setSelectedLawyer(null);
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu oluşturulurken bir hata oluştu.",
        variant: "destructive"
      });
    }
  };
  const getConsultationIcon = (type: string) => {
    if (type.includes('Online') || type === 'Her İkisi') {
      return <Video className="h-4 w-4" />;
    }
    return <Building2 className="h-4 w-4" />;
  };
  const handleModifierPercentageChange = (modifierId: string, percentage: number) => {
    setSelectedModifierPercentages(prev => ({
      ...prev,
      [modifierId]: percentage
    }));
  };

  // Handle service selection from modal
  const handleServiceRequestAppointment = (
    service: SelectedServiceInfo['service'],
    estimatedPrice: number,
    selectedDate?: string,
    servicePriceMin?: number,
    servicePriceMax?: number,
    consultationFee?: number
  ) => {
    if (!serviceDetailsLawyer) return;
    
    setSelectedServiceInfo({
      service,
      estimatedPrice,
      servicePriceMin: servicePriceMin || service.price,
      servicePriceMax: servicePriceMax || service.price * 2,
      consultationFee: consultationFee || 500,
      lawyer: serviceDetailsLawyer,
      selectedDate
    });
    setServiceDetailsLawyer(null);
    setShowConsultationFeePopup(true);
  };

  // Handle consultation fee payment confirmation
  const handleConsultationFeePayment = async () => {
    if (!selectedServiceInfo || !user) {
      toast({
        title: "Hata",
        description: "Lütfen giriş yapın.",
        variant: "destructive"
      });
      return;
    }

    setConsultationFeeLoading(true);

    try {
      // Get client ID
      const { data: clientData } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!clientData) {
        toast({
          title: "Hata",
          description: "Müvekkil bilgisi bulunamadı.",
          variant: "destructive"
        });
        return;
      }

      const consultationFee = 500; // Ön görüşme katılım bedeli

      // Create payment transaction (held in escrow)
      const { error: paymentError } = await supabase
        .from('payment_transactions')
        .insert({
          client_id: clientData.id,
          amount: consultationFee,
          transaction_type: 'deposit',
          status: 'completed',
          description: 'Ön görüşme katılım bedeli (emanet)',
          metadata: {
            type: 'consultation_fee',
            lawyer_id: selectedServiceInfo.lawyer.id,
            lawyer_name: selectedServiceInfo.lawyer.name,
            service_name: selectedServiceInfo.service.service_name,
            estimated_price: selectedServiceInfo.estimatedPrice,
            held_in_escrow: true
          }
        });

      if (paymentError) throw paymentError;

      // Update client balance
      setClientBalance(prev => prev + consultationFee);

      // Create notification for the lawyer
      const { data: lawyerData } = await supabase
        .from('lawyers')
        .select('user_id')
        .eq('id', selectedServiceInfo.lawyer.id)
        .single();

      if (lawyerData) {
        await supabase.from('notifications').insert({
          user_id: lawyerData.user_id,
          title: '🔔 Yeni Randevu Talebi',
          message: `Yeni bir ön görüşme talebi aldınız. Hizmet: ${selectedServiceInfo.service.service_name}`,
          type: 'appointment',
          related_id: selectedServiceInfo.lawyer.id,
          related_type: 'consultation_request'
        });
      }

      toast({
        title: "Başarılı",
        description: `Ön görüşme katılım bedeli (${consultationFee.toLocaleString('tr-TR')} TL) ödendi. Randevu talebiniz avukata iletildi.`
      });

      setShowConsultationFeePopup(false);
      setSelectedServiceInfo(null);
    } catch (error) {
      console.error('Error processing consultation fee:', error);
      toast({
        title: "Hata",
        description: "Ödeme işlemi sırasında bir hata oluştu.",
        variant: "destructive"
      });
    } finally {
      setConsultationFeeLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSpecialization('all');
    setSelectedLocation('all');
    setSelectedSubService('all');
    setMinPrice('');
    setMaxPrice('');
    setIsMonetary(null);
    setMonetaryAmount('');
    setSelectedCaseStage('all');
    setSelectedModifierPercentages({});
    setExtraPartyCount(0);
    setSelectedLanguages([]);
    setClientQuestionAnswers({});
    setClientCalculatedImpact({
      totalImpactPercent: 0,
      nispiAmount: 0
    });
  };

  // Calculate minimum AAÜT fee for display
  const calculatedMinFee = useMemo(() => {
    if (isMonetary && monetaryAmount) {
      const amount = parseInt(monetaryAmount);
      if (amount > 0) {
        return calculateNispiFee(amount);
      }
    }
    return null;
  }, [isMonetary, monetaryAmount]);
  if (loading) {
    const loadingContent = (
      <div className={embedded ? "" : "max-w-4xl mx-auto"}>
        {!embedded && (
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4">Avukat Ara</h1>
            <p className="text-lg text-muted-foreground">İhtiyacınıza uygun avukatı bulun ve randevu alın</p>
          </div>
        )}
        <SearchForm />
      </div>
    );

    if (embedded) return loadingContent;

    return <MeshGradientBackground className="min-h-screen">
        <div className="min-h-screen bg-transparent flex flex-col">
          <Header />
          <div className="container mx-auto px-4 pt-20 pb-8 flex-1">
            {loadingContent}
          </div>
          <Footer />
        </div>
      </MeshGradientBackground>;
  }

  const mainContent = (
    <>
      {!embedded && (
        <motion.div className="text-center mb-8">
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <motion.h1
            className="text-4xl font-bold text-foreground mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2, type: "spring", stiffness: 200 }}
          >
            Avukat Arama
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            Kriterlerinize uygun hukuk profesyonellerini keşfedin.
          </motion.p>
        </motion.div>
      )}

            {/* Search Filters */}
            <Card data-tour="search-filters" className="mb-8">
              <CardContent className="p-6 space-y-6">
                {/* Basic Filters Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Specialization Filter */}
                  <div className="space-y-2">
                    <Label>Uzmanlık Alanı</Label>
                    <Select value={selectedSpecialization} onValueChange={value => {
                    setSelectedSpecialization(value);
                    setSelectedSubService('all');
                  }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tümü" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        {Object.keys(LEGAL_SERVICES).map(spec => <SelectItem key={spec} value={spec}>{spec}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Sub-Service Filter */}
                  <div className="space-y-2">
                    <Label>Alt Hizmet</Label>
                    <Select value={selectedSubService} onValueChange={setSelectedSubService} disabled={selectedSpecialization === 'all'}>
                      <SelectTrigger>
                        <SelectValue placeholder={selectedSpecialization === 'all' ? "Önce uzmanlık seçin" : "Tümü"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        {selectedSpecialization !== 'all' && LEGAL_SERVICES[selectedSpecialization]?.map(service => <SelectItem key={service.id} value={service.name}>{service.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* City Filter */}
                  <div className="space-y-2">
                    <Label>Şehir</Label>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tümü" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        {cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Case Stage Filter */}
                  <div className="space-y-2">
                    <Label>Dava Aşaması</Label>
                    <Select value={selectedCaseStage} onValueChange={setSelectedCaseStage}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tümü" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        {CASE_STAGES.map(stage => <SelectItem key={stage.id} value={stage.id}>
                            <div className="flex items-center gap-2">
                              <span>{stage.label}</span>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-3 w-3 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p>{CASE_STAGE_DESCRIPTIONS[stage.id] || 'Davanızın bu aşaması'}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Language Filter */}
                <div className="border-t pt-4">
                  <LanguageFilter selectedLanguages={selectedLanguages} onLanguagesChange={setSelectedLanguages} />
                </div>

                {/* Monetary Question */}
                <div className="border-t pt-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label className="font-medium">Konu para ile ilgili mi?</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>Para ile ölçülebilen davalar (tazminat, alacak vb.) için nispi ücret hesaplanır. Diğer davalar için maktu ücret uygulanır.</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Checkbox id="monetary-no" checked={isMonetary === false} onCheckedChange={() => {
                        setIsMonetary(false);
                        setMonetaryAmount('');
                      }} />
                        <label htmlFor="monetary-no" className="text-sm cursor-pointer">Hayır (Maktu)</label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox id="monetary-yes" checked={isMonetary === true} onCheckedChange={() => setIsMonetary(true)} />
                        <label htmlFor="monetary-yes" className="text-sm cursor-pointer">Evet (Nispi)</label>
                      </div>
                    </div>
                    
                    {isMonetary && <div className="flex-1 max-w-xs">
                        <div className="flex items-center gap-2">
                          <Input type="number" placeholder="Talep tutarı (TL)" value={monetaryAmount} onChange={e => setMonetaryAmount(e.target.value)} min="0" />
                          <Tooltip>
                            <TooltipTrigger>
                              <Calculator className="h-4 w-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Dava değerine göre nispi ücret hesaplanacak</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </div>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Ücretlendirme türü, ilgili mevzuata ve avukatın değerlendirmesine göre değişebilir.
                  </p>

                  {/* Show calculated AAÜT minimum for nispi */}
                  {calculatedMinFee && <div className="mt-3 p-3 bg-primary/5 border border-primary/20 rounded-lg flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-primary" />
                      <span className="text-sm">
                        AAÜT 2026 nispi hesaplama: <strong>{calculatedMinFee.toLocaleString('tr-TR')} TL</strong> (minimum)
                      </span>
                    </div>}
                </div>

                {/* Price Modifiers */}
                <Collapsible>
                  <CollapsibleTrigger asChild>
                    <Button variant="outline" className="w-full justify-between">
                      <span className="flex items-center gap-2">
                        <Scale className="h-4 w-4" />
                        Hizmet Kapsamını Etkileyen Faktörler
                      </span>
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-4 space-y-4">
                    {/* Extra Party Count */}
                    <div className="flex items-center gap-4 p-3 border rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2 flex-1">
                        <Label className="text-sm">Ek Davalı/Davacı Sayısı</Label>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-3 w-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <p>{PRICE_MODIFIERS.TARAF_SAYISI.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Input type="number" min="0" max="20" value={extraPartyCount} onChange={e => setExtraPartyCount(Math.max(0, parseInt(e.target.value) || 0))} className="w-20" />
                    </div>
                    
                    {/* Other Modifiers as Checkboxes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Object.values(PRICE_MODIFIERS).filter(m => m.id !== 'taraf_sayisi').map(modifier => <div key={modifier.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                          <Checkbox id={`modifier-${modifier.id}`} checked={(selectedModifierPercentages[modifier.id] || 0) > 0} onCheckedChange={checked => {
                        handleModifierPercentageChange(modifier.id, checked ? Math.round(modifier.rate * 100) : 0);
                      }} />
                          <div className="flex items-center gap-2 flex-1">
                            <label htmlFor={`modifier-${modifier.id}`} className="text-sm cursor-pointer flex-1">
                              {modifier.label}
                            </label>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3.5 w-3.5 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p>{modifier.description}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </div>)}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                {/* Client Questions Form - Only show if specialization is selected */}
                {selectedSpecialization !== 'all' && <ClientQuestionsForm selectedSpecialization={selectedSpecialization} answers={clientQuestionAnswers} onAnswerChange={handleClientQuestionChange} onCalculatedImpact={handleCalculatedImpact} showCompactMode={true} className="border-t pt-4" />}

                {/* Impact Summary */}
                {(clientCalculatedImpact.totalImpactPercent > 0 || clientCalculatedImpact.nispiAmount > 0) && <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                      <Calculator className="h-5 w-5 text-primary" />
                      <span className="font-medium">Hesaplanan Etkiler</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      {clientCalculatedImpact.nispiAmount > 0 && <Badge variant="secondary">
                          Nispi: {clientCalculatedImpact.nispiAmount.toLocaleString('tr-TR')} TL
                        </Badge>}
                      {clientCalculatedImpact.totalImpactPercent > 0 && <Badge variant="secondary">
                          Faktörler: +%{clientCalculatedImpact.totalImpactPercent}
                        </Badge>}
                    </div>
                  </div>}

                {/* Price Range & Actions */}
                <div className="flex justify-center gap-2 border-t pt-4">
                  <InteractiveHoverButton text="Avukat Ara" onClick={filterLawyers} />
                  {(selectedSpecialization !== 'all' || selectedLocation !== 'all' || isMonetary !== null) && <Button variant="outline" onClick={clearFilters}>
                      Temizle
                    </Button>}
                </div>

                {/* Tek tarafsız bilgilendirme paneli (TBB Madde 7 uyumlu) */}
                <div className="p-4 rounded-lg border border-border bg-muted/40 space-y-2">
                  <p className="text-sm font-medium text-foreground flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                    Bilgilendirme
                  </p>
                  <ul className="text-xs text-muted-foreground space-y-1.5 pl-6 list-disc">
                    <li>{ADVISORY_TEXT}</li>
                    <li>{LEGAL_DISCLAIMER}</li>
                    <li>{RANDOM_ORDER_DISCLAIMER}</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Lawyers Grid */}
            <div data-tour="search-results" className="w-full">
              {filteredLawyers.length === 0 ? <Card>
                  <CardContent className="text-center py-12">
                    <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">Arama kriterlerinize uygun avukat bulunamadı.</p>
                    <Button onClick={clearFilters} variant="outline" className="mt-4">
                      Filtreleri Temizle
                    </Button>
                  </CardContent>
                </Card> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredLawyers.map(lawyer => {
                return <Card key={lawyer.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 group relative">
                        <SaveLawyerButton lawyerId={lawyer.id} className="absolute top-4 right-4 z-10" />
                        <CardContent className="p-6 space-y-4">
                          {/* Lawyer Header */}
                          <div className="flex items-start gap-4 pr-8">
                            <VerifiedAvatar src={lawyer.profile_image} alt={lawyer.name} fallback={lawyer.name.split(' ').map(n => n[0]).join('')} isVerified={!lawyer.id.startsWith('mock')} size="md" name={lawyer.name} className="border-2 border-primary/20 group-hover:border-primary/40 transition-colors" />
                            <div className="flex-1">
                              <h3 className="font-bold text-lg">{lawyer.name} <span className="text-xs font-normal text-amber-500">(Demo)</span></h3>
                              {/* TBB Reklam Yasağı (Madde 7/c) — kıdem/deneyim yılı
                                  reklamı yasak; halka açık listede gösterilmez. */}
                              {/* Location - Clickable if has coordinates */}
                              {lawyer.work_mode !== 'online' && <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-muted-foreground" />
                                  {lawyer.office_lat && lawyer.office_lng ? <button onClick={e => {
                            e.stopPropagation();
                            setMapModalLawyer(lawyer);
                          }} className="text-sm text-primary hover:underline flex items-center gap-1 transition-colors">
                                      <span>
                                        {lawyer.address_city && lawyer.address_district ? `${lawyer.address_city}/${lawyer.address_district}` : lawyer.location}
                                      </span>
                                      <Navigation className="h-3 w-3" />
                                    </button> : <span className="text-sm text-muted-foreground">
                                      {lawyer.address_city && lawyer.address_district ? `${lawyer.address_city}/${lawyer.address_district}` : lawyer.location}
                                    </span>}
                                </div>}
                              <Badge variant="secondary" className={lawyer.status === 'available' ? 'mt-2 bg-black text-white hover:bg-black/90' : 'mt-2'}>
                                {lawyer.status === 'available' ? 'Müsait' : 'Yoğun'}
                              </Badge>
                            </div>
                          </div>

                          {/* Work Mode - Moved to top */}
                          <div className="flex items-center gap-2 mb-3 p-2 bg-muted/50 rounded-lg">
                            {getConsultationIcon(lawyer.consultation_type)}
                            <span className="text-sm font-medium">{lawyer.consultation_type}</span>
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


                          {/* Action Button */}
                          <div className="border-t pt-4 space-y-2">
                            <Button 
                              onClick={() => setServiceDetailsLawyer(lawyer)} 
                              className="w-full" 
                              variant="default"
                            >
                              <Briefcase className="h-4 w-4 mr-2" />
                              Çalışma Alanlarını ve AAÜT'yi Görüntüle
                            </Button>
                            {lawyer.slug && (
                              <Link
                                to={`/rehber/${lawyer.slug}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSaveReturnUrl();
                                }}
                                className="block w-full text-center text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline transition-colors py-1"
                                title="Aynı sekmede açılır · Yeni sekme için Ctrl+Tık (⌘+Tık)"
                              >
                                Rehber profil sayfasını aç →
                              </Link>
                            )}
                          </div>
                        </CardContent>
                      </Card>;
              })}
                </div>}
            </div>
            
            {/* Login Warning */}
            {showLoginWarning && <div className="fixed bottom-4 right-4 bg-primary text-primary-foreground p-4 rounded-lg shadow-lg z-50 max-w-sm animate-in slide-in-from-right">
                <p className="text-sm font-medium">
                  Randevu alabilmek için müvekkil girişi yapmanız gerekiyor.
                </p>
              </div>}

            {/* Scheduling Modal */}
            {showScheduling && selectedLawyer && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-auto">
                <div className="w-full max-w-5xl my-8 relative">
                  <button onClick={() => {
                setShowScheduling(false);
                setSelectedLawyer(null);
              }} className="absolute -top-2 -right-2 z-10 bg-background rounded-full p-2 shadow-lg hover:bg-muted transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                  
                  <AppointmentScheduler lawyer={{
                id: selectedLawyer.id,
                name: selectedLawyer.name,
                profile_image: selectedLawyer.profile_image,
                specialization: selectedLawyer.specialization,
                experience: selectedLawyer.experience,
                location: selectedLawyer.location,
                bar_association: selectedLawyer.bar_association,
                consultation_type: selectedLawyer.consultation_type,
                university: selectedLawyer.university,
                price: selectedLawyer.price,
                status: selectedLawyer.status,
                // Location map props
                work_mode: selectedLawyer.work_mode,
                address_city: selectedLawyer.address_city,
                address_district: selectedLawyer.address_district,
                office_lat: selectedLawyer.office_lat,
                office_lng: selectedLawyer.office_lng,
                address_full: selectedLawyer.address_full
              }} services={lawyerServices} availableDates={availableDates} timeSlots={timeSlots} isLoading={loadingSlots} onDateSelect={handleDateSelect} onMonthChange={handleMonthChange} onConfirmBooking={handleConfirmBooking} currentMonth={currentMonth} />
                </div>
              </div>}

            {/* Location Map Modal */}
            {mapModalLawyer && mapModalLawyer.office_lat && mapModalLawyer.office_lng && <Suspense fallback={null}>
                <LocationMapModal isOpen={!!mapModalLawyer} onClose={() => setMapModalLawyer(null)} lawyerName={mapModalLawyer.name} officeLat={mapModalLawyer.office_lat} officeLng={mapModalLawyer.office_lng} addressText={mapModalLawyer.address_full || mapModalLawyer.location} />
              </Suspense>}

            {/* Service Details Modal */}
            {serviceDetailsLawyer && (
              <LawyerServiceDetailsModal
                isOpen={!!serviceDetailsLawyer}
                onClose={() => setServiceDetailsLawyer(null)}
                lawyerName={serviceDetailsLawyer.name}
                lawyerId={serviceDetailsLawyer.id}
                consultationType={serviceDetailsLawyer.consultation_type}
                isMonetary={isMonetary}
                monetaryAmount={monetaryAmount ? parseInt(monetaryAmount) : clientCalculatedImpact.nispiAmount}
                selectedModifierPercentages={selectedModifierPercentages}
                extraPartyCount={extraPartyCount}
                clientImpactPercent={clientCalculatedImpact.totalImpactPercent}
                onRequestAppointment={handleServiceRequestAppointment}
              />
            )}

            {/* Consultation Fee Popup */}
            {showConsultationFeePopup && selectedServiceInfo && (
              <ConsultationFeePopup
                isOpen={showConsultationFeePopup}
                onClose={() => {
                  setShowConsultationFeePopup(false);
                  setSelectedServiceInfo(null);
                }}
                onConfirmPayment={handleConsultationFeePayment}
                lawyerName={selectedServiceInfo.lawyer.name}
                serviceName={selectedServiceInfo.service.service_name}
                servicePrice={selectedServiceInfo.estimatedPrice}
                servicePriceMin={selectedServiceInfo.servicePriceMin}
                servicePriceMax={selectedServiceInfo.servicePriceMax}
                consultationFee={selectedServiceInfo.consultationFee}
                appointmentDate={selectedServiceInfo.selectedDate 
                  ? formatDate(new Date(selectedServiceInfo.selectedDate), 'd MMMM yyyy, EEEE', { locale: tr })
                  : 'Tarih seçilmedi'}
                appointmentTime="Avukat tarafından belirlenecek"
                isLoading={consultationFeeLoading}
              />
            )}
    </>
  );

  if (embedded) {
    return <TooltipProvider>{mainContent}</TooltipProvider>;
  }

  return <LawyerSearchPage mainContent={mainContent} />;
};

// Wrapper page with IconTabs (same structure as ClientLawyerSearch)
const LawyerSearchPage: React.FC<{ mainContent: React.ReactNode }> = ({ mainContent }) => {
  const [searchTab, setSearchTab] = useState("arama");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const searchTabItems: import("@/components/ui/icon-tabs").TabItem[] = [
    { value: "arama", label: "Arama", icon: <Filter className="h-4 w-4" /> },
    { value: "kaydedilenler", label: "Kaydedilenler", icon: <Star className="h-4 w-4" /> },
  ];

  return (
    <TooltipProvider>
      <MeshGradientBackground className="min-h-screen">
        <Header />
        <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
          <div className={showAdvanced ? "max-w-7xl mx-auto" : "max-w-5xl mx-auto"}>



            <IconTabs value={searchTab} onValueChange={(v) => { setSearchTab(v); if (v === 'kaydedilenler') setShowAdvanced(false); }}>
              <IconTabsList
                items={searchTabItems}
                selectedValue={searchTab}
                onValueChange={(v) => { setSearchTab(v); if (v === 'kaydedilenler') setShowAdvanced(false); }}
              />

              <IconTabsContent value="arama">
                {!showAdvanced ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Avukat Ara</CardTitle>
                      <CardDescription>İhtiyacınıza uygun avukatı bulun</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <SearchForm />
                      <div className="mt-4">
                        <Button onClick={() => setShowAdvanced(true)} className="w-full" size="lg">
                          Gelişmiş Arama
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  mainContent
                )}
              </IconTabsContent>

              <IconTabsContent value="kaydedilenler">
                <SavedLawyersPanel />
              </IconTabsContent>
            </IconTabs>
          </div>
        </main>
        <Footer />
      </MeshGradientBackground>
    </TooltipProvider>
  );
};
export default LawyerSearch;
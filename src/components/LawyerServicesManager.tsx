import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Scale, Loader2, Clock, AlertCircle, ChevronDown, ChevronUp, Video, Building2, Monitor, Info, Calculator, Settings2, FileQuestion } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { ALL_SPECIALIZATIONS, MAX_LAWYER_SPECIALIZATIONS } from '@/constants/specializations';
import { LEGAL_SERVICES, getServicesBySpecialization } from '@/constants/legalServices';
import { PRICE_MODIFIERS, STAGE_FEES, LEGAL_DISCLAIMER, calculateFinalPrice, CONSULTATION_DURATIONS, MODIFIER_PERCENTAGE_OPTIONS } from '@/constants/feeRules';
import { SPECIALIZATION_QUESTIONS, GENERAL_QUESTIONS, AAUT_SPECIALIZATION_NOTES } from '@/constants/clientQuestions';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ConsultationFeeSettings from './ConsultationFeeSettings';

interface LawyerService {
  id: string;
  service_name: string;
  price: number;
  duration: number | null;
  description: string | null;
  is_active: boolean | null;
}

interface SubServicePrice {
  id: string;
  name: string;
  baseFee: number;
  price: number;
  additionalHourPrice: number | null; // Ek saat ücreti (danışmanlık için)
  baseAdditionalHourFee: number | null; // AAÜT minimum ek saat
  enabled: boolean;
  feeType: string;
  modifierPercentages: Record<string, number>; // Changed from selectedModifiers to percentages
  questionFactorPercentages: Record<string, number>; // New: Client question factor percentages
}

const LawyerServicesManager: React.FC = () => {
  const [services, setServices] = useState<LawyerService[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [lawyerProfileComplete, setLawyerProfileComplete] = useState(true);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [subServicePrices, setSubServicePrices] = useState<SubServicePrice[]>([]);
  const [consultationDuration, setConsultationDuration] = useState(60);
  const [consultationType, setConsultationType] = useState<string>('online');
  const [savingConsultationType, setSavingConsultationType] = useState(false);
  
  const [openCards, setOpenCards] = useState<Record<string, boolean>>({});
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<number>(0);
  const [savingEdit, setSavingEdit] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();

  // Group services by specialization
  const groupedServices = React.useMemo(() => {
    const groups: Record<string, LawyerService[]> = {};
    
    services.forEach(service => {
      const parts = service.service_name.split(' - ');
      const specialization = parts.length > 1 ? parts[0] : 'Diğer';
      
      if (!groups[specialization]) {
        groups[specialization] = [];
      }
      groups[specialization].push(service);
    });
    
    return groups;
  }, [services]);

  const uniqueSpecializations = Object.keys(groupedServices);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      try {
        const { data: lawyerData, error: lawyerError } = await supabase
          .from('lawyers')
          .select('id, bar_association, bar_registry_number, location, university, experience, consultation_type')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (lawyerError) throw lawyerError;
        if (!lawyerData) {
          setLoading(false);
          return;
        }
        
        if (lawyerData.consultation_type) {
          setConsultationType(lawyerData.consultation_type);
        }
        
        const missing: string[] = [];
        if (!lawyerData.bar_association) missing.push('Baro');
        if (!lawyerData.bar_registry_number) missing.push('Sicil No');
        if (!lawyerData.location) missing.push('Konum');
        if (!lawyerData.university) missing.push('Üniversite');
        if (!lawyerData.experience) missing.push('Deneyim');
        
        setMissingFields(missing);
        setLawyerProfileComplete(missing.length === 0);
        setLawyerId(lawyerData.id);
        
        const { data: servicesData, error: servicesError } = await supabase
          .from('lawyer_services')
          .select('*')
          .eq('lawyer_id', lawyerData.id)
          .order('service_name', { ascending: true });
        
        if (servicesError) throw servicesError;
        setServices(servicesData || []);
      } catch (error) {
        console.error('Error fetching services:', error);
        toast({
          title: "Hata",
          description: "Hizmetler yüklenirken bir hata oluştu.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [user]);

  const handleAddSpecialization = () => {
    if (!lawyerProfileComplete) {
      toast({
        title: "Profil Eksik",
        description: `Hizmet eklemeden önce profil bilgilerinizi tamamlayın: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    if (uniqueSpecializations.length >= MAX_LAWYER_SPECIALIZATIONS) {
      toast({
        title: "Limit Aşıldı",
        description: `En fazla ${MAX_LAWYER_SPECIALIZATIONS} uzmanlık alanı ekleyebilirsiniz.`,
        variant: "destructive",
      });
      return;
    }
    
    setSelectedSpecialization('');
    setSubServicePrices([]);
    setConsultationDuration(60);
    setIsDialogOpen(true);
  };

  const handleSpecializationChange = (spec: string) => {
    setSelectedSpecialization(spec);
    
    const legalServices = getServicesBySpecialization(spec);
    const specializationQuestions = SPECIALIZATION_QUESTIONS[spec] || [];
    const allQuestions = [...specializationQuestions, ...GENERAL_QUESTIONS];
    
    // Initialize question factor percentages with defaults
    const defaultQuestionFactors: Record<string, number> = {};
    allQuestions.forEach(q => {
      if (q.affectedModifier !== 'NISPI_HESAP') {
        defaultQuestionFactors[q.id] = q.defaultImpactPercent;
      }
    });
    
    setSubServicePrices(
      legalServices.map(service => ({
        id: service.id,
        name: service.name,
        baseFee: service.baseFee,
        price: service.baseFee,
        additionalHourPrice: service.additionalHourFee || null,
        baseAdditionalHourFee: service.additionalHourFee || null,
        enabled: true,
        feeType: service.feeType,
        modifierPercentages: {},
        questionFactorPercentages: defaultQuestionFactors
      }))
    );
  };

  const handleSubServiceToggle = (index: number, enabled: boolean) => {
    const updatedPrices = [...subServicePrices];
    updatedPrices[index] = { ...updatedPrices[index], enabled };
    setSubServicePrices(updatedPrices);
  };

  const handleSubServicePriceChange = (index: number, price: number) => {
    const updatedPrices = [...subServicePrices];
    const minFee = updatedPrices[index].baseFee;
    updatedPrices[index] = {
      ...updatedPrices[index],
      price: Math.max(price, minFee)
    };
    setSubServicePrices(updatedPrices);
  };

  // Modifier yüzdesi değiştiğinde tüm alt hizmetlere otomatik uygula
  const handleModifierPercentageChange = (index: number, modifierId: string, percentage: number, applyToAll: boolean = true) => {
    const updatedPrices = [...subServicePrices];
    
    if (applyToAll) {
      // Aynı yüzdeyi tüm alt hizmetlere uygula
      updatedPrices.forEach((subService, i) => {
        updatedPrices[i] = {
          ...subService,
          modifierPercentages: {
            ...subService.modifierPercentages,
            [modifierId]: percentage
          }
        };
      });
    } else {
      // Sadece bu hizmete uygula
      updatedPrices[index] = {
        ...updatedPrices[index],
        modifierPercentages: {
          ...updatedPrices[index].modifierPercentages,
          [modifierId]: percentage
        }
      };
    }
    
    setSubServicePrices(updatedPrices);
  };

  const handleAdditionalHourPriceChange = (index: number, price: number) => {
    const updatedPrices = [...subServicePrices];
    const minFee = updatedPrices[index].baseAdditionalHourFee || 0;
    updatedPrices[index] = {
      ...updatedPrices[index],
      additionalHourPrice: Math.max(price, minFee)
    };
    setSubServicePrices(updatedPrices);
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!lawyerId) return;
    
    try {
      const { error } = await supabase
        .from('lawyer_services')
        .delete()
        .eq('id', serviceId)
        .eq('lawyer_id', lawyerId);
      
      if (error) throw error;
      
      setServices(services.filter(s => s.id !== serviceId));
      toast({
        title: "Hizmet silindi",
        description: "Hizmet başarıyla kaldırıldı.",
      });
    } catch (error) {
      console.error('Error deleting service:', error);
      toast({
        title: "Hata",
        description: "Hizmet silinirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSpecialization = async (specialization: string) => {
    if (!lawyerId) return;
    
    const servicesToDelete = groupedServices[specialization] || [];
    
    try {
      for (const service of servicesToDelete) {
        await supabase
          .from('lawyer_services')
          .delete()
          .eq('id', service.id)
          .eq('lawyer_id', lawyerId);
      }
      
      setServices(services.filter(s => {
        const parts = s.service_name.split(' - ');
        const spec = parts.length > 1 ? parts[0] : 'Diğer';
        return spec !== specialization;
      }));
      
      toast({
        title: "Uzmanlık alanı silindi",
        description: `${specialization} ve tüm alt hizmetleri kaldırıldı.`,
      });
    } catch (error) {
      console.error('Error deleting specialization:', error);
      toast({
        title: "Hata",
        description: "Uzmanlık alanı silinirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const handleStartEdit = (service: LawyerService) => {
    setEditingServiceId(service.id);
    setEditingPrice(service.price);
  };

  const handleCancelEdit = () => {
    setEditingServiceId(null);
    setEditingPrice(0);
  };

  const handleSaveEdit = async (service: LawyerService) => {
    if (!lawyerId) return;

    const parts = service.service_name.split(' - ');
    const specialization = parts[0];
    const subServiceName = parts[1];
    
    const legalServices = getServicesBySpecialization(specialization);
    const legalService = legalServices.find(s => s.name === subServiceName);
    const minFee = legalService?.baseFee || 0;

    if (editingPrice < minFee) {
      toast({
        title: "Hata",
        description: `2026 AAÜT'ye göre minimum ücret ${minFee.toLocaleString('tr-TR')} TL olmalıdır.`,
        variant: "destructive",
      });
      return;
    }

    setSavingEdit(true);

    try {
      const { error } = await supabase
        .from('lawyer_services')
        .update({ price: editingPrice })
        .eq('id', service.id)
        .eq('lawyer_id', lawyerId);

      if (error) throw error;

      setServices(services.map(s => 
        s.id === service.id ? { ...s, price: editingPrice } : s
      ));

      setEditingServiceId(null);
      toast({
        title: "Fiyat güncellendi",
        description: "Hizmet fiyatı başarıyla güncellendi.",
      });
    } catch (error) {
      console.error('Error updating price:', error);
      toast({
        title: "Hata",
        description: "Fiyat güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveServices = async () => {
    if (!lawyerId || !selectedSpecialization) {
      toast({
        title: "Hata",
        description: "Lütfen bir uzmanlık alanı seçin.",
        variant: "destructive",
      });
      return;
    }

    if (uniqueSpecializations.includes(selectedSpecialization)) {
      toast({
        title: "Hata",
        description: "Bu uzmanlık alanı zaten ekli.",
        variant: "destructive",
      });
      return;
    }

    const enabledSubServices = subServicePrices.filter(s => s.enabled);
    
    if (enabledSubServices.length === 0) {
      toast({
        title: "Hata",
        description: "En az bir alt hizmet seçmelisiniz.",
        variant: "destructive",
      });
      return;
    }

    // Hukuki Danışmanlık için süre bazlı minimum fiyat kontrolü
    const isConsultation = selectedSpecialization === 'Hukuki Danışmanlık';
    
    for (const subService of enabledSubServices) {
      let minFee = subService.baseFee;
      
      // Hukuki Danışmanlık için süre bazlı minimum fiyat hesabı
      if (isConsultation && (consultationDuration === 90 || consultationDuration === 120)) {
        // 90dk veya 120dk için ek saat ücreti ekle
        const additionalFee = subService.baseAdditionalHourFee || 0;
        minFee = subService.baseFee + additionalFee;
      }
      
      if (subService.price < minFee) {
        const durationText = (consultationDuration === 90 || consultationDuration === 120) 
          ? ` (${consultationDuration}dk için)` 
          : '';
        toast({
          title: "Hata",
          description: `${subService.name} için 2026 AAÜT minimum ücret${durationText} ${minFee.toLocaleString('tr-TR')} TL olmalıdır.`,
          variant: "destructive",
        });
        return;
      }
    }

    setSaving(true);
    
    try {
      const newServices: LawyerService[] = [];
      
      for (const subService of enabledSubServices) {
        const serviceName = `${selectedSpecialization} - ${subService.name}`;
        
        const { data, error } = await supabase
          .from('lawyer_services')
          .insert({
            lawyer_id: lawyerId,
            service_name: serviceName,
            price: subService.price,
            duration: isConsultation ? consultationDuration : null,
            description: JSON.stringify({ 
              feeType: subService.feeType,
              modifierPercentages: subService.modifierPercentages 
            }),
            is_active: true,
          })
          .select()
          .single();
        
        if (error) throw error;
        if (data) newServices.push(data);
      }
      
      setServices([...services, ...newServices]);
      setIsDialogOpen(false);
      
      toast({
        title: "Hizmetler eklendi",
        description: `${selectedSpecialization} alanındaki hizmetler başarıyla eklendi.`,
      });
    } catch (error) {
      console.error('Error saving services:', error);
      toast({
        title: "Hata",
        description: "Hizmetler kaydedilirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConsultationTypeChange = async (value: string) => {
    if (!value || !lawyerId) return;
    
    setSavingConsultationType(true);
    try {
      const { error } = await supabase
        .from('lawyers')
        .update({ consultation_type: value })
        .eq('id', lawyerId);
      
      if (error) throw error;
      
      setConsultationType(value);
      toast({
        title: "Güncellendi",
        description: "Hizmet türü başarıyla güncellendi.",
      });
    } catch (error) {
      console.error('Error updating consultation type:', error);
      toast({
        title: "Hata",
        description: "Hizmet türü güncellenirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setSavingConsultationType(false);
    }
  };

  const toggleCard = (spec: string) => {
    setOpenCards(prev => ({ ...prev, [spec]: !prev[spec] }));
  };

  const availableSpecializations = ALL_SPECIALIZATIONS.filter(
    spec => !uniqueSpecializations.includes(spec)
  );

  const getFeeTypeLabel = (feeType: string) => {
    switch (feeType) {
      case 'MAKTU': return 'Maktu';
      case 'NISPI': return 'Nispi';
      case 'MAKTU_OR_NISPI': return 'Maktu/Nispi';
      default: return feeType;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5" />
              Hizmetlerim
            </CardTitle>
            <CardDescription>
              2026 AAÜT uyumlu hizmetlerinizi yönetin. En fazla {MAX_LAWYER_SPECIALIZATIONS} uzmanlık alanı ekleyebilirsiniz.
            </CardDescription>
          </div>
          
          {!lawyerProfileComplete && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <div className="text-sm">
                <p className="text-destructive font-medium">Profil Eksik</p>
                <p className="text-muted-foreground">
                  Hizmet eklemek için önce{' '}
                  <Link to="/profil-ayarlari" className="text-primary underline hover:no-underline">
                    profil bilgilerinizi
                  </Link>{' '}
                  tamamlayın: {missingFields.join(', ')}
                </p>
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">Hizmet Türü:</span>
              <ToggleGroup 
                type="single" 
                value={consultationType} 
                onValueChange={handleConsultationTypeChange}
                disabled={savingConsultationType}
                className="bg-muted rounded-lg p-1"
              >
                <ToggleGroupItem value="online" aria-label="Online" className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 py-1.5 text-sm">
                  <Video className="w-4 h-4 mr-1" />
                  Online
                </ToggleGroupItem>
                <ToggleGroupItem value="yüz yüze" aria-label="Yüz Yüze" className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 py-1.5 text-sm">
                  <Building2 className="w-4 h-4 mr-1" />
                  Yüz Yüze
                </ToggleGroupItem>
                <ToggleGroupItem value="her ikisi" aria-label="Her İkisi" className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 py-1.5 text-sm">
                  <Monitor className="w-4 h-4 mr-1" />
                  Her İkisi
                </ToggleGroupItem>
              </ToggleGroup>
              {savingConsultationType && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  onClick={handleAddSpecialization} 
                  className="bg-primary hover:bg-primary/90"
                  disabled={uniqueSpecializations.length >= MAX_LAWYER_SPECIALIZATIONS}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Uzmanlık Alanı Ekle
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5" />
                    Yeni Uzmanlık Alanı Ekle
                  </DialogTitle>
                  <DialogDescription>
                    Uzmanlık alanı seçin ve her alt hizmet için 2026 AAÜT uyumlu fiyatınızı belirleyin.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  {/* Legal Disclaimer */}
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-amber-800 dark:text-amber-200">{LEGAL_DISCLAIMER}</p>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="specialization">Uzmanlık Alanı</Label>
                    <Select value={selectedSpecialization} onValueChange={handleSpecializationChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Uzmanlık alanı seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableSpecializations.map((spec) => (
                          <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedSpecialization === 'Hukuki Danışmanlık' && (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="duration">Danışmanlık Süresi</Label>
                        <Select value={consultationDuration.toString()} onValueChange={(value) => setConsultationDuration(Number(value))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CONSULTATION_DURATIONS.map((duration) => (
                              <SelectItem key={duration.value} value={duration.value.toString()}>
                                {duration.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Süre bazlı minimum fiyat bilgisi */}
                      <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <div className="flex items-start gap-2">
                          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                          <div className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                            <p className="font-medium">AAÜT Minimum Ücret Bilgisi:</p>
                            <p>• <strong>45dk / 60dk:</strong> Sözlü min. 4.000 TL, Yazılı min. 7.000 TL</p>
                            <p>• <strong>90dk / 120dk:</strong> Sözlü min. 4.000 + 1.800 = 5.800 TL, Yazılı min. 7.000 + 3.500 = 10.500 TL</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedSpecialization && subServicePrices.length > 0 && (
                    <div className="space-y-3">
                      <Label>Alt Hizmetler ve Fiyatlar (2026 AAÜT)</Label>
                      <div className="border rounded-lg p-4 space-y-3 max-h-[300px] overflow-y-auto">
                        {subServicePrices.map((subService, index) => {
                          const isConsultationService = selectedSpecialization === 'Hukuki Danışmanlık';
                          const priceLabel = isConsultationService ? 'İlk Saat:' : 'Hizmet Bedeli:';
                          
                          // Seçilen yüzdelerle hesaplanan maksimum bedeli hesapla
                          const totalModifierPercent = Object.values(subService.modifierPercentages).reduce((sum, p) => sum + (p || 0), 0);
                          const totalQuestionFactorPercent = Object.values(subService.questionFactorPercentages).reduce((sum, p) => sum + (p || 0), 0);
                          const totalPercent = totalModifierPercent + totalQuestionFactorPercent;
                          const calculatedMaxPrice = Math.round(subService.price * (1 + totalPercent / 100));
                          
                          return (
                            <div 
                              key={subService.id} 
                              className={`p-4 rounded-lg border transition-colors ${
                                subService.enabled 
                                  ? 'bg-primary/5 border-primary/20' 
                                  : 'bg-muted/30 border-muted opacity-60'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3 flex-1">
                                  <Checkbox
                                    id={`sub-${index}`}
                                    checked={subService.enabled}
                                    onCheckedChange={(checked) => handleSubServiceToggle(index, checked as boolean)}
                                    className="mt-1"
                                  />
                                  <div className="flex-1">
                                    <label 
                                      htmlFor={`sub-${index}`}
                                      className={`text-sm font-medium cursor-pointer ${!subService.enabled && 'line-through text-muted-foreground'}`}
                                    >
                                      {subService.name}
                                    </label>
                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                      <Badge variant="outline" className="text-xs">
                                        {getFeeTypeLabel(subService.feeType)}
                                      </Badge>
                                      <span className="text-xs text-muted-foreground">
                                        AAÜT Min: {subService.baseFee.toLocaleString('tr-TR')} TL
                                      </span>
                                      {subService.baseAdditionalHourFee && (
                                        <span className="text-xs text-muted-foreground">
                                          (Ek saat min: {subService.baseAdditionalHourFee.toLocaleString('tr-TR')} TL)
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-col gap-2 items-end">
                                  {/* Hizmet bedeli */}
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground whitespace-nowrap">{priceLabel}</span>
                                    <Input
                                      type="number"
                                      value={subService.price}
                                      onChange={(e) => handleSubServicePriceChange(index, Number(e.target.value))}
                                      min={subService.baseFee}
                                      className="w-28 text-right h-8"
                                      disabled={!subService.enabled}
                                    />
                                    <span className="text-sm text-muted-foreground">TL</span>
                                  </div>
                                  {/* Ek saat ücreti - sadece danışmanlık hizmetleri için */}
                                  {subService.baseAdditionalHourFee !== null && (
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-muted-foreground whitespace-nowrap">Ek Saat:</span>
                                      <Input
                                        type="number"
                                        value={subService.additionalHourPrice || 0}
                                        onChange={(e) => handleAdditionalHourPriceChange(index, Number(e.target.value))}
                                        min={subService.baseAdditionalHourFee}
                                        className="w-28 text-right h-8"
                                        disabled={!subService.enabled}
                                      />
                                      <span className="text-sm text-muted-foreground">TL</span>
                                    </div>
                                  )}
                                  {/* Seçilen yüzdeliklerle hesaplanmış maksimum bedel - sadece Hukuki Danışmanlık dışındaki hizmetler için */}
                                  {!isConsultationService && subService.enabled && totalPercent > 0 && (
                                    <div className="flex items-center gap-2 mt-1 pt-1 border-t border-dashed">
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <div className="flex items-center gap-1 cursor-help">
                                            <span className="text-xs text-primary font-medium whitespace-nowrap">Maks. Bedel (+%{totalPercent}):</span>
                                            <Info className="h-3 w-3 text-primary" />
                                          </div>
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs">
                                          <p>Müvekkil tüm faktörleri ve soruları seçtiğinde uygulanacak maksimum hizmet bedelidir.</p>
                                        </TooltipContent>
                                      </Tooltip>
                                      <span className="text-sm font-bold text-primary">{calculatedMaxPrice.toLocaleString('tr-TR')} TL</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {subServicePrices.filter(s => s.enabled).length} / {subServicePrices.length} hizmet seçili
                      </p>
                      
                      {/* Fiyatı Etkileyen Faktörler - Sadece Hukuki Danışmanlık dışındaki alanlar için */}
                      {selectedSpecialization !== 'Hukuki Danışmanlık' && (
                        <>
                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center gap-2 mb-3">
                              <Settings2 className="h-4 w-4 text-primary" />
                              <h4 className="text-sm font-medium">Fiyatı Etkileyen Faktörler</h4>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-3 w-3 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p>Her faktör için uygulamak istediğiniz yüzde oranını seçin. Bu oranlar tüm hizmetlere uygulanır.</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <div className="grid grid-cols-2 gap-2 p-3 rounded-lg border bg-muted/30">
                              {Object.values(PRICE_MODIFIERS).map((modifier) => {
                                const firstEnabledService = subServicePrices.find(s => s.enabled);
                                const currentPercent = firstEnabledService?.modifierPercentages?.[modifier.id] || 0;
                                
                                return (
                                  <div 
                                    key={modifier.id} 
                                    className="flex items-center gap-2 text-xs"
                                  >
                                    <div className="flex items-center gap-1 flex-1">
                                      <span className="truncate">{modifier.label}</span>
                                      <Tooltip>
                                        <TooltipTrigger>
                                          <Info className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                        </TooltipTrigger>
                                        <TooltipContent className="max-w-xs">
                                          <p>{modifier.description}</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </div>
                                    <Select
                                      value={currentPercent.toString()}
                                      onValueChange={(value) => handleModifierPercentageChange(0, modifier.id, parseInt(value), true)}
                                    >
                                      <SelectTrigger className="w-20 h-7 text-xs">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {MODIFIER_PERCENTAGE_OPTIONS.map((opt) => (
                                          <SelectItem key={opt.value} value={opt.value.toString()} className="text-xs">
                                            {opt.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          
                          {/* Müvekkil Soru Faktörleri - Sadece Hukuki Danışmanlık dışındaki alanlar için */}
                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center gap-2 mb-3">
                              <FileQuestion className="h-4 w-4 text-primary" />
                              <h4 className="text-sm font-medium">Müvekkil Soru Faktörleri</h4>
                            </div>
                            <p className="text-xs text-muted-foreground mb-3">
                              Müvekkillerin cevaplarına göre fiyata uygulanacak yüzde oranlarını belirleyin. Her soru için varsayılan değer belirlenmiş ancak özelleştirebilirsiniz.
                            </p>
                            <div className="space-y-2">
                              {(SPECIALIZATION_QUESTIONS[selectedSpecialization] || []).map((question, qIdx) => {
                                if (question.affectedModifier === 'NISPI_HESAP') {
                                  return (
                                    <div key={question.id} className="flex items-center justify-between p-2 rounded bg-muted/30 text-xs">
                                      <span className="text-muted-foreground">{question.question}</span>
                                      <Badge variant="outline">Otomatik Nispi</Badge>
                                    </div>
                                  );
                                }
                                
                                const firstEnabledService = subServicePrices.find(s => s.enabled);
                                const currentPercent = firstEnabledService?.questionFactorPercentages?.[question.id] ?? question.defaultImpactPercent;
                                
                                return (
                                  <div key={question.id} className="flex items-center justify-between gap-3 p-2 rounded border bg-card">
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium truncate">{question.question}</p>
                                      <p className="text-xs text-muted-foreground truncate">{question.helpText}</p>
                                    </div>
                                    <Select
                                      value={currentPercent.toString()}
                                      onValueChange={(value) => {
                                        const newPrices = subServicePrices.map(sp => ({
                                          ...sp,
                                          questionFactorPercentages: {
                                            ...sp.questionFactorPercentages,
                                            [question.id]: parseInt(value)
                                          }
                                        }));
                                        setSubServicePrices(newPrices);
                                      }}
                                    >
                                      <SelectTrigger className="w-20 h-7 text-xs">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {MODIFIER_PERCENTAGE_OPTIONS.map((opt) => (
                                          <SelectItem key={opt.value} value={opt.value.toString()} className="text-xs">
                                            {opt.label}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                );
                              })}
                              
                              {/* Genel faktörler */}
                              <div className="mt-2 pt-2 border-t">
                                <p className="text-xs text-muted-foreground mb-2">Genel Faktörler:</p>
                                {GENERAL_QUESTIONS.map((question) => {
                                  const firstEnabledService = subServicePrices.find(s => s.enabled);
                                  const currentPercent = firstEnabledService?.questionFactorPercentages?.[question.id] ?? question.defaultImpactPercent;
                                  
                                  return (
                                    <div key={question.id} className="flex items-center justify-between gap-3 p-2 rounded border bg-card mb-1">
                                      <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium truncate">{question.question}</p>
                                      </div>
                                      <Select
                                        value={currentPercent.toString()}
                                        onValueChange={(value) => {
                                          const newPrices = subServicePrices.map(sp => ({
                                            ...sp,
                                            questionFactorPercentages: {
                                              ...sp.questionFactorPercentages,
                                              [question.id]: parseInt(value)
                                            }
                                          }));
                                          setSubServicePrices(newPrices);
                                        }}
                                      >
                                        <SelectTrigger className="w-20 h-7 text-xs">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {MODIFIER_PERCENTAGE_OPTIONS.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value.toString()} className="text-xs">
                                              {opt.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {!selectedSpecialization && (
                    <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
                      <AlertCircle className="w-5 h-5 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Uzmanlık alanı seçtiğinizde 2026 AAÜT uyumlu alt hizmetler ve minimum fiyatlar görünecektir.
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-2 pt-4">
                    <Button 
                      onClick={handleSaveServices} 
                      disabled={saving || !selectedSpecialization || subServicePrices.length === 0} 
                      className="flex-1"
                    >
                      {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Kaydet
                    </Button>
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                      İptal
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Legal Disclaimer Banner */}
          <div className="mb-4 p-3 bg-muted/50 border rounded-lg">
            <p className="text-xs text-muted-foreground">{LEGAL_DISCLAIMER}</p>
          </div>

          {/* Limit indicator */}
          <div className="mb-4 flex items-center gap-2">
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className="bg-primary rounded-full h-2 transition-all"
                style={{ width: `${(uniqueSpecializations.length / MAX_LAWYER_SPECIALIZATIONS) * 100}%` }}
              />
            </div>
            <span className="text-sm text-muted-foreground">
              {uniqueSpecializations.length}/{MAX_LAWYER_SPECIALIZATIONS} uzmanlık alanı
            </span>
          </div>

          {uniqueSpecializations.length === 0 ? (
            <div className="text-center py-8">
              <Scale className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Henüz hizmet eklenmemiş</p>
              <p className="text-sm text-muted-foreground">Uzmanlık alanı ekleyerek başlayın</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedServices).map(([specialization, specServices]) => {
                const isOpen = openCards[specialization] ?? true;
                const isConsultation = specialization === 'Hukuki Danışmanlık';
                
                return (
                  <Collapsible key={specialization} open={isOpen} onOpenChange={() => toggleCard(specialization)}>
                    <div className="border rounded-lg overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center justify-between p-4 bg-muted/50 cursor-pointer hover:bg-muted transition-colors">
                          <div className="flex items-center gap-3">
                            <Scale className="w-5 h-5 text-primary" />
                            <div>
                              <h3 className="font-medium">{specialization}</h3>
                              <p className="text-xs text-muted-foreground">
                                {specServices.length} hizmet
                                {isConsultation && specServices[0]?.duration && (
                                  <span className="ml-2 flex items-center gap-1 inline-flex">
                                    <Clock className="w-3 h-3" />
                                    {specServices[0].duration} dk
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSpecialization(specialization);
                              }}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>
                        </div>
                      </CollapsibleTrigger>
                      
                      <CollapsibleContent>
                        <div className="divide-y">
                          {specServices.map((service) => {
                            const subServiceName = service.service_name.split(' - ')[1] || service.service_name;
                            const isEditing = editingServiceId === service.id;
                            
                            const legalServices = getServicesBySpecialization(specialization);
                            const legalService = legalServices.find(s => s.name === subServiceName);
                            const minFee = legalService?.baseFee || 0;
                            const feeType = legalService?.feeType || 'MAKTU';
                            
                            return (
                              <div key={service.id} className="flex items-center justify-between p-3 hover:bg-secondary/30 transition-colors">
                                <div className="flex-1">
                                  <p className="text-sm font-medium">{subServiceName}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="outline" className="text-xs">
                                      {getFeeTypeLabel(feeType)}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                      AAÜT Min: {minFee.toLocaleString('tr-TR')} TL
                                    </span>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {isEditing ? (
                                    <>
                                      <Input
                                        type="number"
                                        value={editingPrice}
                                        onChange={(e) => setEditingPrice(Number(e.target.value))}
                                        min={minFee}
                                        className="w-28 text-right h-8"
                                      />
                                      <span className="text-sm text-muted-foreground">TL</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleSaveEdit(service)}
                                        disabled={savingEdit}
                                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                                      >
                                        {savingEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4 rotate-45" />}
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleCancelEdit}
                                        className="h-8 w-8 p-0"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </>
                                  ) : (
                                    <>
                                      <p className="font-bold text-primary">
                                        {service.price.toLocaleString('tr-TR')} TL
                                      </p>
                                      
                                      <Badge variant={service.is_active ? "default" : "secondary"} className="text-xs">
                                        {service.is_active ? "Aktif" : "Pasif"}
                                      </Badge>
                                      
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => handleStartEdit(service)}
                                        className="h-8 w-8 p-0"
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </Button>
                                      
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => handleDeleteService(service.id)}
                                        className="text-destructive hover:text-destructive h-8 w-8 p-0"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ön Görüşme Katılım Bedeli Ayarları */}
      {services.length > 0 && (
        <ConsultationFeeSettings 
          lawyerServices={services.map(s => ({ id: s.id, service_name: s.service_name, price: s.price }))}
        />
      )}
    </TooltipProvider>
  );
};

export default LawyerServicesManager;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, Scale, Loader2, Clock, AlertCircle, ChevronDown, ChevronUp, Check, Video, Building2, Monitor } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { SPECIALIZATIONS, SUB_SPECIALIZATIONS, MAX_LAWYER_SPECIALIZATIONS } from '@/constants/specializations';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface LawyerService {
  id: string;
  service_name: string;
  price: number;
  duration: number | null;
  description: string | null;
  is_active: boolean | null;
}

interface SubServicePrice {
  name: string;
  price: number;
  enabled: boolean;
}

interface SpecializationWithServices {
  specialization: string;
  subServices: SubServicePrice[];
  isOpen?: boolean;
}

const LawyerServicesManager: React.FC = () => {
  const [services, setServices] = useState<LawyerService[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [lawyerProfileComplete, setLawyerProfileComplete] = useState(true);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  
  // Form state for adding new specialization
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [subServicePrices, setSubServicePrices] = useState<SubServicePrice[]>([]);
  const [consultationDuration, setConsultationDuration] = useState(60);
  const [consultationType, setConsultationType] = useState<string>('online');
  const [savingConsultationType, setSavingConsultationType] = useState(false);
  
  // Track which specialization cards are open
  const [openCards, setOpenCards] = useState<Record<string, boolean>>({});
  
  // Edit mode state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<number>(0);
  const [savingEdit, setSavingEdit] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();

  // Group services by specialization (first part before " - ")
  const groupedServices = React.useMemo(() => {
    const groups: Record<string, LawyerService[]> = {};
    
    services.forEach(service => {
      // Extract specialization from service name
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

  // Fetch lawyer ID and services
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
        
        // Set consultation type from database
        if (lawyerData.consultation_type) {
          setConsultationType(lawyerData.consultation_type);
        }
        
        // Check if required profile fields are complete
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
    
    // Get sub-specializations and set initial prices to TBB minimum, all enabled by default
    const subSpecs = SUB_SPECIALIZATIONS[spec] || [];
    setSubServicePrices(
      subSpecs.map(sub => ({
        name: sub.name,
        price: sub.minFee,
        enabled: true
      }))
    );
  };

  const handleSubServiceToggle = (index: number, enabled: boolean) => {
    const updatedPrices = [...subServicePrices];
    updatedPrices[index] = {
      ...updatedPrices[index],
      enabled
    };
    setSubServicePrices(updatedPrices);
  };

  const handleSubServicePriceChange = (index: number, price: number) => {
    const updatedPrices = [...subServicePrices];
    const subSpecs = SUB_SPECIALIZATIONS[selectedSpecialization] || [];
    const minFee = subSpecs[index]?.minFee || 0;
    
    // Ensure price is at least the minimum
    updatedPrices[index] = {
      ...updatedPrices[index],
      price: Math.max(price, minFee)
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

    // Get min fee for this sub-service
    const parts = service.service_name.split(' - ');
    const specialization = parts[0];
    const subServiceName = parts[1];
    const subSpecs = SUB_SPECIALIZATIONS[specialization] || [];
    const subSpec = subSpecs.find(s => s.name === subServiceName);
    const minFee = subSpec?.minFee || 0;

    if (editingPrice < minFee) {
      toast({
        title: "Hata",
        description: `Minimum ücret ${minFee.toLocaleString('tr-TR')} TL olmalıdır.`,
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

    // Check if specialization already exists
    if (uniqueSpecializations.includes(selectedSpecialization)) {
      toast({
        title: "Hata",
        description: "Bu uzmanlık alanı zaten ekli.",
        variant: "destructive",
      });
      return;
    }

    // Filter only enabled sub-services
    const enabledSubServices = subServicePrices.filter(s => s.enabled);
    
    if (enabledSubServices.length === 0) {
      toast({
        title: "Hata",
        description: "En az bir alt hizmet seçmelisiniz.",
        variant: "destructive",
      });
      return;
    }

    // Validate prices
    const subSpecs = SUB_SPECIALIZATIONS[selectedSpecialization] || [];
    for (const subService of enabledSubServices) {
      const subSpec = subSpecs.find(s => s.name === subService.name);
      const minFee = subSpec?.minFee || 0;
      if (subService.price < minFee) {
        toast({
          title: "Hata",
          description: `${subService.name} için minimum ücret ${minFee.toLocaleString('tr-TR')} TL olmalıdır.`,
          variant: "destructive",
        });
        return;
      }
    }

    setSaving(true);
    
    try {
      const newServices: LawyerService[] = [];
      const isConsultation = selectedSpecialization === 'Hukuki Danışmanlık';
      
      // Only save enabled sub-services
      for (const subService of enabledSubServices) {
        const serviceName = `${selectedSpecialization} - ${subService.name}`;
        
        const { data, error } = await supabase
          .from('lawyer_services')
          .insert({
            lawyer_id: lawyerId,
            service_name: serviceName,
            price: subService.price,
            duration: isConsultation ? consultationDuration : null,
            description: null,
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
    setOpenCards(prev => ({
      ...prev,
      [spec]: !prev[spec]
    }));
  };

  const availableSpecializations = ['Hukuki Danışmanlık', 'Arabuluculuk', 'Uzlaştırma', ...SPECIALIZATIONS].filter(
    spec => !uniqueSpecializations.includes(spec)
  );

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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Hizmetlerim</CardTitle>
          <CardDescription>
            Sunduğunuz hukuki hizmetleri yönetin. En fazla {MAX_LAWYER_SPECIALIZATIONS} uzmanlık alanı ekleyebilirsiniz.
            <br />
            <span className="text-xs">Tüm fiyatlar TBB asgari brüt ücret tarifesine uygun olmalıdır.</span>
          </CardDescription>
        </div>
        
        {/* Profile incomplete warning */}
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
        
        <div className="flex items-center gap-3">
          {/* Consultation Type Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground whitespace-nowrap">Hizmet Türü:</span>
            <ToggleGroup 
              type="single" 
              value={consultationType} 
              onValueChange={handleConsultationTypeChange}
              disabled={savingConsultationType}
              className="bg-muted rounded-lg p-1"
            >
              <ToggleGroupItem 
                value="online" 
                aria-label="Online"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 py-1.5 text-sm"
              >
                <Video className="w-4 h-4 mr-1" />
                Online
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="yüz yüze" 
                aria-label="Yüz Yüze"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 py-1.5 text-sm"
              >
                <Building2 className="w-4 h-4 mr-1" />
                Yüz Yüze
              </ToggleGroupItem>
              <ToggleGroupItem 
                value="her ikisi" 
                aria-label="Her İkisi"
                className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-3 py-1.5 text-sm"
              >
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
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Uzmanlık Alanı Ekle</DialogTitle>
              <DialogDescription>
                Uzmanlık alanı seçin ve her alt hizmet için fiyatınızı belirleyin. Fiyatlar TBB asgari tarifesine uygun olmalıdır.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="specialization">Uzmanlık Alanı</Label>
                <Select value={selectedSpecialization} onValueChange={handleSpecializationChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Uzmanlık alanı seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSpecializations.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {spec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Duration selection only for Hukuki Danışmanlık */}
              {selectedSpecialization === 'Hukuki Danışmanlık' && (
                <div>
                  <Label htmlFor="duration">Danışmanlık Süresi</Label>
                  <Select 
                    value={consultationDuration.toString()} 
                    onValueChange={(value) => setConsultationDuration(Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 dakika</SelectItem>
                      <SelectItem value="45">45 dakika</SelectItem>
                      <SelectItem value="60">60 dakika</SelectItem>
                      <SelectItem value="90">90 dakika</SelectItem>
                      <SelectItem value="120">120 dakika</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Sub-specializations with prices */}
              {selectedSpecialization && subServicePrices.length > 0 && (
                <div className="space-y-3">
                  <Label>Alt Hizmetler ve Fiyatlar</Label>
                  <div className="border rounded-lg p-4 space-y-3 max-h-[300px] overflow-y-auto">
                    {subServicePrices.map((subService, index) => {
                      const subSpecs = SUB_SPECIALIZATIONS[selectedSpecialization] || [];
                      const subSpec = subSpecs.find(s => s.name === subService.name);
                      const minFee = subSpec?.minFee || 0;
                      
                      return (
                        <div 
                          key={subService.name} 
                          className={`flex items-center justify-between gap-4 p-3 rounded-lg border transition-colors ${
                            subService.enabled 
                              ? 'bg-primary/5 border-primary/20' 
                              : 'bg-muted/30 border-muted opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              id={`sub-${index}`}
                              checked={subService.enabled}
                              onCheckedChange={(checked) => handleSubServiceToggle(index, checked as boolean)}
                            />
                            <div className="flex-1">
                              <label 
                                htmlFor={`sub-${index}`}
                                className={`text-sm font-medium cursor-pointer ${!subService.enabled && 'line-through text-muted-foreground'}`}
                              >
                                {subService.name}
                              </label>
                              <p className="text-xs text-muted-foreground">
                                Min: {minFee.toLocaleString('tr-TR')} TL
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              value={subService.price}
                              onChange={(e) => handleSubServicePriceChange(index, Number(e.target.value))}
                              min={minFee}
                              className="w-32 text-right"
                              disabled={!subService.enabled}
                            />
                            <span className="text-sm text-muted-foreground">TL</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {subServicePrices.filter(s => s.enabled).length} / {subServicePrices.length} hizmet seçili
                  </p>
                </div>
              )}

              {!selectedSpecialization && (
                <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
                  <AlertCircle className="w-5 h-5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Uzmanlık alanı seçtiğinizde alt hizmetler ve minimum fiyatlar görünecektir.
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
                          const subSpecs = SUB_SPECIALIZATIONS[specialization] || [];
                          const subSpec = subSpecs.find(s => s.name === subServiceName);
                          const minFee = subSpec?.minFee || 0;
                          
                          return (
                            <div key={service.id} className="flex items-center justify-between p-3 hover:bg-secondary/30 transition-colors">
                              <div className="flex-1">
                                <p className="text-sm font-medium">{subServiceName}</p>
                                {minFee > 0 && (
                                  <p className="text-xs text-muted-foreground">Min: {minFee.toLocaleString('tr-TR')} TL</p>
                                )}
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
  );
};

export default LawyerServicesManager;

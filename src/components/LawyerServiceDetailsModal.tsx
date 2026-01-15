import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Info, Briefcase, Calculator, AlertCircle, Calendar, Check, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PRICE_MODIFIERS, calculateFinalPrice, calculateNispiFee, LEGAL_DISCLAIMER } from '@/constants/feeRules';
import { supabase } from '@/integrations/supabase/client';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface LawyerService {
  id: string;
  service_name: string;
  description: string | null;
  price: number;
  duration: number | null;
  is_active: boolean;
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
  onRequestAppointment: (service: LawyerService, estimatedPrice: number) => void;
}

// Min-Max faktör aralıkları (test için random değerler)
const FACTOR_RANGES: Record<string, { min: number; max: number }> = {
  'taraf_sayisi': { min: 0, max: 20 },
  'cografi_zorluk': { min: 0, max: 25 },
  'dosya_karmasikligi': { min: 0, max: 15 },
  'delil_tespit': { min: 0, max: 15 },
  'aciliyet': { min: 0, max: 15 },
  'yargi_sureci': { min: 0, max: 25 },
  'ekstra_surec': { min: 0, max: 20 },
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
  const [services, setServices] = useState<LawyerService[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string | null>(null);

  // Fetch lawyer services from database
  useEffect(() => {
    const fetchServices = async () => {
      if (!isOpen || !lawyerId) return;
      
      setLoading(true);
      const { data, error } = await supabase
        .from('lawyer_services')
        .select('*')
        .eq('lawyer_id', lawyerId)
        .eq('is_active', true)
        .order('price', { ascending: true });

      if (!error && data) {
        setServices(data);
      }
      setLoading(false);
    };

    fetchServices();
  }, [isOpen, lawyerId]);

  // Calculate price range for a service
  const calculateServicePriceRange = (service: LawyerService): { minPrice: number; maxPrice: number } => {
    const basePrice = service.price;
    
    // Min price = base fee only
    const minPrice = basePrice;
    
    // Max price = base + all max factors
    let maxModifier = 0;
    Object.values(FACTOR_RANGES).forEach(range => {
      maxModifier += range.max;
    });
    
    const maxPrice = Math.round(basePrice * (1 + maxModifier / 100));
    
    return { minPrice, maxPrice };
  };

  // Calculate estimated price with selected factors
  const calculateEstimatedPrice = (service: LawyerService): number => {
    const basePrice = service.price;
    
    let totalModifier = 0;
    Object.entries(selectedModifierPercentages).forEach(([modId, val]) => {
      if (val > 0) totalModifier += val;
    });
    
    if (clientImpactPercent > 0) {
      totalModifier += clientImpactPercent;
    }

    return Math.round(basePrice * (1 + totalModifier / 100));
  };

  // Get total modifier percentage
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

  const handleRequestAppointment = () => {
    const service = services.find(s => s.id === selectedService);
    if (service) {
      const estimatedPrice = calculateEstimatedPrice(service);
      onRequestAppointment(service, estimatedPrice);
    }
  };

  const selectedServiceData = services.find(s => s.id === selectedService);

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            {lawyerName} - Hizmet Detayları
          </DialogTitle>
          <DialogDescription>
            Avukatın sunduğu hizmetler ve fiyat aralıkları
          </DialogDescription>
        </DialogHeader>

        <TooltipProvider>
          <div className="space-y-6">
            {/* Consultation Type */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <span className="text-sm font-medium">Çalışma Modeli:</span>
              <Badge variant="secondary">{consultationType}</Badge>
            </div>

            {/* Services List */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Calculator className="h-4 w-4 text-primary" />
                Tahmini Hizmet Bedelleri Aralıkları
              </h3>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Yükleniyor...</span>
                </div>
              ) : services.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground bg-muted/30 rounded-lg">
                  Bu avukat henüz hizmet tanımlamamış.
                </div>
              ) : (
                <RadioGroup 
                  value={selectedService || ''} 
                  onValueChange={setSelectedService}
                  className="space-y-3"
                >
                  {services.map((service) => {
                    const { minPrice, maxPrice } = calculateServicePriceRange(service);
                    const estimatedPrice = calculateEstimatedPrice(service);
                    const isSelected = selectedService === service.id;

                    return (
                      <div 
                        key={service.id} 
                        className={`p-4 border rounded-lg bg-card space-y-3 cursor-pointer transition-all ${
                          isSelected ? 'border-primary ring-2 ring-primary/20' : 'hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedService(service.id)}
                      >
                        {/* Service Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3">
                            <RadioGroupItem value={service.id} id={service.id} className="mt-1" />
                            <div>
                              <Label htmlFor={service.id} className="font-medium text-base cursor-pointer">
                                {service.service_name}
                              </Label>
                              {service.description && (
                                <p className="text-sm text-muted-foreground mt-1">{service.description}</p>
                              )}
                              {service.duration && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Süre: ~{service.duration} dakika
                                </p>
                              )}
                            </div>
                          </div>
                          {isSelected && (
                            <Badge className="bg-primary text-primary-foreground">
                              <Check className="h-3 w-3 mr-1" />
                              Seçili
                            </Badge>
                          )}
                        </div>

                        {/* Price Range */}
                        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Fiyat Aralığı:</span>
                          <span className="font-semibold text-primary">
                            {minPrice.toLocaleString('tr-TR')} TL - {maxPrice.toLocaleString('tr-TR')} TL
                          </span>
                        </div>

                        {/* Estimated Price with Selected Factors */}
                        {hasSelectedModifiers && (
                          <div className="flex items-center justify-between p-3 bg-primary/10 border border-primary/30 rounded-lg">
                            <div className="flex items-center gap-1">
                              <span className="text-sm font-medium">Tahmini Avukatlık Hizmet Bedeli</span>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p>Seçtiğiniz faktörlere göre hesaplanan tahmini bedel (+%{totalModifierPercent})</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <span className="font-bold text-primary text-lg">
                              {estimatedPrice.toLocaleString('tr-TR')} TL
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </RadioGroup>
              )}
            </div>

            {/* Selected Factors Summary */}
            {hasSelectedModifiers && (
              <div className="p-4 bg-secondary/50 rounded-lg space-y-2">
                <p className="text-sm font-medium flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Seçili Faktörler (+%{totalModifierPercent})
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(selectedModifierPercentages)
                    .filter(([_, val]) => val > 0)
                    .map(([modId, val]) => {
                      const mod = Object.values(PRICE_MODIFIERS).find(m => m.id === modId);
                      return mod ? (
                        <Badge key={modId} variant="outline" className="text-xs">
                          {mod.label} (+%{val})
                        </Badge>
                      ) : null;
                    })}
                  {clientImpactPercent > 0 && (
                    <Badge variant="outline" className="text-xs">
                      Müvekkil Soruları (+%{clientImpactPercent})
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Info Text */}
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg space-y-2">
              <p className="text-sm flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0 text-amber-600" />
                <span>
                  Ücret, dosyanın kapsamına göre değişebilir.
                  <br />
                  Nihai hizmet bedeli, AAÜT dikkate alınarak avukat ile yapılan görüşme süreci sonrasında netleşir.
                </span>
              </p>
            </div>

            {/* Request Appointment Button */}
            {selectedService && (
              <Button 
                onClick={handleRequestAppointment}
                className="w-full gap-2"
                size="lg"
              >
                <Calendar className="h-5 w-5" />
                Randevu Talep Et
              </Button>
            )}

            {/* Legal Disclaimer */}
            <div className="text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
              <AlertCircle className="h-3 w-3 inline mr-1" />
              {LEGAL_DISCLAIMER}
            </div>
          </div>
        </TooltipProvider>
      </DialogContent>
    </Dialog>
  );
};

export default LawyerServiceDetailsModal;

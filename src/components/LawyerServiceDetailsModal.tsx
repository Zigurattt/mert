import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Info, Briefcase, Calculator, AlertCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { PRICE_MODIFIERS, calculateFinalPrice, calculateNispiFee, LEGAL_DISCLAIMER } from '@/constants/feeRules';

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

interface LawyerServiceDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lawyerName: string;
  services: LawyerServiceItem[];
  consultationType: string;
  isMonetary: boolean | null;
  monetaryAmount: number;
  selectedModifierPercentages: Record<string, number>;
  extraPartyCount: number;
  clientImpactPercent: number;
}

const LawyerServiceDetailsModal: React.FC<LawyerServiceDetailsModalProps> = ({
  isOpen,
  onClose,
  lawyerName,
  services,
  consultationType,
  isMonetary,
  monetaryAmount,
  selectedModifierPercentages,
  extraPartyCount,
  clientImpactPercent,
}) => {
  // Calculate service price with all modifiers
  const calculateServicePrice = (service: LawyerServiceItem): { minPrice: number; maxPrice: number } => {
    const amount = monetaryAmount > 0 ? monetaryAmount : 0;
    const isServiceNispi = service.feeType === 'NISPI' || (service.feeType === 'MAKTU_OR_NISPI' && isMonetary);

    // Min price = base fee only (no modifiers)
    const minPrice = service.baseFee;

    // Max price = with all selected modifiers + service modifiers
    const clientModifierIds = Object.keys(selectedModifierPercentages).filter(k => selectedModifierPercentages[k] > 0);
    let maxPrice = calculateFinalPrice(
      service.baseFee,
      service.feeType as any,
      isMonetary || false,
      amount,
      [...service.modifiers, ...clientModifierIds],
      extraPartyCount,
      false
    );

    // Apply additional client question impact
    if (clientImpactPercent > 0) {
      maxPrice = Math.round(maxPrice * (1 + clientImpactPercent / 100));
    }

    return { minPrice, maxPrice };
  };

  // Calculate estimated price with selected factors
  const calculateEstimatedPrice = (service: LawyerServiceItem): number => {
    const amount = monetaryAmount > 0 ? monetaryAmount : 0;
    const clientModifierIds = Object.keys(selectedModifierPercentages).filter(k => selectedModifierPercentages[k] > 0);
    
    let price = calculateFinalPrice(
      service.baseFee,
      service.feeType as any,
      isMonetary || false,
      amount,
      [...service.modifiers, ...clientModifierIds],
      extraPartyCount,
      false
    );

    if (clientImpactPercent > 0) {
      price = Math.round(price * (1 + clientImpactPercent / 100));
    }

    return price;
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
                Hizmetler ve Fiyat Aralıkları
              </h3>

              {services.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground bg-muted/30 rounded-lg">
                  Bu avukat henüz hizmet tanımlamamış.
                </div>
              ) : (
                <div className="space-y-3">
                  {services.map((service, idx) => {
                    const { minPrice, maxPrice } = calculateServicePrice(service);
                    const estimatedPrice = calculateEstimatedPrice(service);

                    return (
                      <div key={idx} className="p-4 border rounded-lg bg-card space-y-3">
                        {/* Service Name */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium">{service.specialization}</p>
                            <p className="text-sm text-muted-foreground">{service.subService}</p>
                          </div>
                          <Badge variant="outline" className="text-xs whitespace-nowrap">
                            {service.feeType === 'MAKTU' ? 'Maktu' : service.feeType === 'NISPI' ? 'Nispi' : 'Maktu/Nispi'}
                          </Badge>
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
                              <span className="text-sm font-medium">Tahmini Hizmet Bedeli</span>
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

                        {/* Lawyer's Modifiers */}
                        {service.modifiers.length > 0 && (
                          <div className="text-xs text-muted-foreground">
                            <span className="font-medium">Avukatın eklediği faktörler: </span>
                            {service.modifiers.map((modId, i) => {
                              const mod = Object.values(PRICE_MODIFIERS).find(m => m.id === modId);
                              return mod ? (i > 0 ? ', ' : '') + mod.label : '';
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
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

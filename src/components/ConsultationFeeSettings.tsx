import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Info, Wallet, Save, AlertCircle, Loader2, Scale, HelpCircle, CheckCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

// Ön Görüşme Bedeli Limitleri - Hizmet Kategorisine Göre
const CONSULTATION_FEE_LIMITS: Record<string, { min: number; max: number; default: number }> = {
  'Hukuki Danışmanlık': { min: 250, max: 1500, default: 500 },
  'Ceza Hukuku': { min: 500, max: 3000, default: 1000 },
  'Medeni Hukuk': { min: 400, max: 2500, default: 800 },
  'İş Hukuku': { min: 400, max: 2000, default: 700 },
  'Ticaret Hukuku': { min: 500, max: 3000, default: 1000 },
  'İdare Hukuku': { min: 400, max: 2000, default: 700 },
  'Vergi Hukuku': { min: 500, max: 2500, default: 900 },
  'Gayrimenkul Hukuku': { min: 500, max: 2500, default: 900 },
  'Miras Hukuku': { min: 500, max: 2500, default: 900 },
  'İcra ve İflas Hukuku': { min: 300, max: 1500, default: 500 },
  'Tüketici Hukuku': { min: 250, max: 1000, default: 400 },
  'Fikri Mülkiyet': { min: 500, max: 3000, default: 1000 },
  'default': { min: 300, max: 2000, default: 600 },
};

interface ConsultationFeeSettingsProps {
  lawyerServices: { 
    id: string; 
    service_name: string; 
    price: number;
  }[];
  onSave?: () => void;
}

interface ServiceFee {
  serviceId: string;
  serviceName: string;
  specialization: string;
  fee: number;
  isEnabled: boolean;
}

const ConsultationFeeSettings: React.FC<ConsultationFeeSettingsProps> = ({ 
  lawyerServices,
  onSave 
}) => {
  const [serviceFees, setServiceFees] = useState<ServiceFee[]>([]);
  const [globalFee, setGlobalFee] = useState<number>(500);
  const [useGlobalFee, setUseGlobalFee] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Initialize service fees from props
  useEffect(() => {
    if (lawyerServices.length > 0) {
      const fees = lawyerServices.map(service => {
        const parts = service.service_name.split(' - ');
        const specialization = parts[0] || 'default';
        const limits = CONSULTATION_FEE_LIMITS[specialization] || CONSULTATION_FEE_LIMITS['default'];
        
        return {
          serviceId: service.id,
          serviceName: service.service_name,
          specialization,
          fee: limits.default,
          isEnabled: true,
        };
      });
      setServiceFees(fees);
    }
  }, [lawyerServices]);

  const getSpecializationLimits = (specialization: string) => {
    return CONSULTATION_FEE_LIMITS[specialization] || CONSULTATION_FEE_LIMITS['default'];
  };

  const handleFeeChange = (serviceId: string, value: number) => {
    setServiceFees(prev => prev.map(sf => {
      if (sf.serviceId === serviceId) {
        const limits = getSpecializationLimits(sf.specialization);
        const clampedValue = Math.max(limits.min, Math.min(limits.max, value));
        return { ...sf, fee: clampedValue };
      }
      return sf;
    }));
  };

  const handleToggleService = (serviceId: string, enabled: boolean) => {
    setServiceFees(prev => prev.map(sf => 
      sf.serviceId === serviceId ? { ...sf, isEnabled: enabled } : sf
    ));
  };

  const handleGlobalFeeChange = (value: number) => {
    const clampedValue = Math.max(250, Math.min(3000, value));
    setGlobalFee(clampedValue);
  };

  const handleSave = async () => {
    setSaving(true);
    
    try {
      // In a real app, save to database
      // For now, simulate save
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Kaydedildi",
        description: "Ön görüşme bedeli ayarlarınız güncellendi.",
      });
      
      onSave?.();
    } catch (error) {
      console.error('Error saving consultation fees:', error);
      toast({
        title: "Hata",
        description: "Ayarlar kaydedilirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Group services by specialization
  const groupedServices = serviceFees.reduce((acc, sf) => {
    if (!acc[sf.specialization]) {
      acc[sf.specialization] = [];
    }
    acc[sf.specialization].push(sf);
    return acc;
  }, {} as Record<string, ServiceFee[]>);

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Ön Görüşme Katılım Bedeli Ayarları
          </CardTitle>
          <CardDescription>
            Müvekkillerden ön görüşme için alınacak katılım bedelini belirleyin.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Bilgilendirme */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm space-y-2">
                <p className="font-medium text-blue-700 dark:text-blue-300">
                  Ön Görüşme Katılım Bedeli Nasıl Çalışır?
                </p>
                <ul className="text-muted-foreground space-y-1">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">1.</span>
                    Müvekkil randevu talebinde bulunduğunda, belirlediğiniz ön görüşme bedelini öder.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">2.</span>
                    Bu ödeme platform emanetinde tutulur, size otomatik olarak aktarılmaz.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">3.</span>
                    Görüşme sonrasında üç seçeneğiniz vardır:
                  </li>
                </ul>
                <div className="pl-6 space-y-1 text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-red-500" />
                    <span><strong>Müvekkile İade:</strong> Davadan vazgeçerseniz</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-blue-500" />
                    <span><strong>Hizmet Bedeline Mahsup:</strong> Dava hizmeti anlaşılırsa</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span><strong>Ön Görüşme Bedeli:</strong> Müvekkil hizmetten vazgeçerse</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Genel veya Hizmet Bazlı Seçimi */}
          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <Scale className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Sabit Ücret Uygula</p>
                <p className="text-sm text-muted-foreground">
                  Tüm hizmetler için aynı ön görüşme bedeli uygulansın
                </p>
              </div>
            </div>
            <Switch
              checked={useGlobalFee}
              onCheckedChange={setUseGlobalFee}
            />
          </div>

          {useGlobalFee ? (
            /* Genel Ücret */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Sabit Ön Görüşme Bedeli</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={globalFee}
                    onChange={(e) => handleGlobalFeeChange(Number(e.target.value))}
                    className="w-32 text-right"
                    min={250}
                    max={3000}
                  />
                  <span className="text-muted-foreground">TL</span>
                </div>
              </div>
              <Slider
                value={[globalFee]}
                onValueChange={([value]) => handleGlobalFeeChange(value)}
                min={250}
                max={3000}
                step={50}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Min: 250 TL</span>
                <span>Maks: 3.000 TL</span>
              </div>
            </div>
          ) : (
            /* Hizmet Bazlı Ücretler */
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <h4 className="font-medium">Hizmet Bazlı Ön Görüşme Bedelleri</h4>
                <Tooltip>
                  <TooltipTrigger>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Her hizmet kategorisi için farklı limit aralıkları belirlenmiştir. 
                    Bu limitler hizmetin karmaşıklığına göre değişir.</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {Object.entries(groupedServices).map(([specialization, services]) => {
                const limits = getSpecializationLimits(specialization);
                
                return (
                  <div key={specialization} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium text-sm flex items-center gap-2">
                        {specialization}
                        <Badge variant="outline" className="text-xs">
                          {limits.min} - {limits.max} TL
                        </Badge>
                      </h5>
                    </div>
                    
                    <div className="space-y-2 pl-4 border-l-2 border-muted">
                      {services.map((sf) => (
                        <div 
                          key={sf.serviceId} 
                          className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                            sf.isEnabled ? 'bg-card' : 'bg-muted/30 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Switch
                              checked={sf.isEnabled}
                              onCheckedChange={(checked) => handleToggleService(sf.serviceId, checked)}
                            />
                            <span className={`text-sm ${!sf.isEnabled && 'line-through text-muted-foreground'}`}>
                              {sf.serviceName.split(' - ')[1] || sf.serviceName}
                            </span>
                          </div>
                          
                          {sf.isEnabled && (
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={sf.fee}
                                onChange={(e) => handleFeeChange(sf.serviceId, Number(e.target.value))}
                                className="w-24 h-8 text-right text-sm"
                                min={limits.min}
                                max={limits.max}
                              />
                              <span className="text-sm text-muted-foreground">TL</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Uyarı */}
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-amber-800 dark:text-amber-200">
                Belirlediğiniz ön görüşme bedeli, müvekkillerin randevu talebinde bulunurken göreceği 
                bedeldir. Çok yüksek bedeller müvekkil sayınızı azaltabilir, çok düşük bedeller ise 
                ciddi olmayan talepleri artırabilir.
              </p>
            </div>
          </div>

          <Separator />

          {/* Kaydet Butonu */}
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Ayarları Kaydet
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
};

export default ConsultationFeeSettings;

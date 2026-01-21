import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PlusCircle, AlertCircle, HelpCircle, ChevronDown, ChevronUp, Scale, Globe, Briefcase, Calculator } from "lucide-react";
import { SPECIALIZATIONS } from "@/constants/specializations";
import { LEGAL_SERVICES, getServicesBySpecialization } from "@/constants/legalServices";
import { SPECIALIZATION_QUESTIONS, COMMON_PRICE_FACTORS } from "@/constants/clientQuestions";
import { PRICE_MODIFIERS, calculateFinalPrice, NISPI_BRACKETS } from "@/constants/feeRules";
import { caseListingSchema } from "@/lib/validations/case-listing";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ZodError } from "zod";

// Dil seçenekleri
const LANGUAGES = [
  { value: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { value: 'en', label: 'İngilizce', flag: '🇬🇧' },
  { value: 'de', label: 'Almanca', flag: '🇩🇪' },
  { value: 'ar', label: 'Arapça', flag: '🇸🇦' },
  { value: 'ru', label: 'Rusça', flag: '🇷🇺' },
  { value: 'fr', label: 'Fransızca', flag: '🇫🇷' },
];

interface SpecializationMinPrice {
  specialization: string;
  min_price: number;
}

interface FactorAnswer {
  factorId: string;
  value: number;
  label: string;
}

interface QuestionAnswer {
  questionId: string;
  answer: string | number | boolean;
  questionText: string;
}

interface SelectedService {
  id: string;
  name: string;
  baseFee: number;
  feeType: string;
}

const CaseListingForm = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [canCreateToday, setCanCreateToday] = useState(true);
  const [minPrices, setMinPrices] = useState<SpecializationMinPrice[]>([]);
  const [clientId, setClientId] = useState<string>("");
  const [showFactors, setShowFactors] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const [showServices, setShowServices] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    specialization: "",
    subSpecialization: "",
    budget: ""
  });

  const [factorAnswers, setFactorAnswers] = useState<FactorAnswer[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<QuestionAnswer[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['tr']);
  const [selectedService, setSelectedService] = useState<SelectedService | null>(null);
  const [nispiAmount, setNispiAmount] = useState<number>(0);

  const specializations = SPECIALIZATIONS;

  // Alt uzmanlıkları LEGAL_SERVICES'den al - 2025-2026 AAÜT uyumlu
  const getSubSpecializations = (specialization: string) => {
    const services = LEGAL_SERVICES[specialization];
    if (!services) return [];
    return services.map(service => ({
      id: service.id,
      name: service.name,
      minFee: service.baseFee,
      feeType: service.feeType
    }));
  };

  // Uzmanlık alanına göre hizmetleri al
  const getAvailableServices = () => {
    if (!formData.specialization) return [];
    return getServicesBySpecialization(formData.specialization);
  };

  // Uzmanlık alanına göre soruları al
  const getSpecializationQuestions = () => {
    if (!formData.specialization) return [];
    return SPECIALIZATION_QUESTIONS[formData.specialization] || [];
  };

  useEffect(() => {
    if (user) {
      fetchClientData();
      fetchMinPrices();
      checkDailyLimit();
    }
  }, [user]);

  // Uzmanlık değişince soru cevaplarını sıfırla
  useEffect(() => {
    setQuestionAnswers([]);
    setFactorAnswers([]);
    setSelectedService(null);
    setNispiAmount(0);
  }, [formData.specialization]);

  const fetchClientData = async () => {
    try {
      const { data: client, error } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      if (client) {
        setClientId(client.id);
      }
    } catch (error) {
      console.error('Error fetching client data');
    }
  };

  const fetchMinPrices = async () => {
    try {
      const { data, error } = await supabase
        .from('specialization_min_prices')
        .select('specialization, min_price');

      if (error) throw error;
      setMinPrices(data || []);
    } catch (error) {
      console.error('Error fetching minimum prices');
    }
  };

  const checkDailyLimit = async () => {
    try {
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (client) {
        const { data, error } = await supabase.rpc('check_daily_listing_limit', {
          client_uuid: client.id
        });

        if (error) throw error;
        setCanCreateToday(data);
      }
    } catch (error) {
      console.error('Error checking daily limit');
    }
  };

  const getMinPrice = (specialization: string, subSpecialization?: string) => {
    if (selectedService) {
      return selectedService.baseFee;
    }
    if (subSpecialization) {
      const subSpecs = getSubSpecializations(specialization);
      const subSpec = subSpecs.find(sub => sub.name === subSpecialization);
      if (subSpec) return subSpec.minFee;
    }
    
    const minPrice = minPrices.find(mp => mp.specialization === specialization);
    return minPrice ? minPrice.min_price : 500;
  };

  const getAvailableSubSpecializations = () => {
    return formData.specialization ? getSubSpecializations(formData.specialization) : [];
  };

  const handleFactorChange = (factorId: string, value: number, label: string) => {
    setFactorAnswers(prev => {
      const existing = prev.findIndex(f => f.factorId === factorId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { factorId, value, label };
        return updated;
      }
      return [...prev, { factorId, value, label }];
    });
  };

  const handleQuestionAnswer = (questionId: string, answer: string | number | boolean, questionText: string) => {
    setQuestionAnswers(prev => {
      const existing = prev.findIndex(q => q.questionId === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { questionId, answer, questionText };
        return updated;
      }
      return [...prev, { questionId, answer, questionText }];
    });
  };

  const handleLanguageToggle = (lang: string) => {
    setSelectedLanguages(prev => {
      if (prev.includes(lang)) {
        if (prev.length === 1) return prev; // En az bir dil seçili olmalı
        return prev.filter(l => l !== lang);
      }
      return [...prev, lang];
    });
  };

  const handleServiceSelect = (service: any) => {
    setSelectedService({
      id: service.id,
      name: service.name,
      baseFee: service.baseFee,
      feeType: service.feeType
    });
    // Alt hizmet seçildiğinde başlığı otomatik oluştur
    const autoTitle = `${formData.specialization} - ${service.name} Davası`;
    setFormData(prev => ({ ...prev, title: autoTitle }));
  };

  // Faktörlere göre toplam etki hesapla
  const calculateTotalImpact = () => {
    return factorAnswers.reduce((sum, factor) => sum + factor.value, 0);
  };

  // Tahmini fiyat hesapla
  const calculateEstimatedPrice = (): { min: number; max: number } => {
    const basePrice = selectedService?.baseFee || getMinPrice(formData.specialization, formData.subSpecialization);
    const impactPercent = calculateTotalImpact();
    
    // Min fiyat: sadece taban ücret
    const minPrice = basePrice;
    
    // Max fiyat: taban ücret + faktör etkisi + nispi hesap
    let maxPrice = Math.round(basePrice * (1 + impactPercent / 100));
    
    // Nispi hesap varsa ekle
    if (nispiAmount > 0 && selectedService?.feeType !== 'MAKTU') {
      // Basit nispi hesaplama - %12 oran uygula
      const nispiUcret = nispiAmount * 0.12;
      maxPrice += Math.round(nispiUcret);
    }
    
    return { min: minPrice, max: maxPrice };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canCreateToday) {
      toast({
        title: "Günlük Limit",
        description: "Günde sadece bir dava ilanı oluşturabilirsiniz",
        variant: "destructive"
      });
      return;
    }

    if (!clientId) {
      toast({
        title: "Hata",
        description: "Müvekkil bilgisi bulunamadı",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const validatedData = caseListingSchema.parse(formData);
      
      const minPrice = getMinPrice(validatedData.specialization, validatedData.subSpecialization);
      const budget = parseFloat(validatedData.budget);

      if (budget < minPrice) {
        toast({
          title: "Yetersiz Bütçe",
          description: `${validatedData.subSpecialization || validatedData.specialization} için 2025-2026 AAÜT minimum bütçe ${minPrice.toLocaleString('tr-TR')} TL olmalıdır`,
          variant: "destructive"
        });
        setLoading(false);
        return;
      }

      // Meta verileri hazırla
      const metadata = {
        languages: selectedLanguages,
        factors: factorAnswers,
        questions: questionAnswers,
        totalImpactPercent: calculateTotalImpact(),
        subSpecialization: validatedData.subSpecialization,
        selectedService: selectedService,
        nispiAmount: nispiAmount,
        estimatedPriceRange: calculateEstimatedPrice()
      };

      const { error } = await supabase
        .from('case_listings')
        .insert([{
          client_id: clientId,
          title: validatedData.title,
          description: validatedData.description,
          specialization: validatedData.subSpecialization || validatedData.specialization,
          budget: budget,
          metadata: metadata as any
        }]);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Dava ilanınız oluşturuldu"
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        specialization: "",
        subSpecialization: "",
        budget: ""
      });
      setFactorAnswers([]);
      setQuestionAnswers([]);
      setSelectedLanguages(['tr']);
      setSelectedService(null);
      setNispiAmount(0);

      setCanCreateToday(false);
    } catch (error) {
      if ((error as any)?.issues) {
        const zodError = error as ZodError;
        toast({
          title: "Doğrulama Hatası",
          description: zodError.issues[0]?.message || "Lütfen bilgilerinizi kontrol edin",
          variant: "destructive"
        });
      } else {
        console.error('Error creating case listing');
        toast({
          title: "Hata",
          description: "Dava ilanı oluşturulamadı",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!canCreateToday) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Günlük Limit Aşıldı</h3>
          <p className="text-muted-foreground">
            Günde sadece bir dava ilanı oluşturabilirsiniz. Yarın tekrar deneyebilirsiniz.
          </p>
        </CardContent>
      </Card>
    );
  }

  const subSpecs = getAvailableSubSpecializations();
  const minPrice = getMinPrice(formData.specialization, formData.subSpecialization);
  const questions = getSpecializationQuestions();
  const availableServices = getAvailableServices();
  const estimatedPrice = calculateEstimatedPrice();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5" />
          Dava İlanı Oluştur
        </CardTitle>
        <CardDescription>
          Hukuki sorununuz için avukat bulmak üzere ilan oluşturun. Fiyatlar 2025-2026 AAÜT tarifesine uygundur.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Başlık */}
          <div className="space-y-2">
            <Label htmlFor="title">İlan Başlığı *</Label>
            <Input
              id="title"
              placeholder="Örn: Boşanma davası için avukat arıyorum"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              maxLength={200}
            />
            <p className="text-xs text-muted-foreground">{formData.title.length}/200 karakter</p>
          </div>

          {/* Dil Seçimi */}
          <Collapsible open={showLanguages} onOpenChange={setShowLanguages}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" type="button" className="w-full justify-between">
                <span className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Tercih Edilen Diller
                  {selectedLanguages.length > 0 && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {selectedLanguages.map(l => LANGUAGES.find(lang => lang.value === l)?.flag).join(' ')}
                    </span>
                  )}
                </span>
                {showLanguages ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-4 space-y-3">
              <p className="text-sm text-muted-foreground">
                Avukatla hangi dillerde iletişim kurmak istediğinizi seçin.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {LANGUAGES.map((lang) => (
                  <div
                    key={lang.value}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedLanguages.includes(lang.value) 
                        ? 'border-primary bg-primary/5' 
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => handleLanguageToggle(lang.value)}
                  >
                    <Checkbox
                      checked={selectedLanguages.includes(lang.value)}
                      onCheckedChange={() => handleLanguageToggle(lang.value)}
                    />
                    <span className="text-lg">{lang.flag}</span>
                    <span className="text-sm">{lang.label}</span>
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Uzmanlık Alanı */}
          <div className="space-y-2">
            <Label htmlFor="specialization">Uzmanlık Alanı *</Label>
            <Select
              value={formData.specialization}
              onValueChange={(value) => setFormData(prev => ({ 
                ...prev, 
                specialization: value,
                subSpecialization: "" 
              }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Uzmanlık alanı seçin" />
              </SelectTrigger>
              <SelectContent>
                {specializations.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Hizmet Alanı Seçimi */}
          {availableServices.length > 0 && (
            <Collapsible open={showServices} onOpenChange={setShowServices}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" type="button" className="w-full justify-between">
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Hizmet Alanı Kapsamı
                    {selectedService && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        {selectedService.name}
                      </span>
                    )}
                  </span>
                  {showServices ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-3">
                <p className="text-sm text-muted-foreground">
                  İhtiyacınız olan hukuki hizmet türünü seçin. Bu, avukatların davanızı daha iyi anlamasına yardımcı olur.
                </p>
                <RadioGroup
                  value={selectedService?.id || ''}
                  onValueChange={(value) => {
                    const service = availableServices.find(s => s.id === value);
                    if (service) handleServiceSelect(service);
                  }}
                  className="grid gap-2 max-h-[300px] overflow-y-auto"
                >
                  {availableServices.map((service) => (
                    <div
                      key={service.id}
                      className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedService?.id === service.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => handleServiceSelect(service)}
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem 
                          value={service.id} 
                          id={service.id}
                          className="pointer-events-none"
                        />
                        <Label htmlFor={service.id} className="text-sm font-medium cursor-pointer">{service.name}</Label>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`px-2 py-0.5 rounded ${
                          service.feeType === 'MAKTU' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                          service.feeType === 'NISPI' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' :
                          'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                        }`}>
                          {service.feeType === 'MAKTU' ? 'Maktu' : service.feeType === 'NISPI' ? 'Nispi' : 'Maktu/Nispi'}
                        </span>
                        <span className="text-primary font-semibold">
                          AAÜT Min: {service.baseFee.toLocaleString('tr-TR')} TL
                        </span>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                
                {/* Seçilen Hizmet AAÜT Bilgisi */}
                {selectedService && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2 mb-2">
                      <Scale className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold text-blue-700 dark:text-blue-300">Seçilen Hizmet: {selectedService.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Ücret Tipi:</span>
                        <span className={`ml-2 px-2 py-0.5 rounded ${
                          selectedService.feeType === 'MAKTU' ? 'bg-blue-500/20 text-blue-700' :
                          selectedService.feeType === 'NISPI' ? 'bg-amber-500/20 text-amber-700' :
                          'bg-purple-500/20 text-purple-700'
                        }`}>
                          {selectedService.feeType === 'MAKTU' ? 'Maktu' : selectedService.feeType === 'NISPI' ? 'Nispi' : 'Maktu/Nispi'}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">AAÜT Minimum:</span>
                        <span className="ml-2 font-bold text-blue-700 dark:text-blue-300">
                          {selectedService.baseFee.toLocaleString('tr-TR')} TL
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                      Bu tutar 2025-2026 AAÜT tarifesine göre belirlenen asgari ücrettir. Avukatlar bu tutarın altında teklif veremez.
                    </p>
                  </div>
                )}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Alt Uzmanlık Alanı */}
          {subSpecs.length > 0 && !selectedService && (
            <div className="space-y-2">
              <Label htmlFor="subSpecialization">
                Alt Hizmet Alanı
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 ml-1 inline text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">Alt hizmet seçimi, daha doğru fiyatlandırma ve eşleşme sağlar</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Select
                value={formData.subSpecialization}
                onValueChange={(value) => setFormData(prev => ({ ...prev, subSpecialization: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Alt hizmet seçin (opsiyonel)" />
                </SelectTrigger>
                <SelectContent>
                  {subSpecs.map((sub) => (
                    <SelectItem key={sub.name} value={sub.name}>
                      <div className="flex justify-between items-center w-full gap-4">
                        <span>{sub.name}</span>
                        <span className="text-xs text-muted-foreground">
                          Min: {sub.minFee.toLocaleString('tr-TR')} TL
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Nispi Tutar (Hizmet tipine göre) */}
          {selectedService && (selectedService.feeType === 'NISPI' || selectedService.feeType === 'MAKTU_OR_NISPI') && (
            <div className="space-y-2 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
              <Label htmlFor="nispiAmount" className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-amber-600" />
                Dava Değeri / Talep Tutarı (TL)
              </Label>
              <Input
                id="nispiAmount"
                type="number"
                placeholder="Örn: 100000"
                value={nispiAmount || ''}
                onChange={(e) => setNispiAmount(parseFloat(e.target.value) || 0)}
                min={0}
              />
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Bu hizmet nispi ücrete tabidir. Dava konusu tutarı girerek tahmini ücreti hesaplayabilirsiniz.
              </p>
            </div>
          )}

          {/* Fiyatı Etkileyen Faktörler */}
          {formData.specialization && (
            <Collapsible open={showFactors} onOpenChange={setShowFactors}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" type="button" className="w-full justify-between">
                  <span className="flex items-center gap-2">
                    <Scale className="w-4 h-4" />
                    Fiyatı Etkileyebilecek Faktörler
                    {factorAnswers.length > 0 && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        {factorAnswers.length} seçildi (+%{calculateTotalImpact()})
                      </span>
                    )}
                  </span>
                  {showFactors ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>İpucu:</strong> Aşağıdaki faktörleri seçerek tahmini fiyatınızı belirleyebilirsiniz. 
                    İsterseniz faktörleri seçip yüzdelik etkileri ile hesaplayın, isterseniz tüm faktörleri %0'da bırakarak 
                    doğrudan bütçe alanına aklınızdaki tutarı yazın.
                  </p>
                </div>
                
                {COMMON_PRICE_FACTORS.map((factor) => {
                  const currentFactor = factorAnswers.find(f => f.factorId === factor.id);
                  const isSelected = !!currentFactor;
                  
                  return (
                    <div key={factor.id} className="space-y-3 p-4 border rounded-lg bg-card">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          id={factor.id}
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              handleFactorChange(factor.id, factor.impactPercent, factor.label);
                            } else {
                              setFactorAnswers(prev => prev.filter(f => f.factorId !== factor.id));
                            }
                          }}
                        />
                        <div className="flex-1">
                          <Label htmlFor={factor.id} className="cursor-pointer font-medium">
                            {factor.label}
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">{factor.description}</p>
                        </div>
                      </div>
                      
                      {isSelected && (
                        <div className="pl-7 pt-2 border-t">
                          <Label className="text-xs text-muted-foreground mb-2 block">Yüzdelik Etki Seçin:</Label>
                          <div className="flex flex-wrap gap-2">
                            {[0, 5, 10, 15, 20, 25, 30].map((percent) => (
                              <Button
                                key={percent}
                                type="button"
                                variant={currentFactor?.value === percent ? "default" : "outline"}
                                size="sm"
                                className="h-8 px-3"
                                onClick={() => handleFactorChange(factor.id, percent, factor.label)}
                              >
                                %{percent}
                              </Button>
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            Seçilen: <span className="font-semibold text-primary">+%{currentFactor?.value || 0}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {calculateTotalImpact() > 0 && (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      <strong>Toplam Faktör Etkisi:</strong> +%{calculateTotalImpact()}
                    </p>
                  </div>
                )}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Uzmanlığa Özel Sorular */}
          {questions.length > 0 && (
            <Collapsible open={showQuestions} onOpenChange={setShowQuestions}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" type="button" className="w-full justify-between">
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    Dava Detayları ({questions.length} soru)
                    {questionAnswers.length > 0 && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        {questionAnswers.length} cevaplanmış
                      </span>
                    )}
                  </span>
                  {showQuestions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Bu sorular avukatların davanızı daha iyi anlamasına yardımcı olur.
                </p>
                
                {questions.map((question) => (
                  <div key={question.id} className="space-y-2 p-3 border rounded-lg">
                    <Label className="font-medium">{question.question}</Label>
                    {question.helpText && (
                      <p className="text-xs text-muted-foreground">{question.helpText}</p>
                    )}
                    
                    {question.questionType === 'BOOLEAN' && (
                      <RadioGroup
                        value={questionAnswers.find(q => q.questionId === question.id)?.answer?.toString() || ''}
                        onValueChange={(value) => handleQuestionAnswer(question.id, value === 'true', question.question)}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id={`${question.id}-yes`} />
                          <Label htmlFor={`${question.id}-yes`}>Evet</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id={`${question.id}-no`} />
                          <Label htmlFor={`${question.id}-no`}>Hayır</Label>
                        </div>
                      </RadioGroup>
                    )}
                    
                    {question.questionType === 'NUMERIC' && (
                      <Input
                        type="number"
                        placeholder="Tutar giriniz (TL)"
                        value={questionAnswers.find(q => q.questionId === question.id)?.answer?.toString() || ''}
                        onChange={(e) => handleQuestionAnswer(question.id, parseFloat(e.target.value) || 0, question.question)}
                      />
                    )}
                    
                    {question.questionType === 'SELECT' && question.options && (
                      <Select
                        value={questionAnswers.find(q => q.questionId === question.id)?.answer?.toString() || ''}
                        onValueChange={(value) => handleQuestionAnswer(question.id, value, question.question)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seçiniz" />
                        </SelectTrigger>
                        <SelectContent>
                          {question.options.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Tahmini Fiyat Aralığı */}
          {formData.specialization && (selectedService || formData.subSpecialization) && (
            <div className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-5 h-5 text-primary" />
                <span className="font-medium">Tahmini Fiyat Aralığı (AAÜT 2025-2026)</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-primary">
                  {estimatedPrice.min.toLocaleString('tr-TR')} TL
                </span>
                <span className="text-muted-foreground">-</span>
                <span className="text-2xl font-bold text-primary">
                  {estimatedPrice.max.toLocaleString('tr-TR')} TL
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Bu aralık seçtiğiniz hizmet, faktörler ve AAÜT tarifesine göre hesaplanmıştır.
              </p>
            </div>
          )}

          {/* Bütçe */}
          <div className="space-y-2">
            <Label htmlFor="budget">
              Bütçe (TL) *
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-4 h-4 ml-1 inline text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">2025-2026 AAÜT tarifesine göre belirlenen minimum tutar üzerinde bir bütçe girmelisiniz</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <Input
              id="budget"
              type="number"
              placeholder="Bütçenizi girin"
              value={formData.budget}
              onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
              min={minPrice}
            />
            {formData.specialization && (
              <p className="text-xs text-muted-foreground">
                2025-2026 AAÜT minimum: <span className="font-semibold text-primary">{minPrice.toLocaleString('tr-TR')} TL</span>
                {selectedService && ` (${selectedService.name})`}
                {!selectedService && formData.subSpecialization && ` (${formData.subSpecialization})`}
              </p>
            )}
          </div>

          {/* Açıklama */}
          <div className="space-y-2">
            <Label htmlFor="description">Açıklama *</Label>
            <Textarea
              id="description"
              placeholder="Dava veya hukuki sorununuzu detaylı açıklayın. Telefon numarası ve e-posta adresi paylaşamazsınız."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={5}
              maxLength={5000}
            />
            <p className="text-xs text-muted-foreground">{formData.description.length}/5000 karakter</p>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Oluşturuluyor..." : "İlan Oluştur"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CaseListingForm;

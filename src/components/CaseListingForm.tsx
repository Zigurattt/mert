import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PlusCircle, AlertCircle, HelpCircle, ChevronDown, ChevronUp, Scale } from "lucide-react";
import { SPECIALIZATIONS } from "@/constants/specializations";
import { LEGAL_SERVICES } from "@/constants/legalServices";
import { SPECIALIZATION_QUESTIONS, COMMON_PRICE_FACTORS } from "@/constants/clientQuestions";
import { PRICE_MODIFIERS } from "@/constants/feeRules";
import { caseListingSchema } from "@/lib/validations/case-listing";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ZodError } from "zod";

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

const CaseListingForm = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [canCreateToday, setCanCreateToday] = useState(true);
  const [minPrices, setMinPrices] = useState<SpecializationMinPrice[]>([]);
  const [clientId, setClientId] = useState<string>("");
  const [showFactors, setShowFactors] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    specialization: "",
    subSpecialization: "",
    budget: ""
  });

  const [factorAnswers, setFactorAnswers] = useState<FactorAnswer[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<QuestionAnswer[]>([]);

  const specializations = SPECIALIZATIONS;

  // Alt uzmanlıkları LEGAL_SERVICES'den al - 2025-2026 AAÜT uyumlu
  const getSubSpecializations = (specialization: string) => {
    const services = LEGAL_SERVICES[specialization];
    if (!services) return [];
    return services.map(service => ({
      name: service.name,
      minFee: service.baseFee,
      feeType: service.feeType
    }));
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

  // Faktörlere göre toplam etki hesapla
  const calculateTotalImpact = () => {
    return factorAnswers.reduce((sum, factor) => sum + factor.value, 0);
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
        factors: factorAnswers,
        questions: questionAnswers,
        totalImpactPercent: calculateTotalImpact(),
        subSpecialization: validatedData.subSpecialization
      };

      const { error } = await supabase
        .from('case_listings')
        .insert({
          client_id: clientId,
          title: validatedData.title,
          description: validatedData.description + (questionAnswers.length > 0 ? `\n\n--- Ek Bilgiler ---\n${questionAnswers.map(q => `${q.questionText}: ${q.answer}`).join('\n')}` : ''),
          specialization: validatedData.subSpecialization || validatedData.specialization,
          budget: budget
        });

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

          {/* Alt Uzmanlık Alanı */}
          {subSpecs.length > 0 && (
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
                        {factorAnswers.length} seçildi
                      </span>
                    )}
                  </span>
                  {showFactors ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Bu faktörler avukatın fiyatını etkileyebilir. Durumunuza uygun olanları işaretleyin.
                </p>
                
                {COMMON_PRICE_FACTORS.map((factor) => (
                  <div key={factor.id} className="space-y-2 p-3 border rounded-lg">
                    <div className="flex items-start gap-2">
                      <Checkbox
                        id={factor.id}
                        checked={factorAnswers.some(f => f.factorId === factor.id)}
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
                  </div>
                ))}
                
                {calculateTotalImpact() > 0 && (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      Seçilen faktörler tahmini fiyat etkisi: +%{calculateTotalImpact()}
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
                {formData.subSpecialization && ` (${formData.subSpecialization})`}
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

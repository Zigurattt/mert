import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, CheckCircle, Briefcase, MessageSquare, DollarSign, Info, Scale, UserCheck, FileText, ArrowRight, ArrowLeft, Globe, Calculator, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { NISPI_BRACKETS } from "@/constants/feeRules";

// Dil seçenekleri
const LANGUAGES: Record<string, { label: string; flag: string }> = {
  'tr': { label: 'Türkçe', flag: '🇹🇷' },
  'en': { label: 'İngilizce', flag: '🇬🇧' },
  'de': { label: 'Almanca', flag: '🇩🇪' },
  'ar': { label: 'Arapça', flag: '🇸🇦' },
  'ru': { label: 'Rusça', flag: '🇷🇺' },
  'fr': { label: 'Fransızca', flag: '🇫🇷' },
};

interface CaseMetadata {
  languages?: string[];
  factors?: Array<{ factorId: string; value: number; label: string }>;
  questions?: Array<{ questionId: string; answer: string | number | boolean; questionText: string }>;
  totalImpactPercent?: number;
  subSpecialization?: string;
  selectedService?: { id: string; name: string; baseFee: number; feeType: string };
  nispiAmount?: number;
  estimatedPriceRange?: { min: number; max: number };
}

interface CaseListing {
  id: string;
  title: string;
  description: string;
  specialization: string;
  budget: number;
  status: string;
  created_at: string;
  expires_at: string;
  client_id: string;
  metadata?: CaseMetadata;
  clients?: {
    name: string;
  } | null;
}

interface LawyerService {
  id: string;
  service_name: string;
  price: number;
  duration: number | null;
}

interface CaseApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseListing: CaseListing;
  lawyerId: string;
  onSuccess: () => void;
}

const CaseApplicationModal = ({
  isOpen,
  onClose,
  caseListing,
  lawyerId,
  onSuccess
}: CaseApplicationModalProps) => {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showClientAnswers, setShowClientAnswers] = useState(true);
  const [lawyerServices, setLawyerServices] = useState<LawyerService[]>([]);
  
  // Form states
  const [priceType, setPriceType] = useState<'same' | 'lower' | 'higher'>('same');
  const [proposedPrice, setProposedPrice] = useState<string>(caseListing.budget.toString());
  const [message, setMessage] = useState<string>("");
  
  // Confirmation states
  const [understandClientChoice, setUnderstandClientChoice] = useState(false);
  const [understandNegotiation, setUnderstandNegotiation] = useState(false);
  const [understandConsultation, setUnderstandConsultation] = useState(false);

  // Metadata
  const metadata = caseListing.metadata || {};

  // Avukatın kendi hizmet fiyatlarını getir
  useEffect(() => {
    if (isOpen && lawyerId) {
      fetchLawyerServices();
    }
  }, [isOpen, lawyerId]);

  const fetchLawyerServices = async () => {
    const { data } = await supabase
      .from('lawyer_services')
      .select('id, service_name, price, duration')
      .eq('lawyer_id', lawyerId)
      .eq('is_active', true);
    
    if (data) {
      setLawyerServices(data);
    }
  };

  // Avukatın aynı hizmet için belirlediği fiyatı bul
  const findMatchingLawyerService = (): LawyerService | null => {
    if (!metadata.selectedService) return null;
    
    const serviceName = metadata.selectedService.name.toLowerCase();
    return lawyerServices.find(s => 
      s.service_name.toLowerCase().includes(serviceName) ||
      serviceName.includes(s.service_name.toLowerCase())
    ) || null;
  };

  // Avukatın hizmet fiyatına göre tahmini ücret hesapla
  const calculateLawyerEstimatedPrice = (): { min: number; max: number } | null => {
    const matchingService = findMatchingLawyerService();
    if (!matchingService) return null;

    const basePrice = matchingService.price;
    const impactPercent = metadata.totalImpactPercent || 0;
    
    // Min fiyat: avukatın belirlediği fiyat
    const minPrice = basePrice;
    
    // Max fiyat: avukat fiyatı + faktör etkisi + nispi hesap
    let maxPrice = Math.round(basePrice * (1 + impactPercent / 100));
    
    // Nispi hesap varsa ekle
    const nispiAmount = metadata.nispiAmount || 0;
    if (nispiAmount > 0 && metadata.selectedService?.feeType !== 'MAKTU') {
      // Basit nispi hesaplama - %12 oran uygula
      const nispiUcret = nispiAmount * 0.12;
      maxPrice += Math.round(nispiUcret);
    }
    
    return { min: minPrice, max: maxPrice };
  };

  // AAÜT Minimum fiyatı al
  const getAAUTMinimum = (): number => {
    if (metadata.selectedService?.baseFee) {
      return metadata.selectedService.baseFee;
    }
    return 9000; // Varsayılan AAÜT minimum (İcra takibi)
  };

  const aautMinimum = getAAUTMinimum();

  const handlePriceTypeChange = (value: 'same' | 'lower' | 'higher') => {
    setPriceType(value);
    if (value === 'same') {
      setProposedPrice(caseListing.budget.toString());
    } else if (value === 'lower') {
      // AAÜT alt baremi kadar düşük olabilir
      const suggestedLower = Math.max(aautMinimum, Math.round(caseListing.budget * 0.8));
      setProposedPrice(suggestedLower.toString());
    } else {
      setProposedPrice(Math.round(caseListing.budget * 1.2).toString());
    }
  };

  const handleSubmit = async () => {
    if (!understandClientChoice || !understandNegotiation || !understandConsultation) {
      toast({
        title: "Onay Gerekli",
        description: "Lütfen tüm koşulları onaylayın",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const applicationData = {
        case_listing_id: caseListing.id,
        lawyer_id: lawyerId,
        message: message || `Önerilen vekâlet ücreti: ${parseInt(proposedPrice).toLocaleString('tr-TR')} TL. Nihai ücret ön görüşme sonrasında AAÜT çerçevesinde belirlenecektir.`,
        status: 'pending'
      };

      const { error } = await supabase
        .from('case_applications')
        .insert(applicationData);

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Başvuru Mevcut",
            description: "Bu ilana daha önce başvuru gönderdiniz.",
            variant: "destructive"
          });
        } else {
          throw error;
        }
        return;
      }

      // Create notification for client
      await supabase
        .from('notifications')
        .insert({
          user_id: caseListing.client_id,
          title: 'Yeni Avukat Başvurusu',
          message: `"${caseListing.title}" ilanınıza bir avukat başvuru iletti. Önerilen vekâlet ücreti: ${parseInt(proposedPrice).toLocaleString('tr-TR')} TL`,
          type: 'case_application',
          related_id: caseListing.id,
          related_type: 'case_listing'
        });

      toast({
        title: "Başvuru İletildi",
        description: "Mesleki başvurunuz müvekkile iletilmiştir. Değerlendirme sonrası bilgilendirileceksiniz.",
      });

      onSuccess();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Hata",
        description: "Başvuru gönderilemedi. Lütfen tekrar deneyin.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setPriceType('same');
    setProposedPrice(caseListing.budget.toString());
    setMessage("");
    setUnderstandClientChoice(false);
    setUnderstandNegotiation(false);
    setUnderstandConsultation(false);
  };

  const canProceedStep1 = priceType !== undefined;
  const canProceedStep2 = message.trim().length > 0 || priceType === 'same';
  const canSubmit = understandClientChoice && understandNegotiation && understandConsultation;

  const lawyerEstimate = calculateLawyerEstimatedPrice();
  const matchingService = findMatchingLawyerService();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Dava Başvurusu Oluştur
          </DialogTitle>
          <DialogDescription>
            "{caseListing.title}" ilanı için mesleki başvuru formu — TBB Meslek Kuralları ve Avukatlık Kanunu m. 55 (Reklam Yasağı) çerçevesinde
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 py-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {s}
              </div>
              {s < 3 && <div className={`w-12 h-1 rounded ${step > s ? 'bg-primary' : 'bg-muted'}`} />}
            </div>
          ))}
        </div>

        <Separator />

        <ScrollArea className="flex-1 overflow-y-auto pr-4">
          {/* Step 1: Price Proposal with Client Answers */}
          {step === 1 && (
            <div className="space-y-6 py-4">
              {/* Müvekkil Cevapları */}
              <Collapsible open={showClientAnswers} onOpenChange={setShowClientAnswers}>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" type="button" className="w-full justify-between bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
                    <span className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                      <FileText className="w-4 h-4" />
                      Müvekkilin Dava Bilgileri ve Cevapları
                    </span>
                    {showClientAnswers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-4 space-y-4">
                  {/* Dil Tercihleri */}
                  {metadata.languages && metadata.languages.length > 0 && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Tercih Edilen Diller</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {metadata.languages.map(lang => (
                          <Badge key={lang} variant="secondary">
                            {LANGUAGES[lang]?.flag} {LANGUAGES[lang]?.label || lang}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Seçilen Hizmet */}
                  {metadata.selectedService && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Seçilen Hizmet Alanı</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>{metadata.selectedService.name}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={
                            metadata.selectedService.feeType === 'MAKTU' ? 'border-blue-500 text-blue-600' :
                            metadata.selectedService.feeType === 'NISPI' ? 'border-amber-500 text-amber-600' :
                            'border-purple-500 text-purple-600'
                          }>
                            {metadata.selectedService.feeType === 'MAKTU' ? 'Maktu' : metadata.selectedService.feeType === 'NISPI' ? 'Nispi' : 'Maktu/Nispi'}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            Taban: {metadata.selectedService.baseFee.toLocaleString('tr-TR')} TL
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Nispi Tutar */}
                  {metadata.nispiAmount && metadata.nispiAmount > 0 && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                      <div className="flex items-center gap-2 mb-2">
                        <Calculator className="h-4 w-4 text-amber-600" />
                        <span className="font-medium text-sm text-amber-700 dark:text-amber-300">Dava Değeri / Talep Tutarı</span>
                      </div>
                      <span className="text-lg font-bold text-amber-700 dark:text-amber-300">
                        {metadata.nispiAmount.toLocaleString('tr-TR')} TL
                      </span>
                    </div>
                  )}

                  {/* Seçilen Faktörler */}
                  {metadata.factors && metadata.factors.length > 0 && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Scale className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Fiyatı Etkileyen Faktörler</span>
                        <Badge variant="secondary" className="ml-auto">
                          Toplam: +%{metadata.totalImpactPercent || 0}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        {metadata.factors.map((factor, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm">
                            <span>{factor.label}</span>
                            <span className="text-primary font-medium">+%{factor.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cevaplanan Sorular */}
                  {metadata.questions && metadata.questions.length > 0 && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 mb-3">
                        <HelpCircle className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Dava Detayları (Müvekkil Cevapları)</span>
                      </div>
                      <div className="space-y-3">
                        {metadata.questions.map((q, idx) => (
                          <div key={idx} className="p-2 bg-background rounded border">
                            <p className="text-xs text-muted-foreground mb-1">{q.questionText}</p>
                            <p className="text-sm font-medium">
                              {typeof q.answer === 'boolean' 
                                ? (q.answer ? 'Evet' : 'Hayır')
                                : q.answer
                              }
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Müvekkilin Tahmini Fiyat Aralığı */}
                  {metadata.estimatedPriceRange && (
                    <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Calculator className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Müvekkilin Tahmini Fiyat Aralığı</span>
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-primary">
                          {metadata.estimatedPriceRange.min.toLocaleString('tr-TR')} TL
                        </span>
                        <span className="text-muted-foreground">-</span>
                        <span className="text-lg font-bold text-primary">
                          {metadata.estimatedPriceRange.max.toLocaleString('tr-TR')} TL
                        </span>
                      </div>
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>

              {/* Avukatın Hizmet Fiyatına Göre Tahmini Ücret */}
              {lawyerEstimate && matchingService && (
                <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-700 dark:text-green-300">
                      Sizin Hizmet Fiyatınıza Göre Tahmini Ücret
                    </span>
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-400 mb-2">
                    "{matchingService.service_name}" hizmetiniz için belirlediğiniz {matchingService.price.toLocaleString('tr-TR')} TL baz fiyat ve müvekkilin seçtiği faktörler kullanılarak hesaplandı.
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {lawyerEstimate.min.toLocaleString('tr-TR')} TL
                    </span>
                    <span className="text-green-600">-</span>
                    <span className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {lawyerEstimate.max.toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                </div>
              )}

              {/* Dava Bilgileri */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium mb-1">Dava Özeti</h4>
                    <p className="text-sm text-muted-foreground mb-2">{caseListing.description.substring(0, 200)}...</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{caseListing.specialization}</Badge>
                      <Badge variant="outline" className="text-primary">
                        Müvekkil Bütçesi: {caseListing.budget.toLocaleString('tr-TR')} TL
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-medium">Fiyat Teklifiniz</Label>
                <RadioGroup value={priceType} onValueChange={(v) => handlePriceTypeChange(v as any)}>
                  <div className="grid gap-3">
                    <div className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer ${
                      priceType === 'same' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}>
                      <RadioGroupItem value="same" id="same" />
                      <Label htmlFor="same" className="flex-1 cursor-pointer">
                        <span className="font-medium">Aynı fiyat</span>
                        <p className="text-sm text-muted-foreground">
                          Müvekkilin belirlediği bütçeyi ({caseListing.budget.toLocaleString('tr-TR')} TL) kabul ediyorum
                        </p>
                      </Label>
                    </div>
                    
                    <div className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer ${
                      priceType === 'lower' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}>
                      <RadioGroupItem value="lower" id="lower" />
                      <Label htmlFor="lower" className="flex-1 cursor-pointer">
                        <span className="font-medium">Daha düşük teklif</span>
                        <p className="text-sm text-muted-foreground">
                          AAÜT minimum ({aautMinimum.toLocaleString('tr-TR')} TL) kadar düşük teklif verebilirsiniz
                        </p>
                      </Label>
                    </div>
                    
                    <div className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer ${
                      priceType === 'higher' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                    }`}>
                      <RadioGroupItem value="higher" id="higher" />
                      <Label htmlFor="higher" className="flex-1 cursor-pointer">
                        <span className="font-medium">Daha yüksek teklif</span>
                        <p className="text-sm text-muted-foreground">
                          Davanın karmaşıklığı nedeniyle daha yüksek bir fiyat teklif etmek istiyorum
                        </p>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>

                {priceType !== 'same' && (
                  <div className="space-y-2 mt-4">
                    <Label htmlFor="proposedPrice">Teklif Ettiğiniz Fiyat (TL)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="proposedPrice"
                        type="number"
                        value={proposedPrice}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          // AAÜT minimumunun altına düşmesini engelle
                          if (val < aautMinimum) {
                            setProposedPrice(aautMinimum.toString());
                          } else {
                            setProposedPrice(e.target.value);
                          }
                        }}
                        className="pl-10"
                        min={aautMinimum}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="text-muted-foreground">
                        Müvekkil bütçesi: {caseListing.budget.toLocaleString('tr-TR')} TL
                      </span>
                      <span className="text-muted-foreground">|</span>
                      <span className="text-blue-600 font-medium">
                        AAÜT Min: {aautMinimum.toLocaleString('tr-TR')} TL
                      </span>
                      <span className="text-muted-foreground">|</span>
                      <span className={parseInt(proposedPrice) < caseListing.budget ? 'text-green-600' : 'text-amber-600'}>
                        Fark: {(parseInt(proposedPrice) - caseListing.budget).toLocaleString('tr-TR')} TL
                      </span>
                    </div>
                    {parseInt(proposedPrice) < aautMinimum && (
                      <p className="text-xs text-destructive">
                        ⚠️ AAÜT tarifesinin altında teklif verilemez. Minimum: {aautMinimum.toLocaleString('tr-TR')} TL
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Professional Pre-Application Note */}
          {step === 2 && (
            <div className="space-y-6 py-4">
              <div className="space-y-4">
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <span className="font-medium">Önerilen Vekâlet Ücreti</span>
                  </div>
                  <p className="text-2xl font-bold text-primary">
                    {parseInt(proposedPrice).toLocaleString('tr-TR')} TL
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Bu tutar bağlayıcı değildir; nihai ücret ön görüşme sonrasında taraflar arasında AAÜT çerçevesinde belirlenir.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-muted/60 border border-border">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Reklam Yasağı Uyarısı (Av. K. m. 55 / TBB Reklam Yasağı Yön.):</strong>{" "}
                      Aşağıdaki alana yalnızca <em>mesleki yeterlilik</em> kapsamında nesnel bilgi giriniz.
                      Övgü, üstünlük iddiası, kazanılmış dava sayısı, müvekkil ismi, başarı oranı, garanti
                      ifadeleri, fiyat indirimi/promosyon ve karşılaştırmalı reklam içeren beyanlar yasaktır.
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-base font-medium">
                    Mesleki Ön Bilgi Notu <span className="text-muted-foreground font-normal text-sm">(opsiyonel)</span>
                  </Label>
                  <Textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`Örnek (nesnel ifadeler):\n• İlgili uzmanlık alanı: ${caseListing.specialization}\n• Çalışma usulü: yüz yüze / çevrimiçi görüşme\n• Ön görüşme için uygun saat dilimleri\n• Davaya ilişkin teknik soru veya talep edilecek belgeler`}
                    className="min-h-[140px] text-sm"
                    maxLength={600}
                  />
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-muted-foreground">
                      Bu not müvekkile iletilir; pazarlama veya ikna amaçlı kullanılamaz.
                    </p>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {message.length}/600
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <div className="space-y-6 py-4">
              {/* Summary */}
              <div className="p-4 bg-muted rounded-lg space-y-3">
                <h4 className="font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Başvuru Özeti
                </h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dava:</span>
                    <span className="font-medium">{caseListing.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Uzmanlık:</span>
                    <span>{caseListing.specialization}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fiyat Teklifiniz:</span>
                    <span className="font-medium text-primary">{parseInt(proposedPrice).toLocaleString('tr-TR')} TL</span>
                  </div>
                  {lawyerEstimate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hesaplanan Aralık:</span>
                      <span className="font-medium text-green-600">
                        {lawyerEstimate.min.toLocaleString('tr-TR')} - {lawyerEstimate.max.toLocaleString('tr-TR')} TL
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Confirmations */}
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                  Başvuru Öncesi Onaylar
                </h4>

                <div className="space-y-3">
                  <div className={`flex items-start space-x-3 p-3 rounded-lg border transition-colors ${
                    understandClientChoice ? 'border-green-500 bg-green-500/5' : 'border-border'
                  }`}>
                    <Checkbox
                      id="clientChoice"
                      checked={understandClientChoice}
                      onCheckedChange={(checked) => setUnderstandClientChoice(checked as boolean)}
                    />
                    <Label htmlFor="clientChoice" className="text-sm cursor-pointer leading-relaxed">
                      <Scale className="h-4 w-4 inline mr-1 text-primary" />
                      <strong>AAÜT Uyumu:</strong> Sunduğum teklifin Avukatlık Asgari Ücret Tarifesi (AAÜT)
                      hükümlerine uygun olduğunu, tarife altında ücret önermediğimi ve nihai ücretin
                      AAÜT ile mesleki etik kurallar çerçevesinde belirleneceğini kabul ediyorum.
                    </Label>
                  </div>

                  <div className={`flex items-start space-x-3 p-3 rounded-lg border transition-colors ${
                    understandNegotiation ? 'border-green-500 bg-green-500/5' : 'border-border'
                  }`}>
                    <Checkbox
                      id="negotiation"
                      checked={understandNegotiation}
                      onCheckedChange={(checked) => setUnderstandNegotiation(checked as boolean)}
                    />
                    <Label htmlFor="negotiation" className="text-sm cursor-pointer leading-relaxed">
                      <MessageSquare className="h-4 w-4 inline mr-1 text-primary" />
                      <strong>Aracılık Rolü:</strong> avukatımdan.com'un yalnızca avukat ve müvekkili
                      buluşturan bir aracı platform olduğunu; vekâlet ilişkisinin, ücretin ve davanın
                      yürütülmesine ilişkin tüm kararların doğrudan tarafımla müvekkil arasında
                      kurulacağını anlıyorum.
                    </Label>
                  </div>

                  <div className={`flex items-start space-x-3 p-3 rounded-lg border transition-colors ${
                    understandConsultation ? 'border-green-500 bg-green-500/5' : 'border-border'
                  }`}>
                    <Checkbox
                      id="consultation"
                      checked={understandConsultation}
                      onCheckedChange={(checked) => setUnderstandConsultation(checked as boolean)}
                    />
                    <Label htmlFor="consultation" className="text-sm cursor-pointer leading-relaxed">
                      <UserCheck className="h-4 w-4 inline mr-1 text-primary" />
                      <strong>Ön Görüşme & Sorumluluk:</strong> Nihai ücretin ön görüşme sonrasında
                      tarafımla müvekkil arasında serbestçe kararlaştırılacağını; davanın kabulü,
                      yürütülmesi ve sonuçlandırılmasına ilişkin tüm hukuki sorumluluğun avukat ve
                      müvekkile ait olduğunu kabul ediyorum.
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </ScrollArea>

        <Separator />

        <DialogFooter className="flex justify-between sm:justify-between">
          <div>
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                disabled={loading}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Geri
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              İptal
            </Button>
            {step < 3 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={step === 1 ? !canProceedStep1 : !canProceedStep2}
              >
                Devam
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canSubmit || loading}
                className="gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Başvuruyu Gönder
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CaseApplicationModal;

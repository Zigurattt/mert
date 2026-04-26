import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

  // Stratejik Görüşme — Avukatın kendi danışmanlık ücreti (AAÜT alt sınırı zorunlu)
  const [requestConsultationFee, setRequestConsultationFee] = useState<boolean>(true);
  const [sessionMode, setSessionMode] = useState<'with_credit_option' | 'consultation_only'>('with_credit_option');
  const [aautMinRate, setAautMinRate] = useState<number>(4000); // AAÜT 2026 sözlü danışma yasal alt sınır
  const [lawyerOwnRate, setLawyerOwnRate] = useState<number>(0); // Avukatın kendi belirlediği danışmanlık ücreti
  const [aautRateLoading, setAautRateLoading] = useState(true);

  // Efektif strateji görüşmesi bedeli = max(avukatın kendi ücreti, AAÜT alt sınırı)
  const consultationRate = Math.max(lawyerOwnRate || 0, aautMinRate);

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

  // TBB Reklam Yasağı (Madde 7) — Faz 1:
  // Avukatın özel referans fiyatı (matchingService.price) artık tahmini ücret
  // hesabında müvekkil tarafına yansıtılmaz. Yalnızca AAÜT 2026 asgari + faktörler
  // kullanılır; gerçek ücret avukat-müvekkil özel görüşmesinde belirlenir.
  const calculateLawyerEstimatedPrice = (): { min: number; max: number } | null => {
    const matchingService = findMatchingLawyerService();
    if (!matchingService) return null;

    // AAÜT alt sınırı baz alınır (avukat fiyatı değil)
    const basePrice = metadata.selectedService?.baseFee || 9000;
    const impactPercent = metadata.totalImpactPercent || 0;

    const minPrice = basePrice;
    let maxPrice = Math.round(basePrice * (1 + impactPercent / 100));

    // Nispi hesap varsa ekle (AAÜT %12 oranı)
    const nispiAmount = metadata.nispiAmount || 0;
    if (nispiAmount > 0 && metadata.selectedService?.feeType !== 'MAKTU') {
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

  // AAÜT 2026 alt sınırı + Avukatın kendi danışmanlık ücretini paralel çek
  useEffect(() => {
    if (!isOpen) return;
    (async () => {
      setAautRateLoading(true);
      const [{ data: aaut }, { data: lawyer }] = await Promise.all([
        supabase
          .from('aaut_consultation_rates')
          .select('amount')
          .eq('rate_type', 'oral_consultation')
          .maybeSingle(),
        supabase
          .from('lawyers')
          .select('price')
          .eq('id', lawyerId)
          .maybeSingle(),
      ]);
      if (aaut?.amount) setAautMinRate(Number(aaut.amount));
      if (lawyer?.price) setLawyerOwnRate(Number(lawyer.price));
      setAautRateLoading(false);
    })();
  }, [isOpen, lawyerId]);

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
      // Strateji görüşmesi bedeli = max(avukatın profil danışmanlık ücreti, AAÜT alt sınırı)
      const consultationAmount = requestConsultationFee ? consultationRate : 0;
      const rateBasis = lawyerOwnRate > aautMinRate ? 'avukat tarifesi' : 'AAÜT 2026 alt sınırı';

      const modeLabel = sessionMode === 'with_credit_option'
        ? 'dava açılması halinde toplam vekâlet ücretinden mahsup edilir'
        : 'tek seferlik danışmanlık — mahsup uygulanmaz';

      const consultationLine = requestConsultationFee
        ? ` Stratejik Görüşme Bedeli: ${consultationAmount.toLocaleString('tr-TR')} TL (${rateBasis}; ${modeLabel}).`
        : "";

      const applicationData: any = {
        case_listing_id: caseListing.id,
        lawyer_id: lawyerId,
        message: `Önerilen vekâlet ücreti: ${parseInt(proposedPrice).toLocaleString('tr-TR')} TL.${consultationLine} Nihai ücret stratejik görüşme sonrasında taraflar arasında AAÜT çerçevesinde kararlaştırılacaktır.`,
        status: 'pending',
        consultation_fee_proposed: requestConsultationFee ? consultationAmount : null,
        consultation_status: requestConsultationFee ? 'proposed' : 'not_required',
        metadata: requestConsultationFee ? { session_mode: sessionMode } : null,
      };

      const { error } = await supabase
        .from('case_applications')
        .insert(applicationData);

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Ön Değerlendirme Mevcut",
            description: "Bu talep için daha önce ön değerlendirme ilettiniz.",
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
          title: 'Yeni Ön Değerlendirme',
          message: `"${caseListing.title}" talebiniz için bir avukat ön değerlendirme iletti. Önerilen vekâlet ücreti: ${parseInt(proposedPrice).toLocaleString('tr-TR')} TL`,
          type: 'case_application',
          related_id: caseListing.id,
          related_type: 'case_listing'
        });

      toast({
        title: "Ön Değerlendirme İletildi",
        description: "Mesleki ön değerlendirmeniz müvekkile iletilmiştir.",
      });

      onSuccess();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({
        title: "Hata",
        description: "Ön değerlendirme gönderilemedi. Lütfen tekrar deneyin.",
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
    setUnderstandClientChoice(false);
    setUnderstandNegotiation(false);
    setUnderstandConsultation(false);
  };

  const canProceedStep1 = priceType !== undefined;
  const canSubmit = understandClientChoice && understandNegotiation && understandConsultation;

  const lawyerEstimate = calculateLawyerEstimatedPrice();
  const matchingService = findMatchingLawyerService();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Ön Değerlendirme Sun
          </DialogTitle>
          <DialogDescription>
            "{caseListing.title}" talebi için mesleki ön değerlendirme — Avukatlık Kanunu m. 55 (Reklam Yasağı) ve TBB Meslek Kuralları çerçevesinde
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 py-4">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {s}
              </div>
              {s < 2 && <div className={`w-12 h-1 rounded ${step > s ? 'bg-primary' : 'bg-muted'}`} />}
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

              {/* AAÜT 2026'ya Göre Tahmini Ücret Aralığı */}
              {lawyerEstimate && matchingService && (
                <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-700 dark:text-green-300">
                      TBB AAÜT 2026 Asgari Ücret Aralığı
                    </span>
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-400 mb-2">
                    "{matchingService.service_name}" için 2026 AAÜT asgari değeri ve müvekkilin seçtiği faktörler
                    kullanılarak hesaplandı. Bu yalnızca yasal alt sınır referansıdır;
                    nihai vekâlet ücreti müvekkille yapacağınız özel görüşmede serbestçe belirlenir.
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {lawyerEstimate.min.toLocaleString('tr-TR')} TL
                    </span>
                    <span className="text-green-600">-</span>
                    <span className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {lawyerEstimate.max.toLocaleString('tr-TR')} TL+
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

              {/* Stratejik Görüşme — AAÜT 2026 SABİT */}
              <div className="space-y-3 p-4 rounded-lg border-2 border-primary/30 bg-primary/5">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="requestConsultation"
                    checked={requestConsultationFee}
                    onCheckedChange={(c) => setRequestConsultationFee(c as boolean)}
                    className="mt-1"
                  />
                  <Label htmlFor="requestConsultation" className="flex-1 cursor-pointer leading-relaxed">
                    <span className="font-semibold flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-primary" />
                      Stratejik Görüşme Talep Ediyorum
                      <Badge variant="outline" className="border-primary text-primary text-xs">
                        {lawyerOwnRate > aautMinRate ? 'Avukat Tarifesi' : 'AAÜT 2026 Alt Sınırı'}
                      </Badge>
                    </span>
                    <span className="text-sm text-muted-foreground block mt-1">
                      <strong>Dava Ön Değerlendirme ve Strateji Danışmanlığı</strong> — Bedel: <strong>{consultationRate.toLocaleString('tr-TR')} TL</strong>.
                      {lawyerOwnRate > aautMinRate
                        ? ` Profilinizdeki danışmanlık ücreti uygulanır (AAÜT alt sınırı: ${aautMinRate.toLocaleString('tr-TR')} TL).`
                        : ` 2026 AAÜT Madde 2 uyarınca sözlü danışma asgari ücreti uygulanır.`}
                    </span>
                  </Label>
                </div>

                {requestConsultationFee && (
                  <div className="space-y-3 pl-7">
                    <div className="p-3 rounded-md border border-primary/30 bg-background">
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-semibold">Stratejik Görüşme Bedeli</Label>
                        <span className="text-lg font-bold text-primary">
                          {aautRateLoading ? '...' : `${consultationRate.toLocaleString('tr-TR')} TL`}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {lawyerOwnRate > aautMinRate
                          ? `Avukatın profil danışmanlık ücreti: ${lawyerOwnRate.toLocaleString('tr-TR')} TL · AAÜT alt sınırı: ${aautMinRate.toLocaleString('tr-TR')} TL.`
                          : `2026 AAÜT — Sözlü Danışma 1 saat asgari ücret (alt sınır).`} Yasal dayanak: Avukatlık Kanunu m. 164 ve 2026 AAÜT Madde 2.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Görüşme Modu</Label>
                      <RadioGroup value={sessionMode} onValueChange={(v) => setSessionMode(v as typeof sessionMode)} className="space-y-2">
                        <div className="flex items-start gap-2 p-2 rounded border bg-background">
                          <RadioGroupItem value="with_credit_option" id="mode-credit" className="mt-0.5" />
                          <Label htmlFor="mode-credit" className="flex-1 cursor-pointer text-sm leading-relaxed">
                            <span className="font-medium">🔄 Mahsup Opsiyonlu (Önerilen)</span>
                            <span className="block text-xs text-muted-foreground mt-1">
                              Dava açılırsa bu {consultationRate.toLocaleString('tr-TR')} TL ilk taksitten düşülür. Müvekkil "param yanmadı" hisseder.
                            </span>
                          </Label>
                        </div>
                        <div className="flex items-start gap-2 p-2 rounded border bg-background">
                          <RadioGroupItem value="consultation_only" id="mode-only" className="mt-0.5" />
                          <Label htmlFor="mode-only" className="flex-1 cursor-pointer text-sm leading-relaxed">
                            <span className="font-medium">💬 Yalnızca Danışmanlık</span>
                            <span className="block text-xs text-muted-foreground mt-1">
                              Tek seferlik görüş — dava açılsa bile mahsup uygulanmaz. "Sadece soru sormak istiyorum" diyen müvekkiller için.
                            </span>
                          </Label>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Confirmation */}
          {step === 2 && (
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
                  {requestConsultationFee && (
                    <>
                      <div className="flex justify-between border-t pt-2 mt-2">
                        <span className="text-muted-foreground">
                          Stratejik Görüşme ({lawyerOwnRate > aautMinRate ? 'Avukat Tarifesi' : 'AAÜT Alt Sınırı'}):
                        </span>
                        <span className="font-medium text-primary">{consultationRate.toLocaleString('tr-TR')} TL</span>
                      </div>
                      <p className="text-xs text-muted-foreground italic">
                        {sessionMode === 'with_credit_option'
                          ? 'Dava açılırsa ilk taksitten mahsup edilir (2026 AAÜT Madde 2).'
                          : 'Yalnızca danışmanlık modu — mahsup uygulanmaz.'}
                      </p>
                    </>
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
                      <strong>Platformun Niteliği:</strong> avukatımdan.com'un bir dijital ofis ve hukuki
                      yazılım (SaaS) platformu olduğunu, avukat–müvekkil arasında aracılık etmediğini;
                      vekâlet ilişkisinin, ücretin ve davanın yürütülmesine ilişkin tüm kararların
                      doğrudan tarafımla müvekkil arasında AAÜT çerçevesinde kurulacağını anlıyorum.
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
            {step < 2 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canProceedStep1}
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

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, CheckCircle, Briefcase, MessageSquare, DollarSign, Info, Scale, UserCheck, FileText, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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
  clients?: {
    name: string;
  } | null;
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
  
  // Form states
  const [priceType, setPriceType] = useState<'same' | 'lower' | 'higher'>('same');
  const [proposedPrice, setProposedPrice] = useState<string>(caseListing.budget.toString());
  const [message, setMessage] = useState<string>("");
  
  // Confirmation states
  const [understandClientChoice, setUnderstandClientChoice] = useState(false);
  const [understandNegotiation, setUnderstandNegotiation] = useState(false);
  const [understandConsultation, setUnderstandConsultation] = useState(false);

  const handlePriceTypeChange = (value: 'same' | 'lower' | 'higher') => {
    setPriceType(value);
    if (value === 'same') {
      setProposedPrice(caseListing.budget.toString());
    } else if (value === 'lower') {
      setProposedPrice(Math.round(caseListing.budget * 0.8).toString());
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
        message: message || `Bu davayı ${parseInt(proposedPrice).toLocaleString('tr-TR')} TL karşılığında kabul etmek istiyorum.`,
        status: 'pending'
      };

      const { error } = await supabase
        .from('case_applications')
        .insert(applicationData);

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Zaten Başvurdunuz",
            description: "Bu davaya zaten başvuru yaptınız",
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
          message: `"${caseListing.title}" ilanınıza bir avukat başvurdu. Teklif: ${parseInt(proposedPrice).toLocaleString('tr-TR')} TL`,
          type: 'case_application',
          related_id: caseListing.id,
          related_type: 'case_listing'
        });

      toast({
        title: "Başvuru Gönderildi",
        description: "Dava alma isteğiniz müvekkile iletildi. Müvekkil onayladığında bilgilendirileceksiniz.",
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

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Dava Alma İsteği Gönder
          </DialogTitle>
          <DialogDescription>
            "{caseListing.title}" ilanı için başvurunuzu oluşturun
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

        {/* Step 1: Price Proposal */}
        {step === 1 && (
          <div className="space-y-6 py-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-medium mb-1">Dava Bilgileri</h4>
                  <p className="text-sm text-muted-foreground mb-2">{caseListing.description}</p>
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
                        Müvekkilin bütçesinden daha düşük bir fiyat teklif etmek istiyorum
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
                      onChange={(e) => setProposedPrice(e.target.value)}
                      className="pl-10"
                      min={1}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Müvekkil bütçesi: {caseListing.budget.toLocaleString('tr-TR')} TL | 
                    Fark: {(parseInt(proposedPrice) - caseListing.budget).toLocaleString('tr-TR')} TL
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Message */}
        {step === 2 && (
          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <div className="p-4 bg-primary/10 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <span className="font-medium">Fiyat Teklifiniz</span>
                </div>
                <p className="text-2xl font-bold text-primary">
                  {parseInt(proposedPrice).toLocaleString('tr-TR')} TL
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {priceType === 'same' && 'Müvekkil bütçesiyle aynı'}
                  {priceType === 'lower' && `Müvekkil bütçesinden ${(caseListing.budget - parseInt(proposedPrice)).toLocaleString('tr-TR')} TL düşük`}
                  {priceType === 'higher' && `Müvekkil bütçesinden ${(parseInt(proposedPrice) - caseListing.budget).toLocaleString('tr-TR')} TL yüksek`}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-base font-medium">
                  Müvekkile Mesajınız
                </Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Neden bu davayı almak istediğinizi, deneyiminizi ve yaklaşımınızı açıklayın..."
                  className="min-h-[150px]"
                />
                <p className="text-xs text-muted-foreground">
                  Bu mesaj müvekkile iletilecek ve karar vermesinde etkili olacaktır.
                </p>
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
              </div>
            </div>

            {/* Confirmations */}
            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                Önemli Bilgiler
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
                    <UserCheck className="h-4 w-4 inline mr-1 text-primary" />
                    <strong>Müvekkil Seçimi:</strong> Müvekkilin hangi avukatı seçeceği tamamen kendi kararıdır. 
                    Başvurumun kabul edileceğini garanti etmediğimi anlıyorum.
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
                    <strong>Fiyat Görüşmesi:</strong> Müvekkil onaylaması durumunda fiyat konusunda görüşme 
                    yapılabileceğini ve son kararın ön görüşmede belirleneceğini kabul ediyorum.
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
                    <Scale className="h-4 w-4 inline mr-1 text-primary" />
                    <strong>Ön Görüşme Koşulu:</strong> Müvekkil dava ilanı oluştururken ön görüşme ücretini 
                    ödemiştir. Seçilmem durumunda müvekkilimle ön görüşme yapacağımı taahhüt ediyorum.
                  </Label>
                </div>
              </div>
            </div>
          </div>
        )}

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
                    İsteği Gönder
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

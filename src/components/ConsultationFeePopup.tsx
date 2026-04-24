import React, { useState } from 'react';
import { calculateClientTotal, PLATFORM_FEE_LABEL } from "@/lib/security/transactionFee";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Info, AlertCircle, Wallet, Shield, Calendar, CreditCard, CheckCircle, User } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import PhoneVerificationPopup from './PhoneVerificationPopup';

interface ConsultationFeePopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmPayment: () => void;
  lawyerName: string;
  serviceName: string;
  servicePrice: number;
  servicePriceMin: number;
  servicePriceMax: number;
  consultationFee: number;
  appointmentDate: string;
  appointmentTime: string;
  isLoading?: boolean;
}

type Step = 'details' | 'confirmation' | 'phone_verification' | 'payment';

const ConsultationFeePopup: React.FC<ConsultationFeePopupProps> = ({
  isOpen,
  onClose,
  onConfirmPayment,
  lawyerName,
  serviceName,
  servicePrice,
  servicePriceMin,
  servicePriceMax,
  consultationFee,
  appointmentDate,
  appointmentTime,
  isLoading = false,
}) => {
  const [currentStep, setCurrentStep] = useState<Step>('details');
  const [isAgreed, setIsAgreed] = useState(false);

  // %12 Güvenli Ödeme ve Dijital Dosya Hizmet Bedeli hesaplama (component scope)
  const fee = calculateClientTotal(consultationFee);

  const handlePaymentClick = () => {
    setCurrentStep('confirmation');
  };

  const handleConfirmAndProceed = () => {
    if (isAgreed) {
      setCurrentStep('phone_verification');
    }
  };

  const handlePhoneVerified = () => {
    setCurrentStep('payment');
    // Proceed to actual payment
    onConfirmPayment();
  };

  const handleClose = () => {
    setCurrentStep('details');
    setIsAgreed(false);
    onClose();
  };

  // Phone verification step
  if (currentStep === 'phone_verification') {
    return (
      <PhoneVerificationPopup
        isOpen={true}
        onClose={() => setCurrentStep('confirmation')}
        onVerified={handlePhoneVerified}
        phoneNumber=""
      />
    );
  }

  // Final confirmation popup with checkbox
  if (currentStep === 'confirmation') {
    return (
      <Dialog open={true} onOpenChange={() => setCurrentStep('details')}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              Ön Görüşme Katılım Bedeli
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-3">
            {/* Fee Amount - Dynamic */}
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg text-center">
              <p className="text-4xl font-bold text-primary">{fee.clientTotal.toLocaleString('tr-TR')} ₺</p>
              <p className="text-xs text-muted-foreground mt-1">(%12 hizmet bedeli dahil)</p>
              <p className="text-sm text-muted-foreground mt-2 flex items-center justify-center gap-1">
                <User className="h-4 w-4" />
                Bu bedel avukat tarafından belirlenmiştir!
              </p>
            </div>

            <Separator />

            {/* Görüşme Sonrası Section */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <Info className="h-4 w-4 text-amber-500" />
                Görüşme Sonrası
              </h4>
              <p className="text-sm text-muted-foreground">
                Avukat panelinde üç seçenek sunulur:
              </p>
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Müvekkile İade Et</p>
                    <p className="text-xs text-muted-foreground">(Avukat davadan vazgeçerse)</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Hizmet Bedeline Mahsup Et</p>
                    <p className="text-xs text-muted-foreground">(Dava hizmeti taraflarca anlaşılırsa)</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Ön Görüşme Bedeli Olarak Bırak</p>
                    <p className="text-xs text-muted-foreground">(Müvekkil avukatlık hizmetinden vazgeçerse)</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Checkbox Agreement */}
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <Checkbox
                id="agreement"
                checked={isAgreed}
                onCheckedChange={(checked) => setIsAgreed(checked === true)}
                className="mt-0.5"
              />
              <label 
                htmlFor="agreement" 
                className="text-sm cursor-pointer leading-relaxed"
              >
                Yukarıdaki bilgileri okudum ve <strong>onaylıyorum</strong>. Ön görüşme katılım bedelinin emanet sisteminde tutulacağını ve görüşme sonrası avukat tarafından işlem yapılacağını kabul ediyorum.
              </label>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                setCurrentStep('details');
                setIsAgreed(false);
              }}
              className="w-full sm:w-auto"
            >
              Geri
            </Button>
            <Button 
              onClick={handleConfirmAndProceed}
              disabled={!isAgreed}
              className="w-full sm:w-auto gap-2"
            >
              <CreditCard className="h-4 w-4" />
              Devam Et
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  // Main details popup
  return (
    <Dialog open={isOpen} onOpenChange={() => !isLoading && handleClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Wallet className="h-5 w-5 text-primary" />
            Ön Görüşme Katılım Bedeli
          </DialogTitle>
          <DialogDescription>
            Randevu talebinizi onaylamadan önce ön görüşme bedelini ödemeniz gerekmektedir.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-3">
          {/* Randevu Bilgileri */}
          <div className="p-4 bg-muted/50 rounded-lg space-y-3">
            <h4 className="font-medium text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Randevu Bilgileri
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Avukat</p>
                <p className="font-medium">Av. {lawyerName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Hizmet</p>
                <p className="font-medium">{serviceName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Tarih</p>
                <p className="font-medium">{appointmentDate}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Saat</p>
                <p className="font-medium">{appointmentTime}</p>
              </div>
            </div>
          </div>

          {/* Ücret Bilgileri */}
          <div className="space-y-3">
            {/* Hizmet Bedeli Aralığı */}
            <div className="p-3 border rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Hizmet Bedeli Aralığı (AAÜT Bazlı)</p>
                  <p className="font-medium text-lg">
                    {servicePriceMin.toLocaleString('tr-TR')} ₺ — {servicePriceMax.toLocaleString('tr-TR')} ₺
                  </p>
                </div>
              </div>
            </div>

            {/* Tahmini Hizmet Bedeli */}
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Tahmini Hizmet Bedeli</p>
                <p className="font-medium text-lg">{servicePrice.toLocaleString('tr-TR')} ₺</p>
              </div>
              <Badge variant="outline">Görüşme sonrası netleşir</Badge>
            </div>

            {/* Ödeme Detayı — Şimdi Ödenecek odaklı */}
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-full">
                  <CreditCard className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ön Görüşme Katılım Bedeli</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3" />
                    Bu bedel avukat tarafından belirlenmiştir
                  </p>
                </div>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-base font-bold">Şimdi Ödenecek</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-primary tabular-nums">
                    {fee.clientTotal.toLocaleString('tr-TR')}
                  </span>
                  <span className="text-lg font-bold text-primary">₺</span>
                </div>
              </div>

              <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer hover:text-foreground transition-colors">
                  Tutar dökümünü göster
                </summary>
                <div className="mt-2 space-y-1 pl-2">
                  <div className="flex justify-between">
                    <span>Avukata giden tutar</span>
                    <span>{consultationFee.toLocaleString('tr-TR')} ₺</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1">
                      <Shield className="h-3 w-3" />
                      {PLATFORM_FEE_LABEL} (%12)
                    </span>
                    <span>+{fee.platformFee.toLocaleString('tr-TR')} ₺</span>
                  </div>
                </div>
              </details>
            </div>
          </div>

          <Separator />

          {/* Bilgilendirme */}
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <Shield className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-700 dark:text-blue-300">Güvenli Emanet Sistemi</p>
                <p className="text-muted-foreground mt-1">
                  Ödemeniz platform cüzdanında emanet olarak tutulur. Avukata otomatik aktarılmaz.
                </p>
              </div>
            </div>

            {/* Görüşme Sonrası Section - Added back */}
            <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <Info className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-amber-700 dark:text-amber-300">Görüşme Sonrası</p>
                <p className="text-muted-foreground mt-1">
                  Avukat panelinde üç seçenek sunulur:
                </p>
                <ul className="mt-2 space-y-1.5 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Müvekkile İade Et</strong>
                      <span className="text-xs block text-muted-foreground/80">(Avukat davadan vazgeçerse)</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Hizmet Bedeline Mahsup Et</strong>
                      <span className="text-xs block text-muted-foreground/80">(Dava hizmeti taraflarca anlaşılırsa)</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Ön Görüşme Bedeli Olarak Bırak</strong>
                      <span className="text-xs block text-muted-foreground/80">(Müvekkil avukatlık hizmetinden vazgeçerse)</span>
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Platform yalnızca dijital ofis yazılımı ve güvenli ödeme altyapısı sağlar; aracılık etmez. Hukuki sorumluluk taraflara aittir.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={handleClose} 
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            İptal
          </Button>
          <Button 
            onClick={handlePaymentClick} 
            disabled={isLoading}
            className="w-full sm:w-auto gap-2"
          >
            {isLoading ? (
              <>
                <span className="animate-spin">⏳</span>
                İşleniyor...
              </>
            ) : (
              <>
                <Wallet className="h-4 w-4" />
                Ön Görüşme Bedeli Öde ({fee.clientTotal.toLocaleString('tr-TR')} ₺)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConsultationFeePopup;

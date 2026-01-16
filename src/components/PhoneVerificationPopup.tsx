import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Phone, Shield, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PhoneVerificationPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
  phoneNumber?: string;
}

const PhoneVerificationPopup: React.FC<PhoneVerificationPopupProps> = ({
  isOpen,
  onClose,
  onVerified,
  phoneNumber: initialPhone,
}) => {
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState(initialPhone || '');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();

  // Format phone number
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)} ${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)} ${numbers.slice(3, 6)} ${numbers.slice(6, 10)}`;
  };

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    if (formatted.replace(/\s/g, '').length <= 10) {
      setPhone(formatted);
    }
  };

  const handleSendCode = async () => {
    const cleanPhone = phone.replace(/\s/g, '');
    if (cleanPhone.length !== 10) {
      toast({
        title: "Geçersiz Numara",
        description: "Lütfen 10 haneli telefon numaranızı girin.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate sending SMS code
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsLoading(false);
    setStep('code');
    setCountdown(60);
    
    toast({
      title: "Kod Gönderildi",
      description: `${phone} numarasına doğrulama kodu gönderildi.`,
    });
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const digits = value.replace(/\D/g, '').slice(0, 6).split('');
      const newCode = [...code];
      digits.forEach((digit, i) => {
        if (index + i < 6) {
          newCode[index + i] = digit;
        }
      });
      setCode(newCode);
      const nextIndex = Math.min(index + digits.length, 5);
      inputRefs.current[nextIndex]?.focus();
    } else {
      const newCode = [...code];
      newCode[index] = value.replace(/\D/g, '');
      setCode(newCode);
      
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyCode = async () => {
    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      toast({
        title: "Eksik Kod",
        description: "Lütfen 6 haneli doğrulama kodunu girin.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate verification (in real app, verify with backend)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For demo, accept any 6-digit code
    setIsLoading(false);
    setIsVerified(true);
    
    toast({
      title: "Doğrulama Başarılı",
      description: "Telefon numaranız doğrulandı.",
    });

    // Wait a moment to show success state, then proceed
    setTimeout(() => {
      onVerified();
    }, 1000);
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    setCountdown(60);
    setCode(['', '', '', '', '', '']);
    
    toast({
      title: "Kod Tekrar Gönderildi",
      description: `${phone} numarasına yeni doğrulama kodu gönderildi.`,
    });
  };

  const handleClose = () => {
    setStep('phone');
    setCode(['', '', '', '', '', '']);
    setCountdown(0);
    setIsVerified(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Phone className="h-5 w-5 text-primary" />
            Telefon Doğrulama
          </DialogTitle>
          <DialogDescription>
            {step === 'phone' 
              ? 'Ödeme güvenliği için telefon numaranızı doğrulayın.'
              : 'Telefonunuza gönderilen 6 haneli kodu girin.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {step === 'phone' ? (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">Telefon Numarası</label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 px-3 py-2 bg-muted rounded-md text-sm font-medium">
                    <span>🇹🇷</span>
                    <span>+90</span>
                  </div>
                  <Input
                    type="tel"
                    placeholder="5XX XXX XXXX"
                    value={phone}
                    onChange={handlePhoneChange}
                    className="flex-1"
                    disabled={isLoading}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Bu numara ödeme işlemi doğrulaması için kullanılacaktır.
                </p>
              </div>

              <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <div className="flex items-start gap-2">
                  <Shield className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    Telefon numaranız sadece bu işlem için kullanılacak ve üçüncü taraflarla paylaşılmayacaktır.
                  </p>
                </div>
              </div>
            </>
          ) : isVerified ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-lg">Doğrulama Başarılı!</p>
                <p className="text-sm text-muted-foreground mt-1">Ödeme sayfasına yönlendiriliyorsunuz...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">+90 {phone}</span> numarasına kod gönderildi
                  </p>
                </div>

                <div className="flex justify-center gap-2">
                  {code.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-14 text-center text-xl font-bold"
                      disabled={isLoading}
                    />
                  ))}
                </div>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Tekrar gönder: <span className="font-medium">{countdown}s</span>
                    </p>
                  ) : (
                    <Button 
                      variant="link" 
                      onClick={handleResendCode}
                      disabled={isLoading}
                      className="text-sm"
                    >
                      Kodu Tekrar Gönder
                    </Button>
                  )}
                </div>
              </div>

              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Kod 5 dakika geçerlidir. Eğer kod gelmezse spam klasörünüzü kontrol edin veya tekrar gönderin.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {!isVerified && (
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
              onClick={step === 'phone' ? handleSendCode : handleVerifyCode}
              disabled={isLoading || (step === 'phone' && phone.replace(/\s/g, '').length !== 10)}
              className="w-full sm:w-auto gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {step === 'phone' ? 'Gönderiliyor...' : 'Doğrulanıyor...'}
                </>
              ) : step === 'phone' ? (
                <>
                  <Phone className="h-4 w-4" />
                  Kod Gönder
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Doğrula
                </>
              )}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PhoneVerificationPopup;

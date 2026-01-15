import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Info, AlertCircle, Wallet, Shield, Calendar, Clock, CreditCard, CheckCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface ConsultationFeePopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmPayment: () => void;
  lawyerName: string;
  serviceName: string;
  servicePrice: number;
  consultationFee: number;
  appointmentDate: string;
  appointmentTime: string;
  isLoading?: boolean;
}

const ConsultationFeePopup: React.FC<ConsultationFeePopupProps> = ({
  isOpen,
  onClose,
  onConfirmPayment,
  lawyerName,
  serviceName,
  servicePrice,
  consultationFee,
  appointmentDate,
  appointmentTime,
  isLoading = false,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={() => !isLoading && onClose()}>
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
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Hizmet Bedeli (Tahmini)</p>
                <p className="font-medium text-lg">{servicePrice.toLocaleString('tr-TR')} TL</p>
              </div>
              <Badge variant="outline">Görüşme sonrası netleşir</Badge>
            </div>

            <div className="flex items-center justify-between p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-full">
                  <CreditCard className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ön Görüşme Katılım Bedeli</p>
                  <p className="font-bold text-xl text-primary">{consultationFee.toLocaleString('tr-TR')} TL</p>
                </div>
              </div>
              <Badge className="bg-primary text-primary-foreground">Şimdi Ödenecek</Badge>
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

            <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <Info className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-amber-700 dark:text-amber-300">Görüşme Sonrası</p>
                <p className="text-muted-foreground mt-1">
                  Avukat panelinde üç seçenek sunulur:
                </p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                    Müvekkile iade et
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-blue-500" />
                    Hizmet bedeline mahsup et
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-primary" />
                    Ön görüşme bedeli olarak bırak
                  </li>
                </ul>
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Platform sadece teknik aracıdır. Hukuki sorumluluk taraflara aittir.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            İptal
          </Button>
          <Button 
            onClick={onConfirmPayment} 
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
                Ön Görüşme Katılım Bedeli Öde ({consultationFee.toLocaleString('tr-TR')} TL)
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConsultationFeePopup;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Calendar, User, DollarSign } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { paymentSchema } from "@/lib/validations/payment";
import type { ZodError } from "zod";

interface PaymentModalProps {
  appointmentDetails: {
    lawyerName: string;
    service: string;
    date: string;
    time: string;
    amount: string;
  };
  onPaymentSuccess: () => void;
  onClose: () => void;
}

const PaymentModal = ({ appointmentDetails, onPaymentSuccess, onClose }: PaymentModalProps) => {
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("credit-card");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const formatCardNumber = (value: string) => {
    const numbers = value.replace(/\s/g, '').replace(/\D/g, '');
    const match = numbers.match(/(\d{0,4})(\d{0,4})(\d{0,4})(\d{0,4})/);
    return match ? [match[1], match[2], match[3], match[4]].filter(Boolean).join(' ') : '';
  };

  const formatExpiryDate = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length >= 2) {
      return numbers.substring(0, 2) + '/' + numbers.substring(2, 4);
    }
    return numbers;
  };

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Validate with Zod
      const validatedData = paymentSchema.parse({
        cardHolder,
        cardNumber,
        expiryDate,
        cvv,
        paymentMethod
      });

      // Simulate payment processing (in production, this would call a payment gateway)
      setTimeout(() => {
        toast({
          title: "Ödeme Başarılı",
          description: "Randevunuz onaylandı ve takvime eklendi",
        });
        onPaymentSuccess();
        setIsProcessing(false);
      }, 2000);
    } catch (error) {
      setIsProcessing(false);
      if ((error as any)?.issues) {
        // Zod validation error
        const zodError = error as ZodError;
        toast({
          title: "Doğrulama Hatası",
          description: zodError.issues[0]?.message || "Lütfen kart bilgilerinizi kontrol edin",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Hata",
          description: "Ödeme işlemi başarısız oldu",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center">
            <CreditCard className="w-5 h-5 mr-2" />
            Ödeme
          </CardTitle>
          <CardDescription>
            Randevunuzu onaylamak için ödemeyi tamamlayın
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Appointment Summary */}
          <div className="space-y-3 p-4 bg-secondary rounded-lg">
            <h3 className="font-medium">Randevu Özeti</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avukat:</span>
                <span>{appointmentDetails.lawyerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hizmet:</span>
                <span>{appointmentDetails.service}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tarih:</span>
                <span>{appointmentDetails.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Saat:</span>
                <span>{appointmentDetails.time}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Toplam:</span>
                <span className="text-primary">{appointmentDetails.amount}</span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-sm font-medium">Ödeme Yöntemi</label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="credit-card">
                  <div className="flex items-center">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Kredi Kartı
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Card Details */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Kart Sahibi</label>
              <Input
                placeholder="Ad Soyad"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Kart Numarası</label>
              <Input
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Son Kullanma</label>
                <Input
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                  maxLength={5}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">CVV</label>
                <Input
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                  maxLength={3}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex space-x-2 pt-4">
            <Button 
              variant="outline" 
              onClick={onClose}
              disabled={isProcessing}
              className="flex-1"
            >
              İptal
            </Button>
            <Button 
              onClick={handlePayment}
              disabled={isProcessing}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {isProcessing ? "İşleniyor..." : `${appointmentDetails.amount} Öde`}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentModal;
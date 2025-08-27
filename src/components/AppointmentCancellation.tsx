import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, XCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface AppointmentCancellationProps {
  appointmentId: number;
  lawyerName: string;
  appointmentDate: string;
  onCancel: () => void;
  onClose: () => void;
}

const AppointmentCancellation = ({ 
  appointmentId, 
  lawyerName, 
  appointmentDate, 
  onCancel, 
  onClose 
}: AppointmentCancellationProps) => {
  const [confirmed, setConfirmed] = useState(false);
  const { toast } = useToast();

  const handleCancellation = () => {
    onCancel();
    toast({
      title: "Randevu İptal Edildi",
      description: "İptal hakkınız kullanılmıştır. Gelecekteki randevularınızda dikkatli olun.",
      variant: "destructive",
    });
    onClose();
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center text-destructive">
          <AlertTriangle className="w-5 h-5 mr-2" />
          Randevu İptali
        </CardTitle>
        <CardDescription>
          Bu işlem geri alınamaz ve iptal hakkınızı kullanacaksınız
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Uyarı:</strong> Size tanınan 1 iptal hakkınızı kullanacaksınız. 
            Bu hakkı kullandıktan sonra gelecekteki randevularınızı iptal edemeyeceksiniz.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <p><strong>Avukat:</strong> {lawyerName}</p>
          <p><strong>Tarih:</strong> {appointmentDate}</p>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="confirm-cancellation"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="confirm-cancellation" className="text-sm">
            İptal hakkımı kullanmayı kabul ediyorum
          </label>
        </div>

        <div className="flex space-x-2 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="flex-1"
          >
            Vazgeç
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleCancellation}
            disabled={!confirmed}
            className="flex-1"
          >
            İptal Et
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentCancellation;
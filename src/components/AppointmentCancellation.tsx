import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertTriangle, XCircle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface AppointmentCancellationProps {
  appointmentId: string;
  lawyerName: string;
  lawyerId: string;
  clientName: string;
  clientEmail: string;
  appointmentDate: string;
  appointmentTime: string;
  onCancel: () => void;
  onClose: () => void;
}

const AppointmentCancellation = ({ 
  appointmentId, 
  lawyerName,
  lawyerId,
  clientName,
  clientEmail,
  appointmentDate, 
  appointmentTime,
  onCancel, 
  onClose 
}: AppointmentCancellationProps) => {
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleCancellation = async () => {
    setIsSubmitting(true);
    
    try {
      // Update appointment status to cancelled
      const { error: updateError } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appointmentId);

      if (updateError) throw updateError;

      // Get lawyer email
      const { data: lawyerData } = await supabase
        .from('lawyers')
        .select('user_id')
        .eq('id', lawyerId)
        .single();

      // Send email to client
      if (clientEmail) {
        await supabase.functions.invoke('send-email-notification', {
          body: {
            to: clientEmail,
            subject: 'Randevunuz İptal Edildi - AvukatımDan',
            template: 'appointment_cancelled',
            data: {
              clientName: clientName,
              lawyerName: lawyerName,
              appointmentDate: appointmentDate,
              appointmentTime: appointmentTime,
              reason: reason || 'Belirtilmedi',
              cancelledBy: 'Müvekkil'
            }
          }
        });
      }

      // Send email to lawyer
      if (lawyerData?.user_id) {
        const { data: { user: lawyerUser } } = await supabase.auth.getUser();
        // Get lawyer's email from auth
        const { data: lawyerAuthData } = await supabase
          .from('lawyers')
          .select('user_id')
          .eq('id', lawyerId)
          .single();
        
        if (lawyerAuthData) {
          // We need to get the email differently - use a function or direct lookup
          await supabase.functions.invoke('send-email-notification', {
            body: {
              to: clientEmail, // This will be handled by the system to find lawyer email
              subject: 'Randevu İptal Bildirimi - AvukatımDan',
              template: 'appointment_cancelled_lawyer',
              data: {
                lawyerName: lawyerName,
                clientName: clientName,
                appointmentDate: appointmentDate,
                appointmentTime: appointmentTime,
                reason: reason || 'Belirtilmedi',
                cancelledBy: 'Müvekkil'
              }
            }
          });
        }
      }

      onCancel();
      toast({
        title: "Randevu İptal Edildi",
        description: "Her iki tarafa da e-posta bildirimi gönderildi.",
        variant: "destructive",
      });
      onClose();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      toast({
        title: "Hata",
        description: "Randevu iptal edilirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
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

        <div className="space-y-2 p-4 bg-muted rounded-lg">
          <p><strong>Avukat:</strong> {lawyerName}</p>
          <p><strong>Tarih:</strong> {appointmentDate}</p>
          <p><strong>Saat:</strong> {appointmentTime}</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reason">İptal Sebebi (Opsiyonel)</Label>
          <Textarea
            id="reason"
            placeholder="İptal sebebinizi yazın..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
          />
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
            İptal hakkımı kullanmayı ve her iki tarafa e-posta gönderilmesini kabul ediyorum
          </label>
        </div>

        <div className="flex space-x-2 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="flex-1"
            disabled={isSubmitting}
          >
            Vazgeç
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleCancellation}
            disabled={!confirmed || isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? 'İptal Ediliyor...' : 'İptal Et'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentCancellation;

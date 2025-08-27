import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CalendarIcon, Clock, Info } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { useToast } from "@/components/ui/use-toast";

interface DateChangeRequestProps {
  appointmentId: number;
  currentDate: string;
  currentTime: string;
  lawyerName: string;
  onSubmit: (newDate: Date, newTime: string) => void;
  onClose: () => void;
}

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00"
];

const DateChangeRequest = ({ 
  appointmentId, 
  currentDate, 
  currentTime, 
  lawyerName, 
  onSubmit, 
  onClose 
}: DateChangeRequestProps) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Hata",
        description: "Lütfen yeni tarih ve saat seçin",
        variant: "destructive",
      });
      return;
    }

    onSubmit(selectedDate, selectedTime);
    toast({
      title: "Tarih Değişiklik Talebi Gönderildi",
      description: "Avukatın onayı bekleniyor. Size e-posta ile bildirim gelecektir.",
    });
    onClose();
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CalendarIcon className="w-5 h-5 mr-2" />
          Tarih Değişiklik Talebi
        </CardTitle>
        <CardDescription>
          {lawyerName} ile olan randevunuzun tarihini değiştirin
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Tarih değişikliği avukatın onayına tabidir. Onaylanmama durumunda 
            gerekçe size iletilecektir.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <p className="text-sm"><strong>Mevcut Tarih:</strong> {currentDate} - {currentTime}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Yeni Tarih Seçin</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal mt-1"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? (
                    format(selectedDate, "dd MMMM yyyy", { locale: tr })
                  ) : (
                    "Tarih seçin"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <label className="text-sm font-medium">Yeni Saat Seçin</label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Saat seçin" />
              </SelectTrigger>
              <SelectContent>
                {timeSlots.map((time) => (
                  <SelectItem key={time} value={time}>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-2" />
                      {time}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex space-x-2 pt-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="flex-1"
          >
            İptal
          </Button>
          <Button 
            onClick={handleSubmit}
            className="flex-1 bg-primary hover:bg-primary/90"
          >
            Talep Gönder
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default DateChangeRequest;
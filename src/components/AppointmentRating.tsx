import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface AppointmentRatingProps {
  appointmentId: number;
  lawyerName: string;
  onSubmit: (rating: number, comment: string) => void;
  onClose: () => void;
}

const AppointmentRating = ({ 
  appointmentId, 
  lawyerName, 
  onSubmit, 
  onClose 
}: AppointmentRatingProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const { toast } = useToast();

  const handleSubmit = () => {
    if (rating === 0) {
      toast({
        title: "Hata",
        description: "Lütfen bir puan verin",
        variant: "destructive",
      });
      return;
    }

    onSubmit(rating, comment);
    toast({
      title: "Değerlendirme Gönderildi",
      description: "Değerlendirmeniz için teşekkür ederiz!",
    });
    onClose();
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Avukatı Değerlendirin</CardTitle>
        <CardDescription>
          {lawyerName} ile olan deneyiminizi değerlendirin
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-3">Puan verin:</p>
          <div className="flex justify-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-8 h-8 cursor-pointer transition-colors ${
                  star <= (hoveredRating || rating)
                    ? "text-yellow-400 fill-current"
                    : "text-gray-300"
                }`}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => setRating(star)}
              />
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-muted-foreground mt-2">
              {rating === 1 && "Çok Kötü"}
              {rating === 2 && "Kötü"}
              {rating === 3 && "Orta"}
              {rating === 4 && "İyi"}
              {rating === 5 && "Mükemmel"}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium">
            Yorumunuz (isteğe bağlı)
          </label>
          <Textarea
            placeholder="Deneyiminizi paylaşın..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="mt-1"
            rows={3}
          />
        </div>

        <div className="flex space-x-2">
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
            Gönder
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppointmentRating;
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface AppointmentRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: {
    id: string;
    lawyer_id: string;
    lawyers?: { name?: string };
  };
  clientId: string;
  onSuccess?: () => void;
}

const AppointmentRatingModal = ({ isOpen, onClose, appointment, clientId, onSuccess }: AppointmentRatingModalProps) => {
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const lawyerName = appointment.lawyers?.name || "Avukat";

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({ title: "Yıldız seçin", description: "Lütfen 1-5 arası bir puan verin.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from("lawyer_reviews" as any).insert({
        lawyer_id: appointment.lawyer_id,
        client_id: clientId,
        appointment_id: appointment.id,
        rating,
        comment: comment.trim() || null,
      });

      if (error) {
        if (error.code === "23505") {
          toast({ title: "Zaten değerlendirdiniz", description: "Bu randevu için daha önce değerlendirme yapmışsınız.", variant: "destructive" });
        } else {
          throw error;
        }
        return;
      }

      toast({ title: "Teşekkürler! 🌟", description: "Değerlendirmeniz başarıyla kaydedildi." });
      onSuccess?.();
      onClose();
      setRating(0);
      setComment("");
    } catch (error: any) {
      toast({ title: "Hata", description: error.message || "Değerlendirme kaydedilemedi.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setRating(0);
    setComment("");
    onClose();
  };

  const ratingLabels = ["", "Çok Kötü", "Kötü", "Orta", "İyi", "Mükemmel"];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
            Avukatı Değerlendir
          </DialogTitle>
          <DialogDescription>
            Av. {lawyerName} ile olan deneyiminizi paylaşın.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Stars */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">Puanınız</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`h-9 w-9 transition-colors ${
                      star <= (hovered || rating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-muted-foreground/30"
                    }`}
                  />
                </button>
              ))}
            </div>
            {(hovered || rating) > 0 && (
              <p className="text-sm font-medium text-amber-500 mt-2">{ratingLabels[hovered || rating]}</p>
            )}
          </div>

          {/* Comment */}
          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">
              Yorumunuz <span className="text-muted-foreground font-normal">(isteğe bağlı)</span>
            </label>
            <Textarea
              placeholder="Hizmet hakkında deneyimlerinizi paylaşın..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">{comment.length}/500</p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={saving}>Vazgeç</Button>
          <Button onClick={handleSubmit} disabled={saving || rating === 0}>
            {saving ? (
              <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />Kaydediliyor...</>
            ) : (
              <><Star className="h-4 w-4 mr-2 fill-current" />Değerlendirmeyi Gönder</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AppointmentRatingModal;

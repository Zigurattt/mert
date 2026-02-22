import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MapPin, GraduationCap, Building, Briefcase, User, MessageSquare, Phone } from "lucide-react";

export interface LawyerProfileData {
  id?: string;
  name: string;
  specialization: string;
  experience?: number;
  location?: string;
  university?: string;
  barAssociation?: string;
  barRegistryNumber?: string;
  consultationType?: string;
  price?: number;
}

interface LawyerProfilePopupProps {
  isOpen: boolean;
  onClose: () => void;
  lawyer: LawyerProfileData;
  isDemo?: boolean;
}

const LawyerProfilePopup = ({ isOpen, onClose, lawyer, isDemo }: LawyerProfilePopupProps) => {
  const consultationLabel =
    lawyer.consultationType === "online" ? "Online" :
    lawyer.consultationType === "office" ? "Ofis" :
    lawyer.consultationType === "hybrid" ? "Hibrit" : lawyer.consultationType;

  const specializations = lawyer.specialization ? lawyer.specialization.split(',').map(s => s.trim()) : [];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="sr-only">Avukat Profili</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Header - matches LawyerCard top section */}
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14 ring-2 ring-primary/10 bg-foreground">
              <AvatarFallback className="bg-foreground text-background text-lg">
                <User className="h-7 w-7" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-semibold text-foreground">
                  {lawyer.name}
                  {isDemo && <span className="text-xs font-normal text-amber-500 ml-1">(Demo)</span>}
                </h3>
              </div>
              {lawyer.experience != null && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <Building className="w-4 h-4" />
                  <span>{lawyer.experience} yıl deneyim</span>
                </div>
              )}
              {lawyer.location && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />
                  <span>{lawyer.location}</span>
                </div>
              )}
              <Badge
                variant="secondary"
                className="mt-2 bg-foreground text-background hover:bg-foreground/90"
              >
                Müsait
              </Badge>
            </div>
          </div>

          {/* Details - matches LawyerCard detail section */}
          <div className="space-y-3 text-sm">
            {lawyer.barAssociation && (
              <>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-primary" />
                  <span className="font-medium">Kayıtlı Olduğu Baro</span>
                </div>
                <p className="text-muted-foreground ml-6">{lawyer.barAssociation}</p>
              </>
            )}

            {lawyer.university && (
              <>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  <span className="font-medium">Mezun Olduğu Üniversite</span>
                </div>
                <p className="text-muted-foreground ml-6">{lawyer.university}</p>
              </>
            )}

            {specializations.length > 0 && (
              <>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-primary" />
                  <span className="font-medium">Uzmanlık Alanları</span>
                </div>
                <div className="ml-6 flex flex-wrap gap-2">
                  {specializations.map((spec) => (
                    <Badge key={spec} variant="outline" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Price & Consultation Type - matches LawyerCard */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium mb-2">Ücret & Çalışma Modeli</div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Danışmanlık: </span>
                <span className="font-semibold">
                  {lawyer.price ? `${lawyer.price.toLocaleString('tr-TR')} TL` : '—'}
                </span>
              </div>
              {consultationLabel && (
                <Badge variant="outline">{consultationLabel}</Badge>
              )}
            </div>
          </div>

          {/* Action buttons - matches LawyerCard */}
          <div className="flex gap-2">
            <Button className="flex-1" size="sm">
              <MessageSquare className="w-4 h-4 mr-2" />
              Mesaj Gönder
            </Button>
            <Button variant="outline" size="sm">
              <Phone className="w-4 h-4 mr-2" />
              Randevu Al
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LawyerProfilePopup;

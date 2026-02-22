import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MapPin, GraduationCap, Building, Briefcase, User, Scale } from "lucide-react";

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

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="sr-only">Avukat Profili</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 bg-foreground">
              <AvatarFallback className="bg-foreground text-background text-lg">
                <User className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">
                {lawyer.name}
                {isDemo && <span className="text-xs font-normal text-amber-500 ml-1">(Demo)</span>}
              </h3>
              <Badge variant="outline" className="mt-1">{lawyer.specialization}</Badge>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-3 text-sm">
            {lawyer.experience != null && (
              <div className="flex items-center gap-3">
                <Briefcase className="h-4 w-4 text-primary shrink-0" />
                <span className="text-muted-foreground">Deneyim</span>
                <span className="ml-auto font-medium">{lawyer.experience} yıl</span>
              </div>
            )}

            {lawyer.barAssociation && (
              <div className="flex items-center gap-3">
                <Scale className="h-4 w-4 text-primary shrink-0" />
                <span className="text-muted-foreground">Kayıtlı Baro</span>
                <span className="ml-auto font-medium">{lawyer.barAssociation}</span>
              </div>
            )}

            {lawyer.barRegistryNumber && (
              <div className="flex items-center gap-3">
                <Building className="h-4 w-4 text-primary shrink-0" />
                <span className="text-muted-foreground">Sicil No</span>
                <span className="ml-auto font-medium">{lawyer.barRegistryNumber}</span>
              </div>
            )}

            {lawyer.university && (
              <div className="flex items-center gap-3">
                <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                <span className="text-muted-foreground">Üniversite</span>
                <span className="ml-auto font-medium">{lawyer.university}</span>
              </div>
            )}

            {lawyer.location && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <span className="text-muted-foreground">Konum</span>
                <span className="ml-auto font-medium">{lawyer.location}</span>
              </div>
            )}
          </div>

          {/* Price & Consultation Type */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="text-sm font-medium mb-2">Ücret & Çalışma Modeli</div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-muted-foreground">Danışmanlık: </span>
                <span className="font-semibold">
                  {lawyer.price ? `${lawyer.price.toLocaleString('tr-TR')} TL` : '—'}
                </span>
              </div>
              {consultationLabel && (
                <Badge variant="outline">{consultationLabel}</Badge>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LawyerProfilePopup;

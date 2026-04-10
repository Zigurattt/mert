import { useState, lazy, Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, GraduationCap, Building, MessageSquare, Phone, Navigation } from "lucide-react";
import { VerifiedAvatar } from "@/components/ui/avatar";

const LocationMapModal = lazy(() => import("./LocationMapModal"));

interface LawyerCardProps {
  name: string;
  experience: string;
  location: string;
  status: "available" | "busy";
  barAssociation: string;
  university: string;
  specializations: string[];
  price: string;
  consultationType: string;
  profileImage: string;
  isBarVerified?: boolean;
  isIdentityVerified?: boolean;
  isPremium?: boolean;
  workMode?: 'office' | 'online' | 'hybrid';
  officeLat?: number | null;
  officeLng?: number | null;
  addressFull?: string;
}

const LawyerCard = ({ 
  name, experience, location, status, barAssociation, university,
  specializations, price, consultationType, profileImage,
  isBarVerified = true, isIdentityVerified = false, isPremium = false,
  workMode = 'hybrid', officeLat, officeLng, addressFull,
}: LawyerCardProps) => {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const showLocation = workMode !== 'online';
  const hasMapLocation = officeLat && officeLng;
  
  return (
    <>
      <Card className="group p-0 overflow-hidden card-hover border-border/60">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-start gap-4 mb-5">
            <VerifiedAvatar
              src={profileImage}
              alt={name}
              fallback={name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              isVerified={isBarVerified}
              name={name}
              size="md"
              className="ring-2 ring-border group-hover:ring-primary/30 transition-all duration-300"
            />
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-foreground truncate">{name}</h3>
              <p className="text-sm text-muted-foreground mt-0.5">{experience}</p>
              {showLocation && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  {hasMapLocation ? (
                    <button onClick={() => setIsMapOpen(true)}
                      className="text-primary hover:underline cursor-pointer flex items-center gap-1 transition-colors truncate">
                      <span className="truncate">{location}</span>
                      <Navigation className="w-3 h-3 flex-shrink-0" />
                    </button>
                  ) : (
                    <span className="truncate">{location}</span>
                  )}
                </div>
              )}
            </div>
            <Badge 
              variant={status === "available" ? "default" : "secondary"}
              className={status === "available" 
                ? "bg-success/15 text-success border-success/20 text-xs font-medium" 
                : "text-xs font-medium"}
            >
              {status === "available" ? "Müsait" : "Yoğun"}
            </Badge>
          </div>

          {/* Info Grid */}
          <div className="space-y-3 mb-5">
            <div className="flex items-center gap-2.5 text-sm">
              <Building className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground truncate">{barAssociation}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <GraduationCap className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground truncate">{university}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {specializations.map((spec) => (
                <Badge key={spec} variant="secondary" className="text-xs font-normal bg-secondary/80">
                  {spec}
                </Badge>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="p-4 bg-secondary/50 rounded-xl border border-border/50 mb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Danışmanlık Ücreti</p>
                <p className="text-lg font-bold text-foreground">{price}</p>
              </div>
              <Badge variant="outline" className="text-xs font-normal">{consultationType}</Badge>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 h-10" size="sm">
              <MessageSquare className="w-4 h-4 mr-2" />
              Mesaj
            </Button>
            <Button className="flex-1 h-10" size="sm">
              <Phone className="w-4 h-4 mr-2" />
              Randevu Al
            </Button>
          </div>
        </CardContent>
      </Card>

      {hasMapLocation && (
        <Suspense fallback={null}>
          <LocationMapModal
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            lawyerName={name}
            officeLat={officeLat!}
            officeLng={officeLng!}
            addressText={addressFull || location}
          />
        </Suspense>
      )}
    </>
  );
};

export default LawyerCard;
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, GraduationCap, Building, MessageSquare, Phone } from "lucide-react";
import { VerificationBadges } from "@/components/VerifiedBadge";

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
}

const LawyerCard = ({ 
  name, 
  experience, 
  location, 
  status, 
  barAssociation, 
  university, 
  specializations, 
  price, 
  consultationType,
  profileImage,
  isBarVerified = true,
  isIdentityVerified = false,
  isPremium = false
}: LawyerCardProps) => {
  return (
    <Card className="group p-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border-border/50 hover:border-primary/20">
      <CardContent className="p-0">
        <div className="flex items-start gap-4 mb-4">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-muted ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all duration-300">
            <img 
              src={profileImage} 
              alt={name} 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-semibold text-foreground">{name}</h3>
              <VerificationBadges 
                isBarVerified={isBarVerified}
                isIdentityVerified={isIdentityVerified}
                isPremium={isPremium}
                size="sm"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <Building className="w-4 h-4" />
              <span>{experience}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <MapPin className="w-4 h-4" />
              <span>{location}</span>
            </div>
            <Badge 
              variant={status === "available" ? "default" : "secondary"} 
              className="mt-2"
            >
              {status === "available" ? "Müsait" : "Yoğun"}
            </Badge>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-primary" />
            <span className="font-medium">Kayıtlı Olduğu Baro</span>
          </div>
          <p className="text-muted-foreground ml-6">{barAssociation}</p>

          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span className="font-medium">Mezun Olduğu Üniversite</span>
          </div>
          <p className="text-muted-foreground ml-6">{university}</p>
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
        </div>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <div className="text-sm font-medium mb-2">Ücret & Çalışma Modeli</div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm">Danışmanlık: </span>
              <span className="font-semibold">{price}</span>
            </div>
            <Badge variant="outline">{consultationType}</Badge>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button className="flex-1 group/btn hover:shadow-lg transition-shadow" size="sm">
            <MessageSquare className="w-4 h-4 mr-2 group-hover/btn:scale-110 transition-transform" />
            Mesaj Gönder
          </Button>
          <Button variant="outline" size="sm" className="hover:shadow-lg transition-shadow">
            <Phone className="w-4 h-4 mr-2" />
            Randevu Al
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerCard;
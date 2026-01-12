import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { MapPin, GraduationCap, Building, MessageSquare, Phone } from "lucide-react";
import { VerifiedAvatar } from "@/components/ui/avatar";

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
  email?: string;
  phone?: string;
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
  isPremium = false,
  email,
  phone
}: LawyerCardProps) => {
  return (
    <Card className="group p-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border-border/50 hover:border-primary/20">
      <CardContent className="p-0">
        <div className="flex items-start gap-4 mb-4">
          <VerifiedAvatar
            src={profileImage}
            alt={name}
            fallback={name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            isVerified={isBarVerified}
            name={name}
            size="md"
            className="ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all duration-300"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-semibold text-foreground">{name}</h3>
              <CopyButton value={name} tooltipText="İsmi kopyala" showToast={false} />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <Building className="w-4 h-4" />
              <span>{experience}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <MapPin className="w-4 h-4" />
              <span>{location}</span>
              <CopyButton value={location} tooltipText="Konumu kopyala" showToast={false} />
            </div>
            <Badge 
              variant="secondary"
              className={status === "available" ? "mt-2 bg-foreground text-background hover:bg-foreground/90" : "mt-2"}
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
          <div className="ml-6 flex items-center gap-1">
            <p className="text-muted-foreground">{barAssociation}</p>
            <CopyButton value={barAssociation} tooltipText="Baro bilgisini kopyala" showToast={false} />
          </div>

          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span className="font-medium">Mezun Olduğu Üniversite</span>
          </div>
          <div className="ml-6 flex items-center gap-1">
            <p className="text-muted-foreground">{university}</p>
            <CopyButton value={university} tooltipText="Üniversiteyi kopyala" showToast={false} />
          </div>
          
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
            <div className="flex items-center gap-1">
              <span className="text-sm">Danışmanlık: </span>
              <span className="font-semibold">{price}</span>
              <CopyButton value={price} tooltipText="Ücreti kopyala" showToast={false} />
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
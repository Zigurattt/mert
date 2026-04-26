import { useState, lazy, Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, GraduationCap, Building, MessageSquare, Phone, Navigation, Download } from "lucide-react";
import { VerifiedAvatar } from "@/components/ui/avatar";
import { downloadLawyerVCard, detectMobilePlatform, getRehberHint } from "@/lib/vcard";
import { useToast } from "@/hooks/use-toast";

// Lazy load the map modal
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
  // NOT: TBB Reklam Yasağı uyumu — "premium / öne çıkan" gibi ücretli sıralama
  // bias'ı yaratabilecek alanlar bilinçli olarak kaldırılmıştır.
  // New props for location map
  workMode?: 'office' | 'online' | 'hybrid';
  officeLat?: number | null;
  officeLng?: number | null;
  addressFull?: string;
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
  workMode = 'hybrid',
  officeLat,
  officeLng,
  addressFull,
}: LawyerCardProps) => {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [vcardSummary, setVcardSummary] = useState<{
    fileName: string;
    included: string[];
    missing: string[];
    error?: boolean;
  } | null>(null);
  const { toast } = useToast();

  // Only show location if not online-only and has coordinates
  const showLocation = workMode !== 'online';
  const hasMapLocation = officeLat && officeLng;

  const handleDownloadVCard = async () => {
    try {
      const result = await downloadLawyerVCard({
        name,
        title: "Avukat",
        organization: barAssociation,
        addressFull: addressFull ?? location,
        photoUrl: profileImage,
        note: specializations.join(", "),
      });
      const hint = getRehberHint(detectMobilePlatform());
      setVcardSummary({
        fileName: result.fileName,
        included: result.includedFields,
        missing: result.missingFields,
      });
      toast({
        title: `✅ ${result.fileName} indirildi`,
        description:
          `Eklenen: ${result.includedFields.join(", ")}` +
          (result.missingFields.length
            ? ` · Boş bırakılan: ${result.missingFields.join(", ")}. `
            : ". ") +
          hint,
      });
    } catch {
      setVcardSummary({ fileName: "", included: [], missing: [], error: true });
      toast({
        title: "❌ vCard indirilemedi",
        description: "Lütfen tekrar deneyin veya farklı bir tarayıcı kullanın.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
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
              </div>
              {/* TBB Reklam Yasağı (Madde 7/c) — kıdem/deneyim yılı
                  halka açık alanda gösterilmez. */}
              {showLocation && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  <MapPin className="w-4 h-4" />
                  {hasMapLocation ? (
                    <button
                      onClick={() => setIsMapOpen(true)}
                      className="text-primary hover:underline cursor-pointer flex items-center gap-1 transition-colors"
                    >
                      <span>{location}</span>
                      <Navigation className="w-3 h-3" />
                    </button>
                  ) : (
                    <span>{location}</span>
                  )}
                </div>
              )}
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
              Randevu
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="hover:shadow-lg transition-shadow"
              onClick={handleDownloadVCard}
              title="Kişi kartını telefon rehberine indir"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>

          {/* vCard indirme özeti — buton altında doğrudan kısa metin */}
          {vcardSummary && !vcardSummary.error && (
            <div className="mt-2 rounded-md border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1.5 text-[11px] leading-snug">
              <p className="font-medium text-foreground truncate">
                ✅ <span className="font-mono">{vcardSummary.fileName}</span> indirildi
              </p>
              <p className="text-muted-foreground">
                Eklenen: {vcardSummary.included.join(", ")}
              </p>
              {vcardSummary.missing.length > 0 && (
                <p className="text-muted-foreground">
                  Boş bırakılan: {vcardSummary.missing.join(", ")}
                </p>
              )}
            </div>
          )}
          {vcardSummary?.error && (
            <div className="mt-2 rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[11px] text-destructive">
              ❌ İndirme başarısız — lütfen tekrar deneyin.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Location Map Modal */}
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

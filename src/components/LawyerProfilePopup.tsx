import { useState, useEffect, lazy, Suspense } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MapPin, GraduationCap, Building, Briefcase, User, Navigation, Clock, Eye, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import LawyerServiceDetailsModal from "./LawyerServiceDetailsModal";
import { downloadLawyerVCard, detectMobilePlatform, getRehberHint } from "@/lib/vcard";

const LocationMapModal = lazy(() => import("./LocationMapModal"));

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
  officeLat?: number | null;
  officeLng?: number | null;
  addressFull?: string;
  workMode?: string;
  workingHours?: Record<string, { start: string; end: string }> | null;
  phone?: string | null;
  email?: string | null;
  profileImage?: string | null;
  city?: string | null;
  district?: string | null;
}

interface LawyerProfilePopupProps {
  isOpen: boolean;
  onClose: () => void;
  lawyer: LawyerProfileData;
  isDemo?: boolean;
  clientId?: string | null;
  onOpenServiceModal?: () => void;
}

const LawyerProfilePopup = ({ isOpen, onClose, lawyer, isDemo, clientId, onOpenServiceModal }: LawyerProfilePopupProps) => {
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(false);
  const [savingLoading, setSavingLoading] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [vcardSummary, setVcardSummary] = useState<{
    fileName: string;
    included: string[];
    missing: string[];
    error?: boolean;
  } | null>(null);

  const consultationLabel =
    lawyer.consultationType === "online" ? "Online" :
    lawyer.consultationType === "office" ? "Ofis" :
    lawyer.consultationType === "hybrid" ? "Hibrit" : lawyer.consultationType;

  const specializations = lawyer.specialization ? lawyer.specialization.split(',').map(s => s.trim()) : [];
  const hasMapLocation = lawyer.officeLat && lawyer.officeLng;
  const showLocation = lawyer.workMode !== 'online' && lawyer.location;
  // In demo mode, generate fake coordinates for Istanbul if no real ones
  const demoLat = 41.0082 + (Math.random() - 0.5) * 0.1;
  const demoLng = 28.9784 + (Math.random() - 0.5) * 0.1;
  const effectiveLat = lawyer.officeLat || (isDemo && showLocation ? demoLat : null);
  const effectiveLng = lawyer.officeLng || (isDemo && showLocation ? demoLng : null);
  const hasEffectiveMap = !!(effectiveLat && effectiveLng && showLocation);

  // Check if lawyer is saved
  useEffect(() => {
    if (!isOpen || !clientId || !lawyer.id || isDemo) return;
    const checkSaved = async () => {
      const { data } = await supabase
        .from('saved_lawyers')
        .select('id')
        .eq('client_id', clientId)
        .eq('lawyer_id', lawyer.id!)
        .maybeSingle();
      setIsSaved(!!data);
    };
    checkSaved();
  }, [isOpen, clientId, lawyer.id, isDemo]);

  const toggleSave = async () => {
    if (!clientId || !lawyer.id) {
      if (isDemo) {
        setIsSaved(!isSaved);
        toast({ title: isSaved ? "Kaydedilenlerden çıkarıldı" : "Avukat kaydedildi", description: "(Demo)" });
        return;
      }
      return;
    }
    setSavingLoading(true);
    try {
      if (isSaved) {
        await supabase.from('saved_lawyers').delete().eq('client_id', clientId).eq('lawyer_id', lawyer.id);
        setIsSaved(false);
        toast({ title: "Kaydedilenlerden çıkarıldı" });
      } else {
        await supabase.from('saved_lawyers').insert({ client_id: clientId, lawyer_id: lawyer.id });
        setIsSaved(true);
        toast({ title: "Avukat kaydedildi" });
      }
    } catch {
      toast({ title: "Hata", variant: "destructive" });
    } finally {
      setSavingLoading(false);
    }
  };

  // Demo working hours
  const demoWorkingHours = {
    "Pazartesi": { start: "09:00", end: "18:00" },
    "Salı": { start: "09:00", end: "18:00" },
    "Çarşamba": { start: "09:00", end: "17:00" },
    "Perşembe": { start: "09:00", end: "18:00" },
    "Cuma": { start: "09:00", end: "16:00" },
  };

  const workingHours = lawyer.workingHours || (isDemo ? demoWorkingHours : null);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Avukat Profili</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start gap-4 relative">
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
                {/* TBB Reklam Yasağı (Madde 7/c) — kıdem/deneyim yılı
                    reklamı yasak; halka açık alanda gösterilmez. */}
                {showLocation && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <MapPin className="w-4 h-4" />
                    {hasEffectiveMap ? (
                      <button
                        onClick={() => setIsMapOpen(true)}
                        className="text-primary hover:underline cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <span>{lawyer.location}</span>
                        <Navigation className="w-3 h-3" />
                      </button>
                    ) : (
                      <span>{lawyer.location}</span>
                    )}
                  </div>
                )}
                <Badge
                  variant="secondary"
                  className="mt-2 bg-foreground text-background hover:bg-foreground/90"
                >
                  Müsait
                </Badge>
              </div>
              {/* Save bookmark button */}
              <label
                className="ui-bookmark absolute top-0 right-0"
                onClick={(e) => { e.preventDefault(); if (!savingLoading) toggleSave(); }}
              >
                <input type="checkbox" checked={isSaved} readOnly />
                <div className="bookmark">
                  <svg viewBox="0 0 32 32">
                    <path d="M27 4v27a1 1 0 0 1-1.625.781L16 24.281l-9.375 7.5A1 1 0 0 1 5 31V4a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4z" />
                  </svg>
                </div>
              </label>
            </div>

            {/* Details */}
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
                    <Briefcase className="w-4 h-4 text-primary" />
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

            {/* Price & Consultation Type */}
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

            {/* Working Hours */}
            {workingHours && Object.keys(workingHours).length > 0 && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 text-sm font-medium mb-2">
                  <Clock className="w-4 h-4 text-primary" />
                  Çalışma Saatleri
                </div>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  {Object.entries(workingHours).map(([day, hours]) => (
                    <div key={day} className="flex justify-between px-2 py-1 rounded bg-background/50">
                      <span className="font-medium text-muted-foreground">{day}</span>
                      <span>{(hours as any).start} - {(hours as any).end}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2">
              <Button className="flex-1" size="sm" onClick={() => {
                if (onOpenServiceModal) {
                  onOpenServiceModal();
                } else {
                  onClose();
                  setIsServiceModalOpen(true);
                }
              }}>
                <Eye className="w-4 h-4 mr-2" />
                Hizmet Detayları
              </Button>
              <Button
                variant="outline"
                size="sm"
                title="Avukatın kişi kartını rehberinize ekleyin (telefon, e-posta, adres, baro, uzmanlık)"
                onClick={async () => {
                  try {
                    const result = await downloadLawyerVCard({
                      name: lawyer.name,
                      title: "Avukat",
                      organization: lawyer.barAssociation,
                      phone: lawyer.phone,
                      email: lawyer.email,
                      addressFull: lawyer.addressFull ?? lawyer.location,
                      city: lawyer.city,
                      district: lawyer.district,
                      photoUrl: lawyer.profileImage,
                      note: lawyer.specialization,
                    });
                    const hint = getRehberHint(detectMobilePlatform());
                    setVcardSummary({
                      fileName: result.fileName,
                      included: result.includedFields,
                      missing: result.missingFields,
                    });
                    toast({
                      title: `✅ ${result.fileName} indirildi${isDemo ? " (Demo)" : ""}`,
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
                      description: "Lütfen tekrar deneyin.",
                      variant: "destructive",
                    });
                  }
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                vCard
              </Button>
            </div>

            {/* vCard indirme özeti — buton altında doğrudan kısa metin */}
            {vcardSummary && !vcardSummary.error && (
              <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-[11px] leading-snug">
                <p className="font-medium text-foreground">
                  ✅ <span className="font-mono">{vcardSummary.fileName}</span> indirildi
                  {isDemo && <span className="text-amber-500 ml-1">(Demo)</span>}
                </p>
                <p className="text-muted-foreground mt-0.5">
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
              <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-[11px] text-destructive">
                ❌ İndirme başarısız — lütfen tekrar deneyin.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Location Map Modal */}
      {hasEffectiveMap && (
        <Suspense fallback={null}>
          <LocationMapModal
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            lawyerName={lawyer.name}
            officeLat={effectiveLat!}
            officeLng={effectiveLng!}
            addressText={lawyer.addressFull || lawyer.location || 'Ofis Konumu'}
          />
        </Suspense>
      )}

      {/* Service Details Modal */}
      {lawyer.id && (
        <LawyerServiceDetailsModal
          isOpen={isServiceModalOpen}
          onClose={() => setIsServiceModalOpen(false)}
          lawyerName={lawyer.name}
          lawyerId={lawyer.id}
          consultationType={lawyer.consultationType || 'hybrid'}
          isMonetary={null}
          monetaryAmount={0}
          selectedModifierPercentages={{}}
          extraPartyCount={0}
          clientImpactPercent={0}
          onRequestAppointment={(service, estimatedPrice, selectedDate, servicePriceMin, servicePriceMax, consultationFee) => {
            setIsServiceModalOpen(false);
          }}
        />
      )}
    </>
  );
};

export default LawyerProfilePopup;

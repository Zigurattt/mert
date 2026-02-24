import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, User, MapPin, Loader2, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";
import LawyerProfilePopup, { LawyerProfileData } from "@/components/LawyerProfilePopup";
import LawyerServiceDetailsModal from "@/components/LawyerServiceDetailsModal";
import { generateDemoLawyerProfile } from "@/utils/demoDataGenerator";

const SavedLawyersPanel = () => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const { toast } = useToast();
  const [savedLawyers, setSavedLawyers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<string | null>(null);
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerProfileData | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  // Service modal state - lifted out of LawyerProfilePopup to prevent unmount issues
  const [serviceModalLawyer, setServiceModalLawyer] = useState<{ id: string; name: string; consultationType: string } | null>(null);

  // Generate demo saved lawyers using randomized generator
  const [demoSavedLawyers] = useState(() => 
    Array.from({ length: 3 }, (_, i) => generateDemoLawyerProfile(`demo-${i + 1}`))
  );

  useEffect(() => {
    if (!user) return;
    const fetchClientId = async () => {
      const { data } = await supabase.from('clients').select('id').eq('user_id', user.id).maybeSingle();
      if (data) setClientId(data.id);
    };
    fetchClientId();
  }, [user]);

  const fetchSavedLawyers = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_lawyers')
        .select('id, lawyer_id, created_at')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const lawyerIds = data.map(d => d.lawyer_id);
        const { data: lawyers } = await supabase
          .from('lawyer_public_profiles')
          .select('id, name, specialization, experience, location, university, bar_association, consultation_type, price')
          .in('id', lawyerIds);

        const merged = data.map(saved => {
          const lawyer = lawyers?.find(l => l.id === saved.lawyer_id);
          return {
            ...saved,
            ...(lawyer || {}),
            barAssociation: lawyer?.bar_association,
            consultationType: lawyer?.consultation_type,
          };
        }).filter(l => l.name);

        setSavedLawyers(merged);
      } else {
        setSavedLawyers([]);
      }
    } catch (error) {
      console.error('Error fetching saved lawyers:', error);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    if (isTestMode) {
      setSavedLawyers(demoSavedLawyers);
      setLoading(false);
      return;
    }
    if (!clientId) return;
    fetchSavedLawyers();
  }, [clientId, isTestMode, fetchSavedLawyers, demoSavedLawyers]);

  // Listen for saved_lawyers changes to refresh the list
  useEffect(() => {
    if (!clientId || isTestMode) return;
    const channel = supabase
      .channel('saved-lawyers-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'saved_lawyers',
        filter: `client_id=eq.${clientId}`,
      }, () => {
        fetchSavedLawyers();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [clientId, isTestMode, fetchSavedLawyers]);

  const handleRemove = async (lawyerId: string) => {
    if (isTestMode) {
      setSavedLawyers(prev => prev.filter(l => l.id !== lawyerId));
      toast({ title: "Kaydedilenlerden çıkarıldı (Demo)" });
      return;
    }
    if (!clientId) return;
    try {
      await supabase.from('saved_lawyers').delete().eq('client_id', clientId).eq('lawyer_id', lawyerId);
      setSavedLawyers(prev => prev.filter(l => l.lawyer_id !== lawyerId && l.id !== lawyerId));
      toast({ title: "Kaydedilenlerden çıkarıldı" });
    } catch {
      toast({ title: "Hata", variant: "destructive" });
    }
  };

  const handleLawyerClick = (lawyer: any) => {
    setSelectedLawyer({
      id: lawyer.lawyer_id || lawyer.id,
      name: lawyer.name,
      specialization: lawyer.specialization || '',
      experience: lawyer.experience,
      location: lawyer.location || lawyer.address_city,
      university: lawyer.university,
      barAssociation: lawyer.barAssociation || lawyer.bar_association,
      consultationType: lawyer.consultationType || lawyer.consultation_type || lawyer.consultationType,
      price: lawyer.price,
    });
    setShowPopup(true);
  };

  const handleOpenServiceModal = (lawyer: any) => {
    const lawyerId = lawyer.lawyer_id || lawyer.id;
    const consultationType = lawyer.consultationType || lawyer.consultation_type || 'hybrid';
    setServiceModalLawyer({ id: lawyerId, name: lawyer.name, consultationType });
  };

  const consultationLabel = (type?: string) =>
    type === "online" ? "Online" :
    type === "office" ? "Ofis" :
    type === "hybrid" ? "Hibrit" : type || '';

  return (
    <>
      <Card>
        <CardHeader className="p-3 sm:p-4 md:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
            Kaydedilen Avukatlar
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Kaydettiğiniz avukatları buradan görüntüleyin
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 md:p-6 pt-0">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : savedLawyers.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">
              Henüz kaydedilmiş avukat bulunmamaktadır.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedLawyers.map((lawyer) => (
                <Card key={lawyer.id || lawyer.lawyer_id} className="group hover:shadow-lg transition-all cursor-pointer relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 z-10"
                    onClick={(e) => { e.stopPropagation(); handleRemove(isTestMode ? lawyer.id : lawyer.lawyer_id); }}
                  >
                    <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                  </Button>
                  <CardContent className="p-4" onClick={() => handleLawyerClick(lawyer)}>
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10 ring-2 ring-primary/10 bg-foreground">
                        <AvatarFallback className="bg-foreground text-background text-sm">
                          <User className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">{lawyer.name}</h4>
                        {lawyer.experience && (
                          <p className="text-xs text-muted-foreground">{lawyer.experience} yıl deneyim</p>
                        )}
                        {(lawyer.location || lawyer.address_city) && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                            <MapPin className="w-3 h-3" />
                            <span>{lawyer.location || lawyer.address_city}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {lawyer.specialization && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {lawyer.specialization.split(',').slice(0, 2).map((s: string) => (
                          <Badge key={s.trim()} variant="outline" className="text-[10px]">{s.trim()}</Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-2 text-xs">
                      <span className="font-medium">
                        {lawyer.price ? `${Number(lawyer.price).toLocaleString('tr-TR')} TL` : '—'}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">
                        {consultationLabel(lawyer.consultationType || lawyer.consultation_type)}
                      </Badge>
                    </div>
                    {/* Hizmet Detaylarını Gör button */}
                    <Button
                      className="w-full mt-3"
                      size="sm"
                      variant="default"
                      onClick={(e) => { e.stopPropagation(); handleOpenServiceModal(lawyer); }}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Hizmet Detaylarını Gör
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedLawyer && (
        <LawyerProfilePopup
          isOpen={showPopup}
          onClose={() => { setShowPopup(false); setSelectedLawyer(null); }}
          lawyer={selectedLawyer}
          isDemo={isTestMode}
          clientId={clientId}
          onOpenServiceModal={() => {
            setShowPopup(false);
            if (selectedLawyer) {
              setServiceModalLawyer({
                id: selectedLawyer.id!,
                name: selectedLawyer.name,
                consultationType: selectedLawyer.consultationType || 'hybrid',
              });
            }
            setSelectedLawyer(null);
          }}
        />
      )}

      {/* Service Details Modal - lifted out to prevent unmount */}
      {serviceModalLawyer && (
        <LawyerServiceDetailsModal
          isOpen={!!serviceModalLawyer}
          onClose={() => setServiceModalLawyer(null)}
          lawyerName={serviceModalLawyer.name}
          lawyerId={serviceModalLawyer.id}
          consultationType={serviceModalLawyer.consultationType}
          isMonetary={null}
          monetaryAmount={0}
          selectedModifierPercentages={{}}
          extraPartyCount={0}
          clientImpactPercent={0}
          onRequestAppointment={() => {
            setServiceModalLawyer(null);
          }}
        />
      )}
    </>
  );
};

export default SavedLawyersPanel;

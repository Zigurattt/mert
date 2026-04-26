import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { User, Star, MapPin, Check, X, Clock, FileText, Calculator } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import ServiceContractModal from "./ServiceContractModal";
import LawyerProfilePopup, { LawyerProfileData } from "./LawyerProfilePopup";
import ConsultationDepositCard from "./payment/ConsultationDepositCard";
import ClientPaymentPlanDraft from "./payment/ClientPaymentPlanDraft";
import ApplicationPlanStatusInline from "./payment/ApplicationPlanStatusInline";
import { useTestMode, MOCK_CASE_APPLICATIONS } from "@/contexts/TestModeContext";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { StaggerList } from "@/components/ui/stagger-list";
import { Inbox, Wallet, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface CaseApplication {
  id: string;
  message: string;
  status: string;
  created_at: string;
  case_listing_id: string;
  lawyer_id: string;
  consultation_fee_proposed?: number | null;
  consultation_status?: string | null;
  lawyers?: {
    id: string;
    name: string;
    specialization: string;
    experience: number;
    location: string;
    price: number;
    profile_image: string;
    university?: string;
    barAssociation?: string;
    barRegistryNumber?: string;
    consultationType?: string;
  } | null;
  case_listings?: {
    title: string;
    budget: number;
    specialization: string;
    client_id: string;
  } | null;
}

const CaseApplications = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { isTestMode } = useTestMode();
  
  const [applications, setApplications] = useState<CaseApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [showContractModal, setShowContractModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<CaseApplication | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLawyerProfile, setShowLawyerProfile] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerProfileData | null>(null);
  const [planDraftApp, setPlanDraftApp] = useState<CaseApplication | null>(null);

  useEffect(() => {
    if (user) {
      fetchClientData();
    }
  }, [user]);

  useEffect(() => {
    if (clientId) {
      fetchApplications();
    }
  }, [clientId]);

  const fetchClientData = async () => {
    try {
      const { data: client, error } = await supabase
        .from('clients')
        .select('id, name')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      if (client) {
        setClientId(client.id);
        setClientName(client.name);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const { data, error } = await supabase
        .from('case_applications')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      if (data && data.length > 0) {
        const { data: caseListings } = await supabase
          .from('case_listings')
          .select('id, title, budget, specialization, client_id')
          .eq('client_id', clientId);

        const relevantCaseIds = caseListings?.map(cl => cl.id) || [];
        const clientApplications = data.filter(app => 
          relevantCaseIds.includes(app.case_listing_id)
        );

        if (clientApplications.length > 0) {
          const lawyerIds = [...new Set(clientApplications.map(app => app.lawyer_id))];
          const { data: lawyersData } = await supabase
            .from('lawyer_public_profiles')
            .select('id, name, specialization, experience, location, price, profile_image, university, bar_association, consultation_type')
            .in('id', lawyerIds);

          const caseListingsMap = new Map(caseListings?.map(cl => [cl.id, cl]) || []);
          const lawyersMap = new Map((lawyersData || []).map(lawyer => [lawyer.id, {
            ...lawyer,
            barAssociation: lawyer.bar_association,
            consultationType: lawyer.consultation_type,
          }]));

          const enrichedApplications = clientApplications.map(app => ({
            ...app,
            case_listings: caseListingsMap.get(app.case_listing_id) || null,
            lawyers: lawyersMap.get(app.lawyer_id) || null
          }));

          setApplications(enrichedApplications);
        } else {
          setApplications([]);
        }
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: "Hata",
        description: "Ön değerlendirmeler yüklenemedi",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLawyerClick = (application: CaseApplication) => {
    if (!application.lawyers) return;
    const l = application.lawyers;
    setSelectedLawyer({
      id: l.id,
      name: l.name,
      specialization: l.specialization,
      experience: l.experience,
      location: l.location,
      price: l.price,
      university: l.university,
      barAssociation: l.barAssociation,
      barRegistryNumber: l.barRegistryNumber,
      consultationType: l.consultationType,
    });
    setShowLawyerProfile(true);
  };

  const handleAcceptClick = (application: CaseApplication) => {
    setSelectedApplication(application);
    setShowContractModal(true);
  };

  const handleContractAccept = async () => {
    if (!selectedApplication) return;
    
    setIsProcessing(true);

    try {
      const contractText = generateContractText(
        clientName,
        selectedApplication.lawyers?.name || "",
        selectedApplication.case_listings?.title || "",
        selectedApplication.case_listings?.budget || 0
      );

      const { error: contractError } = await supabase
        .from('service_contracts')
        .insert({
          case_listing_id: selectedApplication.case_listing_id,
          client_id: clientId,
          lawyer_id: selectedApplication.lawyer_id,
          client_accepted: true,
          client_accepted_at: new Date().toISOString(),
          contract_text: contractText,
        });

      if (contractError) throw contractError;

      const { error: appError } = await supabase
        .from('case_applications')
        .update({ status: 'accepted' })
        .eq('id', selectedApplication.id);

      if (appError) throw appError;

      const { error: caseError } = await supabase
        .from('case_listings')
        .update({ 
          lawyer_id: selectedApplication.lawyer_id,
          status: 'assigned'
        })
        .eq('id', selectedApplication.case_listing_id);

      if (caseError) throw caseError;

      await supabase
        .from('case_applications')
        .update({ status: 'rejected' })
        .eq('case_listing_id', selectedApplication.case_listing_id)
        .neq('id', selectedApplication.id);

      toast({
        title: "Başarılı",
        description: "Ön değerlendirme kabul edildi. Avukat şimdi sözleşmeyi onaylamalıdır."
      });

      setShowContractModal(false);
      setSelectedApplication(null);
      fetchApplications();
    } catch (error) {
      console.error('Error accepting application:', error);
      toast({
        title: "Hata",
        description: "İşlem tamamlanamadı",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (applicationId: string) => {
    try {
      const { error } = await supabase
        .from('case_applications')
        .update({ status: 'rejected' })
        .eq('id', applicationId);

      if (error) throw error;

      toast({
        title: "Başarılı",
        description: "Ön değerlendirme reddedildi"
      });

      fetchApplications();
    } catch (error) {
      console.error('Error rejecting application:', error);
      toast({
        title: "Hata",
        description: "İşlem tamamlanamadı",
        variant: "destructive"
      });
    }
  };

  const generateContractText = (clientName: string, lawyerName: string, caseTitle: string, budget: number) => {
    return `HİZMET SÖZLEŞMESİ - ${caseTitle} - Müvekkil: ${clientName} - Avukat: ${lawyerName} - Bütçe: ${budget} TL`;
  };

  const displayApplications = isTestMode ? MOCK_CASE_APPLICATIONS as any[] : applications;

  if (!isTestMode && loading) {
    return (
      <div className="space-y-4">
        <PageHeader title="Ön Değerlendirmeler" icon={<Inbox className="h-4 w-4" />} />
        <ListSkeleton count={3} />
      </div>
    );
  }

  if (displayApplications.length === 0) {
    return (
      <div className="space-y-4">
        <PageHeader title="Ön Değerlendirmeler" icon={<Inbox className="h-4 w-4" />} />
        <EmptyState
          icon={Clock}
          title="Henüz Ön Değerlendirme Yok"
          description="Danışmanlık taleplerinize henüz avukat ön değerlendirmesi gelmedi. Aktif talepleriniz avukatlar tarafından görüntülenince bildirim alacaksınız."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Ön Değerlendirmeler"
        description="Danışmanlık taleplerinize gelen avukat ön değerlendirmelerini inceleyin"
        icon={<Inbox className="h-4 w-4" />}
        count={displayApplications.length}
        countLabel="ön değerlendirme"
      />
      <div className="flex justify-end">
        <Button asChild variant="ghost" size="sm" className="gap-2 text-xs">
          <Link to="/odeme-planlarim" aria-label="Ödeme Planlarım sayfasını aç">
            <Wallet className="h-3.5 w-3.5" />
            Ödeme Planlarım
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Button>
      </div>
      <StaggerList className="space-y-3">
        {displayApplications.map((application) => (
          <Card key={application.id} className="hover:shadow-md hover:border-primary/40 transition-all duration-200">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">
                  {application.case_listings?.title || 'Bilinmeyen Talep'}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">
                    {application.case_listings?.specialization || 'Bilinmeyen'}
                  </Badge>
                  <span>Öngörülen Bütçe: {application.case_listings?.budget?.toLocaleString('tr-TR') || '0'} TL</span>
                </CardDescription>
              </div>
              <Badge variant="outline">
                {formatDistanceToNow(new Date(application.created_at), { 
                  addSuffix: true, 
                  locale: tr 
                })}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-4 mb-4">
              <button
                type="button"
                onClick={() => handleLawyerClick(application)}
                className="flex items-start gap-4 text-left hover:opacity-80 transition-opacity cursor-pointer flex-1"
              >
                <div className="flex-shrink-0">
                  <Avatar className="h-12 w-12 bg-foreground">
                    <AvatarFallback className="bg-foreground text-background">
                      <User className="w-6 h-6" />
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{application.lawyers?.name || 'Bilinmeyen Avukat'}</h4>
                    {isTestMode && <span className="text-xs font-normal text-amber-500">(Demo)</span>}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                    <span>{application.lawyers?.experience || 0} yıl deneyim</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {application.lawyers?.location || 'Bilinmeyen'}
                    </span>
                    <span>{application.lawyers?.specialization || 'Hukuk'}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {application.message}
                  </p>
                </div>
              </button>
            </div>

            {application.consultation_fee_proposed && application.consultation_status !== 'paid' && application.consultation_status !== 'completed' && (
              <div className="mb-4">
                <ConsultationDepositCard
                  applicationId={application.id}
                  consultationFee={Number(application.consultation_fee_proposed)}
                  lawyerName={application.lawyers?.name || "Avukat"}
                  caseTitle={application.case_listings?.title || "Talep"}
                  lawyerId={application.lawyer_id}
                  onPaid={fetchApplications}
                />
              </div>
            )}

            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <FileText className="h-4 w-4 text-amber-500" />
                <span className="text-amber-600 dark:text-amber-400">
                  Kabul etmeden önce hizmet sözleşmesini okumanız ve onaylamanız gerekmektedir.
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPlanDraftApp(application)}
                className="flex items-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                Ödeme planı taslağı
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleReject(application.id)}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Reddet
              </Button>
              <Button
                size="sm"
                onClick={() => handleAcceptClick(application)}
                className="flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Sözleşmeyi Görüntüle ve Kabul Et
              </Button>
            </div>

            {/* Plan durum bildirim paneli — bu başvuruya ait planlar varsa */}
            {!isTestMode && (
              <ApplicationPlanStatusInline applicationId={application.id} />
            )}
          </CardContent>
        </Card>
      ))}
      </StaggerList>

      {/* Lawyer Profile Popup */}
      {selectedLawyer && (
        <LawyerProfilePopup
          isOpen={showLawyerProfile}
          onClose={() => {
            setShowLawyerProfile(false);
            setSelectedLawyer(null);
          }}
          lawyer={selectedLawyer}
          isDemo={isTestMode}
        />
      )}

      {/* Service Contract Modal */}
      <ServiceContractModal
        isOpen={showContractModal}
        onClose={() => {
          setShowContractModal(false);
          setSelectedApplication(null);
        }}
        onAccept={handleContractAccept}
        userType="client"
        serviceName={selectedApplication?.case_listings?.title || "Hukuki Danışmanlık"}
        lawyerName={selectedApplication?.lawyers?.name || ""}
        clientName={clientName}
        price={selectedApplication?.case_listings?.budget || 0}
        consultationFeeProposed={Number(selectedApplication?.consultation_fee_proposed) || 0}
        isLoading={isProcessing}
        applicationId={selectedApplication?.id}
        caseListingId={selectedApplication?.case_listing_id}
        lawyerId={selectedApplication?.lawyer_id}
      />

      {/* Ödeme Planı Taslağı (kart üstünden) */}
      <ClientPaymentPlanDraft
        isOpen={!!planDraftApp}
        onClose={() => setPlanDraftApp(null)}
        estimatedFee={planDraftApp?.case_listings?.budget || 0}
        caseTitle={planDraftApp?.case_listings?.title || ""}
        applicationId={planDraftApp?.id}
        caseListingId={planDraftApp?.case_listing_id}
        lawyerId={planDraftApp?.lawyer_id}
      />
    </div>
  );
};

export default CaseApplications;

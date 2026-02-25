import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { PageTour } from "@/components/PageTour";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";

import { useTestMode } from "@/contexts/TestModeContext";
import { MOCK_CASE_LISTINGS } from "@/contexts/TestModeContext";
import { 
  FileText, PlusCircle, Calendar, Clock, Users, CheckCircle, 
  XCircle, Eye, ArrowRight, Briefcase, Globe, Scale, Calculator 
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface CaseMetadata {
  languages?: string[];
  factors?: Array<{ factorId: string; value: number; label: string }>;
  questions?: Array<{ questionId: string; answer: string | number | boolean; questionText: string }>;
  totalImpactPercent?: number;
  subSpecialization?: string;
  selectedService?: { id: string; name: string; baseFee: number; feeType: string };
  nispiAmount?: number;
  estimatedPriceRange?: { min: number; max: number };
}

interface CaseListing {
  id: string;
  title: string;
  description: string;
  specialization: string;
  budget: number;
  status: string;
  created_at: string;
  expires_at: string;
  metadata?: CaseMetadata;
}

interface CaseApplication {
  id: string;
  status: string;
  message: string | null;
  created_at: string;
  lawyers?: {
    id: string;
    name: string;
    specialization: string;
    profile_image: string | null;
  } | null;
}

const LANGUAGES: Record<string, { label: string; flag: string }> = {
  'tr': { label: 'Türkçe', flag: '🇹🇷' },
  'en': { label: 'İngilizce', flag: '🇬🇧' },
  'de': { label: 'Almanca', flag: '🇩🇪' },
  'ar': { label: 'Arapça', flag: '🇸🇦' },
  'ru': { label: 'Rusça', flag: '🇷🇺' },
  'fr': { label: 'Fransızca', flag: '🇫🇷' },
};

const MyCaseListings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isTestMode, toggleTestMode } = useTestMode();
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<CaseListing[]>([]);
  const [applications, setApplications] = useState<Record<string, CaseApplication[]>>({});
  const [selectedListing, setSelectedListing] = useState<CaseListing | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activeTab, setActiveTab] = useState("active");
  const [clientId, setClientId] = useState<string | null>(null);

  const refetch = useCallback(() => {
    if (user) fetchMyListings();
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchMyListings();
    }
  }, [user]);

  // Realtime: case_listings changes
  useCaseRealtime({
    table: "case_listings",
    filter: clientId ? `client_id=eq.${clientId}` : undefined,
    onChange: refetch,
    enabled: !!clientId,
  });

  // Realtime: case_applications changes
  useCaseRealtime({
    table: "case_applications",
    onChange: refetch,
    enabled: !!clientId,
  });

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!client) {
        setLoading(false);
        return;
      }

      setClientId(client.id);

      const { data: listingsData, error } = await supabase
        .from('case_listings')
        .select('*')
        .eq('client_id', client.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const typedListings = (listingsData || []).map(listing => ({
        ...listing,
        metadata: listing.metadata as CaseMetadata | undefined
      }));

      setListings(typedListings);

      const appsByListing: Record<string, CaseApplication[]> = {};
      for (const listing of listingsData || []) {
        const { data: apps } = await supabase
          .from('case_applications')
          .select(`
            id, status, message, created_at,
            lawyers:lawyer_id (id, name, specialization, profile_image)
          `)
          .eq('case_listing_id', listing.id);

        appsByListing[listing.id] = (apps as any) || [];
      }
      setApplications(appsByListing);
    } catch (error) {
      console.error('Error fetching listings:', error);
      toast({
        title: "Hata",
        description: "İlanlar yüklenemedi",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      'open': { variant: 'default', label: 'Aktif' },
      'closed': { variant: 'secondary', label: 'Kapatıldı' },
      'assigned': { variant: 'outline', label: 'Avukat Atandı' },
      'expired': { variant: 'destructive', label: 'Süresi Doldu' }
    };
    const config = variants[status] || { variant: 'secondary' as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const allListings = isTestMode 
    ? [...MOCK_CASE_LISTINGS.activeListings, ...MOCK_CASE_LISTINGS.closedListings, ...listings]
    : listings;
  const allApplications = isTestMode
    ? { ...MOCK_CASE_LISTINGS.demoApplications, ...applications }
    : applications;

  const activeListings = allListings.filter(l => l.status === 'open');
  const closedListings = allListings.filter(l => l.status !== 'open');

  const handleViewDetails = (listing: CaseListing) => {
    setSelectedListing(listing);
    setShowDetailModal(true);
  };

  if (!user) {
    return (
      <MeshGradientBackground>
        <Header />
        <main className="container mx-auto px-4 pt-20 pb-8 text-center">
          <p className="text-muted-foreground">Lütfen giriş yapın</p>
          <Button onClick={() => navigate('/auth')} className="mt-4">
            Giriş Yap
          </Button>
        </main>
        <Footer />
      </MeshGradientBackground>
    );
  }

  return (
    <MeshGradientBackground>
      <PageTour pageKey="myCaseListings" />
      <Header />
      
      <main data-tour="my-cases-welcome" className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-5xl mx-auto">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dava İlanlarım</h1>
              <p className="text-muted-foreground mt-1">
                Oluşturduğunuz dava ilanlarını ve başvuruları yönetin
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTestMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  isTestMode
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
              </button>
              <Button data-tour="my-cases-new-btn" onClick={() => navigate('/dava-ilani-olustur')} className="gap-2">
                <PlusCircle className="w-4 h-4" />
                Yeni İlan Oluştur
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div data-tour="my-cases-stats" className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{allListings.length}</p>
                  <p className="text-xs text-muted-foreground">Toplam İlan</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeListings.length}</p>
                  <p className="text-xs text-muted-foreground">Aktif İlan</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {Object.values(allApplications).flat().length}
                  </p>
                  <p className="text-xs text-muted-foreground">Toplam Başvuru</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {Object.values(allApplications).flat().filter(a => a.status === 'pending').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Bekleyen Başvuru</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs data-tour="my-cases-tabs" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="active" className="gap-2">
                <CheckCircle className="w-4 h-4" />
                Aktif İlanlar ({activeListings.length})
              </TabsTrigger>
              <TabsTrigger value="closed" className="gap-2">
                <XCircle className="w-4 h-4" />
                Kapatılan İlanlar ({closedListings.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-muted-foreground">Yükleniyor...</p>
                </div>
              ) : activeListings.length === 0 ? (
                <Card className="bg-card/80 backdrop-blur-sm border-border/50">
                  <CardContent className="p-12 text-center">
                    <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Henüz aktif ilanınız yok</h3>
                    <p className="text-muted-foreground mb-4">
                      Hukuki sorununuz için avukat bulmak üzere bir ilan oluşturun.
                    </p>
                    <Button onClick={() => navigate('/dava-ilani-olustur')} className="gap-2">
                      <PlusCircle className="w-4 h-4" />
                      İlan Oluştur
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {activeListings.map((listing) => (
                    <Card key={listing.id} className="bg-card/80 backdrop-blur-sm border-border/50 hover:bg-card/90 transition-colors">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusBadge(listing.status)}
                              <Badge variant="outline">{listing.specialization}</Badge>
                              {listing.metadata?.selectedService && (
                                <Badge variant="secondary" className="text-xs">
                                  {listing.metadata.selectedService.name}
                                </Badge>
                              )}
                            </div>
                            <h3 className="text-lg font-semibold mb-2">
                              {listing.title}
                              {isTestMode && <span className="text-xs font-normal text-amber-500 ml-1">(Demo)</span>}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {listing.description}
                            </p>
                            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(listing.created_at), 'dd MMM yyyy', { locale: tr })}
                              </span>
                              <span className="flex items-center gap-1">
                                <Scale className="w-3 h-3" />
                                Bütçe: {listing.budget.toLocaleString('tr-TR')} TL
                              </span>
                              {listing.metadata?.estimatedPriceRange && (
                                <span className="flex items-center gap-1 text-primary">
                                  <Calculator className="w-3 h-3" />
                                  AAÜT: {listing.metadata.estimatedPriceRange.min.toLocaleString('tr-TR')} - {listing.metadata.estimatedPriceRange.max.toLocaleString('tr-TR')} TL
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {allApplications[listing.id]?.length || 0} başvuru
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleViewDetails(listing)}
                              className="gap-2"
                            >
                              <Eye className="w-4 h-4" />
                              Detaylar
                            </Button>
                            {(allApplications[listing.id]?.length || 0) > 0 && (
                              <Button 
                                variant="default" 
                                size="sm"
                                onClick={() => navigate(`/musvekkil-dashboard?tab=applications&listing=${listing.id}`)}
                                className="gap-2"
                              >
                                <Briefcase className="w-4 h-4" />
                                Başvuruları Gör
                                <ArrowRight className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="closed">
              {closedListings.length === 0 ? (
                <Card className="bg-card/80 backdrop-blur-sm border-border/50">
                  <CardContent className="p-12 text-center">
                    <XCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Kapatılan ilan yok</h3>
                    <p className="text-muted-foreground">
                      Kapatılan veya süresi dolan ilanlarınız burada görünecek.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {closedListings.map((listing) => (
                    <Card key={listing.id} className="bg-card/80 backdrop-blur-sm border-border/50 opacity-75">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusBadge(listing.status)}
                              <Badge variant="outline">{listing.specialization}</Badge>
                            </div>
                            <h3 className="text-lg font-semibold mb-2">
                              {listing.title}
                              {isTestMode && <span className="text-xs font-normal text-amber-500 ml-1">(Demo)</span>}
                            </h3>
                            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(listing.created_at), 'dd MMM yyyy', { locale: tr })}
                              </span>
                              <span className="flex items-center gap-1">
                                <Scale className="w-3 h-3" />
                                Bütçe: {listing.budget.toLocaleString('tr-TR')} TL
                              </span>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleViewDetails(listing)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>İlan Detayları</DialogTitle>
            <DialogDescription>
              {selectedListing?.title}
            </DialogDescription>
          </DialogHeader>
          
          {selectedListing && (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-4 py-4">
                <div className="flex flex-wrap gap-2">
                  {getStatusBadge(selectedListing.status)}
                  <Badge variant="outline">{selectedListing.specialization}</Badge>
                  {selectedListing.metadata?.selectedService && (
                    <Badge variant="secondary">
                      {selectedListing.metadata.selectedService.name}
                    </Badge>
                  )}
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Açıklama</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selectedListing.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-primary/10 rounded-lg">
                    <h4 className="font-medium mb-1">Bütçe</h4>
                    <p className="text-xl font-bold text-primary">
                      {selectedListing.budget.toLocaleString('tr-TR')} TL
                    </p>
                  </div>
                  {selectedListing.metadata?.estimatedPriceRange && (
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-1">AAÜT Tahmini</h4>
                      <p className="text-lg font-bold text-muted-foreground">
                        {selectedListing.metadata.estimatedPriceRange.min.toLocaleString('tr-TR')} - {selectedListing.metadata.estimatedPriceRange.max.toLocaleString('tr-TR')} TL
                      </p>
                    </div>
                  )}
                </div>

                {selectedListing.metadata?.languages && selectedListing.metadata.languages.length > 0 && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Globe className="h-4 w-4 text-primary" />
                      <span className="font-medium text-sm">Tercih Edilen Diller</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedListing.metadata.languages.map(lang => (
                        <Badge key={lang} variant="secondary">
                          {LANGUAGES[lang]?.flag} {LANGUAGES[lang]?.label || lang}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedListing.metadata?.nispiAmount && selectedListing.metadata.nispiAmount > 0 && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Calculator className="h-4 w-4 text-primary" />
                      <span className="font-medium text-sm">Dava Değeri / Talep Tutarı</span>
                    </div>
                    <span className="text-lg font-bold text-foreground">
                      {selectedListing.metadata.nispiAmount.toLocaleString('tr-TR')} TL
                    </span>
                  </div>
                )}

                {selectedListing.metadata?.factors && selectedListing.metadata.factors.length > 0 && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Scale className="h-4 w-4 text-primary" />
                      <span className="font-medium text-sm">Seçilen Faktörler</span>
                      <Badge variant="secondary" className="ml-auto">
                        +%{selectedListing.metadata.totalImpactPercent || 0}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      {selectedListing.metadata.factors.map((factor, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span>{factor.label}</span>
                          <span className="text-primary font-medium">+%{factor.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedListing.metadata?.questions && selectedListing.metadata.questions.length > 0 && (
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-medium text-sm mb-3">Cevaplanan Sorular</h4>
                    <div className="space-y-2">
                      {selectedListing.metadata.questions.map((q, idx) => (
                        <div key={idx} className="p-2 bg-background rounded border border-border/50">
                          <p className="text-xs text-muted-foreground mb-1">{q.questionText}</p>
                          <p className="text-sm font-medium">
                            {typeof q.answer === 'boolean' 
                              ? (q.answer ? 'Evet' : 'Hayır')
                              : q.answer
                            }
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Oluşturulma: {format(new Date(selectedListing.created_at), 'dd MMM yyyy HH:mm', { locale: tr })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Bitiş: {format(new Date(selectedListing.expires_at), 'dd MMM yyyy', { locale: tr })}
                  </span>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </MeshGradientBackground>
  );
};

export default MyCaseListings;

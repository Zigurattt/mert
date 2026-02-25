import { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import {
  Clock,
  User,
  FileText,
  Check,
  Search,
  Filter,
  Briefcase,
  Scale,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Calendar,
  ArrowUpDown,
  SlidersHorizontal,
  X,
  Send,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { tr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { SPECIALIZATION_LIST } from "@/constants/legalServices";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import CaseApplicationModal from "@/components/CaseApplicationModal";
import { PageTour } from "@/components/PageTour";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoCaseListings, generateDemoCaseListingAppliedIds } from "@/utils/demoDataGenerator";

interface CaseListing {
  id: string;
  title: string;
  description: string;
  specialization: string;
  budget: number;
  status: string;
  created_at: string;
  expires_at: string;
  client_id: string;
  clients?: {
    name: string;
  } | null;
}

const CaseListingsPage = ({ embedded = false }: { embedded?: boolean }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isTestMode, toggleTestMode } = useTestMode();

  const [listings, setListings] = useState<CaseListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [lawyerId, setLawyerId] = useState<string>("");
  const [isLawyer, setIsLawyer] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "budget_high" | "budget_low">("newest");
  const [showOnlyNew, setShowOnlyNew] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Application states
  const [appliedCases, setAppliedCases] = useState<Set<string>>(new Set());
  const [selectedCase, setSelectedCase] = useState<CaseListing | null>(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);

  const specializations = SPECIALIZATION_LIST;

  const refetchListings = useCallback(() => {
    if (lawyerId) {
      fetchListings();
      fetchAppliedCases(lawyerId);
    }
  }, [lawyerId]);

  // Realtime subscriptions
  useCaseRealtime({
    table: "case_listings",
    onChange: refetchListings,
    enabled: isLawyer,
  });

  useCaseRealtime({
    table: "case_applications",
    onChange: refetchListings,
    enabled: isLawyer,
  });

  useEffect(() => {
    if (isTestMode) {
      setListings(generateDemoCaseListings() as any);
      setAppliedCases(generateDemoCaseListingAppliedIds());
      setIsLawyer(true);
      setLawyerId("demo-lawyer-1");
      setLoading(false);
      return;
    }

    // Demo kapalı - temiz sayfa
    setListings([]);
    setAppliedCases(new Set());

    if (user) {
      checkUserRole();
    } else {
      navigate("/auth");
    }
  }, [user, isTestMode]);

  const checkUserRole = async () => {
    try {
      const { data: lawyer, error } = await supabase.from("lawyers").select("id").eq("user_id", user?.id).single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (lawyer) {
        setIsLawyer(true);
        setLawyerId(lawyer.id);
        fetchListings();
        fetchAppliedCases(lawyer.id);
      } else {
        toast({
          title: "Erişim Reddedildi",
          description: "Bu sayfaya sadece avukatlar erişebilir",
          variant: "destructive",
        });
        navigate("/");
      }
    } catch (error) {
      console.error("Error checking user role:", error);
      navigate("/");
    }
  };

  const fetchAppliedCases = async (lwId: string) => {
    try {
      const { data, error } = await supabase.from("case_applications").select("case_listing_id").eq("lawyer_id", lwId);

      if (error) throw error;

      const appliedIds = new Set(data?.map((app) => app.case_listing_id) || []);
      setAppliedCases(appliedIds);
    } catch (error) {
      console.error("Error fetching applied cases:", error);
    }
  };

  const fetchListings = async () => {
    try {
      const { data, error } = await supabase
        .from("case_listings")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const clientIds = [...new Set(data.map((listing) => listing.client_id))];
        const { data: clientsData } = await supabase.from("clients").select("id, name").in("id", clientIds);

        const clientsMap = new Map(clientsData?.map((client) => [client.id, client]) || []);

        const listingsWithClients = data.map((listing) => ({
          ...listing,
          clients: clientsMap.get(listing.client_id) || { name: "Anonim" },
        }));

        setListings(listingsWithClients);
      } else {
        setListings([]);
      }
    } catch (error) {
      console.error("Error fetching listings:", error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenApplication = (listing: CaseListing) => {
    setSelectedCase(listing);
    setShowApplicationModal(true);
  };

  const handleApplicationSuccess = () => {
    if (selectedCase) {
      setAppliedCases((prev) => new Set([...prev, selectedCase.id]));
    }
    setSelectedCase(null);
    setShowApplicationModal(false);
  };

  // Filter and sort listings
  const filteredListings = useMemo(() => {
    let result = [...listings];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (listing) => listing.title.toLowerCase().includes(term) || listing.description.toLowerCase().includes(term),
      );
    }

    // Specialization filter
    if (selectedSpecialization !== "all") {
      result = result.filter((listing) => listing.specialization === selectedSpecialization);
    }

    // New listings filter (last 24 hours)
    if (showOnlyNew) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      result = result.filter((listing) => new Date(listing.created_at) > yesterday);
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "budget_high":
          return b.budget - a.budget;
        case "budget_low":
          return a.budget - b.budget;
        default:
          return 0;
      }
    });

    return result;
  }, [listings, searchTerm, selectedSpecialization, showOnlyNew, sortBy]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedSpecialization("all");
    setShowOnlyNew(false);
    setSortBy("newest");
  };

  const activeFiltersCount = [
    searchTerm !== "",
    selectedSpecialization !== "all",
    showOnlyNew,
    sortBy !== "newest",
  ].filter(Boolean).length;

  if (loading) {
    const loadingContent = (
      <div className={embedded ? "" : "min-h-screen"}>
        {!embedded && <Header />}
        <div className={`container mx-auto px-4 ${embedded ? "py-4" : "pt-20 pb-8"}`}>
          <div className="flex items-center justify-center min-h-[40vh]">
            <div className="animate-pulse flex flex-col items-center">
              <Scale className="w-16 h-16 text-primary mb-4 animate-bounce" />
              <p className="text-muted-foreground">Dava ilanları yükleniyor...</p>
            </div>
          </div>
        </div>
        {!embedded && <Footer />}
      </div>
    );
    return embedded ? loadingContent : <MeshGradientBackground>{loadingContent}</MeshGradientBackground>;
  }

  const mainContent = (
    <>
      {!embedded && <PageTour pageKey="caseListings" />}
      <div data-tour="case-listings-welcome" className={embedded ? "flex flex-col" : "min-h-screen flex flex-col"}>
        {!embedded && <Header />}

        <main className={`flex-1 container mx-auto px-4 ${embedded ? "py-2" : "pt-20 pb-8"}`}>
          {/* Page Header - sadece standalone modda göster */}
          {!embedded && (
            <div className="mb-8 text-center">
              <h1 className="text-4xl font-bold text-foreground mb-3">Dava İlanları</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Müvekkillerin oluşturduğu dava ilanlarını inceleyin ve uzmanlık alanınıza uygun davalara başvurun
              </p>
              <button
                onClick={toggleTestMode}
                className={`mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  isTestMode
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "bg-muted/50 text-muted-foreground border-border hover:bg-muted"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isTestMode ? "bg-primary animate-pulse" : "bg-muted-foreground/40"}`} />
                {isTestMode ? "Demo Modu Açık" : "Demo Modu"}
              </button>
            </div>
          )}

          {/* Stats Cards */}
          <div data-tour="case-listings-stats" className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-3 rounded-full bg-primary/10">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{listings.length}</p>
                  <p className="text-sm text-muted-foreground">Aktif İlan</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-3 rounded-full bg-green-500/10">
                  <Check className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{appliedCases.size}</p>
                  <p className="text-sm text-muted-foreground">Başvurularınız</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-3 rounded-full bg-orange-500/10">
                  <Filter className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{filteredListings.length}</p>
                  <p className="text-sm text-muted-foreground">Görüntülenen</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filters */}
          <Card data-tour="case-listings-search" className="mb-6 bg-card/80 backdrop-blur-sm border-border/50">
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Input */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Dava başlığı veya açıklaması ara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-11 h-11"
                  />
                </div>

                {/* Quick Filters */}
                <div className="flex flex-wrap gap-2">
                  <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                    <SelectTrigger className="w-full sm:w-[200px] h-11">
                      <Scale className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Uzmanlık Alanı" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tüm Alanlar</SelectItem>
                      {specializations.map((spec: string) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                    <SelectTrigger className="w-full sm:w-[180px] h-11">
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Sırala" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">En Yeni</SelectItem>
                      <SelectItem value="oldest">En Eski</SelectItem>
                      <SelectItem value="budget_high">Bütçe (Yüksek)</SelectItem>
                      <SelectItem value="budget_low">Bütçe (Düşük)</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    variant={showFilters ? "secondary" : "outline"}
                    size="default"
                    onClick={() => setShowFilters(!showFilters)}
                    className="h-11 gap-2"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    Filtreler
                    {activeFiltersCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full"
                      >
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </div>
              </div>

              {/* Extended Filters */}
              <Collapsible open={showFilters}>
                <CollapsibleContent className="pt-4">
                  <div className="flex flex-wrap items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="showNew"
                        checked={showOnlyNew}
                        onCheckedChange={(checked) => setShowOnlyNew(checked as boolean)}
                      />
                      <Label htmlFor="showNew" className="text-sm cursor-pointer">
                        Son 24 saatte eklenen
                      </Label>
                    </div>

                    {activeFiltersCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="ml-auto gap-2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-4 h-4" />
                        Filtreleri Temizle
                      </Button>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>

          {/* Listings Grid */}
          {filteredListings.length === 0 ? (
            <Card className="bg-card/80 backdrop-blur-sm border-border/50">
              <CardContent className="p-12 text-center">
                <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">Dava İlanı Bulunamadı</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || selectedSpecialization !== "all" || showOnlyNew
                    ? "Arama kriterlerinize uygun ilan bulunamadı."
                    : "Şu anda aktif dava ilanı bulunmuyor."}
                </p>
                {activeFiltersCount > 0 && (
                  <Button variant="outline" onClick={clearFilters}>
                    Filtreleri Temizle
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div data-tour="case-listings-grid" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredListings.map((listing) => {
                const hasApplied = appliedCases.has(listing.id);
                const isNew = new Date(listing.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000);

                return (
                  <Card
                    key={listing.id}
                    className={`bg-card/80 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-300 ${
                      hasApplied ? "border-l-4 border-l-green-500" : "border-l-4 border-l-primary"
                    }`}
                  >
                    <CardContent className="p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg line-clamp-1">
                            {listing.title}
                            {isTestMode && <span className="ml-1.5 text-[10px] font-medium text-amber-500">(Demo)</span>}
                          </h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                            <User className="w-3 h-3" />
                            {listing.clients?.name || "Anonim Müvekkil"}
                            {isTestMode && <span className="ml-1.5 text-[10px] font-medium text-amber-500">(Demo)</span>}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          {isNew && (
                            <Badge variant="default" className="bg-green-500 text-xs">
                              Yeni
                            </Badge>
                          )}
                          {hasApplied && (
                            <Badge variant="outline" className="text-green-600 border-green-600 text-xs">
                              <Check className="w-3 h-3 mr-1" />
                              Başvuruldu
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Specialization Badge */}
                      <Badge variant="secondary" className="mb-3">
                        {listing.specialization}
                      </Badge>

                      {/* Description */}
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{listing.description}</p>

                      {/* Meta Info */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDistanceToNow(new Date(listing.created_at), {
                            addSuffix: true,
                            locale: tr,
                          })}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Son: {format(new Date(listing.expires_at), "d MMM", { locale: tr })}
                        </div>
                      </div>

                      {/* Action Button */}
                      <Button
                        onClick={() => handleOpenApplication(listing)}
                        disabled={hasApplied}
                        className="w-full gap-2"
                        variant={hasApplied ? "outline" : "default"}
                      >
                        {hasApplied ? (
                          <>
                            <Check className="w-4 h-4" />
                            Başvuru Gönderildi
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            Dava Alma İsteği Gönder
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </main>

        {!embedded && <Footer />}

        {/* Application Modal */}
        {selectedCase && (
          <CaseApplicationModal
            isOpen={showApplicationModal}
            onClose={() => {
              setShowApplicationModal(false);
              setSelectedCase(null);
            }}
            caseListing={selectedCase}
            lawyerId={lawyerId}
            onSuccess={handleApplicationSuccess}
          />
        )}
      </div>
    </>
  );

  return embedded ? mainContent : <MeshGradientBackground>{mainContent}</MeshGradientBackground>;
};

export default CaseListingsPage;

import { useState, useEffect, useMemo, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import {
  Clock,
  FileText,
  Check,
  Search,
  Scale,
  ChevronDown,
  ChevronUp,
  Calendar,
  ArrowUpDown,
  X,
  Send,
  ShieldAlert,
  Hash,
  Sparkles,
  Eye,
  Briefcase,
  Info,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { tr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { SPECIALIZATION_LIST } from "@/constants/legalServices";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import CaseApplicationModal from "@/components/CaseApplicationModal";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateDemoCaseListings, generateDemoCaseListingAppliedIds } from "@/utils/demoDataGenerator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  clients?: { name: string } | null;
}

const maskReference = (id: string) => `İLN-${id.slice(0, 8).toUpperCase()}`;

type UrgencyTier = "all" | "new" | "soon";

// Uzmanlık alanına göre tutarlı renk üretimi (canlandırıcı vurgu)
const SPEC_PALETTE = [
  { bar: "bg-sky-500", chip: "bg-sky-500/15 text-sky-600 border-sky-500/30", glow: "shadow-sky-500/10" },
  { bar: "bg-violet-500", chip: "bg-violet-500/15 text-violet-600 border-violet-500/30", glow: "shadow-violet-500/10" },
  { bar: "bg-emerald-500", chip: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30", glow: "shadow-emerald-500/10" },
  { bar: "bg-amber-500", chip: "bg-amber-500/15 text-amber-600 border-amber-500/30", glow: "shadow-amber-500/10" },
  { bar: "bg-rose-500", chip: "bg-rose-500/15 text-rose-600 border-rose-500/30", glow: "shadow-rose-500/10" },
  { bar: "bg-cyan-500", chip: "bg-cyan-500/15 text-cyan-600 border-cyan-500/30", glow: "shadow-cyan-500/10" },
  { bar: "bg-fuchsia-500", chip: "bg-fuchsia-500/15 text-fuchsia-600 border-fuchsia-500/30", glow: "shadow-fuchsia-500/10" },
  { bar: "bg-indigo-500", chip: "bg-indigo-500/15 text-indigo-600 border-indigo-500/30", glow: "shadow-indigo-500/10" },
];
const colorForSpec = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return SPEC_PALETTE[h % SPEC_PALETTE.length];
};

const CaseListingsPage = ({ embedded = false }: { embedded?: boolean }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { isTestMode } = useTestMode();

  const [listings, setListings] = useState<CaseListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [lawyerId, setLawyerId] = useState<string>("");
  const [isLawyer, setIsLawyer] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("all");
  const [urgency, setUrgency] = useState<UrgencyTier>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "budget_high" | "budget_low">("newest");
  const [tab, setTab] = useState<"all" | "applied" | "open">("all");

  const [appliedCases, setAppliedCases] = useState<Set<string>>(new Set());
  const [selectedCase, setSelectedCase] = useState<CaseListing | null>(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const specializations = SPECIALIZATION_LIST;

  const refetchListings = useCallback(() => {
    if (lawyerId) {
      fetchListings();
      fetchAppliedCases(lawyerId);
    }
  }, [lawyerId]);

  useCaseRealtime({ table: "case_listings", onChange: refetchListings, enabled: isLawyer });
  useCaseRealtime({ table: "case_applications", onChange: refetchListings, enabled: isLawyer });

  useEffect(() => {
    if (isTestMode) {
      setListings(generateDemoCaseListings() as any);
      setAppliedCases(generateDemoCaseListingAppliedIds());
      setIsLawyer(true);
      setLawyerId("demo-lawyer-1");
      setLoading(false);
      return;
    }
    setListings([]);
    setAppliedCases(new Set());
    if (user) checkUserRole();
    else navigate("/auth");
  }, [user, isTestMode]);

  const checkUserRole = async () => {
    try {
      const { data: lawyer, error } = await supabase.from("lawyers").select("id").eq("user_id", user?.id).single();
      if (error && error.code !== "PGRST116") throw error;
      if (lawyer) {
        setIsLawyer(true);
        setLawyerId(lawyer.id);
        fetchListings();
        fetchAppliedCases(lawyer.id);
      } else {
        toast({ title: "Erişim Reddedildi", description: "Bu sayfaya sadece avukatlar erişebilir", variant: "destructive" });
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
      setAppliedCases(new Set(data?.map((a) => a.case_listing_id) || []));
    } catch (e) {
      console.error("Error fetching applied cases:", e);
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
        const clientIds = [...new Set(data.map((l) => l.client_id))];
        const { data: clientsData } = await supabase.from("clients").select("id, name").in("id", clientIds);
        const clientsMap = new Map(clientsData?.map((c) => [c.id, c]) || []);
        setListings(
          data.map((l) => ({ ...l, clients: clientsMap.get(l.client_id) || { name: "Anonim" } })),
        );
      } else {
        setListings([]);
      }
    } catch (e) {
      console.error("Error fetching listings:", e);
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
    if (selectedCase) setAppliedCases((prev) => new Set([...prev, selectedCase.id]));
    setSelectedCase(null);
    setShowApplicationModal(false);
  };

  const filteredListings = useMemo(() => {
    let result = [...listings];

    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      result = result.filter(
        (l) => l.title.toLowerCase().includes(t) || l.description.toLowerCase().includes(t),
      );
    }
    if (selectedSpecialization !== "all") {
      result = result.filter((l) => l.specialization === selectedSpecialization);
    }
    if (budgetTier !== "all") {
      result = result.filter((l) => {
        if (budgetTier === "low") return l.budget < 25000;
        if (budgetTier === "mid") return l.budget >= 25000 && l.budget < 75000;
        return l.budget >= 75000;
      });
    }
    if (urgency !== "all") {
      const now = Date.now();
      if (urgency === "new") {
        const yest = now - 24 * 60 * 60 * 1000;
        result = result.filter((l) => new Date(l.created_at).getTime() > yest);
      } else if (urgency === "soon") {
        const in7d = now + 7 * 24 * 60 * 60 * 1000;
        result = result.filter((l) => new Date(l.expires_at).getTime() < in7d);
      }
    }
    if (tab === "applied") result = result.filter((l) => appliedCases.has(l.id));
    if (tab === "open") result = result.filter((l) => !appliedCases.has(l.id));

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
  }, [listings, searchTerm, selectedSpecialization, budgetTier, urgency, sortBy, tab, appliedCases]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedSpecialization("all");
    setBudgetTier("all");
    setUrgency("all");
    setSortBy("newest");
  };

  const activeFiltersCount = [
    searchTerm !== "",
    selectedSpecialization !== "all",
    budgetTier !== "all",
    urgency !== "all",
    sortBy !== "newest",
  ].filter(Boolean).length;

  if (loading) {
    const loadingContent = (
      <div className={embedded ? "" : "min-h-screen"}>
        {!embedded && <Header />}
        <div className={`container mx-auto px-4 ${embedded ? "py-4" : "pt-20 pb-8"}`}>
          <div className="flex items-center justify-center min-h-[40vh]">
            <div className="animate-pulse flex flex-col items-center">
              <Scale className="w-12 h-12 text-primary mb-3" />
              <p className="text-sm text-muted-foreground">Dava ilanları yükleniyor...</p>
            </div>
          </div>
        </div>
        {!embedded && <Footer />}
      </div>
    );
    return embedded ? loadingContent : <MeshGradientBackground>{loadingContent}</MeshGradientBackground>;
  }

  const openCount = listings.filter((l) => !appliedCases.has(l.id)).length;

  const mainContent = (
    <div className={embedded ? "flex flex-col" : "min-h-screen flex flex-col"}>
      {!embedded && <Header />}

      <main className={`flex-1 container mx-auto px-4 ${embedded ? "py-2" : "pt-20 pb-8"} animate-fade-in`}>
        {!embedded && (
          <div className="mb-6">
            <h1 className="text-3xl font-semibold text-foreground mb-1.5">Dava İlanları</h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Müvekkillerin yayımladığı ilanları inceleyip uzmanlığınıza uygun olanlara başvuru yapabilirsiniz.
            </p>
          </div>
        )}

        {/* Yasal uyarı bandı */}
        <Alert className="mb-4 border-border/60 bg-muted/40">
          <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Mesleki Bilgilendirme:</strong> İlanlar yalnızca ön inceleme amaçlıdır;
            doğrudan vekâlet ilişkisi doğurmaz. Başvurularınız{" "}
            <span className="whitespace-nowrap">TBB Meslek Kuralları (m.7–8)</span> ve{" "}
            <span className="whitespace-nowrap">Avukatlık Asgari Ücret Tarifesi (AAÜT)</span> hükümlerine uygun olmalıdır.
            AAÜT altında ücret teklif edilemez.
          </AlertDescription>
        </Alert>

        {/* Üst özet & sınıflandırma */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
          {[
            { label: "Aktif İlan", value: listings.length, icon: Briefcase },
            { label: "Açık", value: openCount, icon: Eye },
            { label: "Başvurduğum", value: appliedCases.size, icon: Check },
            { label: "Görüntülenen", value: filteredListings.length, icon: Sparkles },
          ].map((s, i) => (
            <Card
              key={s.label}
              className="border-border/60 bg-card/60 hover:border-border transition-colors animate-fade-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <CardContent className="p-3 flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-md bg-muted/60 flex items-center justify-center flex-shrink-0">
                  <s.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-semibold leading-none">{s.value}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filtre paneli */}
        <Card className="mb-4 border-border/60 bg-card/60">
          <CardContent className="p-3 space-y-3">
            {/* Sekmeler */}
            <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
              <TabsList className="h-8 bg-muted/40">
                <TabsTrigger value="all" className="text-xs h-6 px-3">Tümü</TabsTrigger>
                <TabsTrigger value="open" className="text-xs h-6 px-3">Açık</TabsTrigger>
                <TabsTrigger value="applied" className="text-xs h-6 px-3">Başvurduğum</TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Arama + sıralama */}
            <div className="flex flex-col lg:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="İlan başlığı veya içerikte ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-9 bg-background/60"
                />
              </div>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                <SelectTrigger className="w-full lg:w-[170px] h-9 bg-background/60">
                  <ArrowUpDown className="w-3.5 h-3.5 mr-1.5" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">En Yeni</SelectItem>
                  <SelectItem value="oldest">En Eski</SelectItem>
                  <SelectItem value="budget_high">Bütçe (Yüksek)</SelectItem>
                  <SelectItem value="budget_low">Bütçe (Düşük)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sınıflandırma satırı: Uzmanlık · Bütçe · Aciliyet */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger className="h-9 bg-background/60">
                  <Scale className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Uzmanlık" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Uzmanlık Alanları</SelectItem>
                  {specializations.map((spec) => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={budgetTier} onValueChange={(v) => setBudgetTier(v as BudgetTier)}>
                <SelectTrigger className="h-9 bg-background/60">
                  <Briefcase className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Bütçe Aralığı" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Bütçeler</SelectItem>
                  <SelectItem value="low">Düşük (&lt; 25.000 ₺)</SelectItem>
                  <SelectItem value="mid">Orta (25.000 – 75.000 ₺)</SelectItem>
                  <SelectItem value="high">Yüksek (≥ 75.000 ₺)</SelectItem>
                </SelectContent>
              </Select>

              <Select value={urgency} onValueChange={(v) => setUrgency(v as UrgencyTier)}>
                <SelectTrigger className="h-9 bg-background/60">
                  <Clock className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                  <SelectValue placeholder="Aciliyet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="new">Son 24 saatte eklenen</SelectItem>
                  <SelectItem value="soon">Yakında sona erecek (7 gün)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {activeFiltersCount > 0 && (
              <div className="flex items-center justify-between pt-1 border-t border-border/40">
                <div className="text-[11px] text-muted-foreground">
                  {activeFiltersCount} aktif filtre · {filteredListings.length} sonuç
                </div>
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 text-xs gap-1.5">
                  <X className="w-3 h-3" /> Temizle
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Listeleme */}
        {filteredListings.length === 0 ? (
          <Card className="border-border/60 bg-card/60">
            <CardContent className="p-10 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground/60 mb-3" />
              <h3 className="text-base font-semibold mb-1">İlan bulunamadı</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {activeFiltersCount > 0
                  ? "Filtre kriterlerinize uygun ilan yok."
                  : "Şu anda yayında aktif ilan bulunmuyor."}
              </p>
              {activeFiltersCount > 0 && (
                <Button variant="outline" size="sm" onClick={clearFilters}>Filtreleri Temizle</Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredListings.map((listing, idx) => {
              const hasApplied = appliedCases.has(listing.id);
              const isNew = new Date(listing.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000);
              const expiresInDays = Math.ceil(
                (new Date(listing.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
              );
              const isExpiringSoon = expiresInDays <= 7 && expiresInDays > 0;
              const isOpen = expandedId === listing.id;

              return (
                <Card
                  key={listing.id}
                  className="group border-border/60 bg-card/60 hover:border-border hover:shadow-sm transition-all duration-200 animate-fade-in flex flex-col"
                  style={{ animationDelay: `${Math.min(idx * 40, 400)}ms` }}
                >
                  <CardContent className="p-4 flex-1 flex flex-col">
                    {/* Üst meta */}
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono uppercase tracking-wider mb-2">
                      <Hash className="w-2.5 h-2.5" />
                      {maskReference(listing.id)}
                      <span className="text-border">·</span>
                      <Clock className="w-2.5 h-2.5" />
                      {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true, locale: tr })}
                    </div>

                    {/* Başlık */}
                    <h3 className="font-semibold text-sm leading-snug text-foreground line-clamp-2 mb-2">
                      {listing.title}
                    </h3>

                    {/* Etiketler */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                      <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal border-border/70">
                        <Scale className="w-2.5 h-2.5 mr-1" />
                        {listing.specialization}
                      </Badge>
                      {isNew && (
                        <Badge className="text-[10px] h-5 px-1.5 bg-emerald-500/15 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20 font-normal">
                          Yeni
                        </Badge>
                      )}
                      {isExpiringSoon && (
                        <Badge className="text-[10px] h-5 px-1.5 bg-amber-500/15 text-amber-600 border-amber-500/30 hover:bg-amber-500/20 font-normal">
                          {expiresInDays} gün kaldı
                        </Badge>
                      )}
                      {hasApplied && (
                        <Badge className="text-[10px] h-5 px-1.5 bg-primary/10 text-primary border-primary/30 hover:bg-primary/15 font-normal">
                          <Check className="w-2.5 h-2.5 mr-0.5" />
                          Başvuruldu
                        </Badge>
                      )}
                    </div>

                    {/* Kısa açıklama */}
                    {!isOpen && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                        Detayları görüntülemek için kartı genişletin. Bütçe ve içerik bilgileri yalnızca detay
                        açıldığında görüntülenir.
                      </p>
                    )}

                    {/* Açılır içerik */}
                    {isOpen && (
                      <div className="space-y-3 mb-3 animate-accordion-down">
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1 font-medium">
                            İlan İçeriği
                          </div>
                          <p className="text-xs text-foreground/90 whitespace-pre-line leading-relaxed">
                            {listing.description}
                          </p>
                        </div>

                        <div className="rounded-md border border-border/60 bg-background/40 p-2.5">
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5 font-medium">
                            Müvekkilin Öngördüğü Bütçe
                          </div>
                          <div className="text-sm font-semibold text-foreground">
                            {listing.budget.toLocaleString("tr-TR")} ₺
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-0.5 leading-snug">
                            Bağlayıcı değildir; nihai ücret AAÜT ve iş yüküne göre kararlaştırılır.
                          </div>
                        </div>

                        <div className="flex items-start gap-1.5 text-[10px] text-muted-foreground bg-muted/30 border border-border/40 rounded-md p-2 leading-relaxed">
                          <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          <span>
                            Başvuru vekâlet ilişkisi kurmaz. Müvekkil kimliği, başvurunuz olumlu değerlendirildiğinde
                            paylaşılır.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Alt meta — son tarih */}
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-3 mt-auto">
                      <Calendar className="w-2.5 h-2.5" />
                      Son: {format(new Date(listing.expires_at), "d MMM yyyy", { locale: tr })}
                    </div>

                    {/* Aksiyonlar */}
                    <div className="flex items-center gap-2 pt-2 border-t border-border/40">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedId(isOpen ? null : listing.id)}
                        className="h-8 text-xs px-2 text-muted-foreground hover:text-foreground"
                      >
                        {isOpen ? (
                          <><ChevronUp className="w-3.5 h-3.5 mr-1" /> Kapat</>
                        ) : (
                          <><ChevronDown className="w-3.5 h-3.5 mr-1" /> Detaylar</>
                        )}
                      </Button>
                      <Button
                        onClick={() => handleOpenApplication(listing)}
                        disabled={hasApplied}
                        size="sm"
                        variant={hasApplied ? "outline" : "default"}
                        className="h-8 text-xs ml-auto gap-1.5"
                      >
                        {hasApplied ? (
                          <><Check className="w-3.5 h-3.5" /> Gönderildi</>
                        ) : (
                          <><Send className="w-3.5 h-3.5" /> Başvur</>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {!embedded && <Footer />}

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
  );

  return embedded ? mainContent : <MeshGradientBackground>{mainContent}</MeshGradientBackground>;
};

export default CaseListingsPage;

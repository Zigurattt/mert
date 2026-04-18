import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
  Scale,
  ShieldAlert,
  Info,
  Send,
  Hash,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { StaggerList } from "@/components/ui/stagger-list";
import { Alert, AlertDescription } from "@/components/ui/alert";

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
}

interface CaseListingsProps {
  userType: "client" | "lawyer";
}

const maskReference = (id: string) => `İLN-${id.slice(0, 8).toUpperCase()}`;

const CaseListings = ({ userType }: CaseListingsProps) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [listings, setListings] = useState<CaseListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [lawyerId, setLawyerId] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (userType === "lawyer") fetchLawyerData();
      fetchListings();
    }
  }, [user, userType]);

  const fetchLawyerData = async () => {
    try {
      const { data: lawyer } = await supabase
        .from("lawyers")
        .select("id")
        .eq("user_id", user?.id)
        .single();
      if (lawyer) setLawyerId(lawyer.id);
    } catch (error) {
      console.error("Error fetching lawyer:", error);
    }
  };

  const fetchListings = async () => {
    try {
      let query = supabase
        .from("case_listings")
        .select("*")
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (userType === "client") {
        const { data: client } = await supabase
          .from("clients")
          .select("id")
          .eq("user_id", user?.id)
          .maybeSingle();
        if (client) query = query.eq("client_id", client.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setListings(data || []);
    } catch (error) {
      console.error("Error fetching listings:", error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (caseId: string) => {
    if (!lawyerId) {
      toast({
        title: "Hata",
        description: "Avukat profil bilgisi bulunamadı.",
        variant: "destructive",
      });
      return;
    }
    try {
      const { error } = await supabase.from("case_applications").insert({
        case_listing_id: caseId,
        lawyer_id: lawyerId,
        message: "İlana ön inceleme amacıyla başvuru yapılmıştır.",
      });
      if (error) {
        if (error.code === "23505") {
          toast({
            title: "Daha önce başvuru yapıldı",
            description: "Bu ilana zaten başvurunuz mevcut.",
            variant: "destructive",
          });
        } else throw error;
        return;
      }
      toast({
        title: "Başvuru iletildi",
        description: "Başvurunuz müvekkilin değerlendirmesine sunuldu.",
      });
      fetchListings();
    } catch (error) {
      console.error("Error applying:", error);
      toast({
        title: "Hata",
        description: "Başvuru iletilemedi.",
        variant: "destructive",
      });
    }
  };

  const title = userType === "client" ? "Dava İlanlarım" : "Dava İlanları";
  const description =
    userType === "client"
      ? "Yayındaki ilanlarınız ve gelen başvurular."
      : "Müvekkiller tarafından yayımlanan ilanları inceleyin ve başvurunuzu iletin.";

  if (loading) {
    return (
      <div className="space-y-4">
        <PageHeader title={title} icon={<FileText className="h-4 w-4" />} />
        <ListSkeleton count={3} />
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="space-y-4">
        <PageHeader title={title} icon={<FileText className="h-4 w-4" />} />
        <EmptyState
          icon={FileText}
          title={
            userType === "client"
              ? "Henüz yayımlanmış ilanınız bulunmuyor"
              : "Şu anda yayında ilan bulunmuyor"
          }
          description={
            userType === "client"
              ? "Yeni bir dava ilanı yayımlayarak avukat değerlendirme sürecini başlatabilirsiniz."
              : "Yeni ilanlar yayımlandığında bu alanda listelenecektir."
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        description={description}
        icon={<Scale className="h-4 w-4" />}
        count={listings.length}
        countLabel="ilan"
      />

      {/* Mesleki uyarı bandı — TBB Meslek Kuralları & AAÜT */}
      <Alert className="border-border/60 bg-muted/40">
        <ShieldAlert className="h-4 w-4 text-muted-foreground" />
        <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
          {userType === "lawyer" ? (
            <>
              <strong className="text-foreground">Mesleki Bilgilendirme:</strong>{" "}
              İlanlar yalnızca ön inceleme ve değerlendirme amaçlıdır; doğrudan
              vekâlet ilişkisi doğurmaz. Başvurularınızda Türkiye Barolar Birliği{" "}
              <span className="whitespace-nowrap">Meslek Kuralları (m.7–8)</span>{" "}
              kapsamındaki reklam yasağına ve{" "}
              <span className="whitespace-nowrap">Avukatlık Asgari Ücret Tarifesi (AAÜT)</span>{" "}
              hükümlerine uyulması zorunludur. AAÜT altında ücret teklif
              edilemez.
            </>
          ) : (
            <>
              <strong className="text-foreground">Bilgilendirme:</strong> Yayımlanan
              ilanlar avukat–müvekkil arasında doğrudan sözleşme oluşturmaz.
              Ücretler{" "}
              <span className="whitespace-nowrap">Avukatlık Asgari Ücret Tarifesi (AAÜT)</span>{" "}
              ve serbest tarife esaslarına göre belirlenir; nihai ücret avukatın
              değerlendirmesi sonrasında kesinleşir.
            </>
          )}
        </AlertDescription>
      </Alert>

      <StaggerList className="space-y-3">
        {listings.map((listing) => {
          const isOpen = expandedId === listing.id;
          return (
            <Card
              key={listing.id}
              className="border-border/70 bg-card/60 hover:border-border transition-colors"
            >
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono uppercase tracking-wider mb-1.5">
                      <Hash className="w-3 h-3" />
                      {maskReference(listing.id)}
                      <span className="text-border">·</span>
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(listing.created_at), {
                        addSuffix: true,
                        locale: tr,
                      })}
                    </div>
                    <h3 className="text-base font-semibold text-foreground leading-snug">
                      {listing.title}
                    </h3>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-border/80 text-foreground/80 bg-background/60 font-normal"
                  >
                    {listing.specialization}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                {/* Kısa özet — bütçe yok, kişisel bilgi yok */}
                {!isOpen && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    İlanın tam içeriğini ve değerlendirme kriterlerini görmek
                    için detayları açın. Müvekkil kimliği ve mali bilgiler
                    yalnızca içerik incelendikten sonra görüntülenir.
                  </p>
                )}

                {isOpen && (
                  <div className="space-y-4 mb-4">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 font-medium">
                        İlan İçeriği
                      </div>
                      <p className="text-sm text-foreground/90 whitespace-pre-line leading-relaxed">
                        {listing.description}
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="rounded-md border border-border/60 bg-background/40 p-3">
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1 font-medium">
                          Müvekkilin Öngördüğü Bütçe
                        </div>
                        <div className="text-base font-semibold text-foreground">
                          {listing.budget.toLocaleString("tr-TR")} ₺
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          Bağlayıcı değildir; nihai ücret AAÜT ve iş yüküne göre
                          kararlaştırılır.
                        </div>
                      </div>
                      <div className="rounded-md border border-border/60 bg-background/40 p-3">
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1 font-medium">
                          Uzmanlık Alanı
                        </div>
                        <div className="text-sm font-medium text-foreground">
                          {listing.specialization}
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-1 leading-snug">
                          Yalnızca ilgili alanda kayıtlı avukatlar başvurabilir.
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-[11px] text-muted-foreground bg-muted/30 border border-border/40 rounded-md p-2.5 leading-relaxed">
                      <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      <span>
                        Başvuru yapmak vekâlet ilişkisi kurmaz. Müvekkil
                        kimliği, başvurunuz olumlu değerlendirildiğinde
                        paylaşılır. İlan içeriğinde paylaşılan bilgiler
                        mahremiyet kapsamındadır; üçüncü kişilerle paylaşımı
                        yasaktır.
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/40">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedId(isOpen ? null : listing.id)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {isOpen ? (
                      <>
                        <ChevronUp className="w-4 h-4 mr-1" /> Detayları Kapat
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4 mr-1" /> Detayları Gör
                      </>
                    )}
                  </Button>

                  {userType === "lawyer" && isOpen && (
                    <Button
                      onClick={() => handleApply(listing.id)}
                      size="sm"
                      variant="outline"
                      className="border-primary/40 text-foreground hover:bg-primary/10"
                    >
                      <Send className="w-4 h-4 mr-1.5" />
                      İlana Başvur
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </StaggerList>
    </div>
  );
};

export default CaseListings;

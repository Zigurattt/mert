import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Clock, User, DollarSign, FileText, Check, Search, Filter, Briefcase, Scale, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { SPECIALIZATION_LIST } from "@/constants/legalServices";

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

const CaseListingsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [listings, setListings] = useState<CaseListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [lawyerId, setLawyerId] = useState<string>("");
  const [isLawyer, setIsLawyer] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  const [appliedCases, setAppliedCases] = useState<Set<string>>(new Set());

  // Get unique specializations from legal services
  const specializations = SPECIALIZATION_LIST;

  useEffect(() => {
    if (user) {
      checkUserRole();
    } else {
      navigate('/auth');
    }
  }, [user]);

  const checkUserRole = async () => {
    try {
      const { data: lawyer, error } = await supabase
        .from('lawyers')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (lawyer) {
        setIsLawyer(true);
        setLawyerId(lawyer.id);
        fetchListings();
        fetchAppliedCases(lawyer.id);
      } else {
        // Not a lawyer, redirect to home
        toast({
          title: "Erişim Reddedildi",
          description: "Bu sayfaya sadece avukatlar erişebilir",
          variant: "destructive"
        });
        navigate('/');
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      navigate('/');
    }
  };

  const fetchAppliedCases = async (lwId: string) => {
    try {
      const { data, error } = await supabase
        .from('case_applications')
        .select('case_listing_id')
        .eq('lawyer_id', lwId);

      if (error) throw error;
      
      const appliedIds = new Set(data?.map(app => app.case_listing_id) || []);
      setAppliedCases(appliedIds);
    } catch (error) {
      console.error('Error fetching applied cases:', error);
    }
  };

  const fetchListings = async () => {
    try {
      const { data, error } = await supabase
        .from('case_listings')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Fetch client names separately
      if (data && data.length > 0) {
        const clientIds = [...new Set(data.map(listing => listing.client_id))];
        const { data: clientsData } = await supabase
          .from('clients')
          .select('id, name')
          .in('id', clientIds);

        const clientsMap = new Map(clientsData?.map(client => [client.id, client]) || []);
        
        const listingsWithClients = data.map(listing => ({
          ...listing,
          clients: clientsMap.get(listing.client_id) || { name: 'Anonim' }
        }));
        
        setListings(listingsWithClients);
      } else {
        setListings([]);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToCase = async (caseId: string) => {
    if (!lawyerId) {
      toast({
        title: "Hata",
        description: "Avukat bilgisi bulunamadı",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('case_applications')
        .insert({
          case_listing_id: caseId,
          lawyer_id: lawyerId,
          message: "Bu davayı kabul etmek istiyorum."
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Zaten Başvurdunuz",
            description: "Bu davaya zaten başvuru yaptınız",
            variant: "destructive"
          });
        } else {
          throw error;
        }
        return;
      }

      setAppliedCases(prev => new Set([...prev, caseId]));
      
      toast({
        title: "Başarılı",
        description: "Dava başvurunuz gönderildi"
      });
    } catch (error) {
      console.error('Error applying to case:', error);
      toast({
        title: "Hata",
        description: "Başvuru gönderilemedi",
        variant: "destructive"
      });
    }
  };

  // Filter listings based on search and specialization
  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          listing.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialization = selectedSpecialization === "all" || 
                                   listing.specialization === selectedSpecialization;
    return matchesSearch && matchesSpecialization;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-pulse flex flex-col items-center">
              <Scale className="w-16 h-16 text-primary mb-4 animate-bounce" />
              <p className="text-muted-foreground">Dava ilanları yükleniyor...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Dava İlanları</h1>
          <p className="text-muted-foreground">
            Müvekkillerin oluşturduğu dava ilanlarını görüntüleyin ve başvurun
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Dava ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger className="w-full md:w-[250px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Uzmanlık Alanı" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm Alanlar</SelectItem>
                  {specializations.map((spec: string) => (
                    <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Briefcase className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{listings.length}</p>
                <p className="text-sm text-muted-foreground">Toplam İlan</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-500/10">
                <Check className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{appliedCases.size}</p>
                <p className="text-sm text-muted-foreground">Başvurularınız</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-full bg-orange-500/10">
                <AlertCircle className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{filteredListings.length}</p>
                <p className="text-sm text-muted-foreground">Filtrelenmiş</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Listings */}
        {filteredListings.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Dava İlanı Bulunamadı</h3>
              <p className="text-muted-foreground">
                {searchTerm || selectedSpecialization !== "all" 
                  ? "Arama kriterlerinize uygun ilan bulunamadı."
                  : "Şu anda aktif dava ilanı bulunmuyor."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredListings.map((listing) => {
              const hasApplied = appliedCases.has(listing.id);
              
              return (
                <Card key={listing.id} className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-primary">
                  <CardHeader className="pb-2">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-1">{listing.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {listing.clients?.name || 'Anonim Müvekkil'}
                        </CardDescription>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-sm">
                          {listing.specialization}
                        </Badge>
                        {hasApplied && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <Check className="w-3 h-3 mr-1" />
                            Başvuruldu
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 line-clamp-3">
                      {listing.description}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                      <div className="flex items-center gap-1 text-primary font-semibold">
                        <DollarSign className="w-4 h-4" />
                        {listing.budget.toLocaleString('tr-TR')} TL
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {formatDistanceToNow(new Date(listing.created_at), { 
                          addSuffix: true, 
                          locale: tr 
                        })}
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button 
                        onClick={() => handleApplyToCase(listing.id)}
                        disabled={hasApplied}
                        className="flex items-center gap-2"
                        variant={hasApplied ? "outline" : "default"}
                      >
                        {hasApplied ? (
                          <>
                            <Check className="w-4 h-4" />
                            Başvuruldu
                          </>
                        ) : (
                          <>
                            <Briefcase className="w-4 h-4" />
                            Davaya Başvur
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseListingsPage;

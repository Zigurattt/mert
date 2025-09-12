import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Clock, MapPin, User, DollarSign, FileText, Check } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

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

interface CaseListingsProps {
  userType: 'client' | 'lawyer';
}

const CaseListings = ({ userType }: CaseListingsProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [listings, setListings] = useState<CaseListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [lawyerId, setLawyerId] = useState<string>("");

  useEffect(() => {
    if (user) {
      if (userType === 'lawyer') {
        fetchLawyerData();
      }
      fetchListings();
    }
  }, [user, userType]);

  const fetchLawyerData = async () => {
    try {
      const { data: lawyer, error } = await supabase
        .from('lawyers')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      if (lawyer) {
        setLawyerId(lawyer.id);
      }
    } catch (error) {
      console.error('Error fetching lawyer data:', error);
    }
  };

  const fetchListings = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('case_listings')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (userType === 'client') {
        // For clients, show their own listings
        const { data: client } = await supabase
          .from('clients')
          .select('id')
          .eq('user_id', user?.id)
          .single();

        if (client) {
          query = query.eq('client_id', client.id);
        }
      }

      const { data, error } = await query;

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
          clients: clientsMap.get(listing.client_id) || { name: 'Bilinmeyen' }
        }));
        
        setListings(listingsWithClients);
      } else {
        setListings([]);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      toast({
        title: "Hata",
        description: "Dava ilanları yüklenemedi",
        variant: "destructive"
      });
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
        if (error.code === '23505') { // Unique constraint violation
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

      toast({
        title: "Başarılı",
        description: "Dava başvurunuz gönderildi"
      });

      // Refresh listings to update UI
      fetchListings();
    } catch (error) {
      console.error('Error applying to case:', error);
      toast({
        title: "Hata",
        description: "Başvuru gönderilemedi",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-20 bg-muted rounded mb-4"></div>
              <div className="flex justify-between">
                <div className="h-8 bg-muted rounded w-24"></div>
                <div className="h-8 bg-muted rounded w-20"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {userType === 'client' ? 'Henüz Dava İlanınız Yok' : 'Aktif Dava İlanı Bulunamadı'}
          </h3>
          <p className="text-muted-foreground">
            {userType === 'client' 
              ? 'Yeni bir dava ilanı oluşturarak avukat aramaya başlayabilirsiniz.'
              : 'Şu anda aktif dava ilanı bulunmuyor.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {listings.map((listing) => (
        <Card key={listing.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">{listing.title}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <User className="w-4 h-4" />
                  {listing.clients?.name || 'Bilinmeyen'}
                </CardDescription>
              </div>
              <Badge variant="secondary">{listing.specialization}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4 line-clamp-3">
              {listing.description}
            </p>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  {listing.budget.toLocaleString('tr-TR')} TL
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatDistanceToNow(new Date(listing.created_at), { 
                    addSuffix: true, 
                    locale: tr 
                  })}
                </span>
              </div>
            </div>

            {userType === 'lawyer' && (
              <div className="flex justify-end">
                <Button 
                  onClick={() => handleApplyToCase(listing.id)}
                  className="flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Davayı Kabul Et
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CaseListings;
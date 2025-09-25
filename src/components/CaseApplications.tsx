import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { User, Star, MapPin, Check, X, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";

interface CaseApplication {
  id: string;
  message: string;
  status: string;
  created_at: string;
  case_listing_id: string;
  lawyer_id: string;
  lawyers?: {
    id: string;
    name: string;
    specialization: string;
    experience: number;
    location: string;
    price: number;
    profile_image: string;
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
  
  const [applications, setApplications] = useState<CaseApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientId, setClientId] = useState<string>("");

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
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      if (client) {
        setClientId(client.id);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('case_applications')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      if (data && data.length > 0) {
        // Get case listings for this client
        const { data: caseListings } = await supabase
          .from('case_listings')
          .select('id, title, budget, specialization, client_id')
          .eq('client_id', clientId);

        // Filter applications for cases belonging to this client
        const relevantCaseIds = caseListings?.map(cl => cl.id) || [];
        const clientApplications = data.filter(app => 
          relevantCaseIds.includes(app.case_listing_id)
        );

        if (clientApplications.length > 0) {
          // Fetch lawyer data
          const lawyerIds = [...new Set(clientApplications.map(app => app.lawyer_id))];
          // Use public view for lawyer data - no sensitive info exposed
          const { data: lawyersData } = await supabase
            .from('lawyer_public_profiles')
            .select('id, name, specialization, experience, location, price, profile_image')
            .in('id', lawyerIds);

          // Create maps for easy lookup
          const caseListingsMap = new Map(caseListings?.map(cl => [cl.id, cl]) || []);
          const lawyersMap = new Map(lawyersData?.map(lawyer => [lawyer.id, lawyer]) || []);

          // Combine data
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
        description: "Başvurular yüklenemedi",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationResponse = async (applicationId: string, status: 'accepted' | 'rejected', caseListingId?: string, lawyerId?: string) => {
    try {
      // Update application status
      const { error: appError } = await supabase
        .from('case_applications')
        .update({ status })
        .eq('id', applicationId);

      if (appError) throw appError;

      if (status === 'accepted' && caseListingId && lawyerId) {
        // Update case listing with accepted lawyer and set status to 'assigned'
        const { error: caseError } = await supabase
          .from('case_listings')
          .update({ 
            lawyer_id: lawyerId,
            status: 'assigned'
          })
          .eq('id', caseListingId);

        if (caseError) throw caseError;

        // Reject all other applications for this case
        const { error: rejectError } = await supabase
          .from('case_applications')
          .update({ status: 'rejected' })
          .eq('case_listing_id', caseListingId)
          .neq('id', applicationId);

        if (rejectError) throw rejectError;
      }

      toast({
        title: "Başarılı",
        description: status === 'accepted' ? "Başvuru kabul edildi" : "Başvuru reddedildi"
      });

      // Refresh applications
      fetchApplications();
    } catch (error) {
      console.error('Error updating application:', error);
      toast({
        title: "Hata",
        description: "İşlem tamamlanamadı",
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
              <div className="h-16 bg-muted rounded mb-4"></div>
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

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Henüz Başvuru Yok</h3>
          <p className="text-muted-foreground">
            Dava ilanlarınıza henüz avukat başvurusu gelmedi.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((application) => (
        <Card key={application.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">
                  {application.case_listings?.title || 'Bilinmeyen Dava'}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">
                    {application.case_listings?.specialization || 'Bilinmeyen'}
                  </Badge>
                  <span>Bütçe: {application.case_listings?.budget?.toLocaleString('tr-TR') || '0'} TL</span>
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
              <div className="flex-shrink-0">
                {application.lawyers?.profile_image ? (
                  <img
                    src={application.lawyers.profile_image}
                    alt={application.lawyers.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold">{application.lawyers?.name || 'Bilinmeyen Avukat'}</h4>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">4.8</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                  <span>{application.lawyers?.experience || 0} yıl deneyim</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {application.lawyers?.location || 'Bilinmeyen'}
                  </span>
                  <span>{application.lawyers?.price || 0} TL/saat</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {application.message}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleApplicationResponse(application.id, 'rejected')}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Reddet
              </Button>
              <Button
                size="sm"
                onClick={() => handleApplicationResponse(
                  application.id, 
                  'accepted',
                  application.case_listing_id,
                  application.lawyer_id
                )}
                className="flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Kabul Et
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CaseApplications;
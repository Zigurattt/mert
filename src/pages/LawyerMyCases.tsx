import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { LegalNavbar } from "@/components/ui/legal-navbar";
import { MeshGradientBackground } from "@/components/ui/mesh-gradient-background";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, Clock, Video, MapPin, User, FileText, 
  CheckCircle, AlertTriangle, XCircle, Briefcase, 
  MessageSquare, ExternalLink, Phone, Mail
} from "lucide-react";
import { format, formatDistanceToNow, isToday, isTomorrow, isPast } from "date-fns";
import { tr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  consultation_type: string;
  price: number;
  status: string;
  workflow_status: string;
  payment_status: string;
  meet_link: string | null;
  notes: string | null;
  client: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
}

interface CaseApplication {
  id: string;
  case_listing_id: string;
  message: string;
  status: string;
  created_at: string;
  case_listing: {
    id: string;
    title: string;
    description: string;
    specialization: string;
    budget: number;
    status: string;
    client: {
      name: string;
    };
  };
}

const WORKFLOW_STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  deposit_pending: { label: "Depozito Bekleniyor", color: "bg-amber-500/20 text-amber-400 border-amber-500/30", icon: Clock },
  awaiting_lawyer_response: { label: "Yanıtınız Bekleniyor", color: "bg-blue-500/20 text-blue-400 border-blue-500/30", icon: AlertTriangle },
  awaiting_remaining_payment: { label: "Kalan Ödeme Bekleniyor", color: "bg-purple-500/20 text-purple-400 border-purple-500/30", icon: Clock },
  awaiting_documents: { label: "Belge Yüklemeniz Bekleniyor", color: "bg-orange-500/20 text-orange-400 border-orange-500/30", icon: FileText },
  awaiting_admin_approval: { label: "Admin Onayı Bekleniyor", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30", icon: Clock },
  awaiting_document_correction: { label: "Belge Düzeltme Gerekli", color: "bg-red-500/20 text-red-400 border-red-500/30", icon: AlertTriangle },
  completed: { label: "Tamamlandı", color: "bg-green-500/20 text-green-400 border-green-500/30", icon: CheckCircle },
  cancelled: { label: "İptal Edildi", color: "bg-gray-500/20 text-gray-400 border-gray-500/30", icon: XCircle },
};

const LawyerMyCases = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [caseApplications, setCaseApplications] = useState<CaseApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    
    if (user?.user_metadata?.user_type !== 'lawyer') {
      navigate("/");
      return;
    }
    
    if (user) {
      fetchLawyerData();
    }
  }, [user, authLoading, navigate]);

  const fetchLawyerData = async () => {
    try {
      const { data: lawyer, error: lawyerError } = await supabase
        .from("lawyers")
        .select("id")
        .eq("user_id", user?.id)
        .single();

      if (lawyerError) throw lawyerError;
      if (!lawyer) {
        toast({ title: "Hata", description: "Avukat profili bulunamadı", variant: "destructive" });
        return;
      }

      setLawyerId(lawyer.id);
      await Promise.all([
        fetchAppointments(lawyer.id),
        fetchCaseApplications(lawyer.id)
      ]);
    } catch (error) {
      console.error("Error fetching lawyer data:", error);
      toast({ title: "Hata", description: "Veriler yüklenemedi", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async (lawyerId: string) => {
    const { data, error } = await supabase
      .from("appointments")
      .select(`
        id, appointment_date, start_time, end_time, consultation_type,
        price, status, workflow_status, payment_status, meet_link, notes,
        clients:client_id (id, name, email, phone)
      `)
      .eq("lawyer_id", lawyerId)
      .order("appointment_date", { ascending: false });

    if (error) {
      console.error("Error fetching appointments:", error);
      return;
    }

    const formatted = data?.map(apt => ({
      ...apt,
      client: apt.clients as any
    })) || [];
    
    setAppointments(formatted);
  };

  const fetchCaseApplications = async (lawyerId: string) => {
    const { data, error } = await supabase
      .from("case_applications")
      .select(`
        id, case_listing_id, message, status, created_at,
        case_listings:case_listing_id (
          id, title, description, specialization, budget, status, client_id
        )
      `)
      .eq("lawyer_id", lawyerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching case applications:", error);
      return;
    }

    // Fetch client names separately
    const clientIds = data?.map(app => (app.case_listings as any)?.client_id).filter(Boolean) || [];
    let clientsMap = new Map();
    
    if (clientIds.length > 0) {
      const { data: clientsData } = await supabase
        .from("clients")
        .select("id, name")
        .in("id", clientIds);
      
      clientsMap = new Map(clientsData?.map(c => [c.id, c]) || []);
    }

    const formatted = data?.map(app => ({
      ...app,
      case_listing: {
        ...(app.case_listings as any),
        client: clientsMap.get((app.case_listings as any)?.client_id) || { name: "Bilinmeyen" }
      }
    })) || [];
    
    setCaseApplications(formatted);
  };

  const getFilteredAppointments = () => {
    switch (activeTab) {
      case "pending":
        return appointments.filter(a => 
          ["deposit_pending", "awaiting_lawyer_response", "awaiting_remaining_payment"].includes(a.workflow_status || "")
        );
      case "active":
        return appointments.filter(a => 
          ["awaiting_documents", "awaiting_admin_approval", "awaiting_document_correction"].includes(a.workflow_status || "")
        );
      case "completed":
        return appointments.filter(a => a.workflow_status === "completed");
      case "cancelled":
        return appointments.filter(a => a.workflow_status === "cancelled" || a.status === "cancelled");
      default:
        return appointments;
    }
  };

  const getDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return "Bugün";
    if (isTomorrow(date)) return "Yarın";
    if (isPast(date)) return format(date, "dd MMM yyyy", { locale: tr });
    return format(date, "dd MMM yyyy", { locale: tr });
  };

  const handleAction = (appointmentId: string, action: string) => {
    // Navigate to dashboard with specific tab/action
    navigate(`/avukat-dashboard?appointmentId=${appointmentId}&action=${action}`);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Yükleniyor...</div>
      </div>
    );
  }

  const pendingCount = appointments.filter(a => 
    ["deposit_pending", "awaiting_lawyer_response", "awaiting_remaining_payment"].includes(a.workflow_status || "")
  ).length;
  
  const activeCount = appointments.filter(a => 
    ["awaiting_documents", "awaiting_admin_approval", "awaiting_document_correction"].includes(a.workflow_status || "")
  ).length;
  
  const urgentCount = appointments.filter(a => 
    a.workflow_status === "awaiting_lawyer_response" || a.workflow_status === "awaiting_document_correction"
  ).length;

  return (
    <div className="min-h-screen bg-background relative">
      <MeshGradientBackground />
      <LegalNavbar showUserProfile={!!user} />
      
      <main className="container mx-auto px-4 pt-20 pb-8 relative z-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Davalarım</h1>
          <p className="text-muted-foreground">
            Tüm randevularınızı, dava başvurularınızı ve iş akışlarınızı buradan takip edebilirsiniz.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <Briefcase className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{appointments.length}</p>
                  <p className="text-xs text-muted-foreground">Toplam Randevu</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/20">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{pendingCount}</p>
                  <p className="text-xs text-muted-foreground">Beklemede</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{activeCount}</p>
                  <p className="text-xs text-muted-foreground">Aktif Dava</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-500/20">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{urgentCount}</p>
                  <p className="text-xs text-muted-foreground">Aksiyon Gerekli</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50">
            <TabsTrigger value="all">Tümü ({appointments.length})</TabsTrigger>
            <TabsTrigger value="pending">Beklemede ({pendingCount})</TabsTrigger>
            <TabsTrigger value="active">Aktif ({activeCount})</TabsTrigger>
            <TabsTrigger value="completed">Tamamlanan</TabsTrigger>
            <TabsTrigger value="applications">Başvurular ({caseApplications.length})</TabsTrigger>
          </TabsList>

          {/* Appointments List */}
          <TabsContent value="all" className="space-y-4">
            {renderAppointmentsList(getFilteredAppointments(), handleAction, getDateLabel)}
          </TabsContent>
          
          <TabsContent value="pending" className="space-y-4">
            {renderAppointmentsList(getFilteredAppointments(), handleAction, getDateLabel)}
          </TabsContent>
          
          <TabsContent value="active" className="space-y-4">
            {renderAppointmentsList(getFilteredAppointments(), handleAction, getDateLabel)}
          </TabsContent>
          
          <TabsContent value="completed" className="space-y-4">
            {renderAppointmentsList(getFilteredAppointments(), handleAction, getDateLabel)}
          </TabsContent>

          {/* Case Applications */}
          <TabsContent value="applications" className="space-y-4">
            {caseApplications.length === 0 ? (
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardContent className="p-8 text-center">
                  <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Henüz başvuru yok</h3>
                  <p className="text-muted-foreground mb-4">
                    Dava ilanlarına göz atarak yeni müvekkiller bulabilirsiniz.
                  </p>
                  <Button onClick={() => navigate("/dava-ilanlari")}>
                    Dava İlanlarına Git
                  </Button>
                </CardContent>
              </Card>
            ) : (
              caseApplications.map((app) => (
                <Card key={app.id} className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-all">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{app.case_listing?.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <User className="w-4 h-4" />
                          {app.case_listing?.client?.name}
                        </CardDescription>
                      </div>
                      <Badge variant={app.status === "accepted" ? "default" : app.status === "rejected" ? "destructive" : "secondary"}>
                        {app.status === "accepted" ? "Kabul Edildi" : app.status === "rejected" ? "Reddedildi" : "Beklemede"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {app.case_listing?.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {app.case_listing?.specialization}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatDistanceToNow(new Date(app.created_at), { addSuffix: true, locale: tr })}
                      </span>
                      <span className="font-medium text-primary">
                        {app.case_listing?.budget?.toLocaleString("tr-TR")} TL
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
};

// Helper function to render appointments list
const renderAppointmentsList = (
  appointments: Appointment[], 
  handleAction: (id: string, action: string) => void,
  getDateLabel: (date: string) => string
) => {
  if (appointments.length === 0) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-8 text-center">
          <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Bu kategoride randevu yok</h3>
          <p className="text-muted-foreground">
            Randevularınız burada listelenecek.
          </p>
        </CardContent>
      </Card>
    );
  }

  return appointments.map((apt) => {
    const statusInfo = WORKFLOW_STATUS_MAP[apt.workflow_status || ""] || {
      label: apt.workflow_status || "Bilinmiyor",
      color: "bg-gray-500/20 text-gray-400 border-gray-500/30",
      icon: Clock
    };
    const StatusIcon = statusInfo.icon;

    return (
      <Card key={apt.id} className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-all">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Left: Client & Date Info */}
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{apt.client?.name}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {getDateLabel(apt.appointment_date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {apt.start_time?.slice(0, 5)} - {apt.end_time?.slice(0, 5)}
                  </span>
                  <span className="flex items-center gap-1">
                    {apt.consultation_type === "video" ? (
                      <Video className="w-4 h-4" />
                    ) : (
                      <MapPin className="w-4 h-4" />
                    )}
                    {apt.consultation_type === "video" ? "Online" : "Yüz yüze"}
                  </span>
                </div>
                {apt.notes && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{apt.notes}</p>
                )}
              </div>
            </div>

            {/* Right: Status & Actions */}
            <div className="flex flex-col md:items-end gap-2">
              <Badge className={`${statusInfo.color} border`}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {statusInfo.label}
              </Badge>
              
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-primary">
                  {apt.price?.toLocaleString("tr-TR")} TL
                </span>
              </div>

              <div className="flex gap-2 mt-1">
                {apt.workflow_status === "awaiting_lawyer_response" && (
                  <>
                    <Button size="sm" onClick={() => handleAction(apt.id, "accept")}>
                      Kabul Et
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleAction(apt.id, "reject")}>
                      Reddet
                    </Button>
                  </>
                )}
                
                {apt.workflow_status === "awaiting_documents" && (
                  <Button size="sm" onClick={() => handleAction(apt.id, "upload_documents")}>
                    <FileText className="w-4 h-4 mr-1" />
                    Belge Yükle
                  </Button>
                )}
                
                {apt.workflow_status === "awaiting_document_correction" && (
                  <Button size="sm" variant="destructive" onClick={() => handleAction(apt.id, "fix_documents")}>
                    <FileText className="w-4 h-4 mr-1" />
                    Belge Düzelt
                  </Button>
                )}
                
                {apt.meet_link && apt.workflow_status !== "cancelled" && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={apt.meet_link} target="_blank" rel="noopener noreferrer">
                      <Video className="w-4 h-4 mr-1" />
                      Görüşme
                    </a>
                  </Button>
                )}
                
                <Button size="sm" variant="ghost" onClick={() => handleAction(apt.id, "details")}>
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  });
};

export default LawyerMyCases;

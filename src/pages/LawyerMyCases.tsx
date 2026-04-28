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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calendar, Clock, Video, MapPin, User, FileText, 
  CheckCircle, AlertTriangle, XCircle, Briefcase, 
  ExternalLink, CreditCard, Banknote, Link2, Copy, Eye,
  MessageCircle, ChevronRight
} from "lucide-react";
import { format, formatDistanceToNow, isToday, isTomorrow, isPast } from "date-fns";
import { tr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { generateRoomName, generateMeetingUrl } from "@/utils/generateMeetingLink";
import LawyerPaymentPlanForm from "@/components/payment/LawyerPaymentPlanForm";
import { PaymentPlanNegotiation } from "@/components/payment";
import LawyerRequiredDocuments from "@/components/LawyerRequiredDocuments";
import { useTestMode } from "@/contexts/TestModeContext";
import { generateLawyerMyCasesAppointments, generateLawyerMyCasesCaseApplications } from "@/utils/demoDataGenerator";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { ClientFullDetailView } from "@/components/lawyer-clients/ClientFullDetailView";
import { ClientGroupsGrid } from "@/components/lawyer-clients/ClientGroupsGrid";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users } from "lucide-react";

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  consultation_type: string;
  grand_total: number | null;
  lawyer_net_amount: number;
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

// Workflow aşama numaraları ve etiketleri
const WORKFLOW_STAGES: Record<string, { stage: number; total: number; stageLabel: string }> = {
  deposit_pending: { stage: 1, total: 6, stageLabel: "Aşama 1/6" },
  awaiting_lawyer_response: { stage: 2, total: 6, stageLabel: "Aşama 2/6" },
  awaiting_payment_plan: { stage: 3, total: 6, stageLabel: "Aşama 3/6" },
  awaiting_payment_plan_acceptance: { stage: 3, total: 6, stageLabel: "Aşama 3/6" },
  awaiting_payment_plan_revision: { stage: 3, total: 6, stageLabel: "Aşama 3/6" },
  awaiting_remaining_payment: { stage: 4, total: 6, stageLabel: "Aşama 4/6" },
  awaiting_documents: { stage: 5, total: 6, stageLabel: "Aşama 5/6" },
  awaiting_admin_approval: { stage: 6, total: 6, stageLabel: "Aşama 6/6" },
  awaiting_document_correction: { stage: 5, total: 6, stageLabel: "Aşama 5/6" },
  completed: { stage: 6, total: 6, stageLabel: "Tamamlandı" },
  cancelled: { stage: 0, total: 6, stageLabel: "İptal" },
};

const WORKFLOW_STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  deposit_pending: { label: "Depozito Bekleniyor", color: "bg-amber-500/20 text-amber-400 border-amber-500/30", icon: Clock },
  awaiting_lawyer_response: { label: "Yanıtınız Bekleniyor", color: "bg-blue-500/20 text-blue-400 border-blue-500/30", icon: AlertTriangle },
  awaiting_payment_plan: { label: "Ödeme Planı Oluşturun", color: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30", icon: CreditCard },
  awaiting_payment_plan_acceptance: { label: "Müvekkil Onayı Bekleniyor", color: "bg-purple-500/20 text-purple-400 border-purple-500/30", icon: Clock },
  awaiting_payment_plan_revision: { label: "Ödeme Planı Düzeltme", color: "bg-orange-500/20 text-orange-400 border-orange-500/30", icon: AlertTriangle },
  awaiting_remaining_payment: { label: "Kalan Ödeme Bekleniyor", color: "bg-purple-500/20 text-purple-400 border-purple-500/30", icon: Clock },
  awaiting_documents: { label: "Belge Yüklemeniz Bekleniyor", color: "bg-orange-500/20 text-orange-400 border-orange-500/30", icon: FileText },
  awaiting_admin_approval: { label: "Admin Onayı Bekleniyor", color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30", icon: Clock },
  awaiting_document_correction: { label: "Belge Düzeltme Gerekli", color: "bg-red-500/20 text-red-400 border-red-500/30", icon: AlertTriangle },
  completed: { label: "Tamamlandı", color: "bg-green-500/20 text-green-400 border-green-500/30", icon: CheckCircle },
  cancelled: { label: "İptal Edildi", color: "bg-gray-500/20 text-muted-foreground border-gray-500/30", icon: XCircle },
};

interface LawyerMyCasesProps {
  embedded?: boolean;
  embeddedLawyerId?: string;
}

const LawyerMyCases = ({ embedded = false, embeddedLawyerId }: LawyerMyCasesProps = {}) => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const { isTestMode, toggleTestMode } = useTestMode();
  
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [caseApplications, setCaseApplications] = useState<CaseApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [viewMode, setViewMode] = useState<"appointments" | "clients">("appointments");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientSort, setClientSort] = useState<"recent" | "urgency" | "value">("recent");
  const [clientSearch, setClientSearch] = useState("");
  
  // Modal states
  const [showActionModal, setShowActionModal] = useState(false);
  const [currentAction, setCurrentAction] = useState<{ appointmentId: string; action: string } | null>(null);
  const [actionNote, setActionNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  
  // Payment Plan Modal
  const [showPaymentPlanModal, setShowPaymentPlanModal] = useState(false);
  const [paymentPlanAppointment, setPaymentPlanAppointment] = useState<{
    id: string;
    clientName: string;
    serviceName: string;
    totalPrice: number;
  } | null>(null);
  
  // Document Upload Modal
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [documentAppointmentId, setDocumentAppointmentId] = useState<string | null>(null);
  
  // Appointment Detail Modal
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailAppointment, setDetailAppointment] = useState<Appointment | null>(null);
  
  // Payment Plan Negotiation Modal
  const [showNegotiationModal, setShowNegotiationModal] = useState(false);
  const [negotiationData, setNegotiationData] = useState<{
    appointmentId: string;
    paymentPlanId: string;
    clientName: string;
  } | null>(null);

  useEffect(() => {
    if (isTestMode) {
      setAppointments(generateLawyerMyCasesAppointments() as any);
      setCaseApplications(generateLawyerMyCasesCaseApplications() as any);
      setLawyerId("demo-lawyer-1");
      setLoading(false);
      return;
    }

    // Demo kapalı - temiz sayfa
    setAppointments([]);
    setCaseApplications([]);

    // Embedded modda dışarıdan lawyerId geliyorsa direkt kullan
    if (embedded && embeddedLawyerId) {
      setLawyerId(embeddedLawyerId);
      Promise.all([
        fetchAppointments(embeddedLawyerId),
        fetchCaseApplications(embeddedLawyerId),
      ]).finally(() => setLoading(false));
      return;
    }

    if (!authLoading && !user) {
      if (!embedded) navigate("/auth");
      return;
    }
    
    if (!embedded && user?.user_metadata?.user_type !== 'lawyer') {
      navigate("/");
      return;
    }
    
    if (user) {
      fetchLawyerData();
    }
  }, [user, authLoading, navigate, isTestMode, embedded, embeddedLawyerId]);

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
        grand_total, lawyer_net_amount, status, workflow_status, payment_status, meet_link, notes,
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
    // First fetch case applications
    const { data, error } = await supabase
      .from("case_applications")
      .select("id, case_listing_id, message, status, created_at")
      .eq("lawyer_id", lawyerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching case applications:", error);
      return;
    }

    if (!data || data.length === 0) {
      setCaseApplications([]);
      return;
    }

    // Fetch related case listings
    const caseListingIds = data.map(app => app.case_listing_id).filter(Boolean);
    const { data: caseListings } = await supabase
      .from("case_listings")
      .select("id, title, description, specialization, budget, status, client_id")
      .in("id", caseListingIds);

    const caseListingsMap = new Map(caseListings?.map(cl => [cl.id, cl]) || []);

    const clientIds = caseListings?.map(cl => cl.client_id).filter(Boolean) || [];
    let clientsMap = new Map();
    
    if (clientIds.length > 0) {
      const { data: clientsData } = await supabase
        .from("clients")
        .select("id, name")
        .in("id", clientIds);
      
      clientsMap = new Map(clientsData?.map(c => [c.id, c]) || []);
    }

    const formatted = data?.map(app => {
      const caseListing = caseListingsMap.get(app.case_listing_id);
      return {
        ...app,
        case_listing: {
          ...caseListing,
          client: clientsMap.get(caseListing?.client_id) || { name: "Bilinmeyen" }
        }
      };
    }) || [];
    
    setCaseApplications(formatted);
  };

  const getFilteredAppointments = () => {
    switch (activeTab) {
      case "pending":
        return appointments.filter(a => 
          ["deposit_pending", "awaiting_lawyer_response", "awaiting_remaining_payment", "awaiting_payment_plan", "awaiting_payment_plan_acceptance", "awaiting_payment_plan_revision"].includes(a.workflow_status || "")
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

  const handleAction = async (appointmentId: string, action: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    
    if (action === "details") {
      if (appointment) {
        setDetailAppointment(appointment);
        setShowDetailModal(true);
      }
      return;
    }
    
    if (action === "payment_plan") {
      if (appointment) {
        setPaymentPlanAppointment({
          id: appointment.id,
          clientName: appointment.client?.name || "Müvekkil",
          serviceName: appointment.consultation_type === "video" ? "Online Görüşme" : "Yüz Yüze Görüşme",
          totalPrice: appointment.grand_total ?? appointment.lawyer_net_amount
        });
        setShowPaymentPlanModal(true);
      }
      return;
    }
    
    if (action === "upload_documents" || action === "fix_documents") {
      setDocumentAppointmentId(appointmentId);
      setShowDocumentModal(true);
      return;
    }
    
    if (action === "view_negotiation") {
      // Fetch payment plan for this appointment
      const { data: paymentPlan } = await supabase
        .from("lawyer_payment_plans")
        .select("id")
        .eq("appointment_id", appointmentId)
        .single();
      
      if (paymentPlan && appointment) {
        setNegotiationData({
          appointmentId,
          paymentPlanId: paymentPlan.id,
          clientName: appointment.client?.name || "Müvekkil",
        });
        setShowNegotiationModal(true);
      }
      return;
    }
    
    if (action === "generate_meeting_link") {
      await generateMeetingLink(appointmentId);
      return;
    }
    
    // For accept/reject, show modal
    setCurrentAction({ appointmentId, action });
    setActionNote("");
    setShowActionModal(true);
  };

  const generateMeetingLink = async (appointmentId: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment || !lawyerId) return;
    
    const roomName = generateRoomName(lawyerId, appointment.client.id);
    const meetLink = generateMeetingUrl(roomName);
    
    const { error } = await supabase
      .from("appointments")
      .update({ meet_link: meetLink })
      .eq("id", appointmentId);
    
    if (error) {
      toast({ title: "Hata", description: "Link oluşturulamadı", variant: "destructive" });
    } else {
      toast({ title: "Başarılı", description: "Görüşme linki oluşturuldu" });
      fetchAppointments(lawyerId);
    }
  };

  const confirmAction = async () => {
    if (!currentAction || !lawyerId) return;
    
    setActionLoading(true);
    const { appointmentId, action } = currentAction;
    
    try {
      if (action === "accept") {
        // Kabul sonrası ödeme planı oluşturma aşamasına geç
        await supabase
          .from("appointments")
          .update({ 
            status: "confirmed",
            workflow_status: "awaiting_payment_plan"
          })
          .eq("id", appointmentId);
        
        await supabase
          .from("appointment_workflow_history")
          .insert({
            appointment_id: appointmentId,
            action: "lawyer_accepted",
            from_status: "awaiting_lawyer_response",
            to_status: "awaiting_payment_plan",
            action_by: "lawyer",
            action_by_user_id: user?.id,
            reason: actionNote || null
          });
        
        toast({ title: "Başarılı", description: "Randevu kabul edildi. Şimdi ödeme planı oluşturun." });
      } else if (action === "reject") {
        await supabase
          .from("appointments")
          .update({ 
            status: "cancelled",
            workflow_status: "cancelled",
            cancellation_reason: actionNote,
            cancelled_by: "lawyer"
          })
          .eq("id", appointmentId);
        
        await supabase
          .from("appointment_workflow_history")
          .insert({
            appointment_id: appointmentId,
            action: "lawyer_rejected",
            from_status: "awaiting_lawyer_response",
            to_status: "cancelled",
            action_by: "lawyer",
            action_by_user_id: user?.id,
            reason: actionNote || null
          });
        
        toast({ title: "Bilgi", description: "Randevu reddedildi" });
      }
      
      fetchAppointments(lawyerId);
      setShowActionModal(false);
      setCurrentAction(null);
    } catch (error) {
      console.error("Action error:", error);
      toast({ title: "Hata", description: "İşlem gerçekleştirilemedi", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  // Realtime: appointments + case_applications updates
  useCaseRealtime({
    table: "appointments",
    filter: lawyerId ? `lawyer_id=eq.${lawyerId}` : undefined,
    onChange: () => lawyerId && !isTestMode && fetchAppointments(lawyerId),
    enabled: !!lawyerId && !isTestMode,
  });

  useCaseRealtime({
    table: "case_applications",
    filter: lawyerId ? `lawyer_id=eq.${lawyerId}` : undefined,
    onChange: () => lawyerId && !isTestMode && fetchCaseApplications(lawyerId),
    enabled: !!lawyerId && !isTestMode,
  });

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <ListSkeleton count={4} />
        </div>
      </div>
    );
  }

  const pendingCount = appointments.filter(a => 
    ["deposit_pending", "awaiting_lawyer_response", "awaiting_remaining_payment", "awaiting_payment_plan", "awaiting_payment_plan_acceptance", "awaiting_payment_plan_revision"].includes(a.workflow_status || "")
  ).length;
  
  const activeCount = appointments.filter(a => 
    ["awaiting_documents", "awaiting_admin_approval", "awaiting_document_correction"].includes(a.workflow_status || "")
  ).length;
  
  const urgentCount = appointments.filter(a => 
    a.workflow_status === "awaiting_lawyer_response" || a.workflow_status === "awaiting_document_correction"
  ).length;

  const modals = (
    <>
      {/* Action Confirmation Modal */}
      <Dialog open={showActionModal} onOpenChange={setShowActionModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {currentAction?.action === "accept" ? "Randevuyu Kabul Et" : "Randevuyu Reddet"}
            </DialogTitle>
            <DialogDescription>
              {currentAction?.action === "accept" 
                ? "Randevuyu kabul ettiğinizde müvekkil kalan ödemeyi yapmaya yönlendirilecektir."
                : "Randevuyu reddettiğinizde müvekkile ödeme iadesi yapılacaktır."
              }
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder={currentAction?.action === "accept" ? "Not ekleyin (opsiyonel)" : "Ret sebebini belirtin"}
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowActionModal(false)} disabled={actionLoading}>İptal</Button>
            <Button 
              variant={currentAction?.action === "accept" ? "default" : "destructive"}
              onClick={confirmAction}
              disabled={actionLoading || (currentAction?.action === "reject" && !actionNote)}
            >
              {actionLoading ? "İşleniyor..." : currentAction?.action === "accept" ? "Kabul Et" : "Reddet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Plan Modal */}
      {paymentPlanAppointment && lawyerId && (
        <LawyerPaymentPlanForm
          isOpen={showPaymentPlanModal}
          onClose={() => { setShowPaymentPlanModal(false); setPaymentPlanAppointment(null); }}
          appointment={paymentPlanAppointment}
          lawyerId={lawyerId}
          onPlanCreated={() => {
            fetchAppointments(lawyerId);
            setShowPaymentPlanModal(false);
            setPaymentPlanAppointment(null);
          }}
        />
      )}

      {/* Document Upload Modal */}
      <Dialog open={showDocumentModal} onOpenChange={setShowDocumentModal}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Zorunlu Belge Yükleme
            </DialogTitle>
            <DialogDescription>Randevu için gerekli UYAP belgelerini yükleyin</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[65vh]">
            {documentAppointmentId && lawyerId && (
              <LawyerRequiredDocuments
                appointmentId={documentAppointmentId}
                lawyerId={lawyerId}
                onDocumentsComplete={() => {
                  toast({ title: "Başarılı", description: "Tüm belgeler yüklendi" });
                  fetchAppointments(lawyerId);
                  setShowDocumentModal(false);
                  setDocumentAppointmentId(null);
                }}
              />
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Appointment Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Randevu Detayları
            </DialogTitle>
            <DialogDescription>Randevu ve müvekkil bilgilerini görüntüleyin</DialogDescription>
          </DialogHeader>
          {detailAppointment && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{detailAppointment.client?.name}</h3>
                  <p className="text-sm text-muted-foreground">{detailAppointment.client?.email}</p>
                  {detailAppointment.client?.phone && (
                    <p className="text-sm text-muted-foreground">{detailAppointment.client?.phone}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Tarih</p>
                  <p className="font-medium flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(detailAppointment.appointment_date), "dd MMMM yyyy", { locale: tr })}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Saat</p>
                  <p className="font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {detailAppointment.start_time?.slice(0, 5)} - {detailAppointment.end_time?.slice(0, 5)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Görüşme Tipi</p>
                  <p className="font-medium flex items-center gap-2">
                    {detailAppointment.consultation_type === "video" ? (
                      <><Video className="w-4 h-4" /> Online</>
                    ) : (
                      <><MapPin className="w-4 h-4" /> Yüz Yüze</>
                    )}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Ücret</p>
                  <p className="font-bold text-primary text-lg">
                    {(detailAppointment.grand_total ?? detailAppointment.lawyer_net_amount)?.toLocaleString("tr-TR")} TL
                  </p>
                </div>
              </div>
              {detailAppointment.meet_link && (
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-2">Görüşme Linki</p>
                  <div className="flex items-center gap-2">
                    <input type="text" value={detailAppointment.meet_link} readOnly className="flex-1 bg-transparent text-sm truncate" />
                    <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(detailAppointment.meet_link || ""); toast({ title: "Kopyalandı", description: "Link panoya kopyalandı" }); }}>
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button size="sm" asChild>
                      <a href={detailAppointment.meet_link} target="_blank" rel="noopener noreferrer">
                        <Video className="w-4 h-4 mr-1" />Katıl
                      </a>
                    </Button>
                  </div>
                </div>
              )}
              {detailAppointment.notes && (
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Notlar</p>
                  <p className="text-sm">{detailAppointment.notes}</p>
                </div>
              )}
              <div className="flex items-center justify-between pt-2">
                <Badge className={WORKFLOW_STATUS_MAP[detailAppointment.workflow_status || ""]?.color || "bg-muted/20 text-muted-foreground"}>
                  {WORKFLOW_STATUS_MAP[detailAppointment.workflow_status || ""]?.label || detailAppointment.workflow_status}
                </Badge>
                <Button variant="outline" onClick={() => setShowDetailModal(false)}>Kapat</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Plan Negotiation Modal */}
      {negotiationData && lawyerId && (
        <PaymentPlanNegotiation
          isOpen={showNegotiationModal}
          onClose={() => { setShowNegotiationModal(false); setNegotiationData(null); }}
          appointmentId={negotiationData.appointmentId}
          paymentPlanId={negotiationData.paymentPlanId}
          userType="lawyer"
          otherPartyName={negotiationData.clientName}
          onStatusChange={() => { fetchAppointments(lawyerId); }}
        />
      )}
    </>
  );

  // Group appointments by client (with computed urgency + payment summary)
  const URGENT_STATUSES = new Set([
    "awaiting_lawyer_response",
    "awaiting_document_correction",
    "awaiting_documents",
  ]);
  const ACTIVE_STATUSES = new Set([
    "deposit_pending",
    "awaiting_lawyer_response",
    "awaiting_payment_plan",
    "awaiting_payment_plan_acceptance",
    "awaiting_payment_plan_revision",
    "awaiting_remaining_payment",
    "awaiting_documents",
    "awaiting_admin_approval",
    "awaiting_document_correction",
  ]);


  const clientGroups = (() => {
    const map = new Map<string, { client: any; items: Appointment[] }>();
    appointments.forEach((a) => {
      if (!a.client?.id) return;
      const existing = map.get(a.client.id);
      if (existing) existing.items.push(a);
      else map.set(a.client.id, { client: a.client, items: [a] });
    });
    let groups = Array.from(map.values()).map((g) => {
      const active = g.items.filter((a) => ACTIVE_STATUSES.has(a.workflow_status || ""));
      const urgent = g.items.filter((a) => URGENT_STATUSES.has(a.workflow_status || ""));
      const paid = g.items.filter((a) => a.payment_status === "paid");
      const totalValue = g.items.reduce(
        (s, a) => s + Number(a.grand_total ?? a.lawyer_net_amount ?? 0),
        0,
      );
      const lastUpdate = g.items.reduce(
        (max, a) =>
          Math.max(max, new Date(a.appointment_date).getTime()),
        0,
      );
      const primary = g.items[0];
      return {
        client: g.client,
        items: g.items,
        activeCount: active.length,
        urgentCount: urgent.length,
        paidCount: paid.length,
        totalValue,
        lastUpdate,
        primary,
      };
    });

    if (clientSearch.trim()) {
      const q = clientSearch.toLowerCase();
      groups = groups.filter(
        (g) =>
          g.client.name?.toLowerCase().includes(q) ||
          g.client.email?.toLowerCase().includes(q) ||
          g.primary?.consultation_type?.toLowerCase().includes(q) ||
          g.items.some((a) =>
            (a.workflow_status || "").toLowerCase().includes(q),
          ),
      );
    }

    if (clientSort === "urgency") {
      groups.sort((a, b) => b.urgentCount - a.urgentCount || b.activeCount - a.activeCount);
    } else if (clientSort === "value") {
      groups.sort((a, b) => b.totalValue - a.totalValue);
    } else {
      groups.sort((a, b) => b.lastUpdate - a.lastUpdate);
    }
    return groups;
  })();

  // If a client is selected (from any view), render full 360° detail
  if (selectedClientId && lawyerId) {
    const detailContent = (
      <ClientFullDetailView
        clientId={selectedClientId}
        lawyerId={lawyerId}
        onBack={() => setSelectedClientId(null)}
        isDemo={isTestMode}
      />
    );
    if (embedded) return <>{detailContent}{modals}</>;
    return (
      <MeshGradientBackground>
        <LegalNavbar showUserProfile={!!user} />
        <main className="container mx-auto px-4 pt-20 pb-8 relative z-10">
          {detailContent}
        </main>
        <Footer />
        {modals}
      </MeshGradientBackground>
    );
  }

  const coreContent = (
    <div data-tour="lawyer-cases-welcome" className="space-y-6">
      {/* Header — only in standalone mode */}
      {!embedded && (
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Davalarım</h1>
          <p className="text-muted-foreground">
            Tüm randevularınızı, dava başvurularınızı ve iş akışlarınızı buradan takip edebilirsiniz.
          </p>
        </div>
      )}

      {/* View mode toggle */}
      <div className="inline-flex rounded-lg border border-border/50 bg-card/40 p-1">
        <button
          onClick={() => { setViewMode("appointments"); setSelectedClientId(null); }}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${viewMode === "appointments" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <Calendar className="w-4 h-4 inline mr-1.5" />
          Randevulara Göre
        </button>
        <button
          onClick={() => setViewMode("clients")}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${viewMode === "clients" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          <Users className="w-4 h-4 inline mr-1.5" />
          Müvekkillere Göre ({clientGroups.length})
        </button>
      </div>

      {/* Summary Cards */}
      <div data-tour="lawyer-cases-stats" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Briefcase className="w-5 h-5 text-primary" />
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
                <Clock className="w-5 h-5 text-amber-500" />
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
                <CheckCircle className="w-5 h-5 text-green-500" />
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
              <div className="p-2 rounded-lg bg-destructive/20">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{urgentCount}</p>
                <p className="text-xs text-muted-foreground">Aksiyon Gerekli</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clients view OR Tabs */}
      {viewMode === "clients" ? (
        <ClientGroupsGrid
          groups={clientGroups}
          search={clientSearch}
          onSearch={setClientSearch}
          sort={clientSort}
          onSort={setClientSort}
          onOpen={(id) => setSelectedClientId(id)}
          isDemo={isTestMode}
        />
      ) : (
      <Tabs data-tour="lawyer-cases-tabs" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Tümü ({appointments.length})</TabsTrigger>
          <TabsTrigger value="pending">Beklemede ({pendingCount})</TabsTrigger>
          <TabsTrigger value="active">Aktif ({activeCount})</TabsTrigger>
          <TabsTrigger value="completed">Tamamlanan</TabsTrigger>
          <TabsTrigger value="applications">Başvurular ({caseApplications.length})</TabsTrigger>
        </TabsList>

        {["all", "pending", "active", "completed", "cancelled"].map(tab => (
          <TabsContent key={tab} value={tab} className="space-y-3">
            <AppointmentsList 
              appointments={getFilteredAppointments()} 
              onAction={handleAction}
              getDateLabel={getDateLabel}
              onOpenClient={(cid) => setSelectedClientId(cid)}
            />
          </TabsContent>
        ))}

        <TabsContent value="applications" className="space-y-3">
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
                        {(app as any).__isDemo && (
                          <span className="ml-1.5 text-[10px] font-medium text-amber-500">(Demo)</span>
                        )}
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
      )}
    </div>
  );

  if (embedded) {
    return (
      <>
        {coreContent}
        {modals}
      </>
    );
  }

  return (
    <MeshGradientBackground>
      <LegalNavbar showUserProfile={!!user} />
      <main className="container mx-auto px-4 pt-20 pb-8 relative z-10">
        {coreContent}
      </main>
      <Footer />
      {modals}
    </MeshGradientBackground>
  );
};

// Extracted component for appointments list
const AppointmentsList = ({ 
  appointments, 
  onAction, 
  getDateLabel,
  onOpenClient,
}: { 
  appointments: Appointment[]; 
  onAction: (id: string, action: string) => void;
  getDateLabel: (date: string) => string;
  onOpenClient?: (clientId: string) => void;
}) => {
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

  return (
    <>
      {appointments.map((apt) => {
        const statusInfo = WORKFLOW_STATUS_MAP[apt.workflow_status || ""] || {
          label: apt.workflow_status || "Bilinmiyor",
          color: "bg-gray-500/20 text-muted-foreground border-gray-500/30",
          icon: Clock
        };
        const StatusIcon = statusInfo.icon;
        const stageInfo = WORKFLOW_STAGES[apt.workflow_status || ""];

        return (
          <Card
            key={apt.id}
            className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer"
            onClick={() => apt.client?.id && onOpenClient?.(apt.client.id)}
            title="Müvekkil 360° → Genel Bakış'ı aç"
          >
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Left: Client & Date Info */}
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => apt.client?.id && onOpenClient?.(apt.client.id)}
                    className="p-3 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors cursor-pointer"
                    title="Müvekkil 360° panelini aç"
                  >
                    <User className="w-6 h-6 text-primary" />
                  </button>
                  <div>
                    <button
                      type="button"
                      onClick={() => apt.client?.id && onOpenClient?.(apt.client.id)}
                      className="group inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary transition-colors text-left"
                      title="Müvekkil 360° panelini aç"
                      aria-label={`${apt.client?.name ?? "Müvekkil"} — detayları aç`}
                    >
                      <span className="underline decoration-dotted decoration-primary/40 underline-offset-4">
                        {apt.client?.name}
                      </span>
                      {apt.client?.name && (apt as any).__isDemo && (
                        <span className="ml-1 text-[10px] font-medium text-amber-500">(Demo)</span>
                      )}
                      <ChevronRight className="w-4 h-4 text-primary/70 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      <span className="ml-1 hidden sm:inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                        Detayları aç
                      </span>
                    </button>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-1">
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
                <div className="flex flex-col md:items-end gap-2" onClick={(e) => e.stopPropagation()}>
                  {/* Status badge with stage label */}
                  <div className="flex flex-col items-end gap-1">
                    <Badge className={`${statusInfo.color} border`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {statusInfo.label}
                    </Badge>
                    {stageInfo && (
                      <span className="text-xs text-muted-foreground font-medium">
                        {stageInfo.stageLabel}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-primary">
                      {(apt.grand_total ?? apt.lawyer_net_amount)?.toLocaleString("tr-TR")} TL
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-1">
                    {apt.workflow_status === "awaiting_lawyer_response" && (
                      <>
                        <Button size="sm" onClick={() => onAction(apt.id, "accept")}>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Kabul Et
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "reject")}>
                          <XCircle className="w-4 h-4 mr-1" />
                          Reddet
                        </Button>
                      </>
                    )}
                    
                    {apt.workflow_status === "awaiting_payment_plan" && (
                      <Button size="sm" onClick={() => onAction(apt.id, "payment_plan")}>
                        <CreditCard className="w-4 h-4 mr-1" />
                        Ödeme Planı Oluştur
                      </Button>
                    )}
                    
                    {apt.workflow_status === "awaiting_payment_plan_revision" && (
                      <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "view_negotiation")}>
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Notları Gör & Düzenle
                      </Button>
                    )}
                    
                    {apt.workflow_status === "awaiting_payment_plan_acceptance" && (
                      <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "view_negotiation")}>
                        <Clock className="w-4 h-4 mr-1" />
                        Müvekkil Onayı Bekleniyor
                      </Button>
                    )}
                    
                    {apt.workflow_status === "awaiting_documents" && (
                      <Button size="sm" onClick={() => onAction(apt.id, "upload_documents")}>
                        <FileText className="w-4 h-4 mr-1" />
                        Belge Yükle
                      </Button>
                    )}
                    
                    {apt.workflow_status === "awaiting_document_correction" && (
                      <Button size="sm" variant="destructive" onClick={() => onAction(apt.id, "fix_documents")}>
                        <FileText className="w-4 h-4 mr-1" />
                        Belge Düzelt
                      </Button>
                    )}
                    
                    {/* Video meeting link */}
                    {apt.consultation_type === "video" && apt.status === "confirmed" && !apt.meet_link && (
                      <Button size="sm" variant="outline" onClick={() => onAction(apt.id, "generate_meeting_link")}>
                        <Link2 className="w-4 h-4 mr-1" />
                        Link Oluştur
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
                    
                    <Button size="sm" variant="ghost" onClick={() => onAction(apt.id, "details")}>
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
};

export default LawyerMyCases;

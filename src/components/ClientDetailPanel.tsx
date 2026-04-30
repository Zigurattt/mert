import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedNav } from "@/components/ui/segmented-nav";
import { QuickActionBar } from "@/components/ui/quick-action-bar";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MessageSquare,
  FileText,
  Calendar,
  StickyNote,
  Save,
  Download,
  Phone,
  Mail,
  Trash2,
  Video,
  FolderOpen,
  Scale,
  Upload,
  CalendarPlus,
  History,
} from "lucide-react";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { SecureMessaging } from "./SecureMessaging";
import { VideoCallModal } from "./VideoCallModal";
import { DocumentPreviewModal } from "./DocumentPreviewModal";
import { CaseFilesList } from "./lawyer-case-files/CaseFilesList";
import { CaseWorkflowList } from "./CaseWorkflowTimeline";

interface ClientDetailPanelProps {
  clientId: string;
  lawyerId: string;
  onBack: () => void;
}

interface ClientInfo {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: string;
  grand_total: number | null;
  lawyer_net_amount: number;
  consultation_type: string;
  notes: string | null;
  workflow_status: string | null;
}

interface SharedDocument {
  id: string;
  appointment_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

interface Note {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

// Separate component for appointment cards with video call
const AppointmentCard = ({ 
  appointment, 
  client, 
  lawyerId,
  getStatusColor, 
  getStatusText 
}: { 
  appointment: Appointment; 
  client: ClientInfo;
  lawyerId: string;
  getStatusColor: (status: string) => string;
  getStatusText: (status: string) => string;
}) => {
  const { user } = useAuth();
  const [showVideoCall, setShowVideoCall] = useState(false);
  
  const canStartVideoCall = appointment.status === "confirmed" && appointment.payment_status === "paid";

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <p className="font-semibold">
                  {format(parseISO(appointment.appointment_date), "dd MMMM yyyy", { locale: tr })}
                </p>
                <Badge className={`${getStatusColor(appointment.status || '')} text-white`}>
                  {getStatusText(appointment.status || '')}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {appointment.start_time?.slice(0, 5)} - {appointment.end_time?.slice(0, 5)} • {appointment.consultation_type === "online" ? "Online" : "Yüz yüze"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {canStartVideoCall && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setShowVideoCall(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Video className="h-4 w-4 mr-2" />
                  Video Görüşme
                </Button>
              )}
              <div className="text-right">
                <p className="font-semibold text-primary">
                  {Number(appointment.grand_total ?? appointment.lawyer_net_amount).toLocaleString("tr-TR")}₺
                </p>
                <Badge variant={appointment.payment_status === "paid" ? "default" : "secondary"}>
                  {appointment.payment_status === "paid" ? "Ödendi" : "Bekliyor"}
                </Badge>
              </div>
            </div>
          </div>
          {appointment.notes && (
            <p className="text-sm text-muted-foreground mt-2 p-2 bg-muted rounded">
              {appointment.notes}
            </p>
          )}
        </CardContent>
      </Card>

      {showVideoCall && user && (
        <VideoCallModal
          isOpen={showVideoCall}
          onClose={() => setShowVideoCall(false)}
          appointmentId={appointment.id}
          lawyerId={lawyerId}
          clientId={client.id}
          displayName={user.user_metadata?.name || "Avukat"}
          userRole="lawyer"
          appointmentDate={appointment.appointment_date}
        />
      )}
    </>
  );
};

type DetailTab =
  | "workflow"
  | "case-info"
  | "case-files"
  | "appointments"
  | "messages"
  | "documents"
  | "notes";

export const ClientDetailPanel = ({ clientId, lawyerId, onBack }: ClientDetailPanelProps) => {
  const { user } = useAuth();
  const [client, setClient] = useState<ClientInfo | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [documents, setDocuments] = useState<SharedDocument[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingNote, setSavingNote] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("workflow");

  useEffect(() => {
    fetchClientData();
  }, [clientId, lawyerId]);

  const fetchClientData = async () => {
    setLoading(true);
    try {
      // Fetch client info
      const { data: clientData, error: clientError } = await supabase
        .from("clients")
        .select("id, name, email, phone")
        .eq("id", clientId)
        .single();

      if (clientError) throw clientError;
      setClient(clientData);

      // Fetch appointments
      const { data: appointmentData, error: appointmentError } = await supabase
        .from("appointments")
        .select("*")
        .eq("client_id", clientId)
        .eq("lawyer_id", lawyerId)
        .order("appointment_date", { ascending: false });

      if (appointmentError) throw appointmentError;
      setAppointments(appointmentData || []);

      // Fetch all shared documents for this client's appointments
      if (appointmentData && appointmentData.length > 0) {
        const appointmentIds = appointmentData.map((a) => a.id);
        const { data: docData, error: docError } = await supabase
          .from("shared_documents")
          .select("*")
          .in("appointment_id", appointmentIds)
          .order("created_at", { ascending: false });

        if (!docError) {
          setDocuments(docData || []);
        }
      }

      // Fetch notes
      const { data: noteData, error: noteError } = await supabase
        .from("lawyer_client_notes")
        .select("*")
        .eq("lawyer_id", lawyerId)
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (!noteError) {
        setNotes(noteData || []);
      }
    } catch (error) {
      console.error("Error fetching client data:", error);
      toast.error("Müvekkil bilgileri yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const saveNote = async () => {
    if (!newNote.trim()) return;

    setSavingNote(true);
    try {
      const { data, error } = await supabase
        .from("lawyer_client_notes")
        .insert({
          lawyer_id: lawyerId,
          client_id: clientId,
          content: newNote.trim(),
        })
        .select()
        .single();

      if (error) throw error;

      setNotes((prev) => [data, ...prev]);
      setNewNote("");
      toast.success("Not kaydedildi");
    } catch (error) {
      console.error("Error saving note:", error);
      toast.error("Not kaydedilemedi");
    } finally {
      setSavingNote(false);
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const { error } = await supabase
        .from("lawyer_client_notes")
        .delete()
        .eq("id", noteId);

      if (error) throw error;

      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      toast.success("Not silindi");
    } catch (error) {
      console.error("Error deleting note:", error);
      toast.error("Not silinemedi");
    }
  };

  const downloadDocument = async (doc: SharedDocument) => {
    try {
      const { data, error } = await supabase.storage
        .from("shared-documents")
        .download(doc.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading document:", error);
      toast.error("Dosya indirilemedi");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-charcoal";
      case "confirmed": return "bg-bordo";
      case "completed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Bekliyor";
      case "confirmed": return "Onaylandı";
      case "completed": return "Tamamlandı";
      case "cancelled": return "İptal";
      default: return "Bilinmiyor";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Müvekkil bulunamadı</p>
        <Button variant="outline" onClick={onBack} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Geri Dön
        </Button>
      </div>
    );
  }

  // Compute summary metrics for the sticky header card
  const totalPaid = appointments
    .filter((a) => a.payment_status === "paid")
    .reduce((sum, a) => sum + Number(a.grand_total ?? a.lawyer_net_amount ?? 0), 0);
  const lastAppointment = appointments[0]?.appointment_date;
  const activeAppointmentForMessages = appointments.find(
    (apt) => apt.status === "confirmed" && apt.payment_status === "paid"
  );

  const navItems = [
    { value: "workflow", label: "Genel Bakış", icon: <Scale className="h-4 w-4" /> },
    { value: "case-info", label: "Davalar", icon: <FileText className="h-4 w-4" />, badge: appointments.length || undefined },
    { value: "case-files", label: "Dosyalar", icon: <FolderOpen className="h-4 w-4" /> },
    { value: "appointments", label: "Seanslar", icon: <Calendar className="h-4 w-4" />, badge: appointments.length || undefined },
    { value: "messages", label: "Mesajlar", icon: <MessageSquare className="h-4 w-4" /> },
    { value: "documents", label: "Belgeler", icon: <FileText className="h-4 w-4" />, badge: documents.length || undefined },
    { value: "notes", label: "Notlar", icon: <StickyNote className="h-4 w-4" />, badge: notes.length || undefined },
  ];

  return (
    <div className="space-y-4">
      {/* ===== Sticky summary header (Müvekkil 360) ===== */}
      <div className="sticky top-16 z-20 -mx-2 sm:-mx-4 px-2 sm:px-4 py-3 bg-background/85 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack} aria-label="Geri">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Avatar className="h-12 w-12 sm:h-14 sm:w-14 ring-2 ring-primary/20 flex-shrink-0">
            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${client.name}`} />
            <AvatarFallback>
              {client.name.split(" ").map((n) => n[0]).join("").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-semibold leading-tight truncate">{client.name}</h2>
            <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-muted-foreground flex-wrap mt-0.5">
              <span className="flex items-center gap-1 min-w-0">
                <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                <span className="truncate max-w-[160px]">{client.email}</span>
                <CopyButton value={client.email} tooltipText="E-posta kopyala" />
              </span>
              {client.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                  {client.phone}
                  <CopyButton value={client.phone} tooltipText="Telefon kopyala" />
                </span>
              )}
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 flex-shrink-0">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Toplam Ödeme</p>
              <p className="text-sm font-bold text-primary">{totalPaid.toLocaleString("tr-TR")}₺</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Randevu</p>
              <p className="text-sm font-bold">{appointments.length}</p>
            </div>
            {lastAppointment && (
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Son Seans</p>
                <p className="text-xs font-medium">{format(parseISO(lastAppointment), "dd MMM", { locale: tr })}</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick action bar */}
        <div className="mt-3">
          <QuickActionBar
            actions={[
              {
                key: "msg",
                label: "Mesaj",
                icon: <MessageSquare className="h-4 w-4" />,
                onClick: () => setActiveTab("messages"),
                variant: activeAppointmentForMessages ? "primary" : "default",
                disabled: !activeAppointmentForMessages,
              },
              { key: "files", label: "Dosya", icon: <Upload className="h-4 w-4" />, onClick: () => setActiveTab("case-files") },
              { key: "note", label: "Not", icon: <StickyNote className="h-4 w-4" />, onClick: () => setActiveTab("notes") },
              { key: "appt", label: "Randevu", icon: <CalendarPlus className="h-4 w-4" />, onClick: () => setActiveTab("appointments") },
              { key: "tl", label: "Zaman Çizelgesi", icon: <History className="h-4 w-4" />, onClick: () => setActiveTab("workflow") },
            ]}
          />
        </div>

        {/* Segmented nav (replaces nested TabsList) */}
        <div className="mt-2">
          <SegmentedNav
            id="client-detail"
            items={navItems}
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as DetailTab)}
          />
        </div>
      </div>

      {/* ===== Animated section content ===== */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="mt-4"
        >
          {activeTab === "workflow" && (
            <CaseWorkflowList
              appointments={appointments.map(apt => ({ ...apt, clients: { name: client.name } }))}
              userType="lawyer"
            />
          )}

        {/* Workflow Timeline Tab */}
        <TabsContent value="workflow" className="mt-6">
          <CaseWorkflowList 
            appointments={appointments.map(apt => ({
              ...apt,
              clients: { name: client.name }
            }))} 
            userType="lawyer" 
          />
        </TabsContent>

        {/* Case Info Tab */}
        <TabsContent value="case-info" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5" />
                Dava Bilgileri
              </CardTitle>
              <CardDescription>
                Müvekkilinize ait dava ve taraf bilgileri
              </CardDescription>
            </CardHeader>
            <CardContent>
              {appointments.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Bu müvekkilinizle henüz randevunuz bulunmamaktadır
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {appointments.map((apt) => (
                    <Card key={apt.id} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="font-semibold text-lg">
                              {format(parseISO(apt.appointment_date), "dd MMMM yyyy", { locale: tr })}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {apt.consultation_type === "online" ? "Online Görüşme" : "Yüz yüze Görüşme"}
                            </p>
                          </div>
                          <Badge className={`${getStatusColor(apt.status || '')} text-white`}>
                            {getStatusText(apt.status || '')}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Müvekkil</p>
                            <p className="font-medium">{client.name}</p>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">İletişim</p>
                            <div className="flex items-center gap-1 text-sm">
                              {client.email}
                              <CopyButton value={client.email} tooltipText="E-postayı kopyala" />
                            </div>
                            {client.phone && (
                              <div className="flex items-center gap-1 text-sm">
                                {client.phone}
                                <CopyButton value={client.phone} tooltipText="Telefonu kopyala" />
                              </div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Ücret</p>
                            <p className="font-semibold text-primary">{Number(apt.grand_total ?? apt.lawyer_net_amount).toLocaleString("tr-TR")}₺</p>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Ödeme Durumu</p>
                            <Badge variant={apt.payment_status === "paid" ? "default" : "secondary"}>
                              {apt.payment_status === "paid" ? "Ödendi" : "Bekliyor"}
                            </Badge>
                          </div>
                          {apt.workflow_status && (
                            <div className="col-span-2 space-y-2">
                              <p className="text-sm font-medium text-muted-foreground">İş Akışı Durumu</p>
                              <Badge variant="outline">{apt.workflow_status}</Badge>
                            </div>
                          )}
                          {apt.notes && (
                            <div className="col-span-2 space-y-2">
                              <p className="text-sm font-medium text-muted-foreground">Notlar</p>
                              <p className="text-sm bg-muted p-3 rounded-md">{apt.notes}</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Case Files Tab */}
        <TabsContent value="case-files" className="mt-6">
          <CaseFilesList
            lawyerId={lawyerId}
            clientId={clientId}
            clientName={client.name}
          />
        </TabsContent>

        {/* Appointments Tab */}
        <TabsContent value="appointments" className="mt-6">
          <div className="space-y-4">
            {appointments.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Bu müvekkilinizle henüz randevunuz bulunmamaktadır
                  </p>
                </CardContent>
              </Card>
            ) : (
              appointments.map((apt) => (
                <AppointmentCard 
                  key={apt.id} 
                  appointment={apt} 
                  client={client}
                  lawyerId={lawyerId}
                  getStatusColor={getStatusColor}
                  getStatusText={getStatusText}
                />
              ))
            )}
          </div>
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="mt-6">
          {(() => {
            // En son onaylanmış ve ödenmiş randevuyu bul
            const activeAppointment = appointments.find(
              (apt) => apt.status === "confirmed" && apt.payment_status === "paid"
            );
            
            if (!activeAppointment) {
              return (
                <Card>
                  <CardContent className="py-8 text-center">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      {appointments.length === 0
                        ? "Mesajlaşma için önce bir randevu gereklidir"
                        : "Mesajlaşma için onaylanmış ve ödenmiş bir randevu gereklidir"}
                    </p>
                  </CardContent>
                </Card>
              );
            }
            
            return <SecureMessaging appointmentId={activeAppointment.id} />;
          })()}
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Paylaşılan Belgeler</CardTitle>
              <CardDescription>
                Bu müvekkilinizle paylaşılan tüm belgeler
              </CardDescription>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Henüz paylaşılan belge bulunmamaktadır
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium truncate max-w-[300px]">
                            {doc.file_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(doc.file_size)} •{" "}
                            {format(new Date(doc.created_at), "dd MMM yyyy HH:mm", { locale: tr })}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => downloadDocument(doc)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes" className="mt-6">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Yeni Not Ekle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Textarea
                    placeholder="Müvekkiliniz hakkında not yazın..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={4}
                  />
                  <Button onClick={saveNote} disabled={!newNote.trim() || savingNote}>
                    <Save className="h-4 w-4 mr-2" />
                    {savingNote ? "Kaydediliyor..." : "Kaydet"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notlar</CardTitle>
                <CardDescription>
                  Bu müvekkiliniz hakkındaki notlarınız
                </CardDescription>
              </CardHeader>
              <CardContent>
                {notes.length === 0 ? (
                  <div className="text-center py-8">
                    <StickyNote className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Henüz not eklenmemiş
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {notes.map((note) => (
                        <div
                          key={note.id}
                          className="p-4 bg-muted rounded-lg group"
                        >
                          <div className="flex justify-between items-start">
                            <p className="text-sm whitespace-pre-wrap flex-1">
                              {note.content}
                            </p>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => deleteNote(note.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            {format(new Date(note.created_at), "dd MMM yyyy HH:mm", { locale: tr })}
                          </p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClientDetailPanel;

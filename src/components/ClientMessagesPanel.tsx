import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  MessageSquare,
  FileText,
  Calendar,
  Video,
  Lock,
  ChevronRight,
  Briefcase,
  Scale,
  Clock,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { useTestMode, MOCK_CLIENT_APPOINTMENTS } from "@/contexts/TestModeContext";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import { SecureMessaging } from "./SecureMessaging";
import { DemoSecureMessaging } from "./DemoSecureMessaging";
import { VideoCallModal } from "./VideoCallModal";
import {
  MessagesSortFilterBar,
  applyMessageSortAndFilter,
  type SortKey,
  type FilterChip,
} from "./messages/MessagesSortFilterBar";

interface Appointment {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  payment_status: string;
  consultation_type: string;
  lawyer_id: string;
  client_id: string;
  meet_link: string | null;
  specialization?: string;
  case_subject?: string;
  lawyers: {
    id: string;
    name: string;
    specialization: string;
    profile_image: string | null;
  } | null;
}

interface ClientMessagesPanelProps {
  clientId: string;
  clientName: string;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

// Demo mod için 3 zengin mock konuşma
const DEMO_CONVERSATIONS: Appointment[] = [
  {
    id: "demo-1", appointment_date: new Date().toISOString(), start_time: "14:00:00", end_time: "15:00:00",
    status: "confirmed", payment_status: "paid", consultation_type: "online",
    lawyer_id: "demo-l-1", client_id: "test-client-1", meet_link: null,
    specialization: "Aile Hukuku", case_subject: "Anlaşmalı Boşanma",
    lawyers: { id: "demo-l-1", name: "Selin Yılmaz", specialization: "Aile Hukuku", profile_image: null },
  },
  {
    id: "demo-2", appointment_date: new Date(Date.now() - 86400000).toISOString(), start_time: "10:30:00", end_time: "11:30:00",
    status: "confirmed", payment_status: "paid", consultation_type: "office",
    lawyer_id: "demo-l-2", client_id: "test-client-1", meet_link: null,
    specialization: "İş Hukuku", case_subject: "Kıdem Tazminatı",
    lawyers: { id: "demo-l-2", name: "Burak Demir", specialization: "İş Hukuku", profile_image: null },
  },
  {
    id: "demo-3", appointment_date: new Date(Date.now() - 3 * 86400000).toISOString(), start_time: "16:00:00", end_time: "17:00:00",
    status: "completed", payment_status: "completed", consultation_type: "online",
    lawyer_id: "demo-l-3", client_id: "test-client-1", meet_link: null,
    specialization: "Ticaret Hukuku", case_subject: "Sözleşme İncelemesi",
    lawyers: { id: "demo-l-3", name: "Ayşe Kaya", specialization: "Ticaret Hukuku", profile_image: null },
  },
];

export const ClientMessagesPanel = ({ clientId, clientName }: ClientMessagesPanelProps) => {
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [showLocked, setShowLocked] = useState(false);
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [filters, setFilters] = useState<Set<FilterChip>>(new Set());

  const toggleFilter = (chip: FilterChip) => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(chip)) next.delete(chip); else next.add(chip);
      return next;
    });
  };

  useEffect(() => {
    if (isTestMode) {
      setAppointments(DEMO_CONVERSATIONS);
      setLoading(false);
      return;
    }
    fetchAppointments();
  }, [clientId, isTestMode]);

  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select(`*, lawyers (id, name, specialization, profile_image)`)
        .eq("client_id", clientId)
        .order("appointment_date", { ascending: false });

      if (error) throw error;
      setAppointments((data || []) as any);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      toast.error("Randevular yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  // Aligned with lawyer-side: mesajlaşma randevu onaylandıktan ve depozito alındıktan sonra açılır
  const canMessage = (a: Appointment) =>
    a.status === "confirmed" ||
    a.status === "completed" ||
    a.payment_status === "deposit_paid" ||
    a.payment_status === "paid" ||
    a.payment_status === "completed";

  const canStartVideoCall = (a: Appointment) =>
    canMessage(a) && a.consultation_type === "online" && a.status !== "cancelled";

  const statusConfig = (s: string) =>
    (
      {
        pending: {
          color: "bg-charcoal/10 text-charcoal border-charcoal/30",
          label: "Bekliyor",
        },
        confirmed: {
          color: "bg-bordo/10 text-bordo border-bordo/30",
          label: "Onaylandı",
        },
        completed: {
          color:
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
          label: "Tamamlandı",
        },
        cancelled: {
          color: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30",
          label: "İptal",
        },
      } as Record<string, { color: string; label: string }>
    )[s] || { color: "bg-muted text-muted-foreground border-border", label: s };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (selected) {
    const lawyerName = selected.lawyers?.name || "Avukat";
    const spec =
      [selected.specialization || selected.lawyers?.specialization, selected.case_subject]
        .filter(Boolean)
        .join(" · ") || "Avukat";
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setSelected(null)}>
            ← Geri
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11 ring-1 ring-border">
                <AvatarImage src={selected.lawyers?.profile_image || undefined} />
                <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-sm">
                  {getInitials(lawyerName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold">Av. {lawyerName}</h3>
                  <Badge
                    variant="outline"
                    className="text-[10px] h-5 border-border text-muted-foreground"
                  >
                    Avukat
                  </Badge>
                  {isTestMode && (
                    <Badge
                      variant="outline"
                      className="text-[10px] h-5 border-charcoal/40 text-charcoal"
                    >
                      DEMO
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {selected.specialization || selected.lawyers?.specialization} ·{" "}
                  {format(parseISO(selected.appointment_date), "dd MMMM yyyy", { locale: tr })}
                </p>
              </div>
            </div>
          </div>
          {canStartVideoCall(selected) && !isTestMode && (
            <Button
              onClick={() => setShowVideoCall(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Video className="h-4 w-4 mr-2" />
              Video Görüşme
            </Button>
          )}
        </div>

        {isTestMode ? (
          <DemoSecureMessaging
            lawyerName={lawyerName}
            lawyerImage={selected.lawyers?.profile_image}
            specialization={spec}
            counterpartyRole="Avukat"
          />
        ) : (
          <SecureMessaging appointmentId={selected.id} />
        )}

        {showVideoCall && selected.lawyers && (
          <VideoCallModal
            isOpen={showVideoCall}
            onClose={() => setShowVideoCall(false)}
            appointmentId={selected.id}
            lawyerId={selected.lawyer_id}
            clientId={clientId}
            displayName={clientName}
            userRole="client"
            appointmentDate={selected.appointment_date}
          />
        )}
      </div>
    );
  }

  // Aktif (mesajlaşılabilir) ve kilitli ayrımı
  const activeAppts = appointments.filter((a) => canMessage(a));
  const lockedAppts = appointments.filter((a) => !canMessage(a));
  const visibleAppts = showLocked ? appointments : activeAppts;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold">Mesajlar & Belgeler</h2>
          <p className="text-muted-foreground text-sm">
            Avukatlarınızla güvenli mesajlaşma ve belge paylaşımı
          </p>
        </div>
        {lockedAppts.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowLocked((v) => !v)}
            className="text-xs gap-1.5 text-muted-foreground"
          >
            {showLocked ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showLocked
              ? "Kilitli olanları gizle"
              : `${lockedAppts.length} kilitli görüşmeyi göster`}
          </Button>
        )}
      </div>

      {visibleAppts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              {appointments.length === 0
                ? "Henüz randevunuz bulunmamaktadır."
                : "Aktif mesajlaşma kanalı yok."}
              <br />
              {appointments.length === 0
                ? "Mesajlaşmak için önce bir avukat ile randevu almanız gerekmektedir."
                : "Onay/ödeme tamamlanan randevularınızda mesajlaşma açılır."}
            </p>
          </CardContent>
        </Card>
      ) : (() => {
        const enriched = visibleAppts.map((a) => ({
          ...a,
          _name: a.lawyers?.name || "Avukat",
          _unread: (a as any).unread_count ?? 0,
          _hasFiles: ((a as any).attachment_count ?? 0) > 0,
          _isActive: a.status === "confirmed" || a.payment_status === "deposit_paid" || a.payment_status === "paid" || a.payment_status === "completed",
        }));
        const visible = applyMessageSortAndFilter(enriched, sort, filters);
        return (
          <div className="space-y-3">
            <MessagesSortFilterBar
              sort={sort}
              onSortChange={setSort}
              filters={filters}
              onToggleFilter={toggleFilter}
              onClearFilters={() => setFilters(new Set())}
              totalCount={visibleAppts.length}
              visibleCount={visible.length}
            />
            <div className="grid gap-3">
              {visible.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-muted-foreground">
                    Filtrelere uyan görüşme yok.
                  </CardContent>
                </Card>
              )}
              {visible.map((apt) => {
            const name = apt.lawyers?.name || "Avukat";
            const enabled = canMessage(apt);
            const sc = statusConfig(apt.status);
            const spec = apt.specialization || apt.lawyers?.specialization;
            return (
              <Card
                key={apt.id}
                className={`group relative overflow-hidden border-border/60 bg-card/70 backdrop-blur-sm transition-all duration-200 ${
                  enabled
                    ? "cursor-pointer hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5"
                    : "opacity-60"
                }`}
                onClick={() => enabled && setSelected(apt)}
              >
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-primary/40 via-primary/10 to-transparent opacity-70" />

                <CardContent className="p-4 pl-5">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12 ring-1 ring-border flex-shrink-0">
                      <AvatarImage src={apt.lawyers?.profile_image || undefined} />
                      <AvatarFallback className="bg-muted text-muted-foreground font-semibold text-sm tracking-wide">
                        {getInitials(name)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold truncate text-foreground">Av. {name}</h3>
                        <Badge
                          variant="outline"
                          className="text-[10px] h-4 px-1.5 border-border/60 text-muted-foreground font-normal"
                        >
                          Avukat
                        </Badge>
                        {isTestMode && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-4 px-1.5 border-charcoal/40 text-charcoal font-normal"
                          >
                            DEMO
                          </Badge>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        {spec && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] h-5 px-2 font-medium gap-1 bg-secondary/60"
                          >
                            <Scale className="h-2.5 w-2.5" />
                            {spec}
                          </Badge>
                        )}
                        {apt.case_subject && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 px-2 font-normal gap-1 border-border/60"
                          >
                            <Briefcase className="h-2.5 w-2.5" />
                            {apt.case_subject}
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(parseISO(apt.appointment_date), "dd MMM yyyy", { locale: tr })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {apt.start_time?.slice(0, 5)} – {apt.end_time?.slice(0, 5)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge variant="outline" className={`${sc.color} text-[10px] h-5`}>
                        {sc.label}
                      </Badge>
                      {!enabled ? (
                        <div className="flex items-center gap-1 text-muted-foreground text-xs">
                          <Lock className="h-3 w-3" />
                          {apt.status === "cancelled" ? "İptal edildi" : "Onay bekleniyor"}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="hidden md:flex items-center gap-1 text-[10px] text-muted-foreground">
                            <MessageSquare className="h-3 w-3" /> Mesaj
                          </span>
                          <span className="hidden md:flex items-center gap-1 text-[10px] text-muted-foreground">
                            <FileText className="h-3 w-3" /> Belge
                          </span>
                          {apt.consultation_type === "online" && (
                            <span className="hidden md:flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                              <Video className="h-3 w-3" /> Video
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default ClientMessagesPanel;

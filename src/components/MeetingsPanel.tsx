import { useState, useEffect, useCallback } from "react";
import { useCaseRealtime } from "@/hooks/useCaseRealtime";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, Video, Clock, Calendar, ArrowRight, VideoOff, AlertCircle, FileText, CreditCard, CheckCircle, XCircle, User } from "lucide-react";
import { format, parseISO, differenceInMinutes, isAfter, isBefore, addDays } from "date-fns";
import { tr } from "date-fns/locale";

interface Meeting {
  id: string;
  appointment_id: string | null;
  lawyer_id: string;
  client_id: string;
  meeting_type: string;
  room_id: string;
  join_url: string;
  start_at: string;
  open_at: string;
  status: string;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
  other_name?: string;
}

interface Appointment {
  id: string;
  lawyer_id: string;
  client_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string | null;
  workflow_status: string | null;
  consultation_type: string;
  price: number;
  other_name?: string;
  hasMeeting?: boolean;
}

interface MeetingsPanelProps {
  userRole: "lawyer" | "client";
  userId: string;
  displayName: string;
  demoMeetings?: Meeting[];
  demoAppointments?: Appointment[];
  isDemo?: boolean;
}

const WORKFLOW_LABELS: Record<string, { label: string; color: string; icon: React.ReactNode; action: string }> = {
  deposit_pending: { label: "Depozito Bekleniyor", color: "bg-amber-500/10 text-amber-700 border-amber-300", icon: <CreditCard className="h-3.5 w-3.5" />, action: "Müvekkil depozito ödemeli" },
  awaiting_lawyer_response: { label: "Avukat Yanıtı Bekleniyor", color: "bg-blue-500/10 text-blue-700 border-blue-300", icon: <Clock className="h-3.5 w-3.5" />, action: "Avukat kabul/red yapmalı" },
  awaiting_payment_plan: { label: "Ödeme Planı Bekleniyor", color: "bg-purple-500/10 text-purple-700 border-purple-300", icon: <FileText className="h-3.5 w-3.5" />, action: "Avukat ödeme planı oluşturmalı" },
  awaiting_payment_plan_acceptance: { label: "Plan Onayı Bekleniyor", color: "bg-indigo-500/10 text-indigo-700 border-indigo-300", icon: <CheckCircle className="h-3.5 w-3.5" />, action: "Müvekkil ödeme planını onaylamalı" },
  awaiting_remaining_payment: { label: "Kalan Ödeme Bekleniyor", color: "bg-orange-500/10 text-orange-700 border-orange-300", icon: <CreditCard className="h-3.5 w-3.5" />, action: "Müvekkil kalan ödemeyi yapmalı" },
  awaiting_documents: { label: "Belge Yükleme Bekleniyor", color: "bg-cyan-500/10 text-cyan-700 border-cyan-300", icon: <FileText className="h-3.5 w-3.5" />, action: "Avukat UYAP belgelerini yüklemeli" },
  admin_review: { label: "Admin Onayı Bekleniyor", color: "bg-gray-500/10 text-gray-700 border-gray-300", icon: <AlertCircle className="h-3.5 w-3.5" />, action: "Admin belgeleri incelemeli" },
  completed: { label: "Tamamlandı", color: "bg-green-500/10 text-green-700 border-green-300", icon: <CheckCircle className="h-3.5 w-3.5" />, action: "" },
  cancelled: { label: "İptal Edildi", color: "bg-red-500/10 text-red-700 border-red-300", icon: <XCircle className="h-3.5 w-3.5" />, action: "" },
};

export const MeetingsPanel = ({ userRole, userId, displayName, demoMeetings, demoAppointments, isDemo }: MeetingsPanelProps) => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(!isDemo);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const column = userRole === "lawyer" ? "lawyer_id" : "client_id";
      const otherColumn = userRole === "lawyer" ? "client_id" : "lawyer_id";

      // Fetch meetings and appointments in parallel
      const [meetingsRes, appointmentsRes] = await Promise.all([
        supabase
          .from("meetings")
          .select("*")
          .eq(column, userId)
          .order("start_at", { ascending: false })
          .limit(50),
        supabase
          .from("appointments")
          .select("id, lawyer_id, client_id, appointment_date, start_time, end_time, status, workflow_status, consultation_type, price")
          .eq(column, userId)
          .in("status", ["pending", "confirmed", "completed"])
          .order("appointment_date", { ascending: false })
          .limit(50),
      ]);

      if (meetingsRes.error) throw meetingsRes.error;
      if (appointmentsRes.error) throw appointmentsRes.error;

      const allMeetings = meetingsRes.data || [];
      const allAppointments = appointmentsRes.data || [];

      // Collect all other-party IDs
      const meetingOtherIds = allMeetings.map((m: any) => m[otherColumn]);
      const appointmentOtherIds = allAppointments.map((a: any) => a[otherColumn]);
      const allOtherIds = [...new Set([...meetingOtherIds, ...appointmentOtherIds])];

      let namesMap: Record<string, string> = {};
      if (allOtherIds.length > 0) {
        if (userRole === "lawyer") {
          const { data: clients } = await supabase.from("clients").select("id, name").in("id", allOtherIds);
          clients?.forEach(c => { namesMap[c.id] = c.name; });
        } else {
          const { data: lawyers } = await supabase.from("lawyers").select("id, name").in("id", allOtherIds);
          lawyers?.forEach(l => { namesMap[l.id] = l.name; });
        }
      }

      // Enrich meetings
      const enrichedMeetings = allMeetings.map((m: any) => ({
        ...m,
        other_name: namesMap[m[otherColumn]] || "Bilinmiyor",
      }));

      // Enrich appointments & mark which ones have meetings
      const meetingAppointmentIds = new Set(allMeetings.map((m: any) => m.appointment_id).filter(Boolean));
      const enrichedAppointments = allAppointments.map((a: any) => ({
        ...a,
        other_name: namesMap[a[otherColumn]] || "Bilinmiyor",
        hasMeeting: meetingAppointmentIds.has(a.id),
      }));

      setMeetings(enrichedMeetings);
      setAppointments(enrichedAppointments);
    } catch (err) {
      console.error("Failed to fetch meetings data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userId, userRole]);

  useEffect(() => {
    if (isDemo && demoMeetings && demoAppointments) {
      setMeetings(demoMeetings);
      setAppointments(demoAppointments);
      setIsLoading(false);
      return;
    }
    if (isDemo) {
      // Demo mode but no data provided - show empty
      setMeetings([]);
      setAppointments([]);
      setIsLoading(false);
      return;
    }
    if (userId) fetchData();
  }, [userId, fetchData, isDemo, demoMeetings, demoAppointments]);

  // Realtime: appointments changes
  useCaseRealtime({
    table: "appointments",
    filter: userRole === "lawyer" ? `lawyer_id=eq.${userId}` : `client_id=eq.${userId}`,
    onChange: fetchData,
    enabled: !!userId,
  });

  const handleJoinMeeting = (meeting: Meeting) => {
    const params = new URLSearchParams({
      appointmentId: meeting.appointment_id || meeting.id,
      lawyerId: meeting.lawyer_id,
      clientId: meeting.client_id,
      role: userRole,
      name: displayName,
      date: format(parseISO(meeting.start_at), "yyyy-MM-dd"),
      time: format(parseISO(meeting.start_at), "HH:mm"),
    });
    navigate(`/gorusme?${params.toString()}`);
  };

  const canJoin = (meeting: Meeting) => {
    if (meeting.status === "ended") return false;
    return new Date() >= parseISO(meeting.open_at);
  };

  const getStatusBadge = (meeting: Meeting) => {
    if (meeting.status === "ended") return <Badge variant="secondary">Tamamlandı</Badge>;
    if (meeting.status === "active") return <Badge className="bg-primary text-primary-foreground animate-pulse">Aktif</Badge>;
    if (canJoin(meeting)) return <Badge className="bg-primary/80 text-primary-foreground">Katılıma Açık</Badge>;
    const mins = differenceInMinutes(parseISO(meeting.open_at), new Date());
    if (mins <= 30) return <Badge variant="outline" className="border-primary text-primary">{mins} dk sonra</Badge>;
    return <Badge variant="outline">Planlandı</Badge>;
  };

  const meetingTypeLabel = (type: string) => {
    const map: Record<string, string> = { danismanlik: "Danışmanlık", dava: "Dava Görüşmesi", arabuluculuk: "Arabuluculuk", diger: "Diğer" };
    return map[type] || type;
  };

  // Upcoming appointments needing attention (not cancelled, not completed)
  const activeAppointments = appointments.filter(a => a.status !== "completed" && a.workflow_status !== "cancelled" && a.workflow_status !== "completed");
  const upcomingMeetings = meetings.filter(m => m.status !== "ended");
  const pastMeetings = meetings.filter(m => m.status === "ended");

  // Calendar data: next 30 days
  const calendarDates: { date: Date; appointments: Appointment[]; meetings: Meeting[] }[] = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = addDays(today, i);
    const dateStr = format(d, "yyyy-MM-dd");
    const dayAppointments = appointments.filter(a => a.appointment_date === dateStr && a.workflow_status !== "cancelled");
    const dayMeetings = meetings.filter(m => format(parseISO(m.start_at), "yyyy-MM-dd") === dateStr && m.status !== "ended");
    if (dayAppointments.length > 0 || dayMeetings.length > 0) {
      calendarDates.push({ date: d, appointments: dayAppointments, meetings: dayMeetings });
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mini Calendar - Upcoming dates */}
      {calendarDates.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="pb-3 bg-primary/5 border-b border-border/50">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-5 w-5 text-primary" />
              Yaklaşan Takvim
            </CardTitle>
            <CardDescription>Önümüzdeki 14 günde planlanmış etkinlikleriniz</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {calendarDates.map(({ date, appointments: dayApps, meetings: dayMeets }) => {
                const isToday = format(date, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");
                return (
                  <div key={date.toISOString()} className={`flex-shrink-0 w-24 rounded-xl border-2 p-3 text-center transition-all ${isToday ? "border-primary bg-primary/5 shadow-md" : "hover:border-primary/30 hover:bg-accent/30"}`}>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{format(date, "EEEE", { locale: tr })}</p>
                    <p className={`text-2xl font-bold mt-0.5 ${isToday ? "text-primary" : ""}`}>{format(date, "d")}</p>
                    <p className="text-xs text-muted-foreground mb-2">{format(date, "MMM", { locale: tr })}</p>
                    {dayMeets.length > 0 && (
                      <Badge className="bg-primary/10 text-primary text-[10px] px-1.5">{dayMeets.length} görüşme</Badge>
                    )}
                    {dayApps.length > 0 && dayMeets.length === 0 && (
                      <Badge variant="outline" className="text-[10px] px-1.5">{dayApps.length} randevu</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workflow Status - Active appointments requiring action */}
      {activeAppointments.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="pb-3 bg-accent/30 border-b border-border/50">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-5 w-5 text-primary" />
              İş Akışı Durumu
              <Badge variant="outline" className="ml-auto text-xs">{activeAppointments.length} aktif</Badge>
            </CardTitle>
            <CardDescription>Randevularınızın mevcut durumu ve yapmanız gerekenler</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-3">
              {activeAppointments.map(apt => {
                const wf = WORKFLOW_LABELS[apt.workflow_status || ""] || { label: apt.workflow_status || "Bilinmiyor", color: "bg-muted text-muted-foreground", icon: <Clock className="h-3.5 w-3.5" />, action: "" };
                const isMyAction = (
                  (userRole === "lawyer" && ["awaiting_lawyer_response", "awaiting_payment_plan", "awaiting_documents"].includes(apt.workflow_status || "")) ||
                  (userRole === "client" && ["deposit_pending", "awaiting_payment_plan_acceptance", "awaiting_remaining_payment"].includes(apt.workflow_status || ""))
                );
                return (
                  <div key={apt.id} className={`flex items-center justify-between p-3.5 rounded-xl border-2 transition-all ${isMyAction ? "border-primary/40 bg-primary/5 shadow-sm" : "border-border/50"}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-10 w-10 flex-shrink-0">
                        <AvatarFallback className={`text-xs font-semibold ${isMyAction ? "bg-primary/15 text-primary" : "bg-muted"}`}>
                          {apt.other_name?.replace(/\s*\(Demo\)/g, "").split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {apt.other_name?.replace(/\s*\(Demo\)/g, "")}
                          {isDemo && <span className="ml-1.5 text-[10px] font-medium text-amber-500">(Demo)</span>}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                          <span className="text-xs text-muted-foreground">
                            {format(parseISO(apt.appointment_date), "dd MMM", { locale: tr })} · {apt.start_time?.slice(0, 5)}
                          </span>
                          <Badge variant="outline" className={`text-[10px] ${wf.color}`}>
                            {wf.icon}
                            <span className="ml-1">{wf.label}</span>
                          </Badge>
                        </div>
                        {isMyAction && wf.action && (
                          <p className="text-xs text-primary font-semibold mt-1 flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            {wf.action}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Meetings - Cards */}
      <Card className="overflow-hidden">
        <CardHeader className="bg-primary/5 border-b border-border/50">
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            Görüntülü Görüşmeler
            {upcomingMeetings.length > 0 && (
              <Badge className="bg-primary text-primary-foreground ml-2">{upcomingMeetings.length}</Badge>
            )}
          </CardTitle>
          <CardDescription>
            {userRole === "lawyer" ? "Müvekkillerinizle görüntülü görüşme odaları" : "Avukatlarınızla görüntülü görüşme odaları"}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {upcomingMeetings.length === 0 ? (
            <div className="text-center py-10">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
                <VideoOff className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <p className="text-muted-foreground font-medium">Aktif görüntülü görüşmeniz bulunmuyor</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">Randevularınız onaylandığında görüşme linkleri burada görünecek.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingMeetings.map(meeting => (
                <Card key={meeting.id} className="border-2 hover:border-primary/40 transition-all hover:shadow-lg group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-11 w-11 ring-2 ring-primary/10">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                            {meeting.other_name?.replace(/\s*\(Demo\)/g, "").split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-sm">
                            {meeting.other_name?.replace(/\s*\(Demo\)/g, "")}
                            {isDemo && <span className="ml-1.5 text-[10px] font-medium text-amber-500">(Demo)</span>}
                          </p>
                          <p className="text-xs text-muted-foreground">{meetingTypeLabel(meeting.meeting_type)}</p>
                        </div>
                      </div>
                      {getStatusBadge(meeting)}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 p-2.5 rounded-lg bg-muted/30">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-primary/60" />
                        {format(parseISO(meeting.start_at), "dd MMM yyyy", { locale: tr })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-primary/60" />
                        {format(parseISO(meeting.start_at), "HH:mm")}
                      </span>
                    </div>

                    <Button className="w-full group-hover:shadow-md transition-all" size="lg" disabled={!canJoin(meeting)} onClick={() => handleJoinMeeting(meeting)}>
                      <Video className="h-4 w-4 mr-2" />
                      {canJoin(meeting) ? "Görüşmeye Katıl" : "Henüz Açılmadı"}
                      {canJoin(meeting) && <ArrowRight className="h-4 w-4 ml-2" />}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Past Meetings */}
      {pastMeetings.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border/50">
            <CardTitle className="flex items-center gap-2 text-muted-foreground text-base">
              <Clock className="h-5 w-5" />
              Geçmiş Görüşmeler
              <Badge variant="secondary" className="ml-auto">{pastMeetings.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-2">
              {pastMeetings.slice(0, 10).map(meeting => (
                <div key={meeting.id} className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-xs bg-muted">
                        {meeting.other_name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{meeting.other_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(parseISO(meeting.start_at), "dd MMM yyyy HH:mm", { locale: tr })}
                        {" · "}{meetingTypeLabel(meeting.meeting_type)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Tamamlandı
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MeetingsPanel;

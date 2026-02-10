import { useState, useEffect, useCallback } from "react";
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

export const MeetingsPanel = ({ userRole, userId, displayName }: MeetingsPanelProps) => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
    if (userId) fetchData();
  }, [userId, fetchData]);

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
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-5 w-5 text-primary" />
              Yaklaşan Takvim
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {calendarDates.map(({ date, appointments: dayApps, meetings: dayMeets }) => (
                <div key={date.toISOString()} className="flex-shrink-0 w-24 rounded-lg border p-3 text-center hover:border-primary/50 transition-colors">
                  <p className="text-xs text-muted-foreground">{format(date, "EEEE", { locale: tr })}</p>
                  <p className="text-lg font-bold">{format(date, "d")}</p>
                  <p className="text-xs text-muted-foreground mb-2">{format(date, "MMM", { locale: tr })}</p>
                  {dayMeets.length > 0 && (
                    <Badge className="bg-primary/10 text-primary text-[10px] px-1.5">{dayMeets.length} görüşme</Badge>
                  )}
                  {dayApps.length > 0 && dayMeets.length === 0 && (
                    <Badge variant="outline" className="text-[10px] px-1.5">{dayApps.length} randevu</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workflow Status - Active appointments requiring action */}
      {activeAppointments.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-5 w-5 text-primary" />
              İş Akışı Durumu
            </CardTitle>
            <CardDescription>Randevularınızın mevcut durumu ve yapmanız gerekenler</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeAppointments.map(apt => {
                const wf = WORKFLOW_LABELS[apt.workflow_status || ""] || { label: apt.workflow_status || "Bilinmiyor", color: "bg-muted text-muted-foreground", icon: <Clock className="h-3.5 w-3.5" />, action: "" };
                const isMyAction = (
                  (userRole === "lawyer" && ["awaiting_lawyer_response", "awaiting_payment_plan", "awaiting_documents"].includes(apt.workflow_status || "")) ||
                  (userRole === "client" && ["deposit_pending", "awaiting_payment_plan_acceptance", "awaiting_remaining_payment"].includes(apt.workflow_status || ""))
                );
                return (
                  <div key={apt.id} className={`flex items-center justify-between p-3 rounded-lg border ${isMyAction ? "border-primary/30 bg-primary/5" : ""}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-9 w-9 flex-shrink-0">
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                          {apt.other_name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{apt.other_name}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground">
                            {format(parseISO(apt.appointment_date), "dd MMM", { locale: tr })} · {apt.start_time?.slice(0, 5)}
                          </span>
                          <Badge variant="outline" className={`text-[10px] ${wf.color}`}>
                            {wf.icon}
                            <span className="ml-1">{wf.label}</span>
                          </Badge>
                        </div>
                        {isMyAction && wf.action && (
                          <p className="text-xs text-primary font-medium mt-0.5">⚡ {wf.action}</p>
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            {upcomingMeetings.length > 0 ? `Görüntülü Görüşmeler (${upcomingMeetings.length})` : "Görüntülü Görüşmeler"}
          </CardTitle>
          <CardDescription>
            {userRole === "lawyer" ? "Müvekkillerinizle görüntülü görüşme odaları" : "Avukatlarınızla görüntülü görüşme odaları"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingMeetings.length === 0 ? (
            <div className="text-center py-8">
              <VideoOff className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground">Aktif görüntülü görüşmeniz bulunmuyor.</p>
              <p className="text-xs text-muted-foreground mt-1">Randevularınız onaylandığında görüşme linkleri burada görünecek.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingMeetings.map(meeting => (
                <Card key={meeting.id} className="border-2 hover:border-primary/30 transition-all hover:shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                            {meeting.other_name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{meeting.other_name}</p>
                          <p className="text-xs text-muted-foreground">{meetingTypeLabel(meeting.meeting_type)}</p>
                        </div>
                      </div>
                      {getStatusBadge(meeting)}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {format(parseISO(meeting.start_at), "dd MMM yyyy", { locale: tr })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {format(parseISO(meeting.start_at), "HH:mm")}
                      </span>
                    </div>

                    <Button className="w-full" disabled={!canJoin(meeting)} onClick={() => handleJoinMeeting(meeting)}>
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
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground text-base">
              <Clock className="h-5 w-5" />
              Geçmiş Görüşmeler ({pastMeetings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pastMeetings.slice(0, 10).map(meeting => (
                <div key={meeting.id} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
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
                  <Badge variant="secondary">Tamamlandı</Badge>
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

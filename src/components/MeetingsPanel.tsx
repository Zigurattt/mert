import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Video, Clock, Calendar, ArrowRight, Phone, VideoOff } from "lucide-react";
import { format, parseISO, isPast, isFuture, differenceInMinutes } from "date-fns";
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
  // joined data
  other_name?: string;
}

interface MeetingsPanelProps {
  userRole: "lawyer" | "client";
  userId: string; // lawyer table id or client table id
  displayName: string;
}

export const MeetingsPanel = ({ userRole, userId, displayName }: MeetingsPanelProps) => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMeetings = useCallback(async () => {
    setIsLoading(true);
    try {
      const column = userRole === "lawyer" ? "lawyer_id" : "client_id";
      const otherColumn = userRole === "lawyer" ? "client_id" : "lawyer_id";

      const { data, error } = await supabase
        .from("meetings")
        .select("*")
        .eq(column, userId)
        .order("start_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      // Fetch other party names
      if (data && data.length > 0) {
        const otherIds = [...new Set(data.map((m: any) => m[otherColumn]))];
        
        let namesMap: Record<string, string> = {};

        if (userRole === "lawyer") {
          // Get client names
          const { data: clients } = await supabase
            .from("clients")
            .select("id, name")
            .in("id", otherIds);
          clients?.forEach(c => { namesMap[c.id] = c.name; });
        } else {
          // Get lawyer names
          const { data: lawyers } = await supabase
            .from("lawyers")
            .select("id, name")
            .in("id", otherIds);
          lawyers?.forEach(l => { namesMap[l.id] = l.name; });
        }

        const enriched = data.map((m: any) => ({
          ...m,
          other_name: namesMap[m[otherColumn]] || "Bilinmiyor",
        }));
        setMeetings(enriched);
      } else {
        setMeetings([]);
      }
    } catch (err) {
      console.error("Failed to fetch meetings:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userId, userRole]);

  useEffect(() => {
    if (userId) fetchMeetings();
  }, [userId, fetchMeetings]);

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

  const getStatusBadge = (meeting: Meeting) => {
    const now = new Date();
    const startAt = parseISO(meeting.start_at);
    const openAt = parseISO(meeting.open_at);

    if (meeting.status === "ended") {
      return <Badge variant="secondary">Tamamlandı</Badge>;
    }
    if (meeting.status === "active") {
      return <Badge className="bg-green-500 text-white animate-pulse">Aktif</Badge>;
    }
    if (now >= openAt) {
      return <Badge className="bg-emerald-500 text-white">Katılıma Açık</Badge>;
    }
    const mins = differenceInMinutes(openAt, now);
    if (mins <= 30) {
      return <Badge variant="outline" className="border-amber-500 text-amber-600">{mins} dk sonra</Badge>;
    }
    return <Badge variant="outline">Planlandı</Badge>;
  };

  const canJoin = (meeting: Meeting) => {
    if (meeting.status === "ended") return false;
    const now = new Date();
    const openAt = parseISO(meeting.open_at);
    return now >= openAt;
  };

  const upcomingMeetings = meetings.filter(m => m.status !== "ended");
  const pastMeetings = meetings.filter(m => m.status === "ended");

  const meetingTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      danismanlik: "Danışmanlık",
      dava: "Dava Görüşmesi",
      arabuluculuk: "Arabuluculuk",
      diger: "Diğer",
    };
    return map[type] || type;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upcoming / Active Meetings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            {upcomingMeetings.length > 0 ? `Aktif & Yaklaşan Görüşmeler (${upcomingMeetings.length})` : "Aktif & Yaklaşan Görüşmeler"}
          </CardTitle>
          <CardDescription>
            {userRole === "lawyer" ? "Müvekkillerinizle planlanmış görüntülü görüşmeler" : "Avukatlarınızla planlanmış görüntülü görüşmeler"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingMeetings.length === 0 ? (
            <div className="text-center py-8">
              <VideoOff className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground">Yaklaşan görüşmeniz bulunmuyor.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {upcomingMeetings.map(meeting => (
                <Card key={meeting.id} className="border-2 hover:border-primary/30 transition-colors">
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
                          <p className="text-xs text-muted-foreground">
                            {meetingTypeLabel(meeting.meeting_type)}
                          </p>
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

                    <Button
                      className="w-full"
                      disabled={!canJoin(meeting)}
                      onClick={() => handleJoinMeeting(meeting)}
                    >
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
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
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
                        {" · "}
                        {meetingTypeLabel(meeting.meeting_type)}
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

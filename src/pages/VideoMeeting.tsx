import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import Header from "@/components/Header";
import { JitsiMeet } from "@/components/JitsiMeet";
import { MeetingAccessPopup } from "@/components/MeetingAccessPopup";
import { createMeeting, getMeetingByAppointment } from "@/utils/meetingService";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Video } from "lucide-react";

const VideoMeeting = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const appointmentId = searchParams.get("appointmentId") || "";
  const lawyerId = searchParams.get("lawyerId") || "";
  const clientId = searchParams.get("clientId") || "";
  const userRole = (searchParams.get("role") as "lawyer" | "client") || "client";
  const displayName = searchParams.get("name") || user?.user_metadata?.name || "Kullanıcı";
  const appointmentDate = searchParams.get("date") || "";
  const appointmentTime = searchParams.get("time") || "";
  const durationMinutes = searchParams.get("duration") ? parseInt(searchParams.get("duration")!) : undefined;

  const [showAccessPopup, setShowAccessPopup] = useState(true);
  const [showMeeting, setShowMeeting] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (appointmentId) {
      initializeMeeting();
    } else {
      setIsLoading(false);
    }
  }, [appointmentId]);

  const initializeMeeting = async () => {
    setIsLoading(true);
    try {
      let meeting = await getMeetingByAppointment(appointmentId);
      if (!meeting) {
        const startAt = appointmentTime
          ? `${appointmentDate}T${appointmentTime}:00`
          : `${appointmentDate}T09:00:00`;
        const result = await createMeeting({
          appointmentId, lawyerId, clientId, startAt, meetingType: "danismanlik"
        });
        setMeetingId(result.meetingId);
        const roomFromUrl = result.joinUrl.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      } else {
        setMeetingId(meeting.id);
        const roomFromUrl = meeting.join_url.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      }
    } catch (error: any) {
      console.error("Failed to initialize meeting:", error);
      toast({ variant: "destructive", title: "Hata", description: "Toplantı oluşturulurken bir hata oluştu." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinFromPopup = (_joinUrl?: string) => {
    setShowAccessPopup(false);
    setShowMeeting(true);
  };

  const handleClose = () => {
    navigate(-1);
  };

  const actorId = userRole === "lawyer" ? lawyerId : clientId;

  if (isLoading) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center space-y-3">
            <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Görüşme hazırlanıyor...</p>
          </div>
        </div>
      </MeshGradientBackground>
    );
  }

  if (!appointmentId) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center space-y-4">
            <Video className="h-16 w-16 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-semibold text-foreground">Geçersiz Görüşme</h2>
            <p className="text-muted-foreground">Randevu bilgisi bulunamadı.</p>
            <Button onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Geri Dön
            </Button>
          </div>
        </div>
      </MeshGradientBackground>
    );
  }

  return (
    <MeshGradientBackground className="min-h-screen">
      <Header />
      <div className="min-h-screen pt-20 pb-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Page Header */}
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Video className="h-6 w-6 text-primary" />
                Video Görüşme
              </h1>
              <p className="text-sm text-muted-foreground">
                {appointmentDate && `${appointmentDate}`}
                {appointmentTime && ` • ${appointmentTime}`}
                {durationMinutes && ` • ${durationMinutes} dakika`}
              </p>
            </div>
          </div>

          {/* Access Popup */}
          {meetingId && (
            <MeetingAccessPopup
              isOpen={showAccessPopup}
              onClose={handleClose}
              onJoin={handleJoinFromPopup}
              meetingId={meetingId}
              userRole={userRole}
              actorId={actorId}
              actorName={displayName}
            />
          )}

          {/* Jitsi Meeting */}
          {showMeeting && roomName && (
            <JitsiMeet
              appointmentId={appointmentId}
              roomName={roomName}
              displayName={displayName}
              userRole={userRole}
              onClose={handleClose}
              durationLimitMinutes={durationMinutes}
            />
          )}
        </div>
      </div>
    </MeshGradientBackground>
  );
};

export default VideoMeeting;

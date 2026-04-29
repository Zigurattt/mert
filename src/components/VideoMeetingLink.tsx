import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, Copy, Calendar, Clock, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { JitsiMeet } from "@/components/JitsiMeet";
import { MeetingAccessPopup } from "@/components/MeetingAccessPopup";
import { createMeeting, getMeetingByAppointment, canJoinMeeting } from "@/utils/meetingService";

interface VideoMeetingLinkProps {
  appointmentId: string;
  meetingUrl?: string;
  appointmentDate: string;
  appointmentTime: string;
  lawyerName: string;
  lawyerId?: string;
  clientId?: string;
  displayName: string;
  userRole: 'lawyer' | 'client';
  status: "scheduled" | "active" | "completed";
}

const VideoMeetingLink = ({ 
  appointmentId, 
  meetingUrl: initialMeetingUrl, 
  appointmentDate, 
  appointmentTime, 
  lawyerName,
  lawyerId,
  clientId,
  displayName,
  userRole,
  status 
}: VideoMeetingLinkProps) => {
  const { toast } = useToast();
  const [showMeeting, setShowMeeting] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [meetingUrl, setMeetingUrl] = useState(initialMeetingUrl || "");
  const [roomName, setRoomName] = useState("");
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [timeStatus, setTimeStatus] = useState<{ canJoin: boolean; remainingMinutes: number }>({ canJoin: false, remainingMinutes: 0 });

  // Initialize meeting data
  useEffect(() => {
    if (appointmentId && lawyerId && clientId) {
      initializeMeeting();
    }
  }, [appointmentId, lawyerId, clientId]);

  // Update time status every minute
  useEffect(() => {
    if (openAt) {
      const updateTimeStatus = () => {
        setTimeStatus(canJoinMeeting(openAt));
      };
      
      updateTimeStatus();
      const interval = setInterval(updateTimeStatus, 60000);
      return () => clearInterval(interval);
    }
  }, [openAt]);

  const initializeMeeting = async () => {
    if (!lawyerId || !clientId) return;
    
    setIsLoading(true);
    try {
      let meeting = await getMeetingByAppointment(appointmentId);
      
      if (!meeting) {
        const startAt = `${appointmentDate}T${appointmentTime}:00`;
        
        const result = await createMeeting({
          appointmentId,
          lawyerId,
          clientId,
          startAt,
          meetingType: "danismanlik"
        });
        
        setMeetingId(result.meetingId);
        setMeetingUrl(result.joinUrl);
        setOpenAt(result.openAt);
        const roomFromUrl = result.joinUrl.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      } else {
        setMeetingId(meeting.id);
        setMeetingUrl(meeting.join_url);
        setOpenAt(meeting.open_at);
        const roomFromUrl = meeting.join_url.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      }
    } catch (error: any) {
      console.error("Failed to initialize meeting:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!meetingUrl) return;
    navigator.clipboard.writeText(meetingUrl);
    toast({
      title: "Link Kopyalandı",
      description: "Toplantı linki panoya kopyalandı",
    });
  };

  const openMeeting = () => {
    setShowAccessPopup(true);
  };

  const handleJoinFromPopup = (joinUrl: string) => {
    setShowAccessPopup(false);
    setShowMeeting(true);
  };

  const handleClosePopup = () => {
    setShowAccessPopup(false);
  };

  const handleCloseMeeting = () => {
    setShowMeeting(false);
  };

  const getStatusColor = () => {
    switch (status) {
      case "active": return "bg-green-500";
      case "scheduled": return "bg-blue-500";
      case "completed": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "active": return "Aktif";
      case "scheduled": return "Planlandı";
      case "completed": return "Tamamlandı";
      default: return "Bilinmiyor";
    }
  };

  const actorId = userRole === "lawyer" ? (lawyerId || "") : (clientId || "");

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Video className="w-5 h-5 mr-2" />
              Video Toplantı
            </CardTitle>
            <Badge className={`${getStatusColor()} text-white`}>
              {getStatusText()}
            </Badge>
          </div>
          <CardDescription>
            {lawyerName} ile video görüşme
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center text-muted-foreground">
              <Calendar className="w-4 h-4 mr-1" />
              {appointmentDate}
            </div>
            <div className="flex items-center text-muted-foreground">
              <Clock className="w-4 h-4 mr-1" />
              {appointmentTime}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex space-x-2">
              <Button 
                onClick={openMeeting}
                disabled={status === "completed" || isLoading || !meetingId}
                className="flex-1 bg-primary hover:bg-primary/90"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Video className="w-4 h-4 mr-2" />
                )}
                Toplantıya Katıl
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                onClick={copyToClipboard}
                disabled={!meetingUrl}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            
            {status === "scheduled" && !timeStatus.canJoin && timeStatus.remainingMinutes > 0 && (
              <p className="text-xs text-muted-foreground">
                Toplantı linki {timeStatus.remainingMinutes} dakika sonra aktif olacaktır
              </p>
            )}
            
            {status === "scheduled" && timeStatus.canJoin && (
              <p className="text-xs text-green-600">
                Toplantı linki aktif - şimdi katılabilirsiniz
              </p>
            )}
          </div>

          {meetingUrl && (
            <div className="p-3 bg-secondary rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Toplantı Linki:</p>
              <p className="text-sm font-mono break-all">{meetingUrl}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Access Popup */}
      {meetingId && (
        <MeetingAccessPopup
          isOpen={showAccessPopup}
          onClose={handleClosePopup}
          onJoin={handleJoinFromPopup}
          meetingId={meetingId}
          userRole={userRole}
          actorId={actorId}
          actorName={displayName}
        />
      )}

      {/* Meeting Dialog */}
      <Dialog open={showMeeting} onOpenChange={setShowMeeting}>
        <DialogContent className="max-w-4xl h-[80vh] max-md:!h-auto">
          <DialogHeader>
            <DialogTitle>Video Görüşme - {lawyerName}</DialogTitle>
          </DialogHeader>
          {roomName && (
            <JitsiMeet
              appointmentId={appointmentId}
              roomName={roomName}
              displayName={displayName}
              userRole={userRole}
              onClose={handleCloseMeeting}
              lawyerName={lawyerName}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default VideoMeetingLink;

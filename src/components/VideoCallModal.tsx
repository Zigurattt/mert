import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Video } from "lucide-react";
import { JitsiMeet } from "./JitsiMeet";
import { MeetingAccessPopup } from "./MeetingAccessPopup";
import { createMeeting, getMeetingByAppointment } from "@/utils/meetingService";
import { useToast } from "@/hooks/use-toast";

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  lawyerId: string;
  clientId: string;
  displayName: string;
  userRole: "lawyer" | "client";
  appointmentDate: string;
  appointmentTime?: string;
}

export const VideoCallModal = ({
  isOpen,
  onClose,
  appointmentId,
  lawyerId,
  clientId,
  displayName,
  userRole,
  appointmentDate,
  appointmentTime,
}: VideoCallModalProps) => {
  const [showAccessPopup, setShowAccessPopup] = useState(true);
  const [showMeeting, setShowMeeting] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Get or create meeting when modal opens
  useEffect(() => {
    if (isOpen && appointmentId) {
      initializeMeeting();
    }
  }, [isOpen, appointmentId]);

  const initializeMeeting = async () => {
    setIsLoading(true);
    try {
      // First check if meeting already exists
      let meeting = await getMeetingByAppointment(appointmentId);
      
      if (!meeting) {
        // Create new meeting
        const startAt = appointmentTime 
          ? `${appointmentDate}T${appointmentTime}:00` 
          : `${appointmentDate}T09:00:00`;
        
        const result = await createMeeting({
          appointmentId,
          lawyerId,
          clientId,
          startAt,
          meetingType: "danismanlik"
        });
        
        setMeetingId(result.meetingId);
        // Extract room name from join URL
        const roomFromUrl = result.joinUrl.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      } else {
        setMeetingId(meeting.id);
        const roomFromUrl = meeting.join_url.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      }
    } catch (error: any) {
      console.error("Failed to initialize meeting:", error);
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Toplantı oluşturulurken bir hata oluştu.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinFromPopup = (joinUrl: string) => {
    setShowAccessPopup(false);
    setShowMeeting(true);
  };

  const handleClose = () => {
    setShowAccessPopup(true);
    setShowMeeting(false);
    onClose();
  };

  // Determine actor ID based on role
  const actorId = userRole === "lawyer" ? lawyerId : clientId;

  if (!isOpen) return null;

  return (
    <>
      {/* Access Popup - shows first */}
      {meetingId && (
        <MeetingAccessPopup
          isOpen={showAccessPopup && isOpen}
          onClose={handleClose}
          onJoin={handleJoinFromPopup}
          meetingId={meetingId}
          userRole={userRole}
          actorId={actorId}
          actorName={displayName}
        />
      )}

      {/* Jitsi Meeting Dialog - shows after popup approval */}
      <Dialog open={showMeeting && isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="max-w-5xl max-h-[90vh] p-0">
          <DialogHeader className="p-4 pb-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Video className="h-5 w-5 text-primary" />
                Video Görüşme
              </DialogTitle>
              <Button variant="ghost" size="icon" onClick={handleClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>
          <div className="p-4 pt-2">
            {roomName && (
              <JitsiMeet
                appointmentId={appointmentId}
                roomName={roomName}
                displayName={displayName}
                userRole={userRole}
                onClose={handleClose}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default VideoCallModal;

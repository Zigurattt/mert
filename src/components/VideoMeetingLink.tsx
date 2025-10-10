import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, Copy, Calendar, Clock } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { JitsiMeet } from "@/components/JitsiMeet";

interface VideoMeetingLinkProps {
  appointmentId: string;
  meetingUrl: string;
  appointmentDate: string;
  appointmentTime: string;
  lawyerName: string;
  displayName: string;
  userRole: 'lawyer' | 'client';
  status: "scheduled" | "active" | "completed";
}

const VideoMeetingLink = ({ 
  appointmentId, 
  meetingUrl, 
  appointmentDate, 
  appointmentTime, 
  lawyerName,
  displayName,
  userRole,
  status 
}: VideoMeetingLinkProps) => {
  const { toast } = useToast();
  const [showMeeting, setShowMeeting] = useState(false);
  
  // Extract room name from meeting URL
  const roomName = meetingUrl.split('/').pop() || '';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(meetingUrl);
    toast({
      title: "Link Kopyalandı",
      description: "Toplantı linki panoya kopyalandı",
    });
  };

  const openMeeting = () => {
    setShowMeeting(true);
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

  return (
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
              disabled={status === "completed"}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              <Video className="w-4 h-4 mr-2" />
              Toplantıya Katıl
            </Button>
            <Button 
              variant="outline" 
              size="icon"
              onClick={copyToClipboard}
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          
          {status === "scheduled" && (
            <p className="text-xs text-muted-foreground">
              Toplantı linki randevu saatinden 15 dakika önce aktif olacaktır
            </p>
          )}
        </div>

        <div className="p-3 bg-secondary rounded-lg">
          <p className="text-xs text-muted-foreground mb-1">Toplantı Linki:</p>
          <p className="text-sm font-mono break-all">{meetingUrl}</p>
        </div>
      </CardContent>

      <Dialog open={showMeeting} onOpenChange={setShowMeeting}>
        <DialogContent className="max-w-4xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>Video Görüşme - {lawyerName}</DialogTitle>
          </DialogHeader>
          <JitsiMeet
            appointmentId={appointmentId}
            roomName={roomName}
            displayName={displayName}
            userRole={userRole}
            onClose={() => setShowMeeting(false)}
          />
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default VideoMeetingLink;
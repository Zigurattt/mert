import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, Video } from "lucide-react";
import { JitsiMeet } from "./JitsiMeet";

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  lawyerId: string;
  clientId: string;
  displayName: string;
  userRole: "lawyer" | "client";
  appointmentDate: string;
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
}: VideoCallModalProps) => {
  // Generate unique room name based on appointment details
  const roomName = `avukatimdan_${lawyerId.slice(0, 8)}_${clientId.slice(0, 8)}_${appointmentDate.replace(/-/g, "")}`;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0">
        <DialogHeader className="p-4 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" />
              Video Görüşme
            </DialogTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        <div className="p-4 pt-2">
          <JitsiMeet
            appointmentId={appointmentId}
            roomName={roomName}
            displayName={displayName}
            userRole={userRole}
            onClose={onClose}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VideoCallModal;

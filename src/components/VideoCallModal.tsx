import { useNavigate } from "react-router-dom";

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
  durationMinutes?: number;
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
  durationMinutes,
}: VideoCallModalProps) => {
  const navigate = useNavigate();

  // Instead of opening a modal, navigate to the dedicated video meeting page
  if (isOpen) {
    const params = new URLSearchParams({
      appointmentId,
      lawyerId,
      clientId,
      role: userRole,
      name: displayName,
      date: appointmentDate,
      ...(appointmentTime && { time: appointmentTime }),
      ...(durationMinutes && { duration: durationMinutes.toString() }),
    });
    
    // Use setTimeout to avoid state update during render
    setTimeout(() => {
      navigate(`/gorusme?${params.toString()}`);
      onClose();
    }, 0);
  }

  return null;
};

export default VideoCallModal;

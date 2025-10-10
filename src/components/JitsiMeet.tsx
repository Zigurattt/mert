import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

interface JitsiMeetProps {
  appointmentId: string;
  roomName: string;
  displayName: string;
  userRole: 'lawyer' | 'client';
  onClose?: () => void;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export const JitsiMeet = ({ appointmentId, roomName, displayName, userRole, onClose }: JitsiMeetProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  const logEvent = async (eventType: 'join' | 'leave', participantId: string, participantName: string) => {
    try {
      await supabase.from('video_meeting_logs').insert({
        appointment_id: appointmentId,
        room_name: roomName,
        participant_id: participantId,
        participant_name: participantName,
        participant_role: userRole,
        event_type: eventType,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Log error:', error);
    }
  };

  useEffect(() => {
    // Load Jitsi API script
    const script = document.createElement('script');
    script.src = 'https://meet.jit.si/external_api.js';
    script.async = true;
    script.onload = () => {
      if (containerRef.current && window.JitsiMeetExternalAPI) {
        const domain = 'meet.jit.si';
        const options = {
          roomName: roomName,
          width: '100%',
          height: 600,
          parentNode: containerRef.current,
          userInfo: {
            displayName: displayName
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            startWithAudioMuted: false,
            startWithVideoMuted: false
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: [
              'microphone', 'camera', 'closedcaptions', 'desktop', 
              'fullscreen', 'fodeviceselection', 'hangup', 'chat',
              'recording', 'livestreaming', 'settings', 'raisehand',
              'videoquality', 'tileview', 'download', 'help'
            ],
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false
          }
        };

        apiRef.current = new window.JitsiMeetExternalAPI(domain, options);
        setLoading(false);

        // Event listeners
        apiRef.current.addListener('videoConferenceJoined', async (event: any) => {
          await logEvent('join', event.id, displayName);
          toast({
            title: "Görüşme Başladı",
            description: "Video görüşmesine katıldınız.",
          });
        });

        apiRef.current.addListener('videoConferenceLeft', async () => {
          await logEvent('leave', 'self', displayName);
          if (onClose) onClose();
        });

        apiRef.current.addListener('participantJoined', async (event: any) => {
          await logEvent('join', event.id, event.displayName || 'Unknown');
        });

        apiRef.current.addListener('participantLeft', async (event: any) => {
          await logEvent('leave', event.id, event.displayName || 'Unknown');
        });

        apiRef.current.addListener('readyToClose', () => {
          if (onClose) onClose();
        });
      }
    };

    document.body.appendChild(script);

    return () => {
      if (apiRef.current) {
        apiRef.current.dispose();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [appointmentId, roomName, displayName, userRole, onClose, toast]);

  return (
    <div className="relative w-full">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      <div ref={containerRef} className="w-full min-h-[600px]" />
    </div>
  );
};
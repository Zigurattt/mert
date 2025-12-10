import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Video, Mic, MicOff, VideoOff, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface JitsiMeetProps {
  appointmentId: string;
  roomName: string;
  displayName: string;
  userRole: 'lawyer' | 'client';
  onClose?: () => void;
}

interface TranscriptEntry {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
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
  const [isRecording, setIsRecording] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [meetingDuration, setMeetingDuration] = useState(0);
  const durationInterval = useRef<NodeJS.Timeout | null>(null);

  const logEvent = async (eventType: 'join' | 'leave' | 'recording_start' | 'recording_stop', participantId: string, participantName: string) => {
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

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const downloadTranscript = () => {
    if (transcripts.length === 0) {
      toast({
        title: "Transkript Boş",
        description: "Henüz transkript kaydı bulunmamaktadır.",
        variant: "destructive"
      });
      return;
    }

    const content = transcripts
      .map(t => `[${t.timestamp.toLocaleTimeString('tr-TR')}] ${t.speaker}: ${t.text}`)
      .join('\n');
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript_${roomName}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Transkript İndirildi",
      description: "Görüşme transkripti başarıyla indirildi.",
    });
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
          height: 500,
          parentNode: containerRef.current,
          userInfo: {
            displayName: displayName
          },
          configOverwrite: {
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            transcribingEnabled: true,
            transcription: {
              enabled: true,
              autoTranscribeOnRecord: true
            }
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: [
              'microphone', 'camera', 'closedcaptions', 'desktop', 
              'fullscreen', 'fodeviceselection', 'hangup', 'chat',
              'recording', 'livestreaming', 'settings', 'raisehand',
              'videoquality', 'tileview', 'download', 'help', 'transcribing'
            ],
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false
          }
        };

        apiRef.current = new window.JitsiMeetExternalAPI(domain, options);
        setLoading(false);

        // Start duration timer
        durationInterval.current = setInterval(() => {
          setMeetingDuration(prev => prev + 1);
        }, 1000);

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

        apiRef.current.addListener('recordingStatusChanged', async (event: any) => {
          setIsRecording(event.on);
          await logEvent(event.on ? 'recording_start' : 'recording_stop', 'system', displayName);
          toast({
            title: event.on ? "Kayıt Başladı" : "Kayıt Durduruldu",
            description: event.on ? "Görüşme kaydediliyor." : "Görüşme kaydı durduruldu.",
          });
        });

        // Transcript listener (simulated - Jitsi's real transcription requires additional setup)
        apiRef.current.addListener('transcriptionChunkReceived', (event: any) => {
          if (event.text) {
            setTranscripts(prev => [...prev, {
              id: Date.now().toString(),
              speaker: event.participant?.name || 'Unknown',
              text: event.text,
              timestamp: new Date()
            }]);
          }
        });

        apiRef.current.addListener('readyToClose', () => {
          if (onClose) onClose();
        });
      }
    };

    document.body.appendChild(script);

    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
      if (apiRef.current) {
        apiRef.current.dispose();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [appointmentId, roomName, displayName, userRole, onClose, toast]);

  return (
    <div className="relative w-full space-y-4">
      {/* Meeting Controls */}
      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
        <div className="flex items-center gap-4">
          <Badge variant={isRecording ? "destructive" : "secondary"}>
            {isRecording ? "● Kayıt Yapılıyor" : "Kayıt Yok"}
          </Badge>
          <span className="text-sm text-muted-foreground">
            Süre: {formatDuration(meetingDuration)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showTranscript ? "default" : "outline"}
            size="sm"
            onClick={() => setShowTranscript(!showTranscript)}
          >
            <FileText className="h-4 w-4 mr-2" />
            Transkript
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={downloadTranscript}
            disabled={transcripts.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            İndir
          </Button>
        </div>
      </div>

      {/* Transcript Panel */}
      {showTranscript && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2">Canlı Transkript</h4>
            <ScrollArea className="h-32">
              {transcripts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Transkript kaydı için konuşmaya başlayın...
                </p>
              ) : (
                <div className="space-y-2">
                  {transcripts.map((t) => (
                    <div key={t.id} className="text-sm">
                      <span className="font-medium">{t.speaker}:</span>{" "}
                      <span className="text-muted-foreground">{t.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Video Container */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      <div ref={containerRef} className="w-full min-h-[500px] rounded-lg overflow-hidden" />
    </div>
  );
};
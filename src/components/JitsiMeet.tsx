import { useEffect, useRef, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, FileText, Download, History, ChevronDown, ChevronUp, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import jsPDF from 'jspdf';
import { Json } from '@/integrations/supabase/types';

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

interface PastTranscript {
  id: string;
  room_name: string;
  transcript_content: TranscriptEntry[];
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  participants: string[];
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
  const [showPastTranscripts, setShowPastTranscripts] = useState(false);
  const [pastTranscripts, setPastTranscripts] = useState<PastTranscript[]>([]);
  const [loadingPastTranscripts, setLoadingPastTranscripts] = useState(false);
  const [meetingDuration, setMeetingDuration] = useState(0);
  const [currentTranscriptId, setCurrentTranscriptId] = useState<string | null>(null);
  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const transcriptSaveInterval = useRef<NodeJS.Timeout | null>(null);
  const meetingStartTime = useRef<Date | null>(null);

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

  // Create new transcript record in database
  const createTranscriptRecord = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('meeting_transcripts')
        .insert({
          appointment_id: appointmentId,
          room_name: roomName,
          transcript_content: [],
          started_at: new Date().toISOString(),
          participants: [displayName]
        })
        .select('id')
        .single();

      if (error) throw error;
      setCurrentTranscriptId(data.id);
      meetingStartTime.current = new Date();
      return data.id;
    } catch (error) {
      console.error('Error creating transcript record:', error);
      return null;
    }
  }, [appointmentId, roomName, displayName]);

  // Save transcripts to database periodically
  const saveTranscriptsToDb = useCallback(async () => {
    if (!currentTranscriptId || transcripts.length === 0) return;

    try {
      const transcriptData = transcripts.map(t => ({
        id: t.id,
        speaker: t.speaker,
        text: t.text,
        timestamp: t.timestamp.toISOString()
      }));

      await supabase
        .from('meeting_transcripts')
        .update({
          transcript_content: transcriptData as unknown as Json,
          duration_seconds: meetingDuration
        })
        .eq('id', currentTranscriptId);
    } catch (error) {
      console.error('Error saving transcripts:', error);
    }
  }, [currentTranscriptId, transcripts, meetingDuration]);

  // Finalize transcript when meeting ends
  const finalizeTranscript = useCallback(async () => {
    if (!currentTranscriptId) return;

    try {
      const transcriptData = transcripts.map(t => ({
        id: t.id,
        speaker: t.speaker,
        text: t.text,
        timestamp: t.timestamp.toISOString()
      }));

      await supabase
        .from('meeting_transcripts')
        .update({
          transcript_content: transcriptData as unknown as Json,
          ended_at: new Date().toISOString(),
          duration_seconds: meetingDuration
        })
        .eq('id', currentTranscriptId);

      toast({
        title: "Transkript Kaydedildi",
        description: "Görüşme transkripti veritabanına kaydedildi.",
      });
    } catch (error) {
      console.error('Error finalizing transcript:', error);
    }
  }, [currentTranscriptId, transcripts, meetingDuration, toast]);

  // Fetch past transcripts
  const fetchPastTranscripts = useCallback(async () => {
    setLoadingPastTranscripts(true);
    try {
      const { data, error } = await supabase
        .from('meeting_transcripts')
        .select('*')
        .eq('appointment_id', appointmentId)
        .order('started_at', { ascending: false });

      if (error) throw error;

      const formattedData: PastTranscript[] = (data || []).map(t => ({
        id: t.id,
        room_name: t.room_name,
        transcript_content: Array.isArray(t.transcript_content) 
          ? (t.transcript_content as any[]).map((entry: any) => ({
              id: entry.id,
              speaker: entry.speaker,
              text: entry.text,
              timestamp: new Date(entry.timestamp)
            }))
          : [],
        started_at: t.started_at,
        ended_at: t.ended_at,
        duration_seconds: t.duration_seconds,
        participants: t.participants || []
      }));

      setPastTranscripts(formattedData);
    } catch (error) {
      console.error('Error fetching past transcripts:', error);
    } finally {
      setLoadingPastTranscripts(false);
    }
  }, [appointmentId]);

  const downloadTranscript = (transcriptEntries: TranscriptEntry[], transcriptRoomName?: string, formatType: 'txt' | 'pdf' = 'txt') => {
    if (transcriptEntries.length === 0) {
      toast({
        title: "Transkript Boş",
        description: "Henüz transkript kaydı bulunmamaktadır.",
        variant: "destructive"
      });
      return;
    }

    const filename = `transcript_${transcriptRoomName || roomName}_${new Date().toISOString().split('T')[0]}`;

    if (formatType === 'pdf') {
      // PDF download
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const maxWidth = pageWidth - margin * 2;
      let yPosition = 20;
      const lineHeight = 7;

      // Title
      doc.setFontSize(16);
      doc.text('Görüşme Transkripti', margin, yPosition);
      yPosition += 10;

      // Date
      doc.setFontSize(10);
      doc.text(`Tarih: ${new Date().toLocaleDateString('tr-TR')}`, margin, yPosition);
      yPosition += 10;

      // Room name
      doc.text(`Oda: ${transcriptRoomName || roomName}`, margin, yPosition);
      yPosition += 15;

      // Transcript content
      doc.setFontSize(10);
      transcriptEntries.forEach((entry) => {
        const timeStr = entry.timestamp.toLocaleTimeString('tr-TR');
        const text = `[${timeStr}] ${entry.speaker}: ${entry.text}`;
        
        // Split text into lines that fit the page width
        const lines = doc.splitTextToSize(text, maxWidth);
        
        lines.forEach((line: string) => {
          // Check if we need a new page
          if (yPosition > doc.internal.pageSize.getHeight() - 20) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(line, margin, yPosition);
          yPosition += lineHeight;
        });
        
        yPosition += 3; // Extra space between entries
      });

      doc.save(`${filename}.pdf`);

      toast({
        title: "PDF İndirildi",
        description: "Transkript PDF olarak kaydedildi.",
      });
    } else {
      // TXT download
      const content = transcriptEntries
        .map(t => `[${t.timestamp.toLocaleTimeString('tr-TR')}] ${t.speaker}: ${t.text}`)
        .join('\n');
      
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Transkript İndirildi",
        description: "Görüşme transkripti başarıyla indirildi.",
      });
    }
  };

  useEffect(() => {
    // Fetch past transcripts on mount
    fetchPastTranscripts();
  }, [fetchPastTranscripts]);

  useEffect(() => {
    // Load Jitsi API script
    const script = document.createElement('script');
    script.src = 'https://meet.jit.si/external_api.js';
    script.async = true;
    script.onload = async () => {
      if (containerRef.current && window.JitsiMeetExternalAPI) {
        // Create transcript record first
        await createTranscriptRecord();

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

        // Start transcript auto-save interval (every 30 seconds)
        transcriptSaveInterval.current = setInterval(() => {
          saveTranscriptsToDb();
        }, 30000);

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
          await finalizeTranscript();
          if (onClose) onClose();
        });

        apiRef.current.addListener('participantJoined', async (event: any) => {
          await logEvent('join', event.id, event.displayName || 'Unknown');
          
          // Update participants in transcript
          if (currentTranscriptId && event.displayName) {
            try {
              const { data } = await supabase
                .from('meeting_transcripts')
                .select('participants')
                .eq('id', currentTranscriptId)
                .single();
              
              const currentParticipants = data?.participants || [];
              if (!currentParticipants.includes(event.displayName)) {
                await supabase
                  .from('meeting_transcripts')
                  .update({ participants: [...currentParticipants, event.displayName] })
                  .eq('id', currentTranscriptId);
              }
            } catch (error) {
              console.error('Error updating participants:', error);
            }
          }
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

        // Transcript listener
        apiRef.current.addListener('transcriptionChunkReceived', (event: any) => {
          if (event.text) {
            const newEntry: TranscriptEntry = {
              id: Date.now().toString(),
              speaker: event.participant?.name || displayName,
              text: event.text,
              timestamp: new Date()
            };
            setTranscripts(prev => [...prev, newEntry]);
          }
        });

        apiRef.current.addListener('readyToClose', async () => {
          await finalizeTranscript();
          if (onClose) onClose();
        });
      }
    };

    document.body.appendChild(script);

    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
      if (transcriptSaveInterval.current) {
        clearInterval(transcriptSaveInterval.current);
      }
      if (apiRef.current) {
        apiRef.current.dispose();
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [appointmentId, roomName, displayName, userRole, onClose, toast, createTranscriptRecord, saveTranscriptsToDb, finalizeTranscript]);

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
            variant={showPastTranscripts ? "default" : "outline"}
            size="sm"
            onClick={() => setShowPastTranscripts(!showPastTranscripts)}
          >
            <History className="h-4 w-4 mr-2" />
            Geçmiş
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadTranscript(transcripts, undefined, 'txt')}
            disabled={transcripts.length === 0}
            title="TXT olarak indir"
          >
            <Download className="h-4 w-4 mr-2" />
            TXT
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadTranscript(transcripts, undefined, 'pdf')}
            disabled={transcripts.length === 0}
            title="PDF olarak indir"
          >
            <FileDown className="h-4 w-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* Current Transcript Panel */}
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

      {/* Past Transcripts Panel */}
      {showPastTranscripts && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Geçmiş Görüşme Transkriptleri</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {loadingPastTranscripts ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : pastTranscripts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                Henüz geçmiş transkript bulunmuyor.
              </p>
            ) : (
              <ScrollArea className="h-48">
                <div className="space-y-3">
                  {pastTranscripts.map((pt) => (
                    <PastTranscriptItem
                      key={pt.id}
                      transcript={pt}
                      onDownload={(format) => downloadTranscript(pt.transcript_content, pt.room_name, format)}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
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

// Past transcript item component
const PastTranscriptItem = ({ 
  transcript, 
  onDownload 
}: { 
  transcript: PastTranscript; 
  onDownload: (format: 'txt' | 'pdf') => void;
}) => {
  const [expanded, setExpanded] = useState(false);

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}dk ${secs}sn`;
  };

  return (
    <div className="border rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">
            {format(new Date(transcript.started_at), "d MMMM yyyy, HH:mm", { locale: tr })}
          </p>
          <p className="text-xs text-muted-foreground">
            Süre: {formatDuration(transcript.duration_seconds)} • {transcript.participants.length} Katılımcı
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDownload('txt')}
            disabled={transcript.transcript_content.length === 0}
            title="TXT"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDownload('pdf')}
            disabled={transcript.transcript_content.length === 0}
            title="PDF"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      
      {expanded && (
        <div className="pt-2 border-t">
          {transcript.transcript_content.length === 0 ? (
            <p className="text-xs text-muted-foreground">Transkript içeriği boş.</p>
          ) : (
            <ScrollArea className="h-32">
              <div className="space-y-1">
                {transcript.transcript_content.map((entry) => (
                  <div key={entry.id} className="text-xs">
                    <span className="font-medium">{entry.speaker}:</span>{" "}
                    <span className="text-muted-foreground">{entry.text}</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      )}
    </div>
  );
};

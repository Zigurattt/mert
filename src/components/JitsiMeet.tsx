import { useEffect, useRef, useState, useCallback } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, FileText, Download, History, ChevronDown, ChevronUp, FileDown, CircleDot, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import jsPDF from 'jspdf';
import { Json } from '@/integrations/supabase/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface JitsiMeetProps {
  appointmentId: string;
  roomName: string;
  displayName: string;
  userRole: 'lawyer' | 'client';
  onClose?: () => void;
  /** Duration limit in minutes for timed consultations (optional) */
  durationLimitMinutes?: number;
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

export const JitsiMeet = ({ appointmentId, roomName, displayName, userRole, onClose, durationLimitMinutes }: JitsiMeetProps) => {
  const apiRef = useRef<any>(null);
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showPastTranscripts, setShowPastTranscripts] = useState(false);
  const [pastTranscripts, setPastTranscripts] = useState<PastTranscript[]>([]);
  const [loadingPastTranscripts, setLoadingPastTranscripts] = useState(false);
  const [meetingDuration, setMeetingDuration] = useState(0);
  const [currentTranscriptId, setCurrentTranscriptId] = useState<string | null>(null);
  const [showRecordConfirm, setShowRecordConfirm] = useState(false);
  const [timeWarningShown, setTimeWarningShown] = useState<Set<number>>(new Set());
  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const transcriptSaveInterval = useRef<NodeJS.Timeout | null>(null);
  const meetingStartTime = useRef<Date | null>(null);

  // Time remaining calculation
  const remainingSeconds = durationLimitMinutes 
    ? Math.max(0, durationLimitMinutes * 60 - meetingDuration) 
    : null;
  const remainingMinutes = remainingSeconds !== null ? Math.ceil(remainingSeconds / 60) : null;

  // Time warnings at 10 and 5 minutes
  useEffect(() => {
    if (remainingMinutes === null) return;
    
    const warningPoints = [10, 5];
    warningPoints.forEach(point => {
      if (remainingMinutes <= point && !timeWarningShown.has(point)) {
        setTimeWarningShown(prev => new Set([...prev, point]));
        toast({
          variant: "destructive",
          title: `⏰ Süre Uyarısı`,
          description: `Görüşme sürenizin bitmesine ${point} dakika kaldı!`,
        });
      }
    });

    if (remainingSeconds === 0 && !timeWarningShown.has(0)) {
      setTimeWarningShown(prev => new Set([...prev, 0]));
      toast({
        variant: "destructive",
        title: "⏰ Süre Doldu",
        description: "Danışmanlık süreniz sona erdi.",
      });
    }
  }, [remainingMinutes, remainingSeconds, timeWarningShown, toast]);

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
              id: entry.id, speaker: entry.speaker, text: entry.text,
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
      toast({ title: "Transkript Boş", description: "Henüz transkript kaydı bulunmamaktadır.", variant: "destructive" });
      return;
    }
    const filename = `transcript_${transcriptRoomName || roomName}_${new Date().toISOString().split('T')[0]}`;
    if (formatType === 'pdf') {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const maxWidth = pageWidth - margin * 2;
      let yPosition = 20;
      const lineHeight = 7;
      doc.setFontSize(16);
      doc.text('Görüşme Transkripti', margin, yPosition);
      yPosition += 10;
      doc.setFontSize(10);
      doc.text(`Tarih: ${new Date().toLocaleDateString('tr-TR')}`, margin, yPosition);
      yPosition += 10;
      doc.text(`Oda: ${transcriptRoomName || roomName}`, margin, yPosition);
      yPosition += 15;
      doc.setFontSize(10);
      transcriptEntries.forEach((entry) => {
        const timeStr = entry.timestamp.toLocaleTimeString('tr-TR');
        const text = `[${timeStr}] ${entry.speaker}: ${entry.text}`;
        const lines = doc.splitTextToSize(text, maxWidth);
        lines.forEach((line: string) => {
          if (yPosition > doc.internal.pageSize.getHeight() - 20) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(line, margin, yPosition);
          yPosition += lineHeight;
        });
        yPosition += 3;
      });
      doc.save(`${filename}.pdf`);
      toast({ title: "PDF İndirildi", description: "Transkript PDF olarak kaydedildi." });
    } else {
      const content = transcriptEntries.map(t => `[${t.timestamp.toLocaleTimeString('tr-TR')}] ${t.speaker}: ${t.text}`).join('\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "Transkript İndirildi", description: "Görüşme transkripti başarıyla indirildi." });
    }
  };

  // Handle recording confirmation for lawyer
  const handleRecordClick = () => {
    if (isRecording) {
      // Stop recording directly
      apiRef.current?.executeCommand('stopRecording', 'file');
      return;
    }
    setShowRecordConfirm(true);
  };

  const confirmStartRecording = async () => {
    setShowRecordConfirm(false);
    // Notify client
    try {
      // Get meeting info to find client
      const { data: meeting } = await supabase
        .from('meetings')
        .select('client_id')
        .eq('appointment_id', appointmentId)
        .single();

      if (meeting) {
        await supabase.from('notifications').insert({
          user_id: meeting.client_id,
          type: 'recording_started',
          title: 'Görüşme Kaydediliyor',
          message: 'Avukatınız görüşmeyi kaydetmeye başladı. KVKK kapsamında bu kayıt hukuki uyuşmazlıklarda kullanılabilir.',
          related_id: appointmentId,
          related_type: 'appointment'
        });
      }
    } catch (err) {
      console.error('Failed to notify client about recording:', err);
    }

    apiRef.current?.executeCommand('startRecording', { mode: 'file' });
    toast({
      title: "Kayıt Başlatıldı",
      description: "Görüşme kaydediliyor. Müvekkile bildirim gönderildi.",
    });
  };

  useEffect(() => {
    fetchPastTranscripts();
  }, [fetchPastTranscripts]);

  // Cleanup intervals on unmount
  useEffect(() => {
    return () => {
      if (durationInterval.current) clearInterval(durationInterval.current);
      if (transcriptSaveInterval.current) clearInterval(transcriptSaveInterval.current);
    };
  }, []);

  const handleApiReady = async (externalApi: any) => {
    apiRef.current = externalApi;
    await createTranscriptRecord();

    // Duration timer
    durationInterval.current = setInterval(() => {
      setMeetingDuration(prev => prev + 1);
    }, 1000);

    // Auto-save transcripts every 30s
    transcriptSaveInterval.current = setInterval(() => {
      saveTranscriptsToDb();
    }, 30000);

    // Event listeners
    externalApi.addListener('videoConferenceJoined', async (event: any) => {
      await logEvent('join', event.id, displayName);
      toast({ title: "Görüşme Başladı", description: "Video görüşmesine katıldınız." });
    });

    externalApi.addListener('videoConferenceLeft', async () => {
      await logEvent('leave', 'self', displayName);
      await finalizeTranscript();
      if (onClose) onClose();
    });

    externalApi.addListener('participantJoined', async (event: any) => {
      await logEvent('join', event.id, event.displayName || 'Unknown');
      if (currentTranscriptId && event.displayName) {
        try {
          const { data } = await supabase.from('meeting_transcripts').select('participants').eq('id', currentTranscriptId).single();
          const currentParticipants = data?.participants || [];
          if (!currentParticipants.includes(event.displayName)) {
            await supabase.from('meeting_transcripts').update({ participants: [...currentParticipants, event.displayName] }).eq('id', currentTranscriptId);
          }
        } catch (error) {
          console.error('Error updating participants:', error);
        }
      }
    });

    externalApi.addListener('participantLeft', async (event: any) => {
      await logEvent('leave', event.id, event.displayName || 'Unknown');
    });

    externalApi.addListener('recordingStatusChanged', async (event: any) => {
      setIsRecording(event.on);
      await logEvent(event.on ? 'recording_start' : 'recording_stop', 'system', displayName);
    });

    externalApi.addListener('transcriptionChunkReceived', (event: any) => {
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

    externalApi.addListener('readyToClose', async () => {
      await finalizeTranscript();
      if (onClose) onClose();
    });
  };

  return (
    <div className="relative w-full space-y-4">
      {/* Timer Bar */}
      <div className="flex items-center justify-between p-3 bg-card/80 backdrop-blur-sm border border-border rounded-xl">
        <div className="flex items-center gap-4">
          <Badge variant={isRecording ? "destructive" : "secondary"} className="gap-1">
            {isRecording && <CircleDot className="h-3 w-3 animate-pulse" />}
            {isRecording ? "Kayıt Yapılıyor" : "Kayıt Yok"}
          </Badge>
          <span className="text-sm font-mono text-foreground font-semibold">
            {formatDuration(meetingDuration)}
          </span>
          {durationLimitMinutes && remainingSeconds !== null && (
            <Badge 
              variant={remainingMinutes! <= 5 ? "destructive" : remainingMinutes! <= 10 ? "outline" : "secondary"}
              className="gap-1"
            >
              <AlertTriangle className="h-3 w-3" />
              Kalan: {formatDuration(remainingSeconds)}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {userRole === 'lawyer' && (
            <Button
              variant={isRecording ? "destructive" : "outline"}
              size="sm"
              onClick={handleRecordClick}
            >
              <CircleDot className="h-4 w-4 mr-1" />
              {isRecording ? "Kaydı Durdur" : "Kaydet"}
            </Button>
          )}
          <Button variant={showTranscript ? "default" : "outline"} size="sm" onClick={() => setShowTranscript(!showTranscript)}>
            <FileText className="h-4 w-4 mr-1" /> Transkript
          </Button>
          <Button variant={showPastTranscripts ? "default" : "outline"} size="sm" onClick={() => setShowPastTranscripts(!showPastTranscripts)}>
            <History className="h-4 w-4 mr-1" /> Geçmiş
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadTranscript(transcripts, undefined, 'txt')} disabled={transcripts.length === 0}>
            <Download className="h-4 w-4 mr-1" /> TXT
          </Button>
          <Button variant="outline" size="sm" onClick={() => downloadTranscript(transcripts, undefined, 'pdf')} disabled={transcripts.length === 0}>
            <FileDown className="h-4 w-4 mr-1" /> PDF
          </Button>
        </div>
      </div>

      {/* Current Transcript Panel */}
      {showTranscript && (
        <Card className="border-border bg-card/80 backdrop-blur-sm">
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2 text-foreground">Canlı Transkript</h4>
            <ScrollArea className="h-32">
              {transcripts.length === 0 ? (
                <p className="text-sm text-muted-foreground">Transkript kaydı için konuşmaya başlayın...</p>
              ) : (
                <div className="space-y-2">
                  {transcripts.map((t) => (
                    <div key={t.id} className="text-sm">
                      <span className="font-medium text-foreground">{t.speaker}:</span>{" "}
                      <span className="text-muted-foreground">{t.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Past Transcripts */}
      {showPastTranscripts && (
        <Card className="border-border bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Geçmiş Görüşme Transkriptleri</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {loadingPastTranscripts ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : pastTranscripts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Henüz geçmiş transkript bulunmuyor.</p>
            ) : (
              <ScrollArea className="h-48">
                <div className="space-y-3">
                  {pastTranscripts.map((pt) => (
                    <PastTranscriptItem
                      key={pt.id}
                      transcript={pt}
                      onDownload={(fmt) => downloadTranscript(pt.transcript_content, pt.room_name, fmt)}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      )}

      {/* Jitsi Meeting - React SDK */}
      <div className="w-full rounded-xl overflow-hidden border border-border" style={{ minHeight: 500 }}>
        <JitsiMeeting
          domain="meet.jit.si"
          roomName={roomName}
          configOverwrite={{
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            transcribingEnabled: true,
            transcription: { enabled: true, autoTranscribeOnRecord: true },
            // Frictionless access - no login, no lobby, no moderator wait
            requireDisplayName: false,
            enableLobby: false,
            lobbyModeEnabled: false,
            enableInsecureRoomNameWarning: false,
            hideLoginButton: true,
            disableInviteFunctions: true,
            remoteVideoMenu: { disableKick: true, disableGrantModerator: true },
            notifications: [],
            disableModeratorIndicator: true,
            enableClosePage: false,
            // Disable all auth prompts
            enableAutomaticUrlCopy: false,
            toolbarButtons: [],
            hideConferenceSubject: false,
            disableThirdPartyRequests: true,
            // Security - everyone enters as equal participant
            startAudioOnly: false,
            channelLastN: -1,
            p2p: { enabled: true },
            // Disable waiting for owner/moderator
            enableWaitingForOwner: false,
          }}
          interfaceConfigOverwrite={{
            TOOLBAR_BUTTONS: [
              'microphone', 'camera', 'closedcaptions', 'desktop',
              'fullscreen', 'fodeviceselection', 'hangup', 'chat',
              'recording', 'livestreaming', 'settings', 'raisehand',
              'videoquality', 'tileview', 'download', 'help', 'transcribing'
            ],
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            TILE_VIEW_MAX_COLUMNS: 2,
          }}
          userInfo={{ displayName, email: '' }}
          onApiReady={handleApiReady}
          onReadyToClose={() => { if (onClose) onClose(); }}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '500px';
            iframeRef.style.width = '100%';
            iframeRef.style.border = 'none';
          }}
          spinner={() => (
            <div className="flex items-center justify-center h-[500px] bg-background">
              <div className="text-center space-y-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                <p className="text-muted-foreground text-sm">Görüşme yükleniyor...</p>
              </div>
            </div>
          )}
        />
      </div>

      {/* Recording Confirmation Dialog (Lawyer Only) */}
      <AlertDialog open={showRecordConfirm} onOpenChange={setShowRecordConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CircleDot className="h-5 w-5 text-destructive" />
              Kayıt Onayı
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  Görüşmeyi kaydetmeye başlamak istediğinize emin misiniz?
                </p>
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm">
                  <p className="font-medium text-foreground mb-1">KVKK Uyarısı</p>
                  <p className="text-muted-foreground text-xs">
                    Müvekkile kayıt başlatıldığına dair bildirim gönderilecektir. 
                    Kayıtların saklanması ve hukuka uygun kullanılması sorumluluğu size aittir.
                  </p>
                </div>
                <ul className="text-sm text-muted-foreground list-disc pl-4 space-y-1">
                  <li>Müvekkile bildirim gönderilecek</li>
                  <li>Kayıt size kaydedilecek ve indirebileceksiniz</li>
                  <li>Görüşme logları tutulacak</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStartRecording} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              <CircleDot className="h-4 w-4 mr-2" />
              Kaydı Başlat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

// Past transcript item component
const PastTranscriptItem = ({ transcript, onDownload }: { transcript: PastTranscript; onDownload: (format: 'txt' | 'pdf') => void; }) => {
  const [expanded, setExpanded] = useState(false);
  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}dk ${secs}sn`;
  };

  return (
    <div className="border border-border rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">
            {format(new Date(transcript.started_at), "d MMMM yyyy, HH:mm", { locale: tr })}
          </p>
          <p className="text-xs text-muted-foreground">
            Süre: {formatDuration(transcript.duration_seconds)} • {transcript.participants.length} Katılımcı
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => onDownload('txt')} disabled={transcript.transcript_content.length === 0} title="TXT">
            <Download className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDownload('pdf')} disabled={transcript.transcript_content.length === 0} title="PDF">
            <FileDown className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      {expanded && (
        <div className="pt-2 border-t border-border">
          {transcript.transcript_content.length === 0 ? (
            <p className="text-xs text-muted-foreground">Transkript içeriği boş.</p>
          ) : (
            <ScrollArea className="h-32">
              <div className="space-y-1">
                {transcript.transcript_content.map((entry) => (
                  <div key={entry.id} className="text-xs">
                    <span className="font-medium text-foreground">{entry.speaker}:</span>{" "}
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

export default JitsiMeet;

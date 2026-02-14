import { useEffect, useRef, useState, useCallback } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, FileText, Download, History, ChevronDown, ChevronUp, FileDown, CircleDot, AlertTriangle, Mic, MicOff, Users, ShieldCheck, Video, Square, DownloadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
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
import { ParticipantHeatmap, type ParticipantEvent } from '@/components/meeting/ParticipantHeatmap';
import { TranscriptComplianceCheck } from '@/components/meeting/TranscriptComplianceCheck';

interface JitsiMeetProps {
  appointmentId: string;
  roomName: string;
  displayName: string;
  userRole: 'lawyer' | 'client';
  onClose?: () => void;
  durationLimitMinutes?: number;
  lawyerName?: string;
  clientName?: string;
  consultationType?: string;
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
  verification_token: string | null;
  lawyer_name: string | null;
  client_name: string | null;
  consultation_type: string | null;
}

interface TrackedParticipant {
  id: string;
  name: string;
  joinTime: number;
}

export const JitsiMeet = ({ appointmentId, roomName, displayName, userRole, onClose, durationLimitMinutes, lawyerName, clientName, consultationType }: JitsiMeetProps) => {
  const isMobileDevice = typeof window !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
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

  // Participant tracking
  const participantsRef = useRef<Map<string, TrackedParticipant>>(new Map());
  const [participantEvents, setParticipantEvents] = useState<ParticipantEvent[]>([]);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showCompliance, setShowCompliance] = useState(false);
  const meetingStartTimeMs = useRef<number>(Date.now());

  // Web Speech API transcription
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [showTranscriptConsent, setShowTranscriptConsent] = useState(false);
  const [otherParticipantInRoom, setOtherParticipantInRoom] = useState(false);
  const recognitionRef = useRef<any>(null);
  const realtimeChannelRef = useRef<any>(null);
  const processedEntryIds = useRef<Set<string>>(new Set());

  // MediaRecorder based recording
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isUploadingRecording, setIsUploadingRecording] = useState(false);
  const [showPastRecordings, setShowPastRecordings] = useState(false);
  const [pastRecordings, setPastRecordings] = useState<any[]>([]);
  const [recordingNotified, setRecordingNotified] = useState(false);
  const recordingChannelRef = useRef<any>(null);

  // Time remaining
  const remainingSeconds = durationLimitMinutes
    ? Math.max(0, durationLimitMinutes * 60 - meetingDuration)
    : null;
  const remainingMinutes = remainingSeconds !== null ? Math.ceil(remainingSeconds / 60) : null;

  // Time warnings
  useEffect(() => {
    if (remainingMinutes === null) return;
    const warningPoints = [10, 5];
    warningPoints.forEach(point => {
      if (remainingMinutes <= point && !timeWarningShown.has(point)) {
        setTimeWarningShown(prev => new Set([...prev, point]));
        toast({ variant: "destructive", title: `⏰ Süre Uyarısı`, description: `Görüşme sürenizin bitmesine ${point} dakika kaldı!` });
      }
    });
    if (remainingSeconds === 0 && !timeWarningShown.has(0)) {
      setTimeWarningShown(prev => new Set([...prev, 0]));
      toast({ variant: "destructive", title: "⏰ Süre Doldu", description: "Danışmanlık süreniz sona erdi." });
    }
  }, [remainingMinutes, remainingSeconds, timeWarningShown, toast]);

  // Single session log per user (not per event)
  const sessionLoggedRef = useRef(false);

  const logEvent = async (eventType: 'join' | 'leave' | 'recording_start' | 'recording_stop', participantId: string, participantName: string, durationSec?: number) => {
    try {
      await supabase.from('video_meeting_logs').insert({
        appointment_id: appointmentId,
        room_name: roomName,
        participant_id: participantId,
        participant_name: participantName,
        participant_role: userRole,
        event_type: eventType,
        timestamp: new Date().toISOString(),
        ...(durationSec !== undefined ? { duration_seconds: durationSec } : {})
      });
    } catch (error) {
      console.error('Log error:', error);
    }
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate a unique verification token
  const generateVerificationToken = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const seg1 = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const seg2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `VRF-${seg1}-${seg2}`;
  };

  const verificationTokenRef = useRef<string | null>(null);

  // HTML-based PDF generator with full Turkish character support
  const generateTranscriptPdf = (entries: TranscriptEntry[], pdfRoomName: string, durationSec?: number, pdfToken?: string, pdfLawyerName?: string, pdfClientName?: string, pdfConsultationType?: string, pdfParticipants?: string[]) => {
    const transcriptRows = entries.map(t => {
      const time = t.timestamp.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return `<tr><td style="white-space:nowrap;color:#666;padding:4px 12px 4px 0;vertical-align:top;font-size:12px;">[${time}]</td><td style="padding:4px 8px 4px 0;vertical-align:top;font-weight:600;font-size:13px;">${t.speaker}</td><td style="padding:4px 0;font-size:13px;">${t.text}</td></tr>`;
    }).join('');

    const dateStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const timeStr = meetingStartTime.current
      ? meetingStartTime.current.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      : new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    
    const resolvedParticipants = pdfParticipants || [...new Set([displayName, ...Array.from(participantsRef.current.values()).map(p => p.name)])];
    const token = pdfToken || verificationTokenRef.current || 'TOKEN BULUNAMADI';
    const resolvedLawyer = pdfLawyerName || lawyerName;
    const resolvedClient = pdfClientName || clientName;
    const resolvedType = pdfConsultationType || consultationType;

    const consultationLabels: Record<string, string> = {
      video: 'Görüntülü Görüşme',
      voice: 'Sesli Görüşme',
      chat: 'Yazılı Görüşme',
      in_person: 'Yüz Yüze',
    };
    const typeLabel = resolvedType ? (consultationLabels[resolvedType] || resolvedType) : 'Danışmanlık';

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Görüşme Transkripti</title><style>@page{size:A4;margin:20mm}body{font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;color:#1a1a1a;line-height:1.6;margin:0;padding:20px}h1{font-size:20px;margin-bottom:4px;color:#1a1a1a}table{width:100%;border-collapse:collapse}hr{border:none;border-top:1px solid #ddd;margin:12px 0}.meta-table{width:100%;border-collapse:collapse;margin-bottom:16px}.meta-table td{padding:4px 12px 4px 0;font-size:13px;vertical-align:top}.meta-table .label{font-weight:600;color:#333;white-space:nowrap;width:140px}.meta-table .value{color:#555}.footer{margin-top:24px;font-size:10px;color:#999;text-align:center;border-top:1px solid #eee;padding-top:8px}.token-box{margin-top:20px;padding:10px 14px;border:2px dashed #999;border-radius:6px;text-align:center;font-size:11px;color:#666}.token-code{font-family:monospace;font-size:16px;font-weight:700;color:#1a1a1a;letter-spacing:2px;display:block;margin-top:4px}</style></head><body>
    <h1>📋 Görüşme Transkripti</h1>
    <hr>
    <table class="meta-table">
      <tr><td class="label">Tarih:</td><td class="value">${dateStr}</td></tr>
      <tr><td class="label">Saat:</td><td class="value">${timeStr}</td></tr>
      ${resolvedLawyer ? `<tr><td class="label">Avukat:</td><td class="value">${resolvedLawyer}</td></tr>` : ''}
      ${resolvedClient ? `<tr><td class="label">Müvekkil:</td><td class="value">${resolvedClient}</td></tr>` : ''}
      <tr><td class="label">Görüşme Türü:</td><td class="value">${typeLabel}</td></tr>
      ${durationSec ? `<tr><td class="label">Süre:</td><td class="value">${formatDuration(durationSec)}</td></tr>` : ''}
      <tr><td class="label">Katılımcılar:</td><td class="value">${resolvedParticipants.join(', ')}</td></tr>
      <tr><td class="label">Oda:</td><td class="value">${pdfRoomName}</td></tr>
    </table>
    <hr>
    <table>${transcriptRows}</table>
    <div class="token-box">
      Doğrulama Kodu (Bu belgenin orijinalliğini doğrulamak için kullanılır)
      <span class="token-code">${token}</span>
    </div>
    <div class="footer">Bu belge Avukatımdan platformu tarafından otomatik olarak oluşturulmuştur. • ${new Date().toLocaleString('tr-TR')}</div></body></html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => { printWindow.print(); }, 500);
    }
  };

  // Create or reuse existing transcript record for this appointment
  const createTranscriptRecord = useCallback(async () => {
    try {
      const { data: existing } = await supabase
        .from('meeting_transcripts')
        .select('id, participants, verification_token')
        .eq('appointment_id', appointmentId)
        .is('ended_at', null)
        .order('started_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existing) {
        setCurrentTranscriptId(existing.id);
        verificationTokenRef.current = existing.verification_token || null;
        meetingStartTime.current = new Date();
        const currentParticipants = existing.participants || [];
        if (!currentParticipants.includes(displayName)) {
          await supabase.from('meeting_transcripts').update({
            participants: [...currentParticipants, displayName]
          }).eq('id', existing.id);
        }
        return existing.id;
      }

      const token = generateVerificationToken();
      verificationTokenRef.current = token;

      const { data, error } = await supabase
        .from('meeting_transcripts')
        .insert({
          appointment_id: appointmentId,
          room_name: roomName,
          transcript_content: [],
          started_at: new Date().toISOString(),
          participants: [displayName],
          verification_token: token,
          lawyer_name: lawyerName || null,
          client_name: clientName || null,
          consultation_type: consultationType || null,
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
  }, [appointmentId, roomName, displayName, lawyerName, clientName, consultationType]);

  const saveTranscriptsToDb = useCallback(async () => {
    if (!currentTranscriptId || transcripts.length === 0) return;
    try {
      const transcriptData = transcripts.map(t => ({
        id: t.id, speaker: t.speaker, text: t.text, timestamp: t.timestamp.toISOString()
      }));
      await supabase.from('meeting_transcripts').update({
        transcript_content: transcriptData as unknown as Json,
        duration_seconds: meetingDuration
      }).eq('id', currentTranscriptId);
    } catch (error) {
      console.error('Error saving transcripts:', error);
    }
  }, [currentTranscriptId, transcripts, meetingDuration]);

  const finalizeTranscript = useCallback(async () => {
    if (!currentTranscriptId) return;
    try {
      const transcriptData = transcripts.map(t => ({
        id: t.id, speaker: t.speaker, text: t.text, timestamp: t.timestamp.toISOString()
      }));
      await supabase.from('meeting_transcripts').update({
        transcript_content: transcriptData as unknown as Json,
        ended_at: new Date().toISOString(),
        duration_seconds: meetingDuration
      }).eq('id', currentTranscriptId);

      // Auto-export PDF if transcripts exist
      if (transcripts.length > 0) {
        try {
          generateTranscriptPdf(transcripts, roomName, meetingDuration);
        } catch (pdfErr) {
          console.error('Auto PDF export failed:', pdfErr);
        }
      }

      toast({ title: "Görüşme Tamamlandı", description: "Transkript kaydedildi ve PDF olarak indirildi." });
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
        .not('ended_at', 'is', null) // Only show finalized transcripts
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
        participants: t.participants || [],
        verification_token: (t as any).verification_token || null,
        lawyer_name: (t as any).lawyer_name || null,
        client_name: (t as any).client_name || null,
        consultation_type: (t as any).consultation_type || null,
      }));
      setPastTranscripts(formattedData);
    } catch (error) {
      console.error('Error fetching past transcripts:', error);
    } finally {
      setLoadingPastTranscripts(false);
    }
  }, [appointmentId]);

  const downloadTranscript = (transcriptEntries: TranscriptEntry[], transcriptRoomName?: string, formatType: 'txt' | 'pdf' = 'txt', pastTranscript?: PastTranscript) => {
    if (transcriptEntries.length === 0) {
      toast({ title: "Transkript Boş", description: "Henüz transkript kaydı bulunmamaktadır.", variant: "destructive" });
      return;
    }
    const filename = `transcript_${transcriptRoomName || roomName}_${new Date().toISOString().split('T')[0]}`;
    if (formatType === 'pdf') {
      generateTranscriptPdf(
        transcriptEntries,
        transcriptRoomName || roomName,
        pastTranscript?.duration_seconds || undefined,
        pastTranscript?.verification_token || verificationTokenRef.current || undefined,
        pastTranscript?.lawyer_name || lawyerName || undefined,
        pastTranscript?.client_name || clientName || undefined,
        pastTranscript?.consultation_type || consultationType || undefined,
        pastTranscript?.participants || undefined
      );
      toast({ title: "PDF Hazır", description: "Yazdır dialogundan PDF olarak kaydedin." });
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


  // Recording notification channel - listen for recording events from other participant
  useEffect(() => {
    const channel = supabase.channel(`recording-${appointmentId}`, {
      config: { broadcast: { self: false } }
    });
    channel.on('broadcast', { event: 'recording_status' }, (payload: any) => {
      const { status, recorderName } = payload.payload;
      if (status === 'started') {
        setRecordingNotified(true);
        toast({
          title: "🔴 Kayıt Başlatıldı",
          description: `${recorderName} görüşmeyi kaydetmeye başladı. KVKK kapsamında bilgilendirildiniz.`,
          variant: "destructive",
        });
      } else if (status === 'stopped') {
        setRecordingNotified(false);
        toast({
          title: "Kayıt Durduruldu",
          description: `${recorderName} kaydı durdurdu.`,
        });
      }
    });
    channel.subscribe();
    recordingChannelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      recordingChannelRef.current = null;
    };
  }, [appointmentId, toast]);

  // Fetch past recordings
  const fetchPastRecordings = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('meeting_recordings')
        .select('*')
        .eq('appointment_id', appointmentId)
        .order('created_at', { ascending: false });
      setPastRecordings(data || []);
    } catch (err) {
      console.error('Error fetching recordings:', err);
    }
  }, [appointmentId]);

  useEffect(() => {
    fetchPastRecordings();
  }, [fetchPastRecordings]);

  // Start browser-based recording via MediaRecorder
  const startBrowserRecording = async () => {
    try {
      // Get audio from microphone
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Try to get display (screen) + audio
      let combinedStream: MediaStream;
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: { width: 1280, height: 720 },
          audio: true
        });
        // Combine display video + mic audio
        const tracks = [
          ...displayStream.getVideoTracks(),
          ...audioStream.getAudioTracks(),
        ];
        // Also include display audio if available
        const displayAudioTracks = displayStream.getAudioTracks();
        if (displayAudioTracks.length > 0) {
          tracks.push(...displayAudioTracks);
        }
        combinedStream = new MediaStream(tracks);
        
        // When user stops screen share, stop recording
        displayStream.getVideoTracks()[0].onended = () => {
          stopBrowserRecording();
        };
      } catch {
        // If screen share denied, record audio only
        combinedStream = audioStream;
        toast({
          title: "Yalnızca Ses Kaydı",
          description: "Ekran paylaşımı reddedildi, yalnızca ses kaydedilecek.",
        });
      }

      recordingStreamRef.current = combinedStream;
      recordedChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : 'audio/webm';

      const recorder = new MediaRecorder(combinedStream, { mimeType });
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        await uploadRecording();
      };

      recorder.start(1000); // Collect data every second
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingDuration(0);

      // Start recording timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      // Log event
      await logEvent('recording_start', 'self', displayName);

      // Notify other participant via realtime
      if (recordingChannelRef.current) {
        recordingChannelRef.current.send({
          type: 'broadcast',
          event: 'recording_status',
          payload: { status: 'started', recorderName: displayName }
        });
      }

      // Also send DB notification
      try {
        const { data: meeting } = await supabase.from('meetings').select('client_id, lawyer_id').eq('appointment_id', appointmentId).single();
        if (meeting) {
          const notifyUserId = userRole === 'lawyer' ? meeting.client_id : meeting.lawyer_id;
          if (notifyUserId) {
            await supabase.from('notifications').insert({
              user_id: notifyUserId,
              type: 'recording_started',
              title: '🔴 Görüşme Kaydediliyor',
              message: `${displayName} görüşmeyi kaydetmeye başladı. KVKK kapsamında bilgilendirildiniz.`,
              related_id: appointmentId,
              related_type: 'appointment'
            });
          }
        }
      } catch (err) {
        console.error('Failed to send recording notification:', err);
      }

      toast({ title: "🔴 Kayıt Başlatıldı", description: "Görüşme kaydediliyor. Karşı tarafa bildirim gönderildi." });
    } catch (err: any) {
      console.error('Recording failed:', err);
      toast({ variant: "destructive", title: "Kayıt Hatası", description: "Kayıt başlatılamadı. Mikrofon ve ekran paylaşım izinlerini kontrol edin." });
    }
  };

  const stopBrowserRecording = useCallback(async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    // Stop all tracks
    if (recordingStreamRef.current) {
      recordingStreamRef.current.getTracks().forEach(t => t.stop());
      recordingStreamRef.current = null;
    }
    // Stop timer
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setIsRecording(false);

    await logEvent('recording_stop', 'self', displayName, recordingDuration);

    // Notify other participant
    if (recordingChannelRef.current) {
      recordingChannelRef.current.send({
        type: 'broadcast',
        event: 'recording_status',
        payload: { status: 'stopped', recorderName: displayName }
      });
    }
  }, [recordingDuration, displayName]);

  const uploadRecording = async () => {
    if (recordedChunksRef.current.length === 0) return;
    setIsUploadingRecording(true);
    try {
      const hasVideo = recordedChunksRef.current[0].type.includes('video');
      const mimeType = hasVideo ? 'video/webm' : 'audio/webm';
      const ext = hasVideo ? 'webm' : 'webm';
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const fileName = `recording_${appointmentId}_${Date.now()}.${ext}`;
      const filePath = `${appointmentId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('meeting-recordings')
        .upload(filePath, blob, { contentType: mimeType });

      if (uploadError) throw uploadError;

      // Get lawyer/client IDs from URL params (passed as props) 
      const searchParams = new URLSearchParams(window.location.search);
      const lawyerIdParam = searchParams.get('lawyerId') || '';
      const clientIdParam = searchParams.get('clientId') || '';

      await supabase.from('meeting_recordings').insert({
        appointment_id: appointmentId,
        room_name: roomName,
        recorded_by: userRole === 'lawyer' ? lawyerIdParam : clientIdParam,
        recorded_by_role: userRole,
        file_path: filePath,
        file_name: fileName,
        file_size: blob.size,
        mime_type: mimeType,
        duration_seconds: recordingDuration,
        lawyer_id: lawyerIdParam,
        client_id: clientIdParam,
        lawyer_name: lawyerName || null,
        client_name: clientName || null,
        consultation_type: consultationType || null,
      });

      recordedChunksRef.current = [];
      await fetchPastRecordings();
      toast({ title: "Kayıt Yüklendi", description: "Görüşme kaydı başarıyla kaydedildi. İki taraf da indirebilir." });
    } catch (err: any) {
      console.error('Upload error:', err);
      toast({ variant: "destructive", title: "Yükleme Hatası", description: "Kayıt yüklenirken hata oluştu." });
      // Fallback: download locally
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recording_${appointmentId}_${Date.now()}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsUploadingRecording(false);
    }
  };

  const downloadRecording = async (filePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage.from('meeting-recordings').download(filePath);
      if (error) throw error;
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({ title: "İndiriliyor", description: "Kayıt dosyası indiriliyor." });
    } catch (err) {
      console.error('Download error:', err);
      toast({ variant: "destructive", title: "İndirme Hatası", description: "Dosya indirilemedi." });
    }
  };

  // Recording confirmation
  const handleRecordClick = () => {
    if (isRecording) {
      stopBrowserRecording();
      return;
    }
    setShowRecordConfirm(true);
  };

  const confirmStartRecording = async () => {
    setShowRecordConfirm(false);
    await startBrowserRecording();
  };

  // ─── Bilateral Web Speech API Transcription ────────────────────────────────
  // Subscribe to realtime channel for receiving other participant's transcript entries
  const setupRealtimeTranscript = useCallback(() => {
    if (realtimeChannelRef.current) return;
    const channel = supabase.channel(`transcript-${appointmentId}`, {
      config: { broadcast: { self: false } }
    });
    channel.on('broadcast', { event: 'transcript_entry' }, (payload: any) => {
      const entry = payload.payload as { id: string; speaker: string; text: string; timestamp: string };
      if (entry && !processedEntryIds.current.has(entry.id)) {
        processedEntryIds.current.add(entry.id);
        setTranscripts(prev => [...prev, {
          id: entry.id,
          speaker: entry.speaker,
          text: entry.text,
          timestamp: new Date(entry.timestamp)
        }]);
      }
    });
    channel.subscribe();
    realtimeChannelRef.current = channel;
  }, [appointmentId]);

  const broadcastTranscriptEntry = useCallback((entry: TranscriptEntry) => {
    if (realtimeChannelRef.current) {
      realtimeChannelRef.current.send({
        type: 'broadcast',
        event: 'transcript_entry',
        payload: {
          id: entry.id,
          speaker: entry.speaker,
          text: entry.text,
          timestamp: entry.timestamp.toISOString()
        }
      });
    }
  }, []);

  const startSpeechRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({ variant: "destructive", title: "Desteklenmiyor", description: "Tarayıcınız konuşma tanıma özelliğini desteklemiyor." });
      return;
    }

    // Setup realtime channel for bilateral sync
    setupRealtimeTranscript();

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'tr-TR';

    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript.trim();
          if (text) {
            const entry: TranscriptEntry = {
              id: `stt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              speaker: displayName,
              text,
              timestamp: new Date()
            };
            processedEntryIds.current.add(entry.id);
            setTranscripts(prev => [...prev, entry]);
            // Broadcast to other participant
            broadcastTranscriptEntry(entry);
          }
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error !== 'no-speech') {
        setIsTranscribing(false);
      }
    };

    recognition.onend = () => {
      if (isTranscribing && recognitionRef.current) {
        try { recognitionRef.current.start(); } catch {}
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsTranscribing(true);
    setShowTranscript(true);

    // Add system entry showing who is currently active
    const activeParticipants = Array.from(participantsRef.current.values()).map(p => p.name);
    const systemEntry: TranscriptEntry = {
      id: `sys-start-${Date.now()}`,
      speaker: '📋 Sistem',
      text: `Transkript başlatıldı. Aktif katılımcılar: ${activeParticipants.length > 0 ? activeParticipants.join(', ') : displayName}`,
      timestamp: new Date()
    };
    processedEntryIds.current.add(systemEntry.id);
    setTranscripts(prev => [...prev, systemEntry]);
    broadcastTranscriptEntry(systemEntry);

    toast({ title: "Transkript Başlatıldı", description: "Konuşmanız metne dönüştürülüyor. Karşı tarafın konuşmaları da canlı olarak aktarılacak." });
  }, [displayName, isTranscribing, toast, setupRealtimeTranscript, broadcastTranscriptEntry]);

  const stopSpeechRecognition = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsTranscribing(false);
    toast({ title: "Transkript Durduruldu", description: "Konuşma tanıma kapatıldı." });
  }, [toast]);

  const handleTranscriptToggle = () => {
    if (isTranscribing) {
      stopSpeechRecognition();
    } else {
      setShowTranscriptConsent(true);
    }
  };

  const confirmTranscriptConsent = () => {
    setShowTranscriptConsent(false);
    startSpeechRecognition();
  };

  // Cleanup speech recognition, realtime channels, and recording on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }
      if (realtimeChannelRef.current) {
        supabase.removeChannel(realtimeChannelRef.current);
        realtimeChannelRef.current = null;
      }
      // Stop recording if active
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (recordingStreamRef.current) {
        recordingStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    fetchPastTranscripts();
  }, [fetchPastTranscripts]);

  useEffect(() => {
    return () => {
      if (durationInterval.current) clearInterval(durationInterval.current);
      if (transcriptSaveInterval.current) clearInterval(transcriptSaveInterval.current);
    };
  }, []);

  const handleApiReady = async (externalApi: any) => {
    apiRef.current = externalApi;
    await createTranscriptRecord();

    durationInterval.current = setInterval(() => {
      setMeetingDuration(prev => prev + 1);
    }, 1000);

    transcriptSaveInterval.current = setInterval(() => {
      saveTranscriptsToDb();
    }, 30000);

    // ─── Participant Tracking ────────────────────────────────
    meetingStartTimeMs.current = Date.now();

    // Track if user actually joined the conference
    const conferenceJoinedRef = { current: false };

    externalApi.addListener('videoConferenceJoined', async (event: any) => {
      conferenceJoinedRef.current = true;
      if (!sessionLoggedRef.current) {
        sessionLoggedRef.current = true;
        await logEvent('join', event.id, displayName);
      }
      participantsRef.current.set(event.id, { id: event.id, name: displayName, joinTime: Date.now() });
      setParticipantEvents(prev => [...prev, { id: event.id, name: displayName, joinTime: Date.now() }]);
      toast({ title: "Görüşme Başladı", description: "Video görüşmesine katıldınız. Transkript otomatik olarak başlatılıyor." });

      // Auto-start transcript (skip consent dialog, auto-approve)
      setTimeout(() => {
        if (!recognitionRef.current) {
          console.log('[Transcript] Auto-starting transcript...');
          setupRealtimeTranscript();
          const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          if (!SpeechRecognition) {
            console.error('[Transcript] SpeechRecognition API not available in this browser');
            toast({ variant: "destructive", title: "Desteklenmiyor", description: "Tarayıcınız konuşma tanıma özelliğini desteklemiyor. Chrome kullanmanız önerilir." });
            return;
          }
          console.log('[Transcript] SpeechRecognition API found, creating instance...');
          
          // Request a separate mic stream for Speech API to ensure it works alongside Jitsi
          navigator.mediaDevices.getUserMedia({ audio: true }).then((micStream) => {
            console.log('[Transcript] Got separate mic stream for Speech API');
            
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'tr-TR';
            
            let resultCount = 0;
            recognition.onresult = (evt: any) => {
              for (let i = evt.resultIndex; i < evt.results.length; i++) {
                if (evt.results[i].isFinal) {
                  const text = evt.results[i][0].transcript.trim();
                  resultCount++;
                  console.log(`[Transcript] Final result #${resultCount}: "${text}"`);
                  if (text) {
                    const entry: TranscriptEntry = {
                      id: `stt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                      speaker: displayName,
                      text,
                      timestamp: new Date()
                    };
                    processedEntryIds.current.add(entry.id);
                    setTranscripts(prev => [...prev, entry]);
                    broadcastTranscriptEntry(entry);
                  }
                }
              }
            };
            recognition.onerror = (evt: any) => {
              console.error('[Transcript] Speech recognition error:', evt.error);
              // If not-allowed, the mic is blocked - retry after a delay
              if (evt.error === 'not-allowed' || evt.error === 'audio-capture') {
                console.log('[Transcript] Mic access issue, retrying in 3s...');
                setTimeout(() => {
                  if (recognitionRef.current) {
                    try { recognitionRef.current.start(); } catch (e) { console.error('[Transcript] Retry start failed:', e); }
                  }
                }, 3000);
              }
            };
            recognition.onstart = () => {
              console.log('[Transcript] Speech recognition STARTED successfully');
            };
            recognition.onend = () => {
              console.log('[Transcript] Speech recognition ended, auto-restarting...');
              if (recognitionRef.current) {
                try { recognitionRef.current.start(); } catch (e) { console.error('[Transcript] Auto-restart failed:', e); }
              }
            };
            recognitionRef.current = recognition;
            recognition.start();
            setIsTranscribing(true);
            setShowTranscript(true);

            // Add system entry
            const activeNames = Array.from(participantsRef.current.values()).map(p => p.name);
            const sysEntry: TranscriptEntry = {
              id: `sys-start-${Date.now()}`,
              speaker: '📋 Sistem',
              text: `Transkript otomatik başlatıldı. Aktif katılımcılar: ${activeNames.join(', ') || displayName}`,
              timestamp: new Date()
            };
            processedEntryIds.current.add(sysEntry.id);
            setTranscripts(prev => [...prev, sysEntry]);
            broadcastTranscriptEntry(sysEntry);
          }).catch((micErr) => {
            console.error('[Transcript] Could not get mic stream:', micErr);
            // Try without separate stream anyway
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'tr-TR';
            recognition.onresult = (evt: any) => {
              for (let i = evt.resultIndex; i < evt.results.length; i++) {
                if (evt.results[i].isFinal) {
                  const text = evt.results[i][0].transcript.trim();
                  if (text) {
                    const entry: TranscriptEntry = {
                      id: `stt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                      speaker: displayName,
                      text,
                      timestamp: new Date()
                    };
                    processedEntryIds.current.add(entry.id);
                    setTranscripts(prev => [...prev, entry]);
                    broadcastTranscriptEntry(entry);
                  }
                }
              }
            };
            recognition.onerror = (evt: any) => console.error('[Transcript] Fallback error:', evt.error);
            recognition.onend = () => {
              if (recognitionRef.current) {
                try { recognitionRef.current.start(); } catch {}
              }
            };
            recognitionRef.current = recognition;
            recognition.start();
            setIsTranscribing(true);
            setShowTranscript(true);
          });
        } else {
          console.log('[Transcript] Recognition already active, skipping auto-start');
        }
      }, 3000); // 3s delay to let Jitsi fully initialize and mic settle
    });

    externalApi.addListener('videoConferenceLeft', async () => {
      // Ignore if user never actually joined the conference (e.g. during auth/host flow)
      if (!conferenceJoinedRef.current) return;
      const self = Array.from(participantsRef.current.values()).find(p => p.name === displayName);
      const durationSec = self ? Math.round((Date.now() - self.joinTime) / 1000) : meetingDuration;
      setParticipantEvents(prev => prev.map(ev =>
        ev.name === displayName && !ev.leaveTime ? { ...ev, leaveTime: Date.now() } : ev
      ));
      // Auto-stop recording if active
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        await stopBrowserRecording();
      }
      await logEvent('leave', 'self', displayName, durationSec);
      await finalizeTranscript();
      stopSpeechRecognition();
      if (onClose) onClose();
    });

    externalApi.addListener('participantJoined', async (event: any) => {
      const name = event.displayName || 'Unknown';
      participantsRef.current.set(event.id, { id: event.id, name, joinTime: Date.now() });
      setParticipantEvents(prev => [...prev, { id: event.id, name, joinTime: Date.now() }]);
      setOtherParticipantInRoom(true);

      if (currentTranscriptId && name !== 'Unknown') {
        try {
          const { data } = await supabase.from('meeting_transcripts').select('participants').eq('id', currentTranscriptId).single();
          const currentParticipants = data?.participants || [];
          if (!currentParticipants.includes(name)) {
            await supabase.from('meeting_transcripts').update({ participants: [...currentParticipants, name] }).eq('id', currentTranscriptId);
          }
        } catch {}
      }

      // Add join entry to transcript if transcribing
      if (isTranscribing && name !== 'Unknown') {
        const joinEntry: TranscriptEntry = {
          id: `sys-join-${Date.now()}-${event.id}`,
          speaker: '📋 Sistem',
          text: `${name} görüşmeye katıldı. (${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })})`,
          timestamp: new Date()
        };
        processedEntryIds.current.add(joinEntry.id);
        setTranscripts(prev => [...prev, joinEntry]);
        broadcastTranscriptEntry(joinEntry);
      }
    });

    externalApi.addListener('participantLeft', async (event: any) => {
      const participant = participantsRef.current.get(event.id);
      if (participant) {
        // Add leave entry to transcript if transcribing
        if (isTranscribing) {
          const dur = Math.round((Date.now() - participant.joinTime) / 1000);
          const leaveEntry: TranscriptEntry = {
            id: `sys-leave-${Date.now()}-${event.id}`,
            speaker: '📋 Sistem',
            text: `${participant.name} görüşmeden ayrıldı. (Katılım süresi: ${formatDuration(dur)})`,
            timestamp: new Date()
          };
          processedEntryIds.current.add(leaveEntry.id);
          setTranscripts(prev => [...prev, leaveEntry]);
          broadcastTranscriptEntry(leaveEntry);
        }

        setParticipantEvents(prev => prev.map(ev =>
          ev.id === event.id && !ev.leaveTime ? { ...ev, leaveTime: Date.now() } : ev
        ));
        participantsRef.current.delete(event.id);
        setOtherParticipantInRoom(participantsRef.current.size > 0);
      }
    });

    // Jitsi native recording status (informational only, we use MediaRecorder)
    externalApi.addListener('recordingStatusChanged', async (event: any) => {
      // No-op: we handle recording via MediaRecorder
    });

    // Jitsi native transcription events (if available)
    externalApi.addListener('transcriptionChunkReceived', (event: any) => {
      if (event.text) {
        const newEntry: TranscriptEntry = {
          id: `jitsi-${Date.now()}`,
          speaker: event.participant?.name || displayName,
          text: event.text,
          timestamp: new Date()
        };
        setTranscripts(prev => [...prev, newEntry]);
      }
    });

    externalApi.addListener('readyToClose', async () => {
      if (!conferenceJoinedRef.current) return;
      await finalizeTranscript();
      stopSpeechRecognition();
      if (onClose) onClose();
    });
  };

  return (
    <div className="relative w-full space-y-4">
      {/* Recording notification banner for other party */}
      {recordingNotified && !isRecording && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-xl text-sm">
          <CircleDot className="h-4 w-4 text-destructive animate-pulse" />
          <span className="text-foreground font-medium">Karşı taraf bu görüşmeyi kaydetmektedir.</span>
        </div>
      )}

      {/* Upload indicator */}
      {isUploadingRecording && (
        <div className="flex items-center gap-2 p-3 bg-primary/10 border border-primary/30 rounded-xl text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-foreground font-medium">Kayıt yükleniyor...</span>
        </div>
      )}

      {/* Timer Bar */}
      <div className="flex items-center justify-between p-3 bg-card/80 backdrop-blur-sm border border-border rounded-xl flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <Badge variant={isRecording ? "destructive" : "secondary"} className="gap-1">
            {isRecording && <CircleDot className="h-3 w-3 animate-pulse" />}
            {isRecording ? `Kayıt ${formatDuration(recordingDuration)}` : "Kayıt Yok"}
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
        <div className="flex items-center gap-2 flex-wrap">
          {/* Recording button - available to both parties */}
          <Button variant={isRecording ? "destructive" : "outline"} size="sm" onClick={handleRecordClick} disabled={isUploadingRecording}>
            {isRecording ? <Square className="h-4 w-4 mr-1" /> : <Video className="h-4 w-4 mr-1" />}
            {isRecording ? "Kaydı Durdur" : "Kaydet"}
          </Button>
          {/* Transcript Status (auto-started, cannot be stopped) */}
          <Badge variant="outline" className="border-green-600/30 text-green-600 gap-1 py-1.5 px-3">
            <Mic className="h-3.5 w-3.5 animate-pulse" />
            Transkript Aktif
          </Badge>
          <Button variant={showTranscript ? "default" : "outline"} size="sm" onClick={() => setShowTranscript(!showTranscript)}>
            <FileText className="h-4 w-4 mr-1" /> Metin
          </Button>
          <Button variant={showPastTranscripts ? "default" : "outline"} size="sm" onClick={() => setShowPastTranscripts(!showPastTranscripts)}>
            <History className="h-4 w-4 mr-1" /> Geçmiş
          </Button>
          <Button variant={showPastRecordings ? "default" : "outline"} size="sm" onClick={() => { setShowPastRecordings(!showPastRecordings); if (!showPastRecordings) fetchPastRecordings(); }}>
            <DownloadCloud className="h-4 w-4 mr-1" /> Kayıtlar
          </Button>
          <Button variant={showHeatmap ? "default" : "outline"} size="sm" onClick={() => setShowHeatmap(!showHeatmap)}>
            <Users className="h-4 w-4 mr-1" /> Katılım
          </Button>
          <Button variant={showCompliance ? "default" : "outline"} size="sm" onClick={() => setShowCompliance(!showCompliance)}>
            <ShieldCheck className="h-4 w-4 mr-1" /> Uyum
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
            <h4 className="font-semibold mb-2 text-foreground flex items-center gap-2">
              Canlı Transkript
              {isTranscribing && (
                <Badge variant="outline" className="text-green-600 border-green-600/30 gap-1 text-[10px]">
                  <Mic className="h-2.5 w-2.5 animate-pulse" /> Dinleniyor
                </Badge>
              )}
            </h4>
            <ScrollArea className="h-32">
              {transcripts.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {isTranscribing ? "Konuşmaya başlayın, metin burada görünecek..." : "Transkript başlatmak için yukarıdaki butonu kullanın."}
                </p>
              ) : (
                <div className="space-y-2">
                  {transcripts.map((t) => (
                    <div key={t.id} className="text-sm">
                      <span className="text-xs text-muted-foreground mr-1">
                        [{t.timestamp.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}]
                      </span>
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
                      onDownload={(fmt) => downloadTranscript(pt.transcript_content, pt.room_name, fmt, pt)}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      )}

      {/* Participant Heatmap */}
      {showHeatmap && (
        <ParticipantHeatmap
          events={participantEvents}
          meetingStartTime={meetingStartTimeMs.current}
          meetingDuration={meetingDuration}
        />
      )}

      {/* Compliance Check */}
      {showCompliance && (
        <TranscriptComplianceCheck transcripts={transcripts} />
      )}

      {/* Past Recordings */}
      {showPastRecordings && (
        <Card className="border-border bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="h-4 w-4 text-primary" />
              Görüşme Kayıtları
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {pastRecordings.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Henüz kayıt bulunmuyor.</p>
            ) : (
              <ScrollArea className="max-h-48">
                <div className="space-y-2">
                  {pastRecordings.map((rec: any) => (
                    <div key={rec.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {format(new Date(rec.created_at), "d MMMM yyyy, HH:mm", { locale: tr })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {rec.recorded_by_role === 'lawyer' ? 'Avukat' : 'Müvekkil'} tarafından •{' '}
                          {rec.duration_seconds ? `${Math.floor(rec.duration_seconds / 60)}dk ${rec.duration_seconds % 60}sn` : 'N/A'} •{' '}
                          {(rec.file_size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => downloadRecording(rec.file_path, rec.file_name)}>
                        <DownloadCloud className="h-4 w-4 mr-1" /> İndir
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      )}

      {/* Jitsi Meeting */}
      <div
        className="w-full rounded-xl overflow-hidden border border-border"
        style={{ minHeight: isMobileDevice ? 'calc(100vh - 160px)' : '500px' }}
      >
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
            requireDisplayName: false,
            enableLobby: false,
            enableInsecureRoomNameWarning: false,
            hideLoginButton: true,
            disableInviteFunctions: true,
            remoteVideoMenu: { disableKick: true, disableGrantModerator: true },
            notifications: [],
            disableModeratorIndicator: true,
            enableClosePage: false,
            ...(isMobileDevice
              ? {
                  resolution: 360,
                  constraints: {
                    video: {
                      facingMode: 'user',
                    }
                  },
                  disableSimulcast: true,
                  enableLayerSuspension: true,
                }
              : {
                  resolution: 720,
                  constraints: {
                    video: {
                      height: { ideal: 720, max: 720, min: 180 },
                      width: { ideal: 1280, max: 1280, min: 320 },
                      facingMode: 'user',
                    }
                  },
                }
            ),
          }}
          interfaceConfigOverwrite={{
            TOOLBAR_BUTTONS: isMobileDevice
              ? ['microphone', 'camera', 'fullscreen', 'hangup', 'chat', 'tileview']
              : [
                  'microphone', 'camera', 'closedcaptions', 'desktop',
                  'fullscreen', 'fodeviceselection', 'hangup', 'chat',
                  'settings', 'raisehand',
                  'videoquality', 'tileview', 'help', 'transcribing'
                ],
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            TILE_VIEW_MAX_COLUMNS: isMobileDevice ? 1 : 2,
            MOBILE_APP_PROMO: false,
            DISABLE_VIDEO_BACKGROUND: isMobileDevice,
            filmStripOnly: false,
          }}
          userInfo={{ displayName, email: '' }}
          onApiReady={handleApiReady}
          onReadyToClose={() => { if (onClose) onClose(); }}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = isMobileDevice ? 'calc(100vh - 160px)' : '500px';
            iframeRef.style.width = '100%';
            iframeRef.style.border = 'none';
          }}
          spinner={() => (
            <div className="flex items-center justify-center" style={{ height: isMobileDevice ? 'calc(100vh - 160px)' : '500px' }}>
              <div className="text-center space-y-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                <p className="text-muted-foreground text-sm">Görüşme yükleniyor...</p>
              </div>
            </div>
          )}
        />
      </div>

      {/* Recording Confirmation Dialog */}
      <AlertDialog open={showRecordConfirm} onOpenChange={setShowRecordConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-destructive" />
              Görüşme Kaydı Onayı
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>Görüşmeyi kaydetmeye başlamak istediğinize emin misiniz?</p>
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm">
                  <p className="font-medium text-foreground mb-1">KVKK Uyarısı</p>
                  <p className="text-muted-foreground text-xs">
                    Karşı tarafa kayıt başlatıldığına dair anlık bildirim gönderilecektir.
                    Kayıtların saklanması ve hukuka uygun kullanılması sorumluluğu size aittir.
                  </p>
                </div>
                <ul className="text-sm text-muted-foreground list-disc pl-4 space-y-1">
                  <li>Karşı tarafa anlık bildirim gönderilecek</li>
                  <li>Ekran paylaşımı + mikrofon kaydedilecek</li>
                  <li>Kayıt Supabase'e yüklenecek, iki taraf da indirebilecek</li>
                  <li>Ekran paylaşımı reddedilirse yalnızca ses kaydedilecek</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStartRecording} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              <Video className="h-4 w-4 mr-2" />
              Kaydı Başlat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Transcript Consent Dialog */}
      <AlertDialog open={showTranscriptConsent} onOpenChange={setShowTranscriptConsent}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Mic className="h-5 w-5 text-primary" />
              Konuşma Tanıma İzni
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>
                  Görüşme sırasında konuşmaların <strong className="text-foreground">otomatik olarak metne dönüştürülmesini</strong> başlatmak üzeresiniz.
                </p>
                <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-sm">
                  <p className="font-medium text-foreground mb-1">KVKK Bilgilendirmesi</p>
                  <p className="text-muted-foreground text-xs">
                    Transkript verileri yalnızca bu görüşme kapsamında kaydedilecek ve tarafınızca erişilebilir olacaktır.
                    Her iki tarafın da onayı ile bu özellik kullanılmaktadır.
                  </p>
                </div>
                <ul className="text-sm text-muted-foreground list-disc pl-4 space-y-1">
                  <li>Tarayıcınızın mikrofon erişimine izin vermeniz gerekecek</li>
                  <li>Konuşmalar gerçek zamanlı olarak metne dönüştürülecek</li>
                  <li>Transkript görüşme sonunda kaydedilecek</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={confirmTranscriptConsent}>
              <Mic className="h-4 w-4 mr-2" />
              Onaylıyorum, Başlat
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
          {transcript.verification_token && (
            <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
              Token: {transcript.verification_token}
            </p>
          )}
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

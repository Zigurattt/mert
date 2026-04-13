import { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTestMode } from "@/contexts/TestModeContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import Header from "@/components/Header";
import { JitsiMeet } from "@/components/JitsiMeet";
import { MeetingAccessPopup } from "@/components/MeetingAccessPopup";
import { createMeeting, getMeetingByAppointment } from "@/utils/meetingService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2, ArrowLeft, Video, Clock, Shield, User, Mic, MicOff,
  VideoIcon, VideoOff, StickyNote, Save, Calendar, Phone
} from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface MeetingNote {
  id: string;
  text: string;
  timestamp: Date;
}

const VideoMeeting = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isTestMode } = useTestMode();
  const { toast } = useToast();

  const appointmentId = searchParams.get("appointmentId") || "";
  const lawyerId = searchParams.get("lawyerId") || "";
  const clientId = searchParams.get("clientId") || "";
  const userRole = (searchParams.get("role") as "lawyer" | "client") || "client";
  const displayName = searchParams.get("name") || user?.user_metadata?.name || "Kullanıcı";
  const appointmentDate = searchParams.get("date") || "";
  const appointmentTime = searchParams.get("time") || "";
  const durationMinutes = searchParams.get("duration") ? parseInt(searchParams.get("duration")!) : undefined;

  const [showAccessPopup, setShowAccessPopup] = useState(true);
  const [showMeeting, setShowMeeting] = useState(false);
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  // Participant info
  const [lawyerName, setLawyerName] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [consultationType, setConsultationType] = useState<string>("");

  // Notes
  const [notes, setNotes] = useState<MeetingNote[]>([]);
  const [currentNote, setCurrentNote] = useState("");
  const [showNotes, setShowNotes] = useState(false);

  // Meeting timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const isDemo = isTestMode || appointmentId.startsWith("demo-");

  useEffect(() => {
    if (isDemo) {
      // Demo modda gerçek DB sorgusu yapmadan lokal Jitsi odası oluştur
      const demoRoomId = `Avukatimdan-Demo-${Math.floor(100000 + Math.random() * 900000)}`;
      setMeetingId(`demo-meeting-${Date.now()}`);
      setRoomName(demoRoomId);
      setLawyerName(displayName || "Demo Avukat");
      setClientName("Demo Müvekkil");
      setConsultationType("danismanlik");
      setIsLoading(false);
      return;
    }
    if (appointmentId) {
      initializeMeeting();
    } else {
      setIsLoading(false);
    }
  }, [appointmentId, isDemo]);

  // Fetch participant names (skip in demo)
  useEffect(() => {
    if (isDemo) return;
    const fetchNames = async () => {
      if (lawyerId) {
        const { data } = await supabase.from("lawyers").select("name").eq("id", lawyerId).maybeSingle();
        if (data) setLawyerName(data.name);
      }
      if (clientId) {
        const { data } = await supabase.from("clients").select("name").eq("id", clientId).maybeSingle();
        if (data) setClientName(data.name);
      }
      if (appointmentId) {
        const { data } = await supabase.from("appointments").select("consultation_type").eq("id", appointmentId).maybeSingle();
        if (data) setConsultationType(data.consultation_type);
      }
    };
    fetchNames();
  }, [lawyerId, clientId, appointmentId, isDemo]);

  // Start timer when meeting starts
  useEffect(() => {
    if (showMeeting) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [showMeeting]);

  const initializeMeeting = async () => {
    setIsLoading(true);
    try {
      let meeting = await getMeetingByAppointment(appointmentId);
      if (!meeting) {
        const startAt = appointmentTime
          ? `${appointmentDate}T${appointmentTime}:00`
          : `${appointmentDate}T09:00:00`;
        const result = await createMeeting({
          appointmentId, lawyerId, clientId, startAt, meetingType: "danismanlik"
        });
        setMeetingId(result.meetingId);
        const roomFromUrl = result.joinUrl.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      } else {
        setMeetingId(meeting.id);
        const roomFromUrl = meeting.join_url.split('/').pop()?.split('#')[0] || '';
        setRoomName(roomFromUrl);
      }
    } catch (error: any) {
      console.error("Failed to initialize meeting:", error);
      toast({ variant: "destructive", title: "Hata", description: "Toplantı oluşturulurken bir hata oluştu." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinFromPopup = (_joinUrl?: string) => {
    setShowAccessPopup(false);
    setShowMeeting(true);
  };

  const handleClose = () => {
    navigate(-1);
  };

  const addNote = () => {
    if (!currentNote.trim()) return;
    const newNote: MeetingNote = {
      id: Date.now().toString(),
      text: currentNote.trim(),
      timestamp: new Date(),
    };
    setNotes(prev => [newNote, ...prev]);
    setCurrentNote("");
    toast({ title: "Not kaydedildi", description: "Görüşme notunuz eklendi." });
  };

  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const remainingSeconds = durationMinutes ? Math.max(0, durationMinutes * 60 - elapsedSeconds) : null;

  const actorId = userRole === "lawyer" ? lawyerId : clientId;
  const otherName = userRole === "lawyer" ? clientName : lawyerName;
  const otherRole = userRole === "lawyer" ? "Müvekkil" : "Avukat";

  if (isLoading) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center space-y-3">
            <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Görüşme hazırlanıyor...</p>
          </div>
        </div>
      </MeshGradientBackground>
    );
  }

  if (!appointmentId) {
    return (
      <MeshGradientBackground className="min-h-screen">
        <Header />
        <div className="min-h-screen flex items-center justify-center pt-20">
          <div className="text-center space-y-4">
            <Video className="h-16 w-16 text-muted-foreground mx-auto" />
            <h2 className="text-xl font-semibold text-foreground">Geçersiz Görüşme</h2>
            <p className="text-muted-foreground">Randevu bilgisi bulunamadı.</p>
            <Button onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Geri Dön
            </Button>
          </div>
        </div>
      </MeshGradientBackground>
    );
  }

  return (
    <MeshGradientBackground className="min-h-screen">
      <Header />
      <div className="min-h-screen pt-20 pb-8">
        <div className="container mx-auto px-4 max-w-7xl">

          {/* Top Bar - Meeting Info & Timer */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={handleClose} className="shrink-0">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <Video className="h-6 w-6 text-primary" />
                  Video Görüşme
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {otherName && `${otherRole}: ${otherName}`}
                  {appointmentDate && ` · ${appointmentDate}`}
                  {appointmentTime && ` · ${appointmentTime}`}
                </p>
              </div>
            </div>

            {/* Live Timer */}
            {showMeeting && (
              <div className="flex items-center gap-3">
                <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-xs font-medium text-muted-foreground">CANLI</span>
                    </div>
                    <Separator orientation="vertical" className="h-6" />
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Geçen Süre</p>
                      <p className="text-lg font-mono font-bold text-foreground">{formatTimer(elapsedSeconds)}</p>
                    </div>
                    {remainingSeconds !== null && (
                      <>
                        <Separator orientation="vertical" className="h-6" />
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">Kalan</p>
                          <p className={`text-lg font-mono font-bold ${remainingSeconds <= 300 ? "text-destructive" : remainingSeconds <= 600 ? "text-amber-500" : "text-foreground"}`}>
                            {formatTimer(remainingSeconds)}
                          </p>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Sidebar - Participants & Notes */}
            <div className="lg:col-span-1 space-y-4 order-2 lg:order-1">

              {/* Participants Card */}
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Katılımcılar
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Lawyer */}
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30">
                    <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                        {lawyerName?.split(" ").map(n => n[0]).join("").slice(0, 2) || "AV"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{lawyerName || "Avukat"}</p>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary">
                          <Shield className="h-2.5 w-2.5 mr-0.5" />
                          Avukat
                        </Badge>
                        {showMeeting && userRole === "lawyer" && (
                          <span className="w-2 h-2 rounded-full bg-green-500" title="Çevrimiçi" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Client */}
                  <div className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30">
                    <Avatar className="h-10 w-10 ring-2 ring-blue-500/20">
                      <AvatarFallback className="bg-blue-500/10 text-blue-600 text-sm font-bold">
                        {clientName?.split(" ").map(n => n[0]).join("").slice(0, 2) || "MV"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{clientName || "Müvekkil"}</p>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-600">
                          <User className="h-2.5 w-2.5 mr-0.5" />
                          Müvekkil
                        </Badge>
                        {showMeeting && userRole === "client" && (
                          <span className="w-2 h-2 rounded-full bg-green-500" title="Çevrimiçi" />
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Meeting Info Card */}
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    Görüşme Bilgileri
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {appointmentDate && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Tarih</span>
                      <span className="font-medium">{appointmentDate}</span>
                    </div>
                  )}
                  {appointmentTime && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Saat</span>
                      <span className="font-medium">{appointmentTime}</span>
                    </div>
                  )}
                  {durationMinutes && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Süre</span>
                      <span className="font-medium">{durationMinutes} dakika</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Tür</span>
                    <span className="font-medium">Danışmanlık</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Durum</span>
                    <Badge variant={showMeeting ? "default" : "outline"} className={showMeeting ? "bg-green-500 text-white" : ""}>
                      {showMeeting ? "Aktif" : "Bekliyor"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Notes Section */}
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2 cursor-pointer" onClick={() => setShowNotes(!showNotes)}>
                    <StickyNote className="h-4 w-4 text-primary" />
                    Görüşme Notları
                    <Badge variant="secondary" className="ml-auto text-[10px]">{notes.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Not ekle..."
                      value={currentNote}
                      onChange={(e) => setCurrentNote(e.target.value)}
                      className="min-h-[60px] text-sm resize-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                          addNote();
                        }
                      }}
                    />
                  </div>
                  <Button size="sm" onClick={addNote} disabled={!currentNote.trim()} className="w-full">
                    <Save className="h-3.5 w-3.5 mr-1.5" />
                    Kaydet
                  </Button>
                  {notes.length > 0 && (
                    <ScrollArea className="max-h-48">
                      <div className="space-y-2 pt-2">
                        {notes.map(note => (
                          <div key={note.id} className="p-2.5 rounded-lg bg-muted/40 border border-border/30">
                            <p className="text-xs text-muted-foreground mb-1">
                              {note.timestamp.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                            <p className="text-sm text-foreground whitespace-pre-wrap">{note.text}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Main Video Area */}
            <div className="lg:col-span-3 order-1 lg:order-2">
              {/* Access Popup */}
              {meetingId && (
                <MeetingAccessPopup
                  isOpen={showAccessPopup}
                  onClose={handleClose}
                  onJoin={handleJoinFromPopup}
                  meetingId={meetingId}
                  userRole={userRole}
                  actorId={actorId}
                  actorName={displayName}
                  isDemo={isDemo}
                />
              )}

              {/* Waiting State */}
              {!showMeeting && !showAccessPopup && (
                <Card className="border-2 border-dashed border-primary/20 bg-card/50 backdrop-blur-sm">
                  <CardContent className="flex flex-col items-center justify-center py-20">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6 animate-pulse">
                      <Video className="h-10 w-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">Görüşmeye Hazır</h3>
                    <p className="text-muted-foreground text-center max-w-md mb-6">
                      Toplantı onaylandıktan sonra görüntülü görüşme başlayacaktır.
                    </p>
                    <Button size="lg" onClick={() => setShowAccessPopup(true)}>
                      <Phone className="h-4 w-4 mr-2" />
                      Toplantıya Katıl
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Jitsi Meeting */}
              {showMeeting && roomName && (
                <>
                  <JitsiMeet
                    appointmentId={appointmentId}
                    roomName={roomName}
                    displayName={displayName}
                    userRole={userRole}
                    onClose={handleClose}
                    durationLimitMinutes={durationMinutes}
                    lawyerName={lawyerName}
                    clientName={clientName}
                    consultationType={consultationType}
                    isDemo={isDemo}
                  />

                  {/* Info Note */}
                  <Card className="mt-4 border-primary/20 bg-primary/5 backdrop-blur-sm">
                    <CardContent className="p-4 flex items-start gap-3">
                      <div className="shrink-0 mt-0.5">
                        <Shield className="h-5 w-5 text-primary" />
                      </div>
                      <div className="text-sm text-muted-foreground leading-relaxed">
                        <p className="font-semibold text-foreground mb-1">Toplantı Erişim Bilgilendirmesi</p>
                        <p>
                          Avukat olarak toplantıya <strong className="text-foreground">toplantı sahibi (host)</strong> ve{" "}
                          <strong className="text-foreground">moderatör</strong> olarak katılmanız gerekmektedir.
                          Bunun için açılan ekranda <strong className="text-foreground">"Toplantı sahibiyim"</strong> seçeneğine tıklayarak{" "}
                          <strong className="text-foreground">hesabınızla giriş yapınız</strong>.
                          Siz moderatör olarak katıldığınızda, müvekkiliniz toplantıya{" "}
                          <strong className="text-foreground">doğrudan katılabilecektir</strong>.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </MeshGradientBackground>
  );
};

export default VideoMeeting;

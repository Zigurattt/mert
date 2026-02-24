import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ShieldCheck, Search, CheckCircle, XCircle, Loader2, FileText, Clock, Users, Video } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface VerificationResult {
  verified: boolean;
  data?: {
    room_name: string;
    started_at: string;
    ended_at: string | null;
    duration_seconds: number | null;
    participants: string[];
    lawyer_name: string | null;
    client_name: string | null;
    consultation_type: string | null;
    verification_token: string;
  };
}

const TranscriptVerification = ({ embedded = false }: { embedded?: boolean }) => {
  const [token, setToken] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const handleVerify = async () => {
    if (!token.trim()) return;
    setIsVerifying(true);
    setResult(null);

    try {
      const { data, error } = await supabase
        .from("meeting_transcripts")
        .select("room_name, started_at, ended_at, duration_seconds, participants, lawyer_name, client_name, consultation_type, verification_token")
        .eq("verification_token", token.trim())
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setResult({
          verified: true,
          data: {
            room_name: data.room_name,
            started_at: data.started_at,
            ended_at: data.ended_at,
            duration_seconds: data.duration_seconds,
            participants: data.participants || [],
            lawyer_name: data.lawyer_name,
            client_name: data.client_name,
            consultation_type: data.consultation_type,
            verification_token: data.verification_token!,
          },
        });
      } else {
        setResult({ verified: false });
      }
    } catch (err) {
      console.error("Verification error:", err);
      setResult({ verified: false });
    } finally {
      setIsVerifying(false);
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "Bilinmiyor";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} dakika ${secs} saniye`;
  };

  const consultationTypeLabels: Record<string, string> = {
    video: "Görüntülü Görüşme",
    voice: "Sesli Görüşme",
    chat: "Yazılı Görüşme",
    in_person: "Yüz Yüze",
  };

  const content = (
    <div className={embedded ? "" : "min-h-screen"}>
      {!embedded && <Header />}
      <main className={`container mx-auto px-4 relative z-10 max-w-2xl ${embedded ? "py-2" : "pt-20 pb-8"}`}>
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <ShieldCheck className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                Transkript Doğrulama
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                Görüşme transkript belgesinin orijinalliğini doğrulayın.
              </p>
            </div>
          </div>
          <Separator className="mt-4" />
        </div>

        <Card className="border-border bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Doğrulama Token'ı Girin
            </CardTitle>
            <CardDescription>
              PDF transkript belgesinde yer alan doğrulama kodunu aşağıya yapıştırın.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Örn: VRF-XXXXXXXX-XXXX"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                className="font-mono"
              />
              <Button onClick={handleVerify} disabled={isVerifying || !token.trim()}>
                {isVerifying ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Search className="h-4 w-4 mr-1" />}
                Doğrula
              </Button>
            </div>

            {result && (
              <div className="mt-6">
                {result.verified && result.data ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                      <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-green-700 dark:text-green-400">Belge Doğrulandı</p>
                        <p className="text-sm text-muted-foreground">Bu token'a ait görüşme kaydı sistemde bulunmaktadır.</p>
                      </div>
                    </div>

                    <div className="border border-border rounded-xl p-4 space-y-3">
                      <h4 className="font-semibold text-foreground text-sm">Görüşme Detayları</h4>
                      <Separator />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        {result.data.lawyer_name && (
                          <div className="flex items-start gap-2">
                            <Users className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-muted-foreground text-xs">Avukat</p>
                              <p className="font-medium text-foreground">{result.data.lawyer_name}</p>
                            </div>
                          </div>
                        )}
                        {result.data.client_name && (
                          <div className="flex items-start gap-2">
                            <Users className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-muted-foreground text-xs">Müvekkil</p>
                              <p className="font-medium text-foreground">{result.data.client_name}</p>
                            </div>
                          </div>
                        )}
                        {result.data.consultation_type && (
                          <div className="flex items-start gap-2">
                            <Video className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-muted-foreground text-xs">Tür</p>
                              <p className="font-medium text-foreground">
                                {consultationTypeLabels[result.data.consultation_type] || result.data.consultation_type}
                              </p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-start gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-muted-foreground text-xs">Süre</p>
                            <p className="font-medium text-foreground">{formatDuration(result.data.duration_seconds)}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-muted-foreground text-xs">Tarih</p>
                            <p className="font-medium text-foreground">
                              {format(new Date(result.data.started_at), "d MMMM yyyy, HH:mm", { locale: tr })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-muted-foreground text-xs">Katılımcılar</p>
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {result.data.participants.map((p, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">{p}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-red-700 dark:text-red-400">Doğrulanamadı</p>
                      <p className="text-sm text-muted-foreground">Bu token'a ait bir görüşme kaydı bulunamadı. Token'ı doğru girdiğinizden emin olun.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      {!embedded && <Footer />}
    </div>
  );

  return embedded ? content : <MeshGradientBackground className="min-h-screen">{content}</MeshGradientBackground>;
};

export default TranscriptVerification;

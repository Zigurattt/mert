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
import { ShieldCheck, Search, CheckCircle, XCircle, Loader2, FileText, Clock, Users, Video, Hash, AlertTriangle, Shield } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface VerificationResult {
  verified: boolean;
  integrityValid?: boolean;
  signatureValid?: boolean;
  message?: string;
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
    generated_at: string | null;
    content_hash: string | null;
    transcript_entry_count: number;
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

    const upperToken = token.trim().toUpperCase();

    // Demo token'ları lokal olarak doğrula
    if (upperToken.startsWith("DEMO-VRF-")) {
      setTimeout(() => {
        setResult({
          verified: true,
          integrityValid: true,
          signatureValid: false,
          message: "Bu bir demo doğrulama kodudur. Gerçek kriptografik imza içermez.",
          data: {
            room_name: "Avukatimdan-Demo-Odası",
            started_at: new Date(Date.now() - 1800000).toISOString(),
            ended_at: new Date().toISOString(),
            duration_seconds: 1800,
            participants: ["Demo Avukat", "Demo Müvekkil"],
            lawyer_name: "Demo Avukat",
            client_name: "Demo Müvekkil",
            consultation_type: "danismanlik",
            verification_token: upperToken,
            generated_at: new Date().toISOString(),
            content_hash: "demo-hash-simulated-no-real-cryptographic-value",
            transcript_entry_count: 0,
          }
        });
        setIsVerifying(false);
      }, 800);
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('transcript-verification', {
        body: { action: "verify", token: upperToken }
      });

      if (error) throw error;
      setResult(data as VerificationResult);
    } catch (err) {
      console.error("Verification error:", err);
      setResult({ verified: false, message: "Doğrulama sırasında bir hata oluştu." });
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
    danismanlik: "Danışmanlık",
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
                Görüşme transkript belgesinin orijinalliğini ve bütünlüğünü kriptografik olarak doğrulayın.
              </p>
            </div>
          </div>
          <Separator className="mt-4" />
        </div>

        {/* How it works */}
        <Card className="border-border bg-card/80 backdrop-blur-sm mb-6">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div className="text-sm text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">Nasıl Çalışır?</p>
                <p>Her görüşme sonunda sistem, transkript içeriğinden <strong className="text-foreground">HMAC-SHA256</strong> algoritmasıyla benzersiz bir doğrulama kodu üretir. Bu kod, belgenin orijinalliğini ve içeriğinin değiştirilmediğini garanti eder.</p>
                <p>PDF transkript belgesinin altındaki <strong className="text-foreground">VRF-XXXXXX-XXXX-XXXX</strong> formatındaki kodu aşağıya girerek doğrulama yapabilirsiniz.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Doğrulama Kodu
            </CardTitle>
            <CardDescription>
              PDF transkript belgesinde yer alan doğrulama kodunu aşağıya yapıştırın.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Örn: VRF-A1B2C3-D4E5-F6G7"
                value={token}
                onChange={(e) => setToken(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                className="font-mono tracking-wider"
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
                    {/* Demo Warning */}
                    {result.data.verification_token?.startsWith("DEMO-") && (
                      <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                        <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-amber-600 dark:text-amber-400">🎭 Demo Doğrulama</p>
                          <p className="text-sm text-muted-foreground">
                            Bu bir demo doğrulama kodudur. Gerçek kriptografik imza (HMAC-SHA256) içermez ve hukuki geçerliliği yoktur.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Verification Status */}
                    <div className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                      <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-green-700 dark:text-green-400">
                          Belge Doğrulandı ✓ {result.data.verification_token?.startsWith("DEMO-") && <Badge variant="outline" className="ml-2 text-amber-600 border-amber-500/50">Demo</Badge>}
                        </p>
                        <p className="text-sm text-muted-foreground">Bu doğrulama koduna ait görüşme kaydı sistemde bulunmaktadır.</p>
                      </div>
                    </div>

                    {/* Integrity Check */}
                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${result.integrityValid ? 'bg-green-500/5 border-green-500/20' : 'bg-amber-500/10 border-amber-500/30'}`}>
                      {result.integrityValid ? (
                        <>
                          <ShieldCheck className="h-5 w-5 text-green-600 shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-green-700 dark:text-green-400">Bütünlük Doğrulandı</p>
                            <p className="text-xs text-muted-foreground">Transkript içeriği oluşturulduğundan bu yana değiştirilmemiştir.</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-amber-600">Bütünlük Uyarısı</p>
                            <p className="text-xs text-muted-foreground">İçerik hash değeri eşleşmiyor. Belge değiştirilmiş olabilir.</p>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Meeting Details */}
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
                            <p className="text-muted-foreground text-xs">Başlangıç</p>
                            <p className="font-medium text-foreground">
                              {format(new Date(result.data.started_at), "d MMMM yyyy, HH:mm", { locale: tr })}
                            </p>
                          </div>
                        </div>
                        {result.data.ended_at && (
                          <div className="flex items-start gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-muted-foreground text-xs">Bitiş</p>
                              <p className="font-medium text-foreground">
                                {format(new Date(result.data.ended_at), "d MMMM yyyy, HH:mm", { locale: tr })}
                              </p>
                            </div>
                          </div>
                        )}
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
                        <div className="flex items-start gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-muted-foreground text-xs">Transkript Satır Sayısı</p>
                            <p className="font-medium text-foreground">{result.data.transcript_entry_count} satır</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Cryptographic Details */}
                    <div className="border border-border rounded-xl p-4 space-y-2">
                      <h4 className="font-semibold text-foreground text-sm flex items-center gap-2">
                        <Hash className="h-4 w-4 text-primary" />
                        Kriptografik Bilgiler
                      </h4>
                      <Separator />
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Doğrulama Kodu: </span>
                          <span className="font-mono font-bold text-foreground">{result.data.verification_token}</span>
                        </div>
                        {result.data.content_hash && (
                          <div>
                            <span className="text-muted-foreground">İçerik Hash (SHA-256): </span>
                            <span className="font-mono text-foreground break-all">{result.data.content_hash.slice(0, 16)}...{result.data.content_hash.slice(-8)}</span>
                          </div>
                        )}
                        {result.data.generated_at && (
                          <div>
                            <span className="text-muted-foreground">Oluşturulma: </span>
                            <span className="text-foreground">{format(new Date(result.data.generated_at), "d MMMM yyyy, HH:mm:ss", { locale: tr })}</span>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">Algoritma: </span>
                          <span className="text-foreground">HMAC-SHA256</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-red-700 dark:text-red-400">Doğrulanamadı</p>
                      <p className="text-sm text-muted-foreground">
                        {result.message || "Bu doğrulama koduna ait bir görüşme kaydı bulunamadı. Kodu doğru girdiğinizden emin olun."}
                      </p>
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

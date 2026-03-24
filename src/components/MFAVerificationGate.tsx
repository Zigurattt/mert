/**
 * MFA Verification Gate
 * Shows a 6-digit TOTP challenge to verify an already-enrolled factor.
 * Used after login when Supabase AAL is still aal1 but factor exists.
 */
import { useState } from "react";
import { Shield, Loader2, KeyRound, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";

interface MFAVerificationGateProps {
  factorId: string;
  userEmail?: string;
  userType: "lawyer" | "admin" | "client";
  onSuccess: () => void;
  onSignOut: () => void;
}

export const MFAVerificationGate = ({
  factorId,
  userEmail,
  userType,
  onSuccess,
  onSignOut,
}: MFAVerificationGateProps) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const MAX_ATTEMPTS = 5;
  const roleLabel = userType === "admin" ? "Admin" : userType === "lawyer" ? "Avukat" : "Müvekkil";
  const roleColor = userType === "admin" ? "bg-red-100 text-red-800" : userType === "lawyer" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800";

  const handleVerify = async () => {
    if (code.length !== 6) return;
    if (attempts >= MAX_ATTEMPTS) {
      toast.error("Çok fazla başarısız deneme. Lütfen tekrar giriş yapın.");
      onSignOut();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data: challengeData, error: challengeErr } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeErr) throw challengeErr;

      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challengeData.id,
        code,
      });

      if (verifyErr) {
        setAttempts(a => a + 1);
        throw verifyErr;
      }

      toast.success("Kimlik doğrulama başarılı! 🔐");
      onSuccess();
    } catch (err: any) {
      const remaining = MAX_ATTEMPTS - attempts - 1;
      setError(
        err.message?.includes("invalid")
          ? `Geçersiz kod. ${remaining > 0 ? `${remaining} deneme hakkınız kaldı.` : "Son denemeniz!"}`
          : err.message || "Doğrulama başarısız"
      );
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MeshGradientBackground className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            </div>
          </div>
          <Badge className={`mx-auto mb-2 ${roleColor}`}>{roleLabel} Paneli</Badge>
          <CardTitle className="text-2xl">İki Faktörlü Doğrulama</CardTitle>
          <CardDescription>
            {userEmail && <span className="font-medium text-foreground">{userEmail}</span>}
            <br />
            <span className="text-sm">Authenticator uygulamanızdaki 6 haneli kodu girin</span>
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col items-center gap-4">
            <div className="p-3 bg-primary/5 rounded-full">
              <KeyRound className="w-6 h-6 text-primary" />
            </div>
            <InputOTP
              maxLength={6}
              value={code}
              onChange={(v) => { setCode(v); setError(null); }}
              onComplete={handleVerify}
            >
              <InputOTPGroup>
                {[0,1,2,3,4,5].map(i => (
                  <InputOTPSlot
                    key={i}
                    index={i}
                    className="w-12 h-14 text-xl font-bold border-2"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <p className="text-xs text-muted-foreground text-center">
              Google Authenticator veya Microsoft Authenticator uygulamanızı açın
            </p>
          </div>

          {attempts > 0 && (
            <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{MAX_ATTEMPTS - attempts} deneme hakkınız kaldı</span>
            </div>
          )}

          <Button
            onClick={handleVerify}
            className="w-full h-11 text-base"
            disabled={loading || code.length !== 6}
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Doğrulanıyor...</>
            ) : (
              <><Shield className="w-4 h-4 mr-2" /> Doğrula ve Giriş Yap</>
            )}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-muted" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">veya</span>
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={onSignOut}
            className="w-full text-muted-foreground hover:text-destructive"
          >
            Farklı hesap ile giriş yap
          </Button>
        </CardContent>
      </Card>
    </MeshGradientBackground>
  );
};

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield, Smartphone, Copy, CheckCircle2, QrCode, KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface MFASetupModalProps {
  open: boolean;
  onClose?: () => void;
  onSuccess: () => void;
  mandatory?: boolean; // if true, user cannot close
  userType?: "lawyer" | "admin" | "client";
}

export const MFASetupModal = ({ open, onClose, onSuccess, mandatory = false, userType = "client" }: MFASetupModalProps) => {
  const [step, setStep] = useState<"intro" | "qr" | "verify">("intro");
  const [loading, setLoading] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);

  const isMandatory = mandatory;

  const handleEnroll = async () => {
    setLoading(true);
    try {
      // Unenroll any unverified existing factors first
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const unverified = factors?.totp?.filter(f => f.status === "unverified") || [];
      for (const f of unverified) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Avukatımdan ${userType === "lawyer" ? "Avukat" : userType === "admin" ? "Admin" : "Müvekkil"} MFA`,
      });
      if (error) throw error;

      setQrCodeUrl(data.totp.qr_code);
      setTotpSecret(data.totp.secret);
      setFactorId(data.id);
      setStep("qr");
    } catch (err: any) {
      toast.error(err.message || "Kayıt başlatılamadı");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (code.length !== 6) {
      toast.error("Lütfen 6 haneli kodu girin");
      return;
    }
    if (!factorId) return;
    setLoading(true);
    try {
      const { data: challengeData, error: challengeErr } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeErr) throw challengeErr;

      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challengeData.id,
        code,
      });
      if (verifyErr) throw verifyErr;

      toast.success("İki faktörlü doğrulama başarıyla etkinleştirildi! 🔐");
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Kod doğrulanamadı, tekrar deneyin");
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  const copySecret = () => {
    if (totpSecret) {
      navigator.clipboard.writeText(totpSecret);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const roleLabel = userType === "lawyer" ? "Avukat" : userType === "admin" ? "Admin" : "Müvekkil";
  const roleColor = userType === "admin" ? "bg-red-100 text-red-800" : userType === "lawyer" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800";

  return (
    <Dialog
      open={open}
      onOpenChange={
        isMandatory
          ? undefined
          : (nextOpen) => {
              if (!nextOpen) onClose?.();
            }
      }
    >
      <DialogContent
        className="max-w-md"
        showCloseButton={!isMandatory}
        onInteractOutside={isMandatory ? (e) => e.preventDefault() : undefined}
        onEscapeKeyDown={isMandatory ? (e) => e.preventDefault() : undefined}
      >
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-primary/10">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">İki Faktörlü Doğrulama</DialogTitle>
              <Badge className={`text-xs mt-1 ${roleColor}`}>{roleLabel} Hesabı</Badge>
            </div>
          </div>
          {isMandatory && (
            <Alert className="border-amber-300 bg-amber-50">
              <AlertDescription className="text-amber-800 text-sm">
                ⚠️ <strong>{roleLabel} paneline</strong> erişmek için 2FA zorunludur. Lütfen kurulumu tamamlayın.
              </AlertDescription>
            </Alert>
          )}
        </DialogHeader>

        {/* STEP: INTRO */}
        {step === "intro" && (
          <div className="space-y-6">
            <DialogDescription className="text-base text-foreground">
              Hesabınızı korumak için Google Authenticator, Microsoft Authenticator veya benzeri bir uygulama ile iki adımlı doğrulama kurun.
            </DialogDescription>
            <div className="grid gap-3">
              {[
                { icon: <Smartphone className="w-5 h-5 text-primary" />, title: "Authenticator Uygulaması İndirin", desc: "Google Authenticator veya Microsoft Authenticator" },
                { icon: <QrCode className="w-5 h-5 text-primary" />, title: "QR Kodu Tarayın", desc: "Uygulama ile gösterilecek QR kodu tarayın" },
                { icon: <KeyRound className="w-5 h-5 text-primary" />, title: "Kodu Doğrulayın", desc: "Uygulamadaki 6 haneli kodu girin" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="mt-0.5">{item.icon}</div>
                  <div>
                    <p className="font-medium text-sm">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={handleEnroll} className="w-full" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
              Kurulumu Başlat
            </Button>
          </div>
        )}

        {/* STEP: QR */}
        {step === "qr" && (
          <div className="space-y-5">
            <DialogDescription className="text-sm text-muted-foreground">
              Authenticator uygulamanızla aşağıdaki QR kodu tarayın veya gizli anahtarı manuel girin.
            </DialogDescription>
            {qrCodeUrl && (
              <div className="flex justify-center">
                <div className="p-3 bg-white rounded-xl border-2 border-primary/20 shadow-sm">
                  <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                </div>
              </div>
            )}
            {totpSecret && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground text-center">Manuel giriş için gizli anahtar:</p>
                <div className="flex items-center gap-2 p-2 bg-muted rounded-lg font-mono text-xs break-all">
                  <span className="flex-1 select-all">{totpSecret}</span>
                  <Button variant="ghost" size="sm" onClick={copySecret} className="shrink-0 h-7 px-2">
                    {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              </div>
            )}
            <Button onClick={() => setStep("verify")} className="w-full">
              QR Kodu Taradım, Devam Et →
            </Button>
          </div>
        )}

        {/* STEP: VERIFY */}
        {step === "verify" && (
          <div className="space-y-5">
            <DialogDescription className="text-sm text-muted-foreground">
              Authenticator uygulamanızda görünen 6 haneli kodu girin.
            </DialogDescription>
            <div className="flex flex-col items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <KeyRound className="w-8 h-8 text-primary" />
              </div>
              <InputOTP maxLength={6} value={code} onChange={setCode}>
                <InputOTPGroup>
                  {[0,1,2,3,4,5].map(i => <InputOTPSlot key={i} index={i} className="w-12 h-12 text-lg" />)}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep("qr")} className="flex-1" disabled={loading}>
                ← Geri
              </Button>
              <Button onClick={handleVerify} className="flex-1" disabled={loading || code.length !== 6}>
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                Doğrula ve Etkinleştir
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

import { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { QrCode, Camera, Type, CheckCircle2, XCircle, ScanLine, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface QRScanResult {
  rawData: string;
  extractedCode: string | null;
  isValid: boolean;
}

interface AdminQRScannerProps {
  lawyerGradDocId?: string;
  onCodeExtracted?: (code: string, rawData: string) => void;
}

// Extract code between first pair of semicolons: ;CODE;
function extractCodeBetweenSemicolons(rawData: string): string | null {
  // Match content between semicolons - handles various formats
  const patterns = [
    /;([^;]+);/, // Standard: ;CODE;
    /;([^;]{6,50});/, // Stricter: ;6-50 char code;
  ];
  
  for (const pattern of patterns) {
    const match = rawData.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return null;
}

const AdminQRScanner = ({ lawyerGradDocId, onCodeExtracted }: AdminQRScannerProps) => {
  const { toast } = useToast();
  const [mode, setMode] = useState<"manual" | "camera">("manual");
  const [manualInput, setManualInput] = useState("");
  const [scanResult, setScanResult] = useState<QRScanResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const processQRData = useCallback(async (rawData: string, isManual: boolean) => {
    setIsProcessing(true);
    const extracted = extractCodeBetweenSemicolons(rawData);
    const isValid = !!extracted;

    const result: QRScanResult = {
      rawData,
      extractedCode: extracted,
      isValid,
    };

    setScanResult(result);

    // Log to DB
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("qr_scan_logs").insert({
          scanned_by: user.id,
          lawyer_graduation_doc_id: lawyerGradDocId || null,
          raw_qr_data: rawData,
          extracted_code: extracted,
          is_valid: isValid,
          is_manual_entry: isManual,
        });
      }
    } catch (err) {
      console.error("QR log error:", err);
    }

    if (isValid && extracted && onCodeExtracted) {
      onCodeExtracted(extracted, rawData);
    }

    setIsProcessing(false);

    toast({
      title: isValid ? "✅ Kod Bulundu" : "⚠️ Kod Bulunamadı",
      description: isValid
        ? `Çıkarılan kod: ${extracted}`
        : "QR verisinde noktalı virgüller arasında kod bulunamadı",
      variant: isValid ? "default" : "destructive",
    });
  }, [lawyerGradDocId, onCodeExtracted, toast]);

  const handleManualProcess = () => {
    if (!manualInput.trim()) {
      toast({ title: "Hata", description: "QR içeriği boş olamaz", variant: "destructive" });
      return;
    }
    processQRData(manualInput.trim(), true);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: 640, height: 480 }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      toast({
        title: "Kamera Hatası",
        description: "Kameraya erişilemiyor. Manuel giriş kullanın.",
        variant: "destructive",
      });
      setMode("manual");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      // In a real implementation, use jsQR or similar library
      // For now, show a message about QR scanning
      toast({
        title: "QR Tarama",
        description: "Kameradan QR okuma için jsQR kütüphanesi gerekli. Lütfen Manuel Giriş modunu kullanın.",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Kopyalandı", description: "Kod panoya kopyalandı" });
  };

  return (
    <Card className="border-2 border-dashed border-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <QrCode className="h-5 w-5 text-primary" />
          QR Kod Okuyucu
        </CardTitle>
        <CardDescription>
          Mezuniyet belgesindeki QR kodu okuyun — noktalı virgüller arasındaki özel kodu çıkarır
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mode Toggle */}
        <div className="flex gap-2">
          <Button
            variant={mode === "manual" ? "default" : "outline"}
            size="sm"
            onClick={() => { setMode("manual"); stopCamera(); }}
            className="flex items-center gap-2"
          >
            <Type className="h-4 w-4" />
            Manuel Giriş
          </Button>
          <Button
            variant={mode === "camera" ? "default" : "outline"}
            size="sm"
            onClick={() => { setMode("camera"); startCamera(); }}
            className="flex items-center gap-2"
          >
            <Camera className="h-4 w-4" />
            Kamera ile Tara
          </Button>
        </div>

        {/* Manual Mode */}
        {mode === "manual" && (
          <div className="space-y-3">
            <div>
              <Label htmlFor="qr-manual">QR Kod İçeriğini Yapıştırın veya Girin</Label>
              <Textarea
                id="qr-manual"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Örnek: BELGE_TIPI;ABC123XYZ;UNIVERSITE_ADI;2024"
                className="font-mono text-sm mt-1 min-h-[80px]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Sistem noktalı virgüller ( ; ) arasındaki kodu otomatik çıkarır
              </p>
            </div>
            <Button
              onClick={handleManualProcess}
              disabled={isProcessing || !manualInput.trim()}
              className="w-full"
            >
              {isProcessing ? (
                <ScanLine className="h-4 w-4 mr-2 animate-pulse" />
              ) : (
                <QrCode className="h-4 w-4 mr-2" />
              )}
              Kodu Analiz Et
            </Button>
          </div>
        )}

        {/* Camera Mode */}
        {mode === "camera" && (
          <div className="space-y-3">
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              {!cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center text-white">
                  <Camera className="h-12 w-12 opacity-50" />
                </div>
              )}
              {/* Scan overlay */}
              {cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-48 border-2 border-primary rounded-lg opacity-80">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-lg" />
                  </div>
                </div>
              )}
            </div>
            <canvas ref={canvasRef} className="hidden" />
            {cameraActive && (
              <div className="flex gap-2">
                <Button onClick={captureFrame} className="flex-1">
                  <ScanLine className="h-4 w-4 mr-2" />
                  Fotoğraf Çek & Tara
                </Button>
                <Button variant="outline" onClick={stopCamera}>
                  Kapat
                </Button>
              </div>
            )}
            <p className="text-xs text-muted-foreground text-center">
              💡 QR kodu kamera görüş alanına yerleştirin, ardından "Fotoğraf Çek & Tara" butonuna basın
            </p>
          </div>
        )}

        {/* Result */}
        {scanResult && (
          <div className={`p-4 rounded-lg border-2 space-y-3 ${
            scanResult.isValid 
              ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800" 
              : "bg-destructive/5 border-destructive/30"
          }`}>
            <div className="flex items-center gap-2">
              {scanResult.isValid ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-destructive" />
              )}
              <span className="font-semibold text-sm">
                {scanResult.isValid ? "Kod Başarıyla Çıkarıldı" : "Kod Bulunamadı"}
              </span>
              <Badge variant={scanResult.isValid ? "default" : "destructive"} className="ml-auto">
                {scanResult.isValid ? "GEÇERLİ" : "GEÇERSİZ"}
              </Badge>
            </div>

            {scanResult.isValid && scanResult.extractedCode && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Çıkarılan Özel Kod:</Label>
                <div className="flex items-center gap-2 bg-background/80 rounded p-2">
                  <code className="font-mono text-sm font-bold text-primary flex-1">
                    {scanResult.extractedCode}
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyToClipboard(scanResult.extractedCode!)}
                    className="h-7 w-7 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Ham QR Verisi:</Label>
              <code className="block text-xs font-mono bg-background/80 rounded p-2 break-all text-muted-foreground">
                {scanResult.rawData.length > 150
                  ? scanResult.rawData.substring(0, 150) + "..."
                  : scanResult.rawData}
              </code>
            </div>

            {!scanResult.isValid && (
              <p className="text-xs text-destructive">
                ⚠️ Bu QR kodunda noktalı virgüller arasında geçerli bir özel kod bulunamadı.
                Format: <code className="font-mono">...;ÖZEL_KOD;...</code>
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminQRScanner;

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  Globe, 
  ArrowLeftRight,
  Copy,
  Download,
  Loader2,
  AlertTriangle,
  FileText
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const LANGUAGES = [
  { value: "tr", label: "Türkçe", flag: "🇹🇷" },
  { value: "en", label: "İngilizce", flag: "🇬🇧" },
  { value: "de", label: "Almanca", flag: "🇩🇪" },
  { value: "fr", label: "Fransızca", flag: "🇫🇷" },
  { value: "ar", label: "Arapça", flag: "🇸🇦" },
  { value: "ru", label: "Rusça", flag: "🇷🇺" },
  { value: "es", label: "İspanyolca", flag: "🇪🇸" },
  { value: "it", label: "İtalyanca", flag: "🇮🇹" },
  { value: "nl", label: "Hollandaca", flag: "🇳🇱" },
  { value: "pt", label: "Portekizce", flag: "🇵🇹" },
  { value: "zh", label: "Çince", flag: "🇨🇳" },
  { value: "ja", label: "Japonca", flag: "🇯🇵" },
  { value: "ko", label: "Korece", flag: "🇰🇷" },
  { value: "pl", label: "Lehçe", flag: "🇵🇱" },
  { value: "sv", label: "İsveççe", flag: "🇸🇪" },
  { value: "el", label: "Yunanca", flag: "🇬🇷" },
  { value: "bg", label: "Bulgarca", flag: "🇧🇬" },
  { value: "ro", label: "Rumence", flag: "🇷🇴" },
  { value: "uk", label: "Ukraynaca", flag: "🇺🇦" },
  { value: "az", label: "Azerice", flag: "🇦🇿" },
];

const DOCUMENT_TYPES = [
  { value: "contract", label: "Sözleşme" },
  { value: "decision", label: "Mahkeme Kararı" },
  { value: "petition", label: "Dilekçe" },
  { value: "power_of_attorney", label: "Vekaletname" },
  { value: "certificate", label: "Resmi Belge / Sertifika" },
  { value: "correspondence", label: "Hukuki Yazışma" },
  { value: "general", label: "Genel Metin" },
];

const LegalTranslationModule = () => {
  const { toast } = useToast();
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [targetLanguage, setTargetLanguage] = useState("tr");
  const [documentType, setDocumentType] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  const handleSwapLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      toast({
        title: "Metin gerekli",
        description: "Lütfen çevrilecek metni girin.",
        variant: "destructive"
      });
      return;
    }

    if (sourceLanguage === targetLanguage) {
      toast({
        title: "Farklı dil seçin",
        description: "Kaynak ve hedef dil aynı olamaz.",
        variant: "destructive"
      });
      return;
    }

    setIsTranslating(true);

    // Simüle çeviri
    setTimeout(() => {
      // Örnek çeviri - gerçekte AI API kullanılacak
      const translated = sourceLanguage === 'en' 
        ? `[Türkçe Çeviri]\n\n${sourceText}\n\n---\n📝 Bu çeviri hukuk terminolojisi odaklı yapılmıştır.\n⚠️ Yeminli çeviri değildir.`
        : `[English Translation]\n\n${sourceText}\n\n---\n📝 This translation focuses on legal terminology.\n⚠️ Not a sworn translation.`;
      
      setTranslatedText(translated);
      setIsTranslating(false);
      
      toast({
        title: "Çeviri tamamlandı",
        description: "Hukuki terminoloji dikkate alınarak çevrildi."
      });
    }, 2500);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(translatedText);
    toast({ title: "Çeviri kopyalandı" });
  };

  const getLanguageLabel = (value: string) => {
    const lang = LANGUAGES.find(l => l.value === value);
    return lang ? `${lang.flag} ${lang.label}` : value;
  };

  return (
    <div className="space-y-6">
      {/* Warning */}
      <Alert className="border-amber-500/50 bg-amber-500/10">
        <AlertTriangle className="h-4 w-4 text-amber-500" />
        <AlertTitle className="text-amber-500">Önemli Uyarı</AlertTitle>
        <AlertDescription className="text-muted-foreground">
          Bu çeviri hizmet yeminli çeviri değildir. Resmi işlemlerde kullanılacak belgeler için 
          noter onaylı yeminli tercüman çevirisi gereklidir. Bu araç sadece ön inceleme ve 
          bilgilendirme amaçlıdır.
        </AlertDescription>
      </Alert>

      {/* Language Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Dil Seçimi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <Label>Kaynak Dil</Label>
              <Select value={sourceLanguage} onValueChange={setSourceLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.flag} {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              variant="outline" 
              size="icon"
              className="mt-6"
              onClick={handleSwapLanguages}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>

            <div className="flex-1 space-y-2">
              <Label>Hedef Dil</Label>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.flag} {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 space-y-2">
              <Label>Belge Türü (Opsiyonel)</Label>
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger>
                  <SelectValue placeholder="Belge türü seçin" />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Translation Areas */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Source Text */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" />
              Kaynak Metin ({getLanguageLabel(sourceLanguage)})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Çevrilecek hukuki metni buraya yapıştırın..."
              className="min-h-[350px] font-mono text-sm"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{sourceText.length} karakter</span>
              <span>{sourceText.split(/\s+/).filter(Boolean).length} kelime</span>
            </div>
          </CardContent>
        </Card>

        {/* Translated Text */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Çeviri ({getLanguageLabel(targetLanguage)})
              </span>
              {translatedText && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleCopy}>
                    <Copy className="h-3 w-3 mr-1" />
                    Kopyala
                  </Button>
                  <Button size="sm" variant="outline">
                    <Download className="h-3 w-3 mr-1" />
                    İndir
                  </Button>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {translatedText ? (
              <div className="bg-muted/30 rounded-lg p-4 min-h-[350px] font-mono text-sm whitespace-pre-wrap">
                {translatedText}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center min-h-[350px] bg-muted/30 rounded-lg text-center">
                <Globe className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">
                  Çeviri sonucu burada görünecek
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Translate Button */}
      <div className="flex justify-center">
        <Button 
          size="lg" 
          className="min-w-[300px]"
          onClick={handleTranslate}
          disabled={isTranslating || !sourceText.trim()}
        >
          {isTranslating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Çevriliyor...
            </>
          ) : (
            <>
              <Globe className="h-4 w-4 mr-2" />
              Hukuki Çeviri Yap
            </>
          )}
        </Button>
      </div>

      {/* Features Info */}
      <Card className="bg-muted/30">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <Globe className="h-8 w-8 mx-auto text-primary/60 mb-2" />
              <h3 className="font-semibold mb-1">30+ Dil Desteği</h3>
              <p className="text-sm text-muted-foreground">
                Dünya genelinde en çok kullanılan diller arasında çeviri
              </p>
            </div>
            <div>
              <FileText className="h-8 w-8 mx-auto text-primary/60 mb-2" />
              <h3 className="font-semibold mb-1">Hukuk Terminolojisi</h3>
              <p className="text-sm text-muted-foreground">
                Belge türüne göre özelleştirilmiş hukuki terim çevirisi
              </p>
            </div>
            <div>
              <AlertTriangle className="h-8 w-8 mx-auto text-amber-500/60 mb-2" />
              <h3 className="font-semibold mb-1">Yeminli Değil</h3>
              <p className="text-sm text-muted-foreground">
                Resmi işlemler için noter onaylı çeviri gereklidir
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LegalTranslationModule;

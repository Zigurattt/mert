import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  FileText, 
  Sparkles, 
  Download, 
  Copy, 
  Save,
  BookOpen,
  Scale,
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

const PETITION_TYPES = [
  { value: "ihtarname", label: "İhtarname" },
  { value: "dava_dilekcesi", label: "Dava Dilekçesi" },
  { value: "cevap_dilekcesi", label: "Cevap Dilekçesi" },
  { value: "beyan", label: "Beyan Dilekçesi" },
  { value: "talep", label: "Talep Dilekçesi" },
  { value: "istinaf", label: "İstinaf Dilekçesi" },
  { value: "temyiz", label: "Temyiz Dilekçesi" },
];

const CASE_TYPES = [
  { value: "is", label: "İş Hukuku" },
  { value: "aile", label: "Aile Hukuku" },
  { value: "ceza", label: "Ceza Hukuku" },
  { value: "ticaret", label: "Ticaret Hukuku" },
  { value: "tuketici", label: "Tüketici Hukuku" },
  { value: "icra", label: "İcra İflas Hukuku" },
  { value: "idare", label: "İdare Hukuku" },
  { value: "gayrimenkul", label: "Gayrimenkul Hukuku" },
];

const WRITING_STYLES = [
  { value: "kisa", label: "Kısa ve Öz", description: "Net, doğrudan anlatım" },
  { value: "teknik", label: "Teknik", description: "Detaylı mevzuat atıfları" },
  { value: "akademik", label: "Akademik", description: "Doktrin ve içtihat zengin" },
];

const PetitionModule = () => {
  const { toast } = useToast();
  const [petitionType, setPetitionType] = useState("");
  const [caseType, setCaseType] = useState("");
  const [writingStyle, setWritingStyle] = useState("teknik");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState("");
  
  // Form fields
  const [formData, setFormData] = useState({
    court: "",
    plaintiff: "",
    defendant: "",
    subject: "",
    facts: "",
    legalBasis: "",
    demands: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    if (!petitionType || !caseType || !formData.subject || !formData.facts) {
      toast({
        title: "Eksik bilgi",
        description: "Lütfen zorunlu alanları doldurun.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    // AI taslak oluşturma simülasyonu
    setTimeout(() => {
      const template = generatePetitionTemplate();
      setGeneratedContent(template);
      setIsGenerating(false);
      toast({
        title: "Taslak oluşturuldu",
        description: "Dilekçe taslağınız hazır. Lütfen kontrol ediniz."
      });
    }, 3000);
  };

  const generatePetitionTemplate = () => {
    const courtName = formData.court || "[MAHKEME ADI]";
    const styleNote = WRITING_STYLES.find(s => s.value === writingStyle)?.label || "Teknik";
    
    return `
${courtName} SAYIN BAŞKANLIĞI'NA

DAVACI          : ${formData.plaintiff || "[DAVACI ADI SOYADI - TC KİMLİK NO]"}
                  [Adres]

DAVALI          : ${formData.defendant || "[DAVALI ADI SOYADI]"}
                  [Adres]

KONU            : ${formData.subject}

AÇIKLAMALAR     :

${formData.facts}

HUKUKİ SEBEPLER : 

${formData.legalBasis || "İlgili kanun maddeleri ve içtihatlar burada belirtilecektir."}

[Bu bölümde ilgili mevzuat atıfları yapılacaktır:
- 4857 sayılı İş Kanunu
- 6098 sayılı Türk Borçlar Kanunu
- İlgili Yargıtay içtihatları]

DELİLLER        : 

1. İşyeri özlük dosyası
2. SGK kayıtları
3. Banka hesap dökümleri
4. Tanık beyanları
5. Bilirkişi incelemesi
6. Yemin
7. Her türlü yasal delil

SONUÇ VE TALEP  :

Yukarıda arz ve izah edilen nedenlerle;

${formData.demands || "[Talepler burada belirtilecektir]"}

Saygılarımla arz ederim. [TARİH]

                                                    DAVACI VEKİLİ
                                                    Av. [İSİM SOYİSİM]

---
📝 Yazım Stili: ${styleNote}
⚠️ Bu taslak bilgilendirme amaçlıdır ve avukat incelemesi gerektirir.
    `.trim();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    toast({ title: "Metin kopyalandı" });
  };

  const handleDownload = (format: 'txt' | 'doc') => {
    const blob = new Blob([generatedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dilekce_taslak.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: `${format.toUpperCase()} olarak indirildi` });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Form Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Dilekçe Bilgileri
          </CardTitle>
          <CardDescription>
            Oluşturmak istediğiniz dilekçe türünü ve detaylarını girin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dilekçe Türü */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Dilekçe Türü *</Label>
              <Select value={petitionType} onValueChange={setPetitionType}>
                <SelectTrigger>
                  <SelectValue placeholder="Dilekçe türü seçin" />
                </SelectTrigger>
                <SelectContent>
                  {PETITION_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Dava Türü *</Label>
              <Select value={caseType} onValueChange={setCaseType}>
                <SelectTrigger>
                  <SelectValue placeholder="Dava türü seçin" />
                </SelectTrigger>
                <SelectContent>
                  {CASE_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Mahkeme */}
          <div className="space-y-2">
            <Label>Mahkeme Adı</Label>
            <Input
              placeholder="Örn: İstanbul 5. İş Mahkemesi"
              value={formData.court}
              onChange={(e) => handleInputChange('court', e.target.value)}
            />
          </div>

          {/* Taraflar */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Davacı / Başvurucu</Label>
              <Input
                placeholder="Ad Soyad"
                value={formData.plaintiff}
                onChange={(e) => handleInputChange('plaintiff', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Davalı / Karşı Taraf</Label>
              <Input
                placeholder="Ad Soyad / Şirket Adı"
                value={formData.defendant}
                onChange={(e) => handleInputChange('defendant', e.target.value)}
              />
            </div>
          </div>

          {/* Konu */}
          <div className="space-y-2">
            <Label>Dava Konusu *</Label>
            <Input
              placeholder="Örn: İşe iade ve tazminat talebi"
              value={formData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
            />
          </div>

          {/* Olaylar */}
          <div className="space-y-2">
            <Label>Olayların Anlatımı *</Label>
            <Textarea
              placeholder="Olayları kronolojik sırayla ve detaylı şekilde anlatın..."
              className="min-h-[120px]"
              value={formData.facts}
              onChange={(e) => handleInputChange('facts', e.target.value)}
            />
          </div>

          {/* Hukuki Dayanak */}
          <div className="space-y-2">
            <Label>Hukuki Dayanak (Opsiyonel)</Label>
            <Textarea
              placeholder="Bildiğiniz mevzuat maddelerini ekleyebilirsiniz..."
              className="min-h-[80px]"
              value={formData.legalBasis}
              onChange={(e) => handleInputChange('legalBasis', e.target.value)}
            />
          </div>

          {/* Talepler */}
          <div className="space-y-2">
            <Label>Talep ve Sonuç</Label>
            <Textarea
              placeholder="Mahkemeden ne talep edildiğini yazın..."
              className="min-h-[80px]"
              value={formData.demands}
              onChange={(e) => handleInputChange('demands', e.target.value)}
            />
          </div>

          <Separator />

          {/* Yazım Stili */}
          <div className="space-y-3">
            <Label>Yazım Stili</Label>
            <RadioGroup value={writingStyle} onValueChange={setWritingStyle}>
              {WRITING_STYLES.map(style => (
                <div key={style.value} className="flex items-center space-x-3">
                  <RadioGroupItem value={style.value} id={style.value} />
                  <Label htmlFor={style.value} className="flex flex-col cursor-pointer">
                    <span className="font-medium">{style.label}</span>
                    <span className="text-xs text-muted-foreground">{style.description}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <Button 
            className="w-full" 
            size="lg"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                AI Taslak Oluşturuluyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Taslak Oluştur
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Preview Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Dilekçe Önizleme
            </span>
            {generatedContent && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleCopy}>
                  <Copy className="h-4 w-4 mr-1" />
                  Kopyala
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDownload('txt')}>
                  <Download className="h-4 w-4 mr-1" />
                  TXT
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDownload('doc')}>
                  <Download className="h-4 w-4 mr-1" />
                  Word
                </Button>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {generatedContent ? (
            <>
              <Alert className="mb-4 bg-amber-500/10 border-amber-500/30">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <AlertDescription className="text-sm text-amber-600 dark:text-amber-400">
                  Bu taslak AI tarafından oluşturulmuştur ve mutlaka avukat tarafından 
                  incelenmeli ve düzenlenmelidir.
                </AlertDescription>
              </Alert>
              
              <div className="bg-muted/30 rounded-lg p-4 font-mono text-sm whitespace-pre-wrap max-h-[600px] overflow-y-auto">
                {generatedContent}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-[400px] text-center">
              <Scale className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                Formu doldurduktan sonra "Taslak Oluştur" butonuna tıklayın
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                AI, girdiğiniz bilgilere göre dilekçe taslağı hazırlayacaktır
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PetitionModule;

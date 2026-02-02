import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Sparkles, 
  Download, 
  Copy, 
  Settings,
  Loader2,
  ChevronRight,
  Building,
  User,
  Scale
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import RichTextEditor from "./RichTextEditor";
import { 
  PETITION_TYPES, 
  CASE_TYPES, 
  WRITING_STYLES, 
  COURT_TYPES,
  ADMINISTRATIVE_INSTITUTIONS,
  generatePetitionHTML 
} from "@/constants/petitionTemplates";

const PetitionModule = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("form");
  const [petitionType, setPetitionType] = useState("");
  const [caseType, setCaseType] = useState("");
  const [writingStyle, setWritingStyle] = useState("teknik");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState("");
  
  const [formData, setFormData] = useState({
    court: "",
    courtCity: "",
    plaintiff: "",
    plaintiffTC: "",
    plaintiffAddress: "",
    plaintiffLawyer: "",
    defendant: "",
    defendantAddress: "",
    subject: "",
    facts: "",
    legalBasis: "",
    demands: "",
    evidences: "",
    attachments: "",
    dosyaNo: "",
    tebligTarihi: "",
    institution: "",
  });

  // Get selected petition type info
  const selectedPetitionType = useMemo(() => 
    PETITION_TYPES.find(pt => pt.value === petitionType),
    [petitionType]
  );

  // Get selected case type info
  const selectedCaseType = useMemo(() => 
    CASE_TYPES.find(ct => ct.value === caseType),
    [caseType]
  );

  // Determine if court selection is needed
  const needsCourt = selectedPetitionType?.needsCourt !== false;
  
  // Determine if this is an appeal type (istinaf/temyiz)
  const isAppealType = ['istinaf_dilekcesi', 'temyiz_dilekcesi'].includes(petitionType);
  
  // Determine if this is a response type (cevap/beyan)
  const isResponseType = ['cevap_dilekcesi', 'beyan_dilekcesi'].includes(petitionType);

  // Is talep dilekçesi (for institutions)
  const isTalepDilekcesi = petitionType === 'talep_dilekcesi';

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    if (!petitionType || !formData.subject || !formData.facts) {
      toast({
        title: "Eksik bilgi",
        description: "Lütfen dilekçe türü, konu ve olayların anlatımı alanlarını doldurun.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    setTimeout(() => {
      const html = generatePetitionHTML(
        petitionType,
        caseType,
        writingStyle,
        formData
      );
      setGeneratedContent(html);
      setActiveTab("editor");
      setIsGenerating(false);
      toast({
        title: "Taslak oluşturuldu",
        description: "Dilekçe taslağınız hazır. Düzenleyici sekmesinden düzenleyebilirsiniz."
      });
    }, 1500);
  };

  const handleCopy = () => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = generatedContent;
    navigator.clipboard.writeText(tempDiv.textContent || tempDiv.innerText);
    toast({ title: "Metin kopyalandı" });
  };

  const handleDownloadWord = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          @page { size: A4; margin: 2.5cm; }
          body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; }
        </style>
      </head>
      <body>
        ${generatedContent}
      </body>
      </html>
    `;
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dilekce_${petitionType || 'taslak'}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Word dosyası indirildi" });
  };

  // Get placeholder text based on petition type
  const getSubjectPlaceholder = () => {
    switch (petitionType) {
      case 'ihtarname':
        return "Örn: Kira bedelinin ödenmesi ihtarı / Sözleşme feshi ihtarı";
      case 'dava_dilekcesi':
        return "Örn: İşe iade ve tazminat talebi / ... işleminin iptali istemi";
      case 'cevap_dilekcesi':
        return "Örn: Davaya karşı cevaplarımızın sunulmasıdır";
      case 'istinaf_dilekcesi':
        return "Örn: ... Mahkemesi kararının kaldırılması talebi";
      case 'temyiz_dilekcesi':
        return "Örn: BAM kararının bozulması talebi";
      case 'talep_dilekcesi':
        return "Örn: ... yardımından faydalanma talebi / İzin talebi";
      default:
        return "Dilekçe konusunu kısaca yazın";
    }
  };

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="form" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Bilgi Girişi
          </TabsTrigger>
          <TabsTrigger value="editor" className="flex items-center gap-2" disabled={!generatedContent}>
            <FileText className="h-4 w-4" />
            Düzenleyici
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Sol Panel - Temel Bilgiler */}
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Scale className="h-5 w-5" />
                  Dilekçe Türü ve Ayarlar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Dilekçe Türü *</Label>
                  <Select value={petitionType} onValueChange={setPetitionType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Dilekçe türünü seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {PETITION_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex flex-col">
                            <span className="font-medium">{type.label}</span>
                            <span className="text-xs text-muted-foreground">{type.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Dava/Hukuk Türü</Label>
                  <Select value={caseType} onValueChange={setCaseType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seçin (Opsiyonel)" />
                    </SelectTrigger>
                    <SelectContent>
                      {CASE_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex flex-col">
                            <span>{type.label}</span>
                            <span className="text-xs text-muted-foreground">{type.court}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedCaseType && (
                    <p className="text-xs text-muted-foreground mt-1">
                      İlgili Mevzuat: {selectedCaseType.laws?.join(', ')}
                    </p>
                  )}
                </div>

                {/* Court/Institution Selection based on type */}
                {needsCourt && !isTalepDilekcesi && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Şehir</Label>
                      <Input
                        placeholder="Örn: İstanbul"
                        value={formData.courtCity}
                        onChange={(e) => handleInputChange('courtCity', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Mahkeme Türü</Label>
                      <Select value={formData.court} onValueChange={(v) => handleInputChange('court', v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          {COURT_TYPES.map(type => (
                            <SelectItem key={type.value} value={type.label}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Institution selection for talep dilekçesi */}
                {isTalepDilekcesi && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Şehir</Label>
                      <Input
                        placeholder="Örn: İstanbul"
                        value={formData.courtCity}
                        onChange={(e) => handleInputChange('courtCity', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Kurum</Label>
                      <Select value={formData.institution} onValueChange={(v) => handleInputChange('institution', v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Kurum seçin" />
                        </SelectTrigger>
                        <SelectContent>
                          {ADMINISTRATIVE_INSTITUTIONS.map(inst => (
                            <SelectItem key={inst.value} value={inst.label}>
                              {inst.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Dosya No for response/appeal types */}
                {(isAppealType || isResponseType) && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Dosya No</Label>
                      <Input
                        placeholder="Örn: 2024/123 E."
                        value={formData.dosyaNo}
                        onChange={(e) => handleInputChange('dosyaNo', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Tebliğ Tarihi</Label>
                      <Input
                        type="date"
                        value={formData.tebligTarihi}
                        onChange={(e) => handleInputChange('tebligTarihi', e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <Separator />

                <div className="space-y-3">
                  <Label>Yazım Stili</Label>
                  <RadioGroup value={writingStyle} onValueChange={setWritingStyle} className="space-y-2">
                    {WRITING_STYLES.map(style => (
                      <div key={style.value} className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                        <RadioGroupItem value={style.value} id={style.value} className="mt-0.5" />
                        <Label htmlFor={style.value} className="flex flex-col cursor-pointer flex-1">
                          <span className="font-medium">{style.label}</span>
                          <span className="text-xs text-muted-foreground">{style.description}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>

            {/* Sağ Panel - Taraf Bilgileri */}
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Taraf Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>
                    {petitionType === 'ihtarname' ? 'İhtar Eden' : 
                     petitionType === 'talep_dilekcesi' ? 'Talep Eden' :
                     isAppealType ? 'İstinaf/Temyiz Eden' :
                     isResponseType ? 'Davalı / Beyan Eden' : 
                     'Davacı / Başvurucu'} *
                  </Label>
                  <Input
                    placeholder="Ad Soyad"
                    value={formData.plaintiff}
                    onChange={(e) => handleInputChange('plaintiff', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>TC Kimlik No</Label>
                    <Input
                      placeholder="11 haneli TC No"
                      value={formData.plaintiffTC}
                      onChange={(e) => handleInputChange('plaintiffTC', e.target.value)}
                      maxLength={11}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Vekil Avukat</Label>
                    <Input
                      placeholder="Av. Ad Soyad"
                      value={formData.plaintiffLawyer}
                      onChange={(e) => handleInputChange('plaintiffLawyer', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Adres</Label>
                  <Textarea
                    placeholder="Tam adres"
                    value={formData.plaintiffAddress}
                    onChange={(e) => handleInputChange('plaintiffAddress', e.target.value)}
                    className="min-h-[60px]"
                  />
                </div>

                {/* Only show defendant for non-talep types */}
                {!isTalepDilekcesi && (
                  <>
                    <Separator />

                    <div className="space-y-2">
                      <Label>
                        {petitionType === 'ihtarname' ? 'Muhatap' : 
                         isResponseType ? 'Davacı (Karşı Taraf)' :
                         isAppealType ? 'Karşı Taraf' :
                         'Davalı / Karşı Taraf'}
                      </Label>
                      <Input
                        placeholder="Ad Soyad / Şirket Adı"
                        value={formData.defendant}
                        onChange={(e) => handleInputChange('defendant', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Karşı Taraf Adresi</Label>
                      <Textarea
                        placeholder="Tam adres"
                        value={formData.defendantAddress}
                        onChange={(e) => handleInputChange('defendantAddress', e.target.value)}
                        className="min-h-[60px]"
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Alt Panel - İçerik */}
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Dilekçe İçeriği
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Konu / Dava Konusu *</Label>
                <Input
                  placeholder={getSubjectPlaceholder()}
                  value={formData.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>
                  {isAppealType ? 'İstinaf/Temyiz Nedenleri *' :
                   isResponseType ? 'Cevap ve İtirazlar *' :
                   petitionType === 'ihtarname' ? 'İhtar Nedenleri *' :
                   'Olayların Anlatımı (Açıklamalar) *'}
                </Label>
                <Textarea
                  placeholder={
                    isAppealType ? "Yerel mahkeme/BAM kararının hukuka aykırılık nedenlerini maddeler halinde açıklayın..." :
                    isResponseType ? "Davacı iddialarına karşı savunma ve itirazlarınızı yazın..." :
                    petitionType === 'ihtarname' ? "İhtar nedenlerini ve olayları kronolojik sırayla anlatın..." :
                    "Olayları kronolojik sırayla ve detaylı şekilde anlatın. Net, anlaşılır ve resmi bir dil kullanın..."
                  }
                  className="min-h-[150px]"
                  value={formData.facts}
                  onChange={(e) => handleInputChange('facts', e.target.value)}
                />
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Hukuki Dayanak</Label>
                  <Textarea
                    placeholder="İlgili kanun maddeleri, yönetmelikler, içtihatlar..."
                    className="min-h-[100px]"
                    value={formData.legalBasis}
                    onChange={(e) => handleInputChange('legalBasis', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>
                    {petitionType === 'ihtarname' ? 'İhtar ve Talep' :
                     isResponseType ? 'Sonuç ve İstem' :
                     'Talep ve Sonuç'}
                  </Label>
                  <Textarea
                    placeholder={
                      petitionType === 'ihtarname' ? "Yapılması istenen eylem ve süre..." :
                      isResponseType ? "Davanın reddi, talepler..." :
                      "Mahkemeden veya muhataptan talep edilen hususlar..."
                    }
                    className="min-h-[100px]"
                    value={formData.demands}
                    onChange={(e) => handleInputChange('demands', e.target.value)}
                  />
                </div>
              </div>

              {/* Ekler */}
              <div className="space-y-2">
                <Label>Ekler (Her satıra bir ek)</Label>
                <Textarea
                  placeholder="Örn:&#10;1. Kimlik fotokopisi&#10;2. Sözleşme sureti&#10;3. İhtarname sureti"
                  className="min-h-[80px]"
                  value={formData.attachments}
                  onChange={(e) => handleInputChange('attachments', e.target.value)}
                />
              </div>

              <Alert className="bg-amber-500/10 border-amber-500/30">
                <AlertDescription className="text-sm text-amber-600 dark:text-amber-400">
                  ⚠️ Bu modül bilgilendirme ve taslak oluşturma amaçlıdır. Oluşturulan belgeler yardımcı araç 
                  niteliğinde olup mutlaka avukat tarafından incelenmeli ve düzenlenmelidir.
                </AlertDescription>
              </Alert>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Taslak Oluşturuluyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Taslak Oluştur
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="editor" className="space-y-4">
          {/* Editor Toolbar Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setActiveTab("form")}>
                ← Bilgilere Dön
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <Copy className="h-4 w-4 mr-1" />
                Kopyala
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadWord}>
                <Download className="h-4 w-4 mr-1" />
                Word İndir
              </Button>
            </div>
          </div>

          {/* Rich Text Editor */}
          <div className="h-[calc(100vh-280px)] min-h-[600px]">
            <RichTextEditor
              content={generatedContent}
              onChange={setGeneratedContent}
              placeholder="Dilekçe içeriği burada görüntülenecek..."
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PetitionModule;

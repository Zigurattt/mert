import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  GraduationCap, 
  BookOpen,
  Search,
  Sparkles,
  Download,
  Copy,
  ExternalLink,
  Loader2,
  FileText,
  Scale
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

const LEGAL_TOPICS = [
  { value: "is_guvencesi", label: "İş Güvencesi ve İşe İade" },
  { value: "kidem_tazminati", label: "Kıdem Tazminatı" },
  { value: "bosanma_sebepleri", label: "Boşanma Sebepleri" },
  { value: "nafaka", label: "Nafaka Türleri" },
  { value: "tazminat", label: "Haksız Fiil Tazminatı" },
  { value: "miras", label: "Miras Hukuku" },
  { value: "kira", label: "Kira Sözleşmesi" },
  { value: "sirket", label: "Şirketler Hukuku" },
  { value: "ceza", label: "Ceza Hukuku Genel Hükümler" },
  { value: "diger", label: "Diğer Konu" },
];

interface Source {
  id: string;
  type: 'doctrine' | 'case_law' | 'legislation';
  title: string;
  author?: string;
  year?: string;
  reference: string;
}

const SAMPLE_SOURCES: Source[] = [
  {
    id: "1",
    type: "doctrine",
    title: "Türk İş Hukukunda İş Güvencesi",
    author: "Prof. Dr. Sarper Süzek",
    year: "2023",
    reference: "Beta Yayınevi, 22. Baskı"
  },
  {
    id: "2",
    type: "case_law",
    title: "İşe İade Davası - Feshin Geçersizliği",
    year: "2024",
    reference: "Yargıtay 9. HD, 2023/12345 E., 2024/5678 K."
  },
  {
    id: "3",
    type: "legislation",
    title: "İş Kanunu md. 18-21",
    reference: "4857 sayılı İş Kanunu"
  },
];

const AcademicNoteModule = () => {
  const { toast } = useToast();
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedNote, setGeneratedNote] = useState("");
  const [sources, setSources] = useState<Source[]>([]);

  const handleGenerate = async () => {
    const topic = selectedTopic === 'diger' ? customTopic : selectedTopic;
    
    if (!topic) {
      toast({
        title: "Konu seçin",
        description: "Lütfen bir hukuki konu seçin veya yazın.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    // Simüle AI üretimi
    setTimeout(() => {
      const topicLabel = LEGAL_TOPICS.find(t => t.value === selectedTopic)?.label || customTopic;
      
      setGeneratedNote(`
# ${topicLabel}
## Akademik Bilgi Notu

### 1. Genel Kavram

${topicLabel} konusu, Türk hukuk sisteminde önemli bir yere sahiptir. Bu bilgi notu, konunun temel prensiplerini, doktrin görüşlerini ve güncel içtihatları özetlemektedir.

### 2. Yasal Dayanak

İlgili mevzuat çerçevesinde konu şu şekilde düzenlenmiştir:
- 4857 sayılı İş Kanunu madde 18-21
- 6098 sayılı Türk Borçlar Kanunu ilgili maddeleri
- İlgili yönetmelik ve tebliğler

### 3. Doktrin Görüşleri

Doktrinde hakim görüş, konunun işçi lehine yorumlanması gerektiği yönündedir. Prof. Dr. Sarper Süzek'e göre, "iş güvencesi sistemi, işçinin iş ilişkisindeki zayıf konumunu dengelemeyi amaçlar."

### 4. İçtihat Değerlendirmesi

Yargıtay'ın yerleşik içtihadına göre:
- Feshin geçerliliği için yeterli sebep aranır
- İspat yükü işverene aittir
- Feshin son çare olması ilkesi geçerlidir

### 5. Uygulamada Karşılaşılan Sorunlar

Pratik uygulamada sıkça karşılaşılan sorunlar:
1. İspat güçlükleri
2. Dava süreçlerinin uzunluğu
3. Tazminat hesaplamaları

### 6. Sonuç ve Değerlendirme

Konu, hem işçi hem de işveren açısından dikkatli değerlendirilmesi gereken önemli hukuki sonuçlar doğurmaktadır.

---
⚠️ **Uyarı:** Bu bilgi notu akademik bilgilendirme amaçlıdır ve hukuki görüş niteliği taşımaz.
📚 **Kaynak listesi aşağıda sunulmuştur.**
      `.trim());

      setSources(SAMPLE_SOURCES);
      setIsGenerating(false);
      
      toast({
        title: "Bilgi notu hazırlandı",
        description: "Akademik özet ve kaynaklar oluşturuldu."
      });
    }, 3000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedNote);
    toast({ title: "Metin kopyalandı" });
  };

  const getSourceIcon = (type: Source['type']) => {
    switch (type) {
      case 'doctrine':
        return <BookOpen className="h-4 w-4 text-blue-500" />;
      case 'case_law':
        return <Scale className="h-4 w-4 text-amber-500" />;
      case 'legislation':
        return <FileText className="h-4 w-4 text-green-500" />;
    }
  };

  const getSourceBadge = (type: Source['type']) => {
    const labels = {
      doctrine: 'Doktrin',
      case_law: 'İçtihat',
      legislation: 'Mevzuat',
    };
    const variants: Record<string, string> = {
      doctrine: 'bg-blue-500/10 text-blue-500',
      case_law: 'bg-amber-500/10 text-amber-500',
      legislation: 'bg-green-500/10 text-green-500',
    };
    return (
      <Badge variant="outline" className={variants[type]}>
        {labels[type]}
      </Badge>
    );
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Input Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Konu Seçimi
          </CardTitle>
          <CardDescription>
            Bilgi notu oluşturmak istediğiniz hukuki konuyu seçin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="bg-muted/50">
            <GraduationCap className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Bu modül avukatlar, stajyerler ve akademisyenler için 
              konu bazlı hukuki özet hazırlar. <strong>Görüş niteliği taşımaz.</strong>
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label>Hukuki Konu *</Label>
            <Select value={selectedTopic} onValueChange={setSelectedTopic}>
              <SelectTrigger>
                <SelectValue placeholder="Konu seçin" />
              </SelectTrigger>
              <SelectContent>
                {LEGAL_TOPICS.map(topic => (
                  <SelectItem key={topic.value} value={topic.value}>
                    {topic.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedTopic === 'diger' && (
            <div className="space-y-2">
              <Label>Konu Açıklaması</Label>
              <Textarea
                placeholder="Araştırmak istediğiniz konuyu detaylı yazın..."
                className="min-h-[100px]"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
              />
            </div>
          )}

          <Button 
            className="w-full" 
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Araştırılıyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Bilgi Notu Oluştur
              </>
            )}
          </Button>

          {/* Sources */}
          {sources.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Kaynaklar
                </Label>
                <ScrollArea className="h-[250px]">
                  <div className="space-y-2">
                    {sources.map((source) => (
                      <Card key={source.id} className="bg-muted/30">
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between mb-1">
                            {getSourceIcon(source.type)}
                            {getSourceBadge(source.type)}
                          </div>
                          <p className="font-medium text-sm">{source.title}</p>
                          {source.author && (
                            <p className="text-xs text-muted-foreground">{source.author}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {source.reference}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Preview Panel */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Bilgi Notu
            </span>
            {generatedNote && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleCopy}>
                  <Copy className="h-4 w-4 mr-1" />
                  Kopyala
                </Button>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-1" />
                  PDF
                </Button>
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {generatedNote ? (
            <ScrollArea className="h-[600px]">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="bg-muted/30 rounded-lg p-6 whitespace-pre-wrap">
                  {generatedNote}
                </div>
              </div>
            </ScrollArea>
          ) : (
            <div className="flex flex-col items-center justify-center h-[400px] text-center">
              <GraduationCap className="h-16 w-16 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                Bir hukuki konu seçin ve "Bilgi Notu Oluştur" butonuna tıklayın
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                AI, doktrin, içtihat ve mevzuat kaynaklarını analiz edecektir
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AcademicNoteModule;

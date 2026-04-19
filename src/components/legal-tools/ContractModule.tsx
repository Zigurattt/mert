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
import { Progress } from "@/components/ui/progress";
import { 
  FileSignature, 
  Sparkles, 
  Upload,
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Eye,
  Download,
  MessageSquare,
  FilePlus2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { generateHizmetSozlesmesi } from "./contractTemplates";

const CONTRACT_TYPES = [
  { value: "is", label: "İş Sözleşmesi" },
  { value: "kira", label: "Kira Sözleşmesi" },
  { value: "satis", label: "Satış Sözleşmesi" },
  { value: "hizmet", label: "Hizmet Sözleşmesi" },
  { value: "ortaklik", label: "Ortaklık Sözleşmesi" },
  { value: "gizlilik", label: "Gizlilik Sözleşmesi (NDA)" },
  { value: "franchise", label: "Franchise Sözleşmesi" },
  { value: "diger", label: "Diğer" },
];

interface ClauseAnalysis {
  id: string;
  clause: string;
  type: 'favorable' | 'unfavorable' | 'risky' | 'neutral';
  explanation: string;
  suggestion?: string;
}

const SAMPLE_ANALYSIS: ClauseAnalysis[] = [
  {
    id: "1",
    clause: "Madde 5.1 - Cezai Şart",
    type: "risky",
    explanation: "Cezai şart miktarı fahiş olabilir. Hakim tarafından tenkis edilebilir.",
    suggestion: "Cezai şart miktarını makul seviyeye çekmek veya üst limit belirlemek önerilir."
  },
  {
    id: "2",
    clause: "Madde 3.2 - Ödeme Koşulları",
    type: "favorable",
    explanation: "Ödeme vadeleri ve koşulları müvekkil lehine düzenlenmiş.",
  },
  {
    id: "3",
    clause: "Madde 8.1 - Fesih Hükümleri",
    type: "unfavorable",
    explanation: "Tek taraflı fesih hakkı sadece karşı tarafa tanınmış.",
    suggestion: "Karşılıklı fesih hakkı veya dengeleyici hükümler eklenmeli."
  },
  {
    id: "4",
    clause: "Madde 10 - Uyuşmazlık Çözümü",
    type: "neutral",
    explanation: "Tahkim şartı standart koşullarla düzenlenmiş.",
  },
];

const ContractModule = () => {
  const { toast } = useToast();
  const [contractType, setContractType] = useState("");
  const [contractText, setContractText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ClauseAnalysis[]>([]);
  const [selectedClause, setSelectedClause] = useState<ClauseAnalysis | null>(null);
  const [clientNote, setClientNote] = useState("");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simüle dosya okuma
      toast({
        title: "Dosya yüklendi",
        description: `${file.name} başarıyla yüklendi.`
      });
      setContractText("Yüklenen sözleşme içeriği burada görünecektir...");
    }
  };

  const handleAnalyze = async () => {
    if (!contractType || !contractText) {
      toast({
        title: "Eksik bilgi",
        description: "Lütfen sözleşme türünü seçin ve metni girin.",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    
    // AI analiz simülasyonu
    setTimeout(() => {
      setAnalysis(SAMPLE_ANALYSIS);
      setIsAnalyzing(false);
      toast({
        title: "Analiz tamamlandı",
        description: "Sözleşme maddeleri incelendi."
      });
    }, 3000);
  };

  const getTypeIcon = (type: ClauseAnalysis['type']) => {
    switch (type) {
      case 'favorable':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'unfavorable':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'risky':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  const getTypeBadge = (type: ClauseAnalysis['type']) => {
    const variants: Record<string, string> = {
      favorable: "bg-green-500/10 text-green-500 border-green-500/30",
      unfavorable: "bg-red-500/10 text-red-500 border-red-500/30",
      risky: "bg-amber-500/10 text-amber-500 border-amber-500/30",
      neutral: "bg-blue-500/10 text-blue-500 border-blue-500/30",
    };
    const labels: Record<string, string> = {
      favorable: "Lehe",
      unfavorable: "Aleyhe",
      risky: "Riskli",
      neutral: "Nötr",
    };
    return (
      <Badge variant="outline" className={variants[type]}>
        {labels[type]}
      </Badge>
    );
  };

  const stats = {
    favorable: analysis.filter(a => a.type === 'favorable').length,
    unfavorable: analysis.filter(a => a.type === 'unfavorable').length,
    risky: analysis.filter(a => a.type === 'risky').length,
    neutral: analysis.filter(a => a.type === 'neutral').length,
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Input Panel */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSignature className="h-5 w-5" />
            Sözleşme Analizi
          </CardTitle>
          <CardDescription>
            Sözleşme metnini yapıştırın veya dosya yükleyin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Sözleşme Türü *</Label>
              <Select value={contractType} onValueChange={setContractType}>
                <SelectTrigger>
                  <SelectValue placeholder="Sözleşme türü seçin" />
                </SelectTrigger>
                <SelectContent>
                  {CONTRACT_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Dosya Yükle</Label>
              <Input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                className="cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Sözleşme Metni *</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setContractText(generateHizmetSozlesmesi());
                  toast({
                    title: "Şablon yüklendi",
                    description: "Resmi 14-madde Hizmet Sözleşmesi şablonu metin alanına eklendi. Boşlukları doldurabilirsiniz.",
                  });
                }}
              >
                <FilePlus2 className="h-4 w-4 mr-1.5" />
                Hizmet Sözleşmesi Şablonu Yükle
              </Button>
            </div>
            <Textarea
              placeholder="Sözleşme metnini buraya yapıştırın veya yukarıdan resmi şablonu yükleyin..."
              className="min-h-[300px] font-mono text-sm"
              value={contractText}
              onChange={(e) => setContractText(e.target.value)}
            />
          </div>

          <Button 
            className="w-full" 
            size="lg"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                AI Analiz Ediyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Sözleşmeyi Analiz Et
              </>
            )}
          </Button>

          {/* Analysis Results */}
          {analysis.length > 0 && (
            <>
              <Separator />
              
              {/* Stats */}
              <div className="grid grid-cols-4 gap-2">
                <Card className="bg-green-500/5 border-green-500/20">
                  <CardContent className="p-3 text-center">
                    <p className="text-2xl font-bold text-green-500">{stats.favorable}</p>
                    <p className="text-xs text-muted-foreground">Lehe</p>
                  </CardContent>
                </Card>
                <Card className="bg-red-500/5 border-red-500/20">
                  <CardContent className="p-3 text-center">
                    <p className="text-2xl font-bold text-red-500">{stats.unfavorable}</p>
                    <p className="text-xs text-muted-foreground">Aleyhe</p>
                  </CardContent>
                </Card>
                <Card className="bg-amber-500/5 border-amber-500/20">
                  <CardContent className="p-3 text-center">
                    <p className="text-2xl font-bold text-amber-500">{stats.risky}</p>
                    <p className="text-xs text-muted-foreground">Riskli</p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-500/5 border-blue-500/20">
                  <CardContent className="p-3 text-center">
                    <p className="text-2xl font-bold text-blue-500">{stats.neutral}</p>
                    <p className="text-xs text-muted-foreground">Nötr</p>
                  </CardContent>
                </Card>
              </div>

              {/* Clause List */}
              <ScrollArea className="h-[300px]">
                <div className="space-y-2">
                  {analysis.map((item) => (
                    <Card 
                      key={item.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedClause?.id === item.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedClause(item)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {getTypeIcon(item.type)}
                            <div>
                              <p className="font-medium">{item.clause}</p>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {item.explanation}
                              </p>
                            </div>
                          </div>
                          {getTypeBadge(item.type)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </>
          )}
        </CardContent>
      </Card>

      {/* Detail Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Madde Detayı
          </CardTitle>
        </CardHeader>
        <CardContent>
          {selectedClause ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{selectedClause.clause}</h3>
                {getTypeBadge(selectedClause.type)}
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label className="text-muted-foreground">Değerlendirme</Label>
                <p className="text-sm">{selectedClause.explanation}</p>
              </div>
              
              {selectedClause.suggestion && (
                <Alert className="bg-primary/5 border-primary/20">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-sm">
                    <strong>Öneri:</strong> {selectedClause.suggestion}
                  </AlertDescription>
                </Alert>
              )}

              <Separator />

              {/* Müvekkil Notu - Sadece okuma */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Müvekkil Notu / Sorusu
                </Label>
                <Textarea
                  placeholder="Müvekkil bu maddeye ait sorularını veya notlarını burada görebilir (düzenleme yapamaz)..."
                  className="min-h-[100px]"
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  📌 Müvekkiller bu alanda yorum/soru bırakabilir ancak düzenleme yapamaz.
                </p>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  <Download className="h-4 w-4 mr-1" />
                  Rapor İndir
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] text-center">
              <FileSignature className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground text-sm">
                Detaylarını görmek için bir madde seçin
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractModule;

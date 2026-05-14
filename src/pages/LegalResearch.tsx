import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Search, 
  BookOpen, 
  Scale, 
  Calendar,
  FileText,
  Bookmark,
  Star,
  Download,
  Copy,
  ExternalLink,
  Filter,
  Sparkles,
  AlertTriangle,
  Info,
  Building2,
  Clock,
  TrendingUp,
  Library
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { DecisionDetailDialog } from "@/components/legal-research/DecisionDetailDialog";
import { MCPStatusCard } from "@/components/legal-research/MCPStatusCard";
import { MCPProvidersCard } from "@/components/legal-research/MCPProvidersCard";
import { ExportReportDialog } from "@/components/legal-research/ExportReportDialog";
import { Progress } from "@/components/ui/progress";

type PrecedentDecision = {
  id: string;
  court: string;
  caseNumber: string;
  date: string;
  subject: string;
  summary: string;
  relevanceScore: number;
  keywords: string[];
  branch: string;
  sourceUrl?: string;
  sourceTitle?: string;
};

// Mahkeme türleri
const COURT_TYPES = [
  { value: "all", label: "Tüm Mahkemeler" },
  { value: "yargitay", label: "Yargıtay" },
  { value: "danistay", label: "Danıştay" },
  { value: "anayasa", label: "Anayasa Mahkemesi" },
  { value: "bam", label: "Bölge Adliye Mahkemesi" },
  { value: "bidm", label: "Bölge İdare Mahkemesi" },
];

// Hukuk dalları
const LEGAL_BRANCHES = [
  { value: "all", label: "Tüm Hukuk Dalları" },
  { value: "ceza", label: "Ceza Hukuku" },
  { value: "medeni", label: "Medeni Hukuk" },
  { value: "is", label: "İş Hukuku" },
  { value: "ticaret", label: "Ticaret Hukuku" },
  { value: "idare", label: "İdare Hukuku" },
  { value: "vergi", label: "Vergi Hukuku" },
  { value: "aile", label: "Aile Hukuku" },
  { value: "icra", label: "İcra İflas Hukuku" },
  { value: "tuketici", label: "Tüketici Hukuku" },
];

// Örnek içtihatlar (gerçek verilerle değiştirilecek)
const SAMPLE_DECISIONS = [
  {
    id: "1",
    court: "Yargıtay 9. Hukuk Dairesi",
    caseNumber: "2023/12345 E., 2024/5678 K.",
    date: "2024-03-15",
    subject: "İş Hukuku - İşe İade Davası",
    summary: "İşverenin fesih bildiriminde belirttiği sebeplerin geçersizliği halinde işe iade talebi kabul edilmelidir. 4857 sayılı İş Kanunu'nun 20. maddesi uyarınca...",
    relevanceScore: 95,
    keywords: ["işe iade", "geçersiz fesih", "iş güvencesi"],
    branch: "is"
  },
  {
    id: "2",
    court: "Yargıtay 4. Hukuk Dairesi",
    caseNumber: "2023/9876 E., 2024/4321 K.",
    date: "2024-02-20",
    subject: "Tazminat Hukuku - Manevi Tazminat",
    summary: "Kişilik haklarına saldırı halinde manevi tazminat miktarı belirlenirken tarafların sosyal ve ekonomik durumları, olayın ağırlığı ve kusur oranı dikkate alınmalıdır...",
    relevanceScore: 88,
    keywords: ["manevi tazminat", "kişilik hakları", "haksız fiil"],
    branch: "medeni"
  },
  {
    id: "3",
    court: "Danıştay 13. Daire",
    caseNumber: "2023/5555 E., 2024/1111 K.",
    date: "2024-01-10",
    subject: "İdare Hukuku - İhale İptali",
    summary: "Kamu İhale Kurulu kararlarına karşı açılan davalarda, idarenin takdir yetkisinin sınırları ve yargısal denetimin kapsamı değerlendirilmelidir...",
    relevanceScore: 82,
    keywords: ["kamu ihalesi", "iptal davası", "idari işlem"],
    branch: "idare"
  },
];

const LegalResearch = ({ embedded = false }: { embedded?: boolean }) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("manual");
  const [searchQuery, setSearchQuery] = useState("");
  const [courtType, setCourtType] = useState("all");
  const [legalBranch, setLegalBranch] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [semanticQuery, setSemanticQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PrecedentDecision[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [savedDecisions, setSavedDecisions] = useState<string[]>([]);
  const [selectedDecision, setSelectedDecision] = useState<PrecedentDecision | null>(null);
  const [fullTextDecision, setFullTextDecision] = useState<PrecedentDecision | null>(null);
  const [groundingSources, setGroundingSources] = useState<Array<{ uri: string; title?: string }>>([]);
  const [page, setPage] = useState(1);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const PAGE_SIZE = 10;

  const runRemoteSearch = async (mode: "manual" | "semantic") => {
    setIsSearching(true);
    setSearchResults([]);
    setGroundingSources([]);
    setPage(1);
    setProgress(8);
    setProgressLabel("Sorgu hazırlanıyor…");
    const stages = ["Yargıtay aranıyor…", "Danıştay aranıyor…", "BAM/İstinaf taranıyor…", "AI alaka skorlanıyor…"];
    let stageIdx = 0;
    const tick = setInterval(() => {
      setProgress((p) => Math.min(85, p + 7));
      setProgressLabel(stages[stageIdx % stages.length]);
      stageIdx++;
    }, 700);
    try {
      const { data, error } = await supabase.functions.invoke("search-precedents", {
        body: {
          mode,
          query: mode === "manual" ? searchQuery : semanticQuery,
          courtType,
          legalBranch,
          dateFrom,
          dateTo,
        },
      });

      if (error) throw error;
      const decisions: PrecedentDecision[] = data?.decisions ?? [];
      setSearchResults(decisions);
      setGroundingSources(data?.sources ?? []);
      setProgress(100);
      setProgressLabel("Tamamlandı");

      if (decisions.length === 0) {
        toast({
          title: "Sonuç bulunamadı",
          description: "Sorguyu daha spesifik veya geniş tutmayı deneyin.",
        });
      } else {
        toast({
          title: mode === "semantic" ? "AI analizi tamamlandı" : "Arama tamamlandı",
          description: `Gerçek kaynaklardan ${decisions.length} emsal karar bulundu.`,
        });
      }
    } catch (e: any) {
      console.error("Precedent search error", e);
      toast({
        title: "Arama başarısız",
        description: e?.message ?? "Bilinmeyen hata. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    } finally {
      clearInterval(tick);
      setIsSearching(false);
      setTimeout(() => { setProgress(0); setProgressLabel(""); }, 800);
    }
  };

  const handleManualSearch = async () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Arama terimi gerekli",
        description: "Lütfen bir anahtar kelime girin.",
        variant: "destructive",
      });
      return;
    }
    await runRemoteSearch("manual");
  };

  const handleSemanticSearch = async () => {
    if (!semanticQuery.trim() || semanticQuery.length < 50) {
      toast({
        title: "Daha detaylı açıklama gerekli",
        description: "Semantik arama için en az 50 karakter açıklama yazın.",
        variant: "destructive",
      });
      return;
    }
    await runRemoteSearch("semantic");
  };

  const handleSaveDecision = (id: string) => {
    if (savedDecisions.includes(id)) {
      setSavedDecisions((prev) => prev.filter((d) => d !== id));
      toast({ title: "Karar kütüphaneden kaldırıldı" });
    } else {
      setSavedDecisions((prev) => [...prev, id]);
      toast({ title: "Karar kütüphaneye eklendi" });
    }
  };

  const handleCopyDecision = (decision: PrecedentDecision) => {
    const text = `${decision.court}\n${decision.caseNumber}\nTarih: ${decision.date}\n\n${decision.summary}${
      decision.sourceUrl ? `\n\nKaynak: ${decision.sourceUrl}` : ""
    }`;
    navigator.clipboard.writeText(text);
    toast({ title: "Karar metni kopyalandı" });
  };

  const content = (
    <div className={embedded ? "" : "min-h-screen bg-background"}>
      {!embedded && <Header />}
      
      <main className={`container mx-auto px-4 ${embedded ? "py-2" : "py-8 pt-24"}`}>
        {/* Disclaimer */}
        <Alert className="mb-6 border-amber-500/50 bg-amber-500/10">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <AlertTitle className="text-amber-500">Önemli Hukuki Uyarı</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            Bu modül bilgilendirme ve araştırma amaçlıdır. Sunulan içtihatlar yardımcı araç niteliğindedir ve 
            hukuki tavsiye yerine geçmez. Kesin hukuki değerlendirme için mutlaka avukat görüşü alınız.
          </AlertDescription>
        </Alert>

        {/* Header */}
        <div className="mb-8" data-tour="legal-research-welcome">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Scale className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Emsal Karar Arama</h1>
              <p className="text-muted-foreground">Yargıtay, Danıştay ve BAM kararlarını arayın</p>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6" data-tour="legal-research-stats">
            <Card className="bg-card/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Library className="h-8 w-8 text-primary/60" />
                <div>
                  <p className="text-2xl font-bold">2.5M+</p>
                  <p className="text-xs text-muted-foreground">Toplam Karar</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Building2 className="h-8 w-8 text-primary/60" />
                <div>
                  <p className="text-2xl font-bold">150+</p>
                  <p className="text-xs text-muted-foreground">Daire/Kurul</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Clock className="h-8 w-8 text-primary/60" />
                <div>
                  <p className="text-2xl font-bold">2024</p>
                  <p className="text-xs text-muted-foreground">Güncel Kararlar</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50">
              <CardContent className="p-4 flex items-center gap-3">
                <Bookmark className="h-8 w-8 text-primary/60" />
                <div>
                  <p className="text-2xl font-bold">{savedDecisions.length}</p>
                  <p className="text-xs text-muted-foreground">Kayıtlı Karar</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Search Panel */}
          <div className="lg:col-span-2" data-tour="legal-research-search">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  İçtihat Arama
                </CardTitle>
                <CardDescription>
                  Manuel anahtar kelime veya AI destekli semantik arama yapın
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="manual" className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      Manuel Arama
                    </TabsTrigger>
                    <TabsTrigger value="semantic" className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      AI Semantik Arama
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="manual" className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Anahtar Kelime</Label>
                      <Input
                        placeholder="İşe iade, tazminat, boşanma..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Mahkeme Türü</Label>
                        <Select value={courtType} onValueChange={setCourtType}>
                          <SelectTrigger>
                            <SelectValue placeholder="Mahkeme seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            {COURT_TYPES.map(court => (
                              <SelectItem key={court.value} value={court.value}>
                                {court.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Hukuk Dalı</Label>
                        <Select value={legalBranch} onValueChange={setLegalBranch}>
                          <SelectTrigger>
                            <SelectValue placeholder="Hukuk dalı seçin" />
                          </SelectTrigger>
                          <SelectContent>
                            {LEGAL_BRANCHES.map(branch => (
                              <SelectItem key={branch.value} value={branch.value}>
                                {branch.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Tarih (Başlangıç)</Label>
                        <Input
                          type="date"
                          value={dateFrom}
                          onChange={(e) => setDateFrom(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tarih (Bitiş)</Label>
                        <Input
                          type="date"
                          value={dateTo}
                          onChange={(e) => setDateTo(e.target.value)}
                        />
                      </div>
                    </div>

                    <Button 
                      className="w-full" 
                      onClick={handleManualSearch}
                      disabled={isSearching}
                    >
                      {isSearching ? "Aranıyor..." : "İçtihat Ara"}
                    </Button>
                  </TabsContent>

                  <TabsContent value="semantic" className="space-y-4 mt-4">
                    <Alert className="bg-primary/5 border-primary/20">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <AlertTitle>AI Destekli Semantik Arama</AlertTitle>
                      <AlertDescription>
                        Olayınızı kendi kelimelerinizle anlatın. AI, benzer olayları içeren 
                        içtihatları bulacak ve alaka düzeyine göre sıralayacaktır.
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <Label>Olay Anlatımı</Label>
                      <Textarea
                        placeholder="Örnek: Müvekkilim 5 yıldır çalıştığı şirketten performans düşüklüğü gerekçesiyle çıkarıldı. Ancak son performans değerlendirmesinde başarılı bulunmuştu. Savunması alınmadan fesih yapıldı..."
                        className="min-h-[150px]"
                        value={semanticQuery}
                        onChange={(e) => setSemanticQuery(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        {semanticQuery.length}/50 karakter (minimum)
                      </p>
                    </div>

                    <Button 
                      className="w-full" 
                      onClick={handleSemanticSearch}
                      disabled={isSearching || semanticQuery.length < 50}
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      {isSearching ? "AI Analiz Ediyor..." : "Semantik Arama Yap"}
                    </Button>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Live progress */}
            {(isSearching || progress > 0) && (
              <div className="mt-4 space-y-1.5">
                <Progress value={progress} className="h-1.5" />
                <p className="text-xs text-muted-foreground">{progressLabel}</p>
              </div>
            )}

            {/* Search Results */}
            {searchResults.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Arama Sonuçları
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{searchResults.length} sonuç</Badge>
                      <Button size="sm" variant="outline" onClick={() => setExportOpen(true)}>
                        <Download className="h-4 w-4 mr-1.5" /> Raporla ve indir
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4">
                      {searchResults.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((decision) => (
                        <Card 
                          key={decision.id} 
                          className={`cursor-pointer transition-all hover:shadow-md ${
                            selectedDecision?.id === decision.id ? 'ring-2 ring-primary' : ''
                          }`}
                          onClick={() => setSelectedDecision(decision)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="min-w-0">
                                <p className="font-semibold text-foreground">{decision.court}</p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm text-muted-foreground">{decision.caseNumber}</p>
                                  {decision.sourceUrl && (
                                    <a
                                      href={decision.sourceUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      title={decision.sourceTitle || decision.sourceUrl}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                                    >
                                      <ExternalLink className="h-3 w-3" />
                                      Kaynak
                                    </a>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={decision.relevanceScore >= 90 ? "default" : "secondary"}
                                  className="flex items-center gap-1"
                                >
                                  <TrendingUp className="h-3 w-3" />
                                  %{decision.relevanceScore}
                                </Badge>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  title="Tam metni göster"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setFullTextDecision(decision);
                                  }}
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSaveDecision(decision.id);
                                  }}
                                >
                                  <Bookmark 
                                    className={`h-4 w-4 ${savedDecisions.includes(decision.id) ? 'fill-primary text-primary' : ''}`} 
                                  />
                                </Button>
                              </div>
                            </div>
                            
                            <p className="font-medium text-primary mb-2">{decision.subject}</p>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {decision.summary}
                            </p>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex gap-1 flex-wrap">
                                {decision.keywords.map((keyword, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {keyword}
                                  </Badge>
                                ))}
                              </div>
                              <div className="flex items-center gap-2">
                                {decision.sourceUrl && (
                                  <a
                                    href={decision.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-xs text-primary hover:underline flex items-center gap-1"
                                    title={decision.sourceTitle || decision.sourceUrl}
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    Kaynak
                                  </a>
                                )}
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {decision.date}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                  {searchResults.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between pt-3 mt-3 border-t text-xs">
                      <span className="text-muted-foreground">
                        Sayfa {page} / {Math.ceil(searchResults.length / PAGE_SIZE)}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Önceki</Button>
                        <Button size="sm" variant="outline" disabled={page >= Math.ceil(searchResults.length / PAGE_SIZE)} onClick={() => setPage((p) => p + 1)}>Sonraki</Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Sidebar - Selected Decision Details */}
          <div className="space-y-6">
            {selectedDecision ? (
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Karar Detayı
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Mahkeme</p>
                    <p className="font-semibold">{selectedDecision.court}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Esas/Karar No</p>
                    <p className="font-mono text-sm">{selectedDecision.caseNumber}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Karar Tarihi</p>
                    <p>{selectedDecision.date}</p>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Konu</p>
                    <p className="text-primary font-medium">{selectedDecision.subject}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Özet</p>
                    <p className="text-sm leading-relaxed">{selectedDecision.summary}</p>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex flex-col gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => handleCopyDecision(selectedDecision)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Metni Kopyala
                    </Button>
                    <Button
                      variant="default"
                      className="w-full justify-start"
                      onClick={() => setFullTextDecision(selectedDecision)}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Tam Metni Görüntüle (Yargı MCP)
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => handleSaveDecision(selectedDecision.id)}
                    >
                      <Bookmark className={`h-4 w-4 mr-2 ${savedDecisions.includes(selectedDecision.id) ? 'fill-primary' : ''}`} />
                      {savedDecisions.includes(selectedDecision.id) ? 'Kütüphaneden Kaldır' : 'Kütüphaneye Ekle'}
                    </Button>
                    {selectedDecision.sourceUrl && (
                      <Button
                        variant="default"
                        className="w-full justify-start"
                        asChild
                      >
                        <a href={selectedDecision.sourceUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Orijinal Kaynağa Git
                        </a>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Dilekçeye Bağla
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => window.print()}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      PDF / Yazdır
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Info className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Detaylarını görmek için bir karar seçin
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Grounding Sources (real web citations) */}
            {groundingSources.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ExternalLink className="h-5 w-5" />
                    Bağlanılan Kaynaklar
                  </CardTitle>
                  <CardDescription>
                    AI bu sonuçları aşağıdaki gerçek web kaynaklarından çekti
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {groundingSources.slice(0, 8).map((s, i) => (
                      <a
                        key={i}
                        href={s.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-2 rounded-lg bg-secondary/40 hover:bg-secondary text-xs truncate"
                        title={s.uri}
                      >
                        {s.title || s.uri}
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Saved Decisions */}
            {savedDecisions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Library className="h-5 w-5" />
                    Kütüphanem
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {savedDecisions.map(id => {
                      const decision = searchResults.find(d => d.id === id);
                      if (!decision) return null;
                      return (
                        <div 
                          key={id} 
                          className="p-2 rounded-lg bg-secondary/50 cursor-pointer hover:bg-secondary"
                          onClick={() => setSelectedDecision(decision)}
                        >
                          <p className="text-sm font-medium truncate">{decision.subject}</p>
                          <p className="text-xs text-muted-foreground">{decision.court}</p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Yargı MCP Status */}
            <MCPProvidersCard />
            <MCPStatusCard />
          </div>
        </div>
      </main>
      
      {!embedded && <Footer />}

      <DecisionDetailDialog
        open={!!fullTextDecision}
        onOpenChange={(o) => { if (!o) setFullTextDecision(null); }}
        decision={fullTextDecision ? {
          id: fullTextDecision.id,
          documentId: fullTextDecision.id,
          title: fullTextDecision.subject,
          court: fullTextDecision.court,
          caseNumber: fullTextDecision.caseNumber,
          date: fullTextDecision.date,
          sourceUrl: fullTextDecision.sourceUrl,
          summary: fullTextDecision.summary,
          source: "yargi-mcp",
        } : null}
      />

      <ExportReportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        decisions={searchResults.map((d) => ({
          documentId: d.id,
          title: d.subject,
          court: d.court,
          caseNumber: d.caseNumber,
          date: d.date,
          sourceUrl: d.sourceUrl,
          summary: d.summary,
          keywords: d.keywords,
        }))}
        query={activeTab === "manual" ? searchQuery : semanticQuery}
      />
    </div>
  );

  return embedded ? content : content;
};

export default LegalResearch;

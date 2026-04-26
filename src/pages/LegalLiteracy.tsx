import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  Sparkles,
  Scale,
  Building2,
  Clock,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ListChecks,
  Search,
  FileText,
  ShieldCheck,
} from "lucide-react";
import {
  generateRoadmap,
  getAllSpecializations,
  type RoadmapResult,
} from "@/constants/legalRoadmap";
import { getServicesBySpecialization } from "@/constants/legalServices";
import MeshGradientBackground from "@/components/ui/mesh-gradient-background";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";

const LegalLiteracy = () => {
  const navigate = useNavigate();
  const [specialization, setSpecialization] = useState<string>("");
  const [subService, setSubService] = useState<string>("");
  const [partyCount, setPartyCount] = useState<string>("2");
  const [hasDocuments, setHasDocuments] = useState<string>("yes");
  const [result, setResult] = useState<RoadmapResult | null>(null);
  const [loading, setLoading] = useState(false);

  const allSpecs = getAllSpecializations();
  const subServices = useMemo(
    () => (specialization ? getServicesBySpecialization(specialization) : []),
    [specialization]
  );

  const handleGenerate = () => {
    if (!specialization) return;
    setLoading(true);
    // Yapay gecikme — "asistan düşünüyor" hissi (UX için)
    setTimeout(() => {
      const roadmap = generateRoadmap({
        specialization,
        subService: subService || undefined,
        partyCount: parseInt(partyCount, 10),
        hasDocuments: hasDocuments === "yes",
      });
      setResult(roadmap);
      setLoading(false);
    }, 600);
  };

  const handleReset = () => {
    setResult(null);
    setSpecialization("");
    setSubService("");
  };

  // Avukat aramaya yönlendir (uzmanlık filtresi otomatik seçili)
  const goToLawyerSearch = () => {
    const params = new URLSearchParams({
      specialization: result?.recommendedSpecialization ?? "",
    });
    navigate(`/avukat-ara?${params.toString()}`);
  };

  // Hukuki destek talebi oluştur (avukatların ulaşması için)
  const goToCaseListing = () => {
    navigate("/musvekkil-dava-talebi");
  };

  return (
    <MeshGradientBackground>
      <Header />
      <main className="container mx-auto px-4 pt-20 pb-20 lg:pb-8">
        <div className="max-w-4xl mx-auto">
          {/* Başlık */}
          <div className="mb-8 text-center">
            <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
              <Sparkles className="w-3 h-3 mr-1" />
              Ücretsiz Hukuki Yol Haritası
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
              Sorununuzu Anlatın, <span className="text-primary">Yol Haritanızı Alın</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Hukuki konunuzu birkaç adımda netleştirin. Görevli mahkeme, AAÜT 2026 asgari ücretler ve sonraki adımlar
              size özel bir özetle sunulur. <strong>Avukat ismi veya başarı vaadi yoktur</strong> — sadece bilgi ve yönlendirme.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="shadow-lg border-primary/10">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Scale className="w-5 h-5 text-primary" />
                      3 Adımda Hukuki Tablonuz
                    </CardTitle>
                    <CardDescription>
                      Her cevap, daha doğru bir yönlendirme için kullanılır.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    {/* Adım 1 — Uzmanlık */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[11px] flex items-center justify-center font-bold">1</span>
                        Hangi hukuk alanı?
                      </Label>
                      <Select value={specialization} onValueChange={(v) => { setSpecialization(v); setSubService(""); }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Bir uzmanlık alanı seçin..." />
                        </SelectTrigger>
                        <SelectContent>
                          {allSpecs.map((s) => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Adım 2 — Alt-hizmet (opsiyonel) */}
                    {specialization && subServices.length > 0 && (
                      <div className="space-y-2 animate-fade-in">
                        <Label className="text-sm font-medium flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[11px] flex items-center justify-center font-bold">2</span>
                          Konu daha spesifik mi? (opsiyonel)
                        </Label>
                        <Select value={subService} onValueChange={setSubService}>
                          <SelectTrigger>
                            <SelectValue placeholder="Alt hizmet seçin (boş bırakabilirsiniz)" />
                          </SelectTrigger>
                          <SelectContent>
                            {subServices.map((s) => (
                              <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Adım 3 — Taraf sayısı + belge */}
                    {specialization && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                        <div className="space-y-2">
                          <Label className="text-sm font-medium flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[11px] flex items-center justify-center font-bold">3</span>
                            Kaç taraf var?
                          </Label>
                          <Input
                            type="number"
                            min="1"
                            max="20"
                            value={partyCount}
                            onChange={(e) => setPartyCount(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Belgeleriniz hazır mı?</Label>
                          <RadioGroup value={hasDocuments} onValueChange={setHasDocuments} className="flex gap-4 pt-2">
                            <div className="flex items-center gap-2">
                              <RadioGroupItem value="yes" id="docs-yes" />
                              <Label htmlFor="docs-yes" className="text-sm cursor-pointer">Evet</Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem value="no" id="docs-no" />
                              <Label htmlFor="docs-no" className="text-sm cursor-pointer">Hayır</Label>
                            </div>
                          </RadioGroup>
                        </div>
                      </div>
                    )}

                    <Button
                      onClick={handleGenerate}
                      disabled={!specialization || loading}
                      size="lg"
                      className="w-full gap-2"
                    >
                      {loading ? (
                        <>
                          <Sparkles className="w-4 h-4 animate-pulse" />
                          Yol haritanız hazırlanıyor...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Yol Haritamı Göster
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </Button>

                    <p className="text-[11px] text-muted-foreground text-center leading-relaxed pt-2">
                      Bu araç hukuki tavsiye değildir; genel bilgilendirme amaçlıdır. Vekâlet ilişkisi yalnızca avukat ile
                      AAÜT çerçevesinde ön görüşme sonrasında kurulur.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {/* Sonuç başlığı */}
                <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
                  <CardHeader>
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <Badge className="mb-2" variant="default">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Yol Haritanız Hazır
                        </Badge>
                        <CardTitle className="text-xl">{result.caseType}</CardTitle>
                      </div>
                      <Button variant="ghost" size="sm" onClick={handleReset}>
                        Yeniden Başlat
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-card border border-border">
                      <Building2 className="w-4 h-4 text-primary mb-1" />
                      <p className="text-[11px] text-muted-foreground">Görevli Mahkeme</p>
                      <p className="text-sm font-semibold text-foreground">{result.competentCourt}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-card border border-border">
                      <Scale className="w-4 h-4 text-primary mb-1" />
                      <p className="text-[11px] text-muted-foreground">AAÜT 2026 Asgari</p>
                      <p className="text-sm font-semibold text-foreground">
                        {result.aautMinimum.toLocaleString("tr-TR")} ₺
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-card border border-border">
                      <Clock className="w-4 h-4 text-primary mb-1" />
                      <p className="text-[11px] text-muted-foreground">Tahmini Süre</p>
                      <p className="text-sm font-semibold text-foreground">{result.estimatedDurationMonths}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Sonraki adımlar */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <ListChecks className="w-5 h-5 text-primary" />
                      Önerilen Sonraki Adımlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-3">
                      {result.nextSteps.map((step, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                            {i + 1}
                          </span>
                          <span className="text-sm text-foreground leading-relaxed pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>

                {/* Uyarılar */}
                {result.warnings && result.warnings.length > 0 && (
                  <Card className="border-amber-500/30 bg-amber-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base text-amber-700 dark:text-amber-400">
                        <AlertCircle className="w-5 h-5" />
                        Dikkat Edilmesi Gerekenler
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {result.warnings.map((w, i) => (
                          <li key={i} className="text-sm text-amber-800 dark:text-amber-300 flex gap-2">
                            <span className="text-amber-500">•</span>
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Önemli not — sistemdeki fiyatlar */}
                <Card className="border-primary/20 bg-muted/30">
                  <CardContent className="p-4 flex gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-muted-foreground space-y-1.5 leading-relaxed">
                      <p>
                        <strong className="text-foreground">Önemli:</strong> Sistemdeki tüm avukat hizmet fiyatları <strong>AAÜT
                        2026 asgari ücretleri</strong> referans alınarak gösterilir. Kesin tutar, dosya inceleme ve avukatla
                        yapacağınız <strong>Stratejik Görüşme</strong> sonrasında karşılıklı belirlenir.
                      </p>
                      <p>
                        Stratejik Görüşme bedeli (4.000 TL — AAÜT sözlü danışma alt sınırı), <strong>davanız açılırsa toplam
                        vekâlet ücretinden mahsup edilir</strong> (2026 AAÜT Madde 2 uyarınca).
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Separator />

                {/* İki yol */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-primary/20 hover:border-primary/40 transition-colors group cursor-pointer" onClick={goToLawyerSearch}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Search className="w-5 h-5 text-primary" />
                        Yol 1: Avukat Ara
                      </CardTitle>
                      <CardDescription>
                        <strong className="text-foreground">{result.recommendedSpecialization}</strong> uzmanlığında baro sicilli
                        avukatları görüntüleyin, kendiniz seçin.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full gap-2" variant="default">
                        Avukat Listesini Aç
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                      <p className="text-[10px] text-muted-foreground mt-2 text-center">
                        Filtre otomatik uygulanır — uzmanlık + AAÜT bilgisi hazır gelir.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-primary/20 hover:border-primary/40 transition-colors group cursor-pointer" onClick={goToCaseListing}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Yol 2: Danışmanlık Talebi
                      </CardTitle>
                      <CardDescription>
                        Talebinizi platforma iletin — uygun avukatlar size <strong>ön değerlendirme</strong> sunsun.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full gap-2" variant="outline">
                        Talep Oluştur
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                      <p className="text-[10px] text-muted-foreground mt-2 text-center">
                        Avukatlar sizinle iletişime geçer; karar size aittir.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </MeshGradientBackground>
  );
};

export default LegalLiteracy;

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, FileText, Wand2, Clock, ShieldCheck, ArrowRight, CheckCircle2, Network } from "lucide-react";
import { Link } from "react-router-dom";
import DocumentWizard from "@/components/legal-tools/DocumentWizard";
import DocumentNeuralGraph from "@/components/legal-tools/DocumentNeuralGraph";

const HIGHLIGHTS = [
  { icon: FileText, title: "150+ Belge Şablonu", desc: "Aile, İş, İcra, Ceza, İdare, Ticaret ve daha fazlası" },
  { icon: Wand2, title: "Otomatik Doldurma", desc: "Taraf bilgileri & olgular → tüm bölümler hazır" },
  { icon: Network, title: "Katmanlı Bağlam", desc: "İçtihat + duruşma + önceki belge tek belgede bağlı" },
  { icon: ShieldCheck, title: "AAÜT & UYAP Uyumlu", desc: "HMK, CMK, İİK, TMK madde referanslı" },
];

const TIMELINE = [
  "Avukat dava türünü seçer (örn. İşe İade)",
  "Şablon listesi otomatik filtrelenir — 12 belge önerilir",
  "Müvekkilden gelen + UYAP'tan çekilen alanlar ön-doldurulur",
  "Eksik alanlar tek tıkla müvekkile sorulur",
  "AI tüm bölümleri AAÜT/UYAP uyumlu üretir",
  "PDF / Word olarak indir, mahkemeye sun",
];

export const DocumentAutomationShowcase = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative py-16 md:py-24 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-3 gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Yeni — AI Destekli Otomasyon
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Avukatın iş yükünü <span className="text-primary">sıfıra indiren</span> sistem
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto md:text-lg">
            Dava türünü seçin — sistem o davaya özel tüm dilekçe, sözleşme, ihtarname ve takip taleplerini saniyeler içinde hazırlar. UYAP/e-Devlet/müvekkilden alınacak belgeleri ayrıca listeler, sadece sizin yazmanız gerekenleri AI üretir.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <Card className="p-6 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Wand2 className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Sistem nasıl çalışır?</h3>
            </div>
            <ol className="space-y-2.5">
              {TIMELINE.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Örnek: İşe İade Davası</h3>
            </div>
            <div className="space-y-2 font-mono text-xs bg-muted/40 rounded-lg p-3 mb-4 max-h-56 overflow-hidden">
              <div className="text-primary"># İSTANBUL NÖBETÇİ İŞ MAHKEMESİ HÂKİMLİĞİ'NE</div>
              <div><span className="text-muted-foreground">DAVACI:</span> Ahmet Yılmaz vekili Av. ...</div>
              <div><span className="text-muted-foreground">KONU:</span> Feshin geçersizliği ve işe iade...</div>
              <div className="text-muted-foreground italic">[AI bölüm 4/9 yazılıyor...]</div>
              <div><span className="text-muted-foreground">AÇIKLAMALAR:</span> Müvekkil 12.03.2021 tarihinden itibaren davalı işyerinde...</div>
              <div className="text-amber-600">[ALAN: arabuluculuk_dosya_no — eksik]</div>
            </div>
            <Button onClick={() => setDemoOpen(true)} className="w-full gap-2">
              <Sparkles className="w-4 h-4" />
              Canlı Demo Aç
            </Button>
          </Card>
        </div>

        <Card className="p-6 mb-10 bg-gradient-to-br from-primary/10 via-background to-background border-primary/30">
          <div className="flex items-center gap-2 mb-3">
            <Network className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Nöral Bağlam Motoru</h3>
            <Badge variant="outline" className="text-[10px]">Yeni</Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Her yeni belge; içtihatları, duruşma kayıtlarını, önceki ürettiğiniz belgeleri ve müvekkil notlarını tek bir nöral grafta birleştirir. AI bu bağlamdan faydalanarak [K#], [D#], [B#], [N#] etiketleriyle atıf yapar.
          </p>
          <DocumentNeuralGraph selected={[]} demo height={240} documentTitle="Yeni Dilekçe" />
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {HIGHLIGHTS.map((h) => (
            <Card key={h.title} className="p-4 text-center">
              <h.icon className="w-6 h-6 text-primary mx-auto mb-2" />
              <h4 className="font-semibold text-sm mb-1">{h.title}</h4>
              <p className="text-xs text-muted-foreground">{h.desc}</p>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link to="/auth">
            <Button size="lg" className="gap-2">
              Avukat olarak deneyin
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground mt-3 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3 h-3" /> AI taslakları her zaman avukat denetimindedir — TBB Reklam Yasağı uyumlu
          </p>
        </div>
      </div>

      <DocumentWizard open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
};

export default DocumentAutomationShowcase;

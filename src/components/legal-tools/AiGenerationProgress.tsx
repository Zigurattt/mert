// AI üretim sırasında zengin "üretiliyor" pipeline animasyonu.
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Loader2, FileSearch, UserCog, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";

const STEPS = [
  { key: "tpl", label: "Şablon hazırlanıyor", icon: FileSearch, desc: "Bölümler ve hukuki dayanak yükleniyor" },
  { key: "data", label: "Müvekkil verisi çekiliyor", icon: UserCog, desc: "Profil, dava, tarafların bilgileri" },
  { key: "rules", label: "AAÜT / UYAP kontrolü", icon: ShieldCheck, desc: "Asgari ücret, tebligat, mahkeme uygunluğu" },
  { key: "ai", label: "AI yazımı", icon: Sparkles, desc: "Bölümler doldurulup hukuki dil uygulanıyor" },
];

interface Props {
  /** true iken animasyon ilerler; false olunca son adıma kadar tamamlanır */
  active: boolean;
  /** Hata mesajı (varsa kırmızı durum gösterilir) */
  error?: string | null;
}

export const AiGenerationProgress = ({ active, error }: Props) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [tokens, setTokens] = useState(0);

  useEffect(() => {
    if (!active) return;
    setStepIdx(0); setTokens(0);
    // İlk 3 adım sıralı: 800ms, 700ms, 900ms
    const t1 = setTimeout(() => setStepIdx(1), 800);
    const t2 = setTimeout(() => setStepIdx(2), 1500);
    const t3 = setTimeout(() => setStepIdx(3), 2400);
    // 4. adım active süresince devam eder
    const tk = setInterval(() => setTokens((n) => n + Math.round(40 + Math.random() * 80)), 250);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearInterval(tk); };
  }, [active]);

  const pct = error ? 100 : Math.min(100, (stepIdx / STEPS.length) * 100 + (stepIdx === 3 ? Math.min(20, tokens / 80) : 0));

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 via-background to-background border-primary/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Sparkles className="w-5 h-5 text-primary" />
            {!error && <span className="absolute inset-0 animate-ping"><Sparkles className="w-5 h-5 text-primary opacity-40" /></span>}
          </div>
          <div>
            <h3 className="font-semibold text-sm">AI belge üretiliyor…</h3>
            <p className="text-[11px] text-muted-foreground">Genellikle 8-15 saniye sürer · ~{tokens} token işlendi</p>
          </div>
        </div>
        <div className="text-xs font-mono text-muted-foreground">{Math.round(pct)}%</div>
      </div>

      <Progress value={pct} className="h-2 mb-4" />

      <ol className="space-y-2.5">
        {STEPS.map((s, i) => {
          const done = i < stepIdx;
          const current = i === stepIdx && !error;
          const Icon = s.icon;
          return (
            <li key={s.key} className={`flex items-start gap-3 p-2 rounded-md transition-colors ${current ? "bg-primary/5" : ""}`}>
              <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                done ? "bg-emerald-500 text-white" : current ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
              }`}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : current ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${done ? "text-emerald-700 dark:text-emerald-400" : current ? "text-foreground" : "text-muted-foreground"}`}>
                  {s.label}
                </div>
                <div className="text-[11px] text-muted-foreground">{s.desc}</div>
              </div>
              {done && <span className="text-[10px] text-emerald-600 font-medium">Tamam</span>}
              {current && <span className="text-[10px] text-primary font-medium">Çalışıyor…</span>}
            </li>
          );
        })}
      </ol>

      {error && (
        <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/30 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
          <div className="text-xs">
            <div className="font-semibold text-destructive">Üretim başarısız</div>
            <div className="text-muted-foreground">{error}</div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default AiGenerationProgress;

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';

interface TranscriptEntry {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
}

interface ComplianceFlag {
  keyword: string;
  category: 'personal_data' | 'financial' | 'health' | 'legal_threat' | 'sensitive';
  severity: 'info' | 'warning' | 'critical';
  label: string;
  matchCount: number;
  examples: string[];
}

const COMPLIANCE_RULES: { pattern: RegExp; category: ComplianceFlag['category']; severity: ComplianceFlag['severity']; label: string; keyword: string }[] = [
  // Personal data (KVKK)
  { pattern: /T\.?C\.?\s*(?:kimlik)?\s*(?:no|numar)/gi, category: 'personal_data', severity: 'critical', label: 'TC Kimlik No', keyword: 'TC No' },
  { pattern: /kimlik\s*numar/gi, category: 'personal_data', severity: 'critical', label: 'Kimlik Numarası', keyword: 'Kimlik' },
  { pattern: /pasaport\s*(?:no|numar)/gi, category: 'personal_data', severity: 'critical', label: 'Pasaport No', keyword: 'Pasaport' },
  { pattern: /IBAN/gi, category: 'personal_data', severity: 'critical', label: 'IBAN Bilgisi', keyword: 'IBAN' },
  { pattern: /kredi\s*kart/gi, category: 'financial', severity: 'critical', label: 'Kredi Kartı Bilgisi', keyword: 'Kredi Kartı' },
  { pattern: /banka\s*hesab/gi, category: 'financial', severity: 'warning', label: 'Banka Hesap Bilgisi', keyword: 'Banka Hesabı' },

  // Health data
  { pattern: /sağlık\s*rapor/gi, category: 'health', severity: 'warning', label: 'Sağlık Raporu', keyword: 'Sağlık Raporu' },
  { pattern: /tıbbi\s*(?:kayıt|rapor|bilgi)/gi, category: 'health', severity: 'warning', label: 'Tıbbi Bilgi', keyword: 'Tıbbi' },
  { pattern: /hastalık/gi, category: 'health', severity: 'info', label: 'Hastalık Bilgisi', keyword: 'Hastalık' },

  // Legal threats / sensitive
  { pattern: /dava\s*aç/gi, category: 'legal_threat', severity: 'info', label: 'Dava Açma', keyword: 'Dava Açma' },
  { pattern: /suç\s*duyuru/gi, category: 'legal_threat', severity: 'warning', label: 'Suç Duyurusu', keyword: 'Suç Duyurusu' },
  { pattern: /icra\s*takib/gi, category: 'legal_threat', severity: 'info', label: 'İcra Takibi', keyword: 'İcra Takibi' },
  { pattern: /gizli(?:lik)?\s*(?:sözleşme|anlaşma|bilgi)/gi, category: 'sensitive', severity: 'warning', label: 'Gizlilik İhlali Riski', keyword: 'Gizlilik' },
  { pattern: /kişisel\s*veri/gi, category: 'sensitive', severity: 'warning', label: 'Kişisel Veri Referansı', keyword: 'Kişisel Veri' },
];

interface TranscriptComplianceCheckProps {
  transcripts: TranscriptEntry[];
}

export const TranscriptComplianceCheck = ({ transcripts }: TranscriptComplianceCheckProps) => {
  const flags = useMemo<ComplianceFlag[]>(() => {
    if (transcripts.length === 0) return [];

    const fullText = transcripts.map(t => t.text).join(' ');
    const results: ComplianceFlag[] = [];

    for (const rule of COMPLIANCE_RULES) {
      const matches = fullText.match(rule.pattern);
      if (matches && matches.length > 0) {
        // Find example transcript entries
        const examples = transcripts
          .filter(t => rule.pattern.test(t.text))
          .slice(0, 2)
          .map(t => `${t.speaker}: "${t.text.slice(0, 60)}${t.text.length > 60 ? '...' : ''}"`);

        // Reset lastIndex for global regex
        rule.pattern.lastIndex = 0;

        results.push({
          keyword: rule.keyword,
          category: rule.category,
          severity: rule.severity,
          label: rule.label,
          matchCount: matches.length,
          examples,
        });
      }
    }

    return results.sort((a, b) => {
      const order = { critical: 0, warning: 1, info: 2 };
      return order[a.severity] - order[b.severity];
    });
  }, [transcripts]);

  const criticalCount = flags.filter(f => f.severity === 'critical').length;
  const warningCount = flags.filter(f => f.severity === 'warning').length;
  const infoCount = flags.filter(f => f.severity === 'info').length;
  const isClean = flags.length === 0;

  const severityColor = (s: ComplianceFlag['severity']) => {
    switch (s) {
      case 'critical': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'warning': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'info': return 'bg-primary/10 text-primary border-primary/20';
    }
  };

  const severityIcon = (s: ComplianceFlag['severity']) => {
    switch (s) {
      case 'critical': return <ShieldAlert className="h-3.5 w-3.5" />;
      case 'warning': return <AlertTriangle className="h-3.5 w-3.5" />;
      case 'info': return <ShieldCheck className="h-3.5 w-3.5" />;
    }
  };

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="flex items-center gap-2">
            {isClean ? <ShieldCheck className="h-4 w-4 text-green-500" /> : <ShieldAlert className="h-4 w-4 text-amber-500" />}
            Uyumluluk Kontrolü
          </span>
          <div className="flex items-center gap-1.5">
            {criticalCount > 0 && <Badge variant="destructive" className="text-[10px] px-1.5">{criticalCount} Kritik</Badge>}
            {warningCount > 0 && <Badge variant="outline" className="text-[10px] px-1.5 text-amber-600 border-amber-500/30">{warningCount} Uyarı</Badge>}
            {infoCount > 0 && <Badge variant="outline" className="text-[10px] px-1.5">{infoCount} Bilgi</Badge>}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transcripts.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-3">Transkript verisi bekleniyor...</p>
        ) : isClean ? (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <ShieldCheck className="h-5 w-5 text-green-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Uyumlu</p>
              <p className="text-xs text-muted-foreground">Transkriptte hassas veri veya uyumluluk ihlali tespit edilmedi.</p>
            </div>
          </div>
        ) : (
          <ScrollArea className="max-h-48">
            <div className="space-y-2">
              {flags.map((flag, i) => (
                <div key={i} className={`p-2.5 rounded-lg border ${severityColor(flag.severity)}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      {severityIcon(flag.severity)}
                      {flag.label}
                    </span>
                    <Badge variant="outline" className="text-[10px] px-1">{flag.matchCount}x</Badge>
                  </div>
                  {flag.examples.length > 0 && (
                    <div className="space-y-0.5 mt-1">
                      {flag.examples.map((ex, j) => (
                        <p key={j} className="text-[10px] text-muted-foreground italic truncate">{ex}</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};
